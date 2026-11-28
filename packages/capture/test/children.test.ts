import { spawn } from "node:child_process";
import { afterEach, describe, expect, it } from "vitest";
import { atExit, runningChildren, stopAllChildren, trackChild } from "../src/children.js";

describe("children cleanup", () => {
  afterEach(() => {
    stopAllChildren();
  });

  it("tracks running child processes and stops them with stopAllChildren", async () => {
    const child = trackChild(spawn(process.execPath, ["-e", "setTimeout(() => {}, 10000)"], { stdio: "ignore" }));
    expect(runningChildren()).toBeGreaterThanOrEqual(1);

    const exited = new Promise<void>((resolve) => child.once("exit", () => resolve()));
    stopAllChildren();
    await exited;
    expect(runningChildren()).toBe(0);
  });

  it("registers and cancels atExit callbacks", () => {
    let called = false;
    const cancel = atExit(() => {
      called = true;
    });
    cancel();
    expect(called).toBe(false);
  });
});
