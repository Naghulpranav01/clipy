/** Rev.ai async Speech-to-Text: submit audio, poll job status, fetch transcript JSON. */
import { z } from "zod";
import { readFile } from "node:fs/promises";
import { joinUrl, ProviderError, requestJson, sleep } from "./http.js";
import { groupWordsIntoSegments, toTimeline, wordJoinerForLanguage, type TimedWord } from "../chunking.js";
import { isTransientStatus, type AudioInput, type EngineOutput } from "./common.js";

export const REVAI_BASE_URL = "https://api.rev.ai";
const MAX_POLL_FAILURES = 5;

const Job = z
  .object({
    id: z.string(),
    status: z.string(),
    language: z.string().nullish(),
  })
  .passthrough();

const Element = z
  .object({
    type: z.string(),
    value: z.string().optional(),
    ts: z.number().optional(),
    end_ts: z.number().optional(),
  })
  .passthrough();

const Transcript = z
  .object({
    monologues: z.array(z.object({ elements: z.array(Element).optional() }).passthrough()).optional(),
  })
  .passthrough();

export interface RevAILimits {
  pollIntervalMs?: number;
  timeoutMs?: number;
}

export async function transcribeRevAI(
  input: AudioInput,
  config: { apiKey: string; model?: string; baseUrl?: string; language?: string },
  limits: RevAILimits = {},
): Promise<EngineOutput> {
  const provider = "revai";
  const base = config.baseUrl || REVAI_BASE_URL;
  const auth = { Authorization: `Bearer ${config.apiKey}` };
  const pollMs = limits.pollIntervalMs ?? 3000;
  const timeoutMs = limits.timeoutMs ?? 60 * 60 * 1000;

  const audio = await readFile(input.wavPath);
  const form = new FormData();
  form.append("media", new Blob([new Uint8Array(audio)], { type: "audio/wav" }), "audio.wav");
  const options: Record<string, unknown> = {};
  if (config.language) options.language = config.language;
  if (config.model) options.transcriber = config.model;
  if (Object.keys(options).length > 0) form.append("options", JSON.stringify(options));

  const created = Job.safeParse(
    await requestJson(
      provider,
      joinUrl(base, "speechtotext/v1/jobs"),
      { method: "POST", headers: auth, body: form },
      input.signal,
    ),
  );
  if (!created.success) throw new ProviderError(provider, 200, "unexpected answer shape");
  input.onProgress?.(0.2);

  const started = Date.now();
  let job = created.data;
  let pollFailures = 0;
  while (job.status !== "transcribed") {
    if (job.status === "failed") throw new ProviderError(provider, undefined, "the provider reported an error for this audio");
    if (Date.now() - started > timeoutMs) throw new ProviderError(provider, undefined, "timed out waiting for the transcript");
    await sleep(pollMs, input.signal);
    let rawNext: unknown;
    try {
      rawNext = await requestJson(provider, joinUrl(base, `speechtotext/v1/jobs/${encodeURIComponent(job.id)}`), { headers: auth }, input.signal);
      pollFailures = 0;
    } catch (err) {
      if (err instanceof ProviderError && isTransientStatus(err.status) && ++pollFailures < MAX_POLL_FAILURES) {
        continue;
      }
      throw err;
    }
    const next = Job.safeParse(rawNext);
    if (!next.success) throw new ProviderError(provider, 200, "unexpected answer shape");
    job = next.data;
    input.onProgress?.(Math.min(0.95, 0.2 + (Date.now() - started) / Math.max(60_000, input.info.durationSec * 300)));
  }

  const rawTranscript = await requestJson(
    provider,
    joinUrl(base, `speechtotext/v1/jobs/${encodeURIComponent(job.id)}/transcript`),
    { headers: { ...auth, Accept: "application/vnd.rev.transcript.v1.0+json" } },
    input.signal,
  );
  const parsed = Transcript.safeParse(rawTranscript);
  if (!parsed.success) throw new ProviderError(provider, 200, "unexpected answer shape");

  const words: TimedWord[] = [];
  for (const mono of parsed.data.monologues ?? []) {
    for (const el of mono.elements ?? []) {
      if (el.type === "text" && el.value && typeof el.ts === "number" && typeof el.end_ts === "number") {
        words.push({ start: Math.max(0, el.ts), end: Math.max(Math.max(0, el.ts), el.end_ts), text: el.value });
      } else if (el.type === "punct" && el.value && words.length > 0 && !/^\s+$/.test(el.value)) {
        words[words.length - 1] = {
          ...words[words.length - 1],
          text: `${words[words.length - 1].text}${el.value}`,
        };
      }
    }
  }
  const joiner = wordJoinerForLanguage(job.language ?? config.language);
  const segments = groupWordsIntoSegments(words, joiner);
  input.onProgress?.(1);
  return {
    segments: toTimeline(segments, input.info.durationSec),
    language: job.language ?? undefined,
    engine: `revai${config.model ? `:${config.model}` : ""}`,
    gaps: [],
  };
}
