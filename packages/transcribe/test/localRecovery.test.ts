import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { LOCAL_MODELS } from "../src/models.js";
import { transcribeLocal } from "../src/local.js";
import type { AudioInput } from "../src/providers/common.js";

const dirs: string[] = [];
afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
  delete process.env.CLIPY_FAKE_ENGINE_MODE;
  delete process.env.CLIPY_FAKE_ENGINE_MARKER;
});

function setupFakeModel(): { modelDir: string; wavPath: string } {
  const root = mkdtempSync(join(tmpdir(), "clipy-fake-local-"));
  dirs.push(root);
  const modelDir = join(root, "models");
  const engDir = join(modelDir, "english-fast");
  mkdirSync(engDir, { recursive: true });
  writeFileSync(join(engDir, "model.int8.onnx"), "fake");
  writeFileSync(join(engDir, "tokens.txt"), "a 0\n");
  writeFileSync(join(engDir, ".installed.json"), JSON.stringify({ version: "parakeet-tdt-ctc-110m-en-int8-1" }));
  const wavPath = join(root, "audio.wav");
  const dataBytes = 600 * 16000 * 2;
  const buf = Buffer.alloc(44);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(16000, 24);
  buf.writeUInt32LE(32000, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataBytes, 40);
  writeFileSync(wavPath, buf);
  return { modelDir, wavPath };
}

function fakeInput(wavPath: string, durationSec: number, progress: number[]): AudioInput {
  return {
    wavPath,
    info: { durationSec, sampleRate: 16000, dataOffset: 44, dataBytes: durationSec * 32000 },
    silences: async () => [],
    noSpeech: async () => [],
    onProgress: (f) => progress.push(f),
  };
}

const fakeEngine = fileURLToPath(new URL("./fixtures/fake-engine.cjs", import.meta.url));

describe("local transcription crash recovery (#76)", () => {
  it("recovers when one piece crashes once and keeps progress monotonic", async () => {
    const { modelDir, wavPath } = setupFakeModel();
    const marker = join(modelDir, "crashed-once");
    process.env.CLIPY_FAKE_ENGINE_MODE = "crash-second-once";
    process.env.CLIPY_FAKE_ENGINE_MARKER = marker;
    const progress: number[] = [];
    const out = await transcribeLocal(fakeInput(wavPath, 600, progress), "english-fast", modelDir, fakeEngine);
    expect(out.gaps).toHaveLength(1);
    expect(out.gaps[0].reason).toMatch(/could not transcribe/i);
    expect(out.segments.length).toBeGreaterThan(0);
    for (let i = 1; i < progress.length; i++) {
      expect(progress[i]).toBeGreaterThanOrEqual(progress[i - 1]);
    }
    expect(progress[progress.length - 1]).toBe(1);
  });

  it("rejects when every decode crashes", async () => {
    const { modelDir, wavPath } = setupFakeModel();
    process.env.CLIPY_FAKE_ENGINE_MODE = "crash-all";
    await expect(transcribeLocal(fakeInput(wavPath, 600, []), "english-fast", modelDir, fakeEngine)).rejects.toThrow(
      /failed on every part/i,
    );
  });

  it("rejects clearly when the engine throws while loading", async () => {
    const { modelDir, wavPath } = setupFakeModel();
    process.env.CLIPY_FAKE_ENGINE_MODE = "throw-load";
    await expect(transcribeLocal(fakeInput(wavPath, 60, []), "english-fast", modelDir, fakeEngine)).rejects.toThrow(
      /speech model could not be loaded/i,
    );
  });

  it("tries three children then fails when the engine exits while loading", async () => {
    const { modelDir, wavPath } = setupFakeModel();
    const marker = join(modelDir, "loads.log");
    process.env.CLIPY_FAKE_ENGINE_MODE = "exit-load";
    process.env.CLIPY_FAKE_ENGINE_MARKER = marker;
    await expect(transcribeLocal(fakeInput(wavPath, 600, []), "english-fast", modelDir, fakeEngine)).rejects.toThrow(
      /failed on every part/i,
    );
    const loads = readFileSync(marker, "utf8").trim().split(/\r?\n/);
    expect(loads).toHaveLength(3);
  });
});
