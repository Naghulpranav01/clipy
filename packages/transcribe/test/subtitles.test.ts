import { describe, expect, it } from "vitest";
import { toSrt, toVtt } from "../src/index.js";

describe("subtitle exporters (#110)", () => {
  it("formats empty segments cleanly", () => {
    expect(toSrt([])).toBe("");
    expect(toVtt([])).toBe("WEBVTT\n");
  });

  it("formats SRT and WebVTT with padded millisecond and multi-hour timestamps", () => {
    const segments = [
      { startMs: 0, endMs: 1250, text: "Hello world." },
      { startMs: 3_661_005, endMs: 3_665_090, text: "Over one hour." },
    ];
    expect(toSrt(segments)).toBe(
      "1\n00:00:00,000 --> 00:00:01,250\nHello world.\n\n" +
        "2\n01:01:01,005 --> 01:01:05,090\nOver one hour.\n",
    );
    expect(toVtt(segments)).toBe(
      "WEBVTT\n\n" +
        "00:00:00.000 --> 00:00:01.250\nHello world.\n\n" +
        "01:01:01.005 --> 01:01:05.090\nOver one hour.\n",
    );
  });
});
