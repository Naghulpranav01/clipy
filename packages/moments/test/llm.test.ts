import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { chatJSON, currentModelProvider, LLMError, MODEL_ERROR, runWithModelProvider, stripCodeFence, withModelProvider } from "../src/llm.js";

const servers: Server[] = [];
afterEach(() => {
  for (const s of servers.splice(0)) s.close();
});

async function fakeServer(handler: (body: Record<string, unknown>, headers: Record<string, string | string[] | undefined>) => { status?: number; json?: unknown; raw?: string }) {
  const server = createServer(async (req, res) => {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    const result = handler(JSON.parse(raw), req.headers);
    res.statusCode = result.status ?? 200;
    res.setHeader("Content-Type", "application/json");
    res.end(result.raw ?? JSON.stringify(result.json ?? {}));
  });
  servers.push(server);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  return `http://127.0.0.1:${port}/v1`;
}

describe("llm model client", () => {
  it("returns empty moments when no provider is scoped", async () => {
    expect(currentModelProvider()).toBeNull();
    const res = await withModelProvider(null, () => chatJSON({ messages: [{ role: "user", content: "hi" }] }));
    expect(res).toEqual({ parsed: { moments: [] }, raw: { text: "" } });
  });

  it("posts chat completions with auth header, strips code fences, and counts answers", async () => {
    let auth: string | string[] | undefined;
    const baseUrl = await fakeServer((_body, headers) => {
      auth = headers.authorization;
      return { json: { choices: [{ message: { content: '```json\n{"moments":[{"t":1}]}\n```' } }] } };
    });

    const { result, modelAnswers } = await runWithModelProvider(
      { baseUrl, apiKey: "test-key", model: "test-model" },
      () => chatJSON<{ moments: Array<{ t: number }> }>({ messages: [{ role: "user", content: "hi" }] }),
    );
    expect(auth).toBe("Bearer test-key");
    expect(modelAnswers).toBe(1);
    expect(result.parsed).toEqual({ moments: [{ t: 1 }] });
  });

  it("classifies HTTP errors and malformed completions as LLMError", async () => {
    const errUrl = await fakeServer(() => ({ status: 429, json: { error: "secret" } }));
    const err = await withModelProvider({ baseUrl: errUrl, model: "m" }, () => chatJSON({ messages: [] })).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(LLMError);
    expect((err as LLMError).transient).toBe(true);
    expect((err as LLMError).upstreamStatus).toBe(429);
    expect((err as LLMError).message).not.toContain("secret");

    const badJsonUrl = await fakeServer(() => ({ json: { choices: [{ message: { content: "not json" } }] } }));
    await expect(withModelProvider({ baseUrl: badJsonUrl, model: "m" }, () => chatJSON({ messages: [] }))).rejects.toMatchObject({
      message: MODEL_ERROR.unparseable,
      transient: true,
    });
  });

  it("strips code fences preceded by prose (#34)", () => {
    expect(stripCodeFence('Here are the moments:\n```json\n{"moments":[]}\n```')).toBe('{"moments":[]}');
    expect(stripCodeFence('Sure!\n```\n{"a":1}\n```\nHope this helps.')).toBe('{"a":1}');
    expect(stripCodeFence("{}")).toBe("{}");
  });

  it("retries without response_format on HTTP 400 (#39)", async () => {
    const bodies: Array<Record<string, unknown>> = [];
    const baseUrl = await fakeServer((body) => {
      bodies.push(body);
      if (body.response_format) {
        return { status: 400, json: { error: "response_format json_object is not supported" } };
      }
      return { json: { choices: [{ message: { content: '{"moments":[]}' } }] } };
    });
    const res = await withModelProvider({ baseUrl, model: "local" }, () =>
      chatJSON({ messages: [{ role: "user", content: "hi" }], temperature: 0, maxTokens: 100 }),
    );
    expect(res.parsed).toEqual({ moments: [] });
    expect(bodies).toHaveLength(2);
    expect(bodies[0].response_format).toEqual({ type: "json_object" });
    expect(bodies[1].response_format).toBeUndefined();
  });

  it("retries with max_completion_tokens and without temperature on reasoning model HTTP 400 (#355)", async () => {
    const bodies: Array<Record<string, unknown>> = [];
    const baseUrl = await fakeServer((body) => {
      bodies.push(body);
      if ("max_tokens" in body || "temperature" in body) {
        return { status: 400, json: { error: "Unsupported parameter: 'max_tokens' is not supported with this model. Use 'max_completion_tokens'." } };
      }
      return { json: { choices: [{ message: { content: '{"moments":[]}' } }] } };
    });
    const res = await withModelProvider({ baseUrl, model: "gpt-5-mini" }, () =>
      chatJSON({ messages: [{ role: "user", content: "hi" }], temperature: 0, maxTokens: 4096 }),
    );
    expect(res.parsed).toEqual({ moments: [] });
    expect(bodies).toHaveLength(2);
    expect(bodies[0].max_tokens).toBe(4096);
    expect(bodies[1].max_tokens).toBeUndefined();
    expect(bodies[1].temperature).toBeUndefined();
    expect(bodies[1].max_completion_tokens).toBe(4096);
  });

  it("classifies non-JSON 200 body as unparseable and non-string content as noCompletion (#434)", async () => {
    const htmlUrl = await fakeServer(() => ({ raw: "<html>502 Bad Gateway</html>" }));
    await expect(withModelProvider({ baseUrl: htmlUrl, model: "m" }, () => chatJSON({ messages: [] }))).rejects.toMatchObject({
      message: MODEL_ERROR.unparseable,
      transient: true,
    });

    const arrayContentUrl = await fakeServer(() => ({
      json: { choices: [{ message: { content: [{ type: "text", text: "{}" }] } }] },
    }));
    await expect(withModelProvider({ baseUrl: arrayContentUrl, model: "m" }, () => chatJSON({ messages: [] }))).rejects.toMatchObject({
      message: MODEL_ERROR.noCompletion,
      transient: true,
    });
  });
});
