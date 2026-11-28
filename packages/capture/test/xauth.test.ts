import { afterEach, describe, expect, it } from "vitest";
import { forgetXAuthority, registerXAuthority, xAuthorityFor, xEnv } from "../src/xauth.js";

describe("xauth helpers", () => {
  afterEach(() => {
    forgetXAuthority(":91");
    forgetXAuthority(":92");
  });

  it("registers, looks up, and forgets Xauthority files by display", () => {
    expect(xAuthorityFor(undefined)).toBeUndefined();
    expect(xAuthorityFor(":91")).toBeUndefined();

    registerXAuthority(":91", "/tmp/clipy-xvfb-1/Xauthority");
    expect(xAuthorityFor(":91")).toBe("/tmp/clipy-xvfb-1/Xauthority");

    forgetXAuthority(":91");
    expect(xAuthorityFor(":91")).toBeUndefined();
  });

  it("injects DISPLAY and XAUTHORITY into env only when registered", () => {
    const base = { PATH: "/usr/bin" };
    expect(xEnv(base, undefined)).toBe(base);
    expect(xEnv(base, ":92")).toEqual({ PATH: "/usr/bin", DISPLAY: ":92" });

    registerXAuthority(":92", "/tmp/clipy-xvfb-2/Xauthority");
    expect(xEnv(base, ":92")).toEqual({
      PATH: "/usr/bin",
      DISPLAY: ":92",
      XAUTHORITY: "/tmp/clipy-xvfb-2/Xauthority",
    });
  });
});
