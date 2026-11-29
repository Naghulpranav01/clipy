/** Deepgram pre-recorded `/v1/listen`, with utterances for segment boundaries. */
import { z } from "zod";
import { readFile } from "node:fs/promises";
import { joinUrl, ProviderError, requestJson } from "./http.js";
import { groupWordsIntoSegments, toTimeline, wordJoinerForLanguage, type RelativeSegment, type TimedWord } from "../chunking.js";
import type { AudioInput, EngineOutput } from "./common.js";

export const DEEPGRAM_BASE_URL = "https://api.deepgram.com";
export const DEEPGRAM_DEFAULT_MODEL = "nova-3";

const Word = z.object({ start: z.number(), end: z.number(), word: z.string(), punctuated_word: z.string().optional() }).passthrough();
const Answer = z.object({
  results: z
    .object({
      utterances: z.array(z.object({ start: z.number(), end: z.number(), transcript: z.string() }).passthrough()).nullish(),
      channels: z
        .array(
          z
            .object({
              detected_language: z.string().optional(),
              alternatives: z.array(z.object({ transcript: z.string().optional(), words: z.array(Word).optional() }).passthrough()).optional(),
            })
            .passthrough(),
        )
        .optional(),
    })
    .passthrough(),
});

export async function transcribeDeepgram(
  input: AudioInput,
  config: { apiKey: string; model?: string; baseUrl?: string; language?: string },
): Promise<EngineOutput> {
  const provider = "deepgram";
  const model = config.model || DEEPGRAM_DEFAULT_MODEL;
  const params = new URLSearchParams({
    model,
    smart_format: "true",
    punctuate: "true",
    utterances: "true",
  });
  if (config.language) params.set("language", config.language);
  else params.set("detect_language", "true");
  const url = `${joinUrl(config.baseUrl || DEEPGRAM_BASE_URL, "v1/listen")}?${params}`;
  const audio = await readFile(input.wavPath);
  const raw = await requestJson(
    provider,
    url,
    { method: "POST", headers: { Authorization: `Token ${config.apiKey}`, "Content-Type": "audio/wav" }, body: new Uint8Array(audio) },
    input.signal,
  );
  const parsed = Answer.safeParse(raw);
  if (!parsed.success) throw new ProviderError(provider, 200, "unexpected answer shape");
  const channel = parsed.data.results.channels?.[0];
  const rawWords: TimedWord[] = (channel?.alternatives?.[0]?.words ?? []).map((w) => ({
    start: w.start,
    end: w.end,
    text: w.punctuated_word ?? w.word,
  }));
  let segments: RelativeSegment[];
  const utterances = parsed.data.results.utterances;
  if (utterances && utterances.length > 0) {
    segments = utterances.map((u) => {
      const segWords = rawWords.filter((w) => w.start >= u.start - 0.02 && w.end <= u.end + 0.02);
      return segWords.length > 0
        ? { start: u.start, end: u.end, text: u.transcript, words: segWords }
        : { start: u.start, end: u.end, text: u.transcript };
    });
  } else {
    const joiner = wordJoinerForLanguage(channel?.detected_language ?? config.language);
    segments = groupWordsIntoSegments(rawWords, joiner);
  }
  input.onProgress?.(1);
  return {
    segments: toTimeline(segments, input.info.durationSec),
    language: channel?.detected_language ?? config.language,
    engine: `deepgram:${model}`,
    gaps: [],
  };
}
