import type { TranscriptSegment } from "../types.js";

function formatTimestamp(ms: number, decimalSep: "," | "."): string {
  const clamped = Math.max(0, Math.round(ms));
  const hours = Math.floor(clamped / 3_600_000);
  const minutes = Math.floor((clamped % 3_600_000) / 60_000);
  const seconds = Math.floor((clamped % 60_000) / 1000);
  const millis = clamped % 1000;
  return (
    `${String(hours).padStart(2, "0")}:` +
    `${String(minutes).padStart(2, "0")}:` +
    `${String(seconds).padStart(2, "0")}` +
    `${decimalSep}${String(millis).padStart(3, "0")}`
  );
}

/** Format transcript segments as SubRip (`.srt`) subtitles. */
export function toSrt(segments: readonly TranscriptSegment[]): string {
  const cues: string[] = [];
  let index = 1;
  for (const seg of segments) {
    const text = seg.text.trim();
    if (!text) continue;
    const start = formatTimestamp(seg.startMs, ",");
    const end = formatTimestamp(Math.max(seg.endMs, seg.startMs), ",");
    cues.push(`${index}\n${start} --> ${end}\n${text}`);
    index += 1;
  }
  return cues.length > 0 ? `${cues.join("\n\n")}\n` : "";
}

/** Format transcript segments as WebVTT (`.vtt`) subtitles. */
export function toVtt(segments: readonly TranscriptSegment[]): string {
  const cues: string[] = [];
  for (const seg of segments) {
    const text = seg.text.trim();
    if (!text) continue;
    const start = formatTimestamp(seg.startMs, ".");
    const end = formatTimestamp(Math.max(seg.endMs, seg.startMs), ".");
    cues.push(`${start} --> ${end}\n${text}`);
  }
  return cues.length > 0 ? `WEBVTT\n\n${cues.join("\n\n")}\n` : "WEBVTT\n";
}
