import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { chatJSON, currentModelProvider, LLMError, MODEL_ERROR, runWithModelProvider, withModelProvider } from "../src/llm.js";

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
});
