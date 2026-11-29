#!/usr/bin/env node
/**
 * Example: transcribe a local video or audio file on this machine.
 *
 * Usage:
 *   node examples/transcribe-file.mjs path/to/video.mp4
 *   node examples/transcribe-file.mjs path/to/video.mp4 --none
 */
import { downloadModel, modelStatus, transcribe } from "../packages/transcribe/dist/index.js";

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("-"));
const useNone = args.includes("--none");

if (!file) {
  console.error("Usage: node examples/transcribe-file.mjs <file> [--none]");
  process.exit(2);
}

if (useNone) {
  const result = await transcribe(file, { kind: "none" });
  console.log("Engine:", result.engine);
  console.log("Gaps:", result.gaps);
  process.exit(0);
}

const model = "english-fast";
const status = await modelStatus(model);
if (!status.installed) {
  console.log(`Downloading ${model} (one-time, verified with SHA-256)...`);
  await downloadModel(model, {
    onProgress: ({ fraction }) => {
      process.stdout.write(`\rDownload progress: ${Math.round(fraction * 100)}%`);
    },
  });
  process.stdout.write("\n");
}

const result = await transcribe(
  file,
  { kind: "local", model },
  {
    onProgress: ({ stage, fraction }) => {
      process.stdout.write(`\r[${stage}] ${Math.round(fraction * 100)}%`);
    },
  },
);
process.stdout.write("\n");

for (const seg of result.segments) {
  const start = (seg.startMs / 1000).toFixed(2);
  const end = (seg.endMs / 1000).toFixed(2);
  console.log(`[${start}s - ${end}s] ${seg.text}`);
}
if (result.gaps.length > 0) {
  console.log("Gaps:", result.gaps);
}
