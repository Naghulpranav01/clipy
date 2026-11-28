import { chmodSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ffmpegPath, ffprobePath, findExecutable } from "../src/proc.js";
import { FAKE_FFMPEG, FAKE_FFPROBE } from "./fakeTools.js";

describe("proc helpers", () => {
  it("finds executables via explicit paths on any platform", () => {
    expect(findExecutable(FAKE_FFMPEG, "linux")).toBe(FAKE_FFMPEG);
    expect(findExecutable(FAKE_FFMPEG, "win32")).toBe(FAKE_FFMPEG);
    expect(findExecutable(join(tmpdir(), "definitely-missing-bin-xyz"), "win32")).toBeNull();
  });

  it("finds executables on PATH and respects PATHEXT on win32", () => {
    const dir = mkdtempSync(join(tmpdir(), "clipy-proc-test-"));
    const exe = join(dir, "mytool.EXE");
    writeFileSync(exe, "stub");
    chmodSync(exe, 0o755);

    expect(findExecutable("mytool", "win32", { PATH: dir, PATHEXT: ".EXE;.CMD" })).toBe(exe);
    expect(findExecutable("mytool", "win32", { PATH: "", PATHEXT: ".EXE" })).toBeNull();
  });

  it("resolves ffmpegPath and ffprobePath with CLIPY_FFMPEG / CLIPY_FFPROBE overrides", () => {
    expect(ffmpegPath("linux", { CLIPY_FFMPEG: FAKE_FFMPEG, PATH: "" })).toBe(FAKE_FFMPEG);
    expect(ffprobePath("linux", { CLIPY_FFPROBE: FAKE_FFPROBE, PATH: "" })).toBe(FAKE_FFPROBE);
    expect(ffprobePath("linux", { CLIPY_FFMPEG: FAKE_FFMPEG, PATH: "" })).toBe(FAKE_FFPROBE);
  });
});
