import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  clampPoint,
  handleCursor,
  isUsableSelection,
  moveRect,
  rectFromPoints,
  resizeRect,
  roundRect,
} from "./areaSelectGeometry.ts";
import { flareOpacity, isTrailBreak, splitTrail, trailSplitDistance } from "./flareTrail.ts";
import { findTranscriptMatches, groupTranscriptLines } from "./transcriptLines.ts";

describe("areaSelectGeometry (#30)", () => {
  const bounds = { width: 1000, height: 800 };

  it("clamps points, builds rects, and checks usability", () => {
    assert.deepEqual(clampPoint({ x: -10, y: 900 }, bounds), { x: 0, y: 800 });
    const r = rectFromPoints({ x: 200, y: 300 }, { x: 100, y: 150 });
    assert.deepEqual(r, { x: 100, y: 150, width: 100, height: 150 });
    assert.equal(isUsableSelection(r), true);
    assert.equal(isUsableSelection({ x: 0, y: 0, width: 5, height: 20 }), false);
  });

  it("moves and resizes rects within bounds without inverting", () => {
    const moved = moveRect({ x: 900, y: 700, width: 100, height: 100 }, { x: 50, y: 50 }, bounds);
    assert.deepEqual(moved, { x: 900, y: 700, width: 100, height: 100 });

    const resized = resizeRect({ x: 100, y: 100, width: 50, height: 50 }, "nw", { x: 100, y: 100 }, bounds);
    assert.deepEqual(resized, { x: 142, y: 142, width: 8, height: 8 });
    assert.deepEqual(roundRect({ x: 1.4, y: 2.6, width: 10.5, height: 20.1 }), { x: 1, y: 3, width: 11, height: 20 });
    assert.equal(handleCursor("nw"), "nwse-resize");
  });
});

describe("flareTrail (#30)", () => {
  it("computes opacity and splits trails on time gaps, breaks, or viewport hops", () => {
    assert.equal(flareOpacity(1000, 500), 1);
    assert.equal(flareOpacity(3000, 0), 0);
    const dist = trailSplitDistance(1920, 1080);
    assert.equal(dist, 960);

    const pts = [
      { x: 10, y: 10, t: 0 },
      { x: 20, y: 20, t: 16 },
      { x: 30, y: 30, t: 200 },
      { x: 40, y: 40, t: 216, breakBefore: true },
    ];
    assert.equal(isTrailBreak(pts[0], pts[1], dist), false);
    assert.equal(isTrailBreak(pts[1], pts[2], dist), true);
    assert.equal(splitTrail(pts, dist).length, 3);
  });
});

describe("transcriptLines (#30)", () => {
  it("groups word tokens into lines, handles CJK without spaces, and searches accent-insensitively", () => {
    const lines = groupTranscriptLines([
      { startMs: 0, endMs: 200, text: "Hello" },
      { startMs: 250, endMs: 500, text: "world." },
      { startMs: 600, endMs: 800, text: "Café" },
      { startMs: 2000, endMs: 2400, text: "你" },
      { startMs: 2450, endMs: 2700, text: "好" },
    ]);
    assert.deepEqual(lines, [
      { startMs: 0, endMs: 500, text: "Hello world." },
      { startMs: 600, endMs: 800, text: "Café" },
      { startMs: 2000, endMs: 2700, text: "你好" },
    ]);
    assert.deepEqual(findTranscriptMatches(lines, "cafe"), [1]);
  });
});
