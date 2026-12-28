import { existsSync } from "node:fs";

import { describe, expect, it } from "bun:test";

import {
  nextRendererArgs,
  RENDERER_LISTENERS_PRELOAD,
  RENDERER_PRISM_PRELOAD,
  resolveNextBin,
} from "./next-renderer-command";

describe("nextRendererArgs", () => {
  it("runs Next's CLI file on Bun after initializing listeners and Prism", () => {
    expect(
      nextRendererArgs({
        nextBin: "/app/node_modules/next/dist/bin/next",
        port: 3001,
        loopbackOnly: false,
        profile: false,
      }),
    ).toEqual([
      "--bun",
      "--preload",
      RENDERER_LISTENERS_PRELOAD,
      "--preload",
      RENDERER_PRISM_PRELOAD,
      "/app/node_modules/next/dist/bin/next",
      "start",
      "--port",
      "3001",
    ]);
  });

  it("adds Bun's CPU profiler and the loopback bind when asked", () => {
    const args = nextRendererArgs({
      nextBin: "next",
      port: 3001,
      loopbackOnly: true,
      profile: true,
    });
    expect(args.slice(0, 3)).toEqual(["--bun", "--cpu-prof", "--cpu-prof-dir=.tmp/next-profiles"]);
    expect(args.slice(-2)).toEqual(["--hostname", "127.0.0.1"]);
  });
});

describe("resolveNextBin", () => {
  it("resolves the installed Next CLI and the preload from the app root", () => {
    const bin = resolveNextBin(process.cwd());
    expect(bin.endsWith("node_modules/next/dist/bin/next")).toBe(true);
    expect(existsSync(bin)).toBe(true);
    expect(existsSync(RENDERER_LISTENERS_PRELOAD)).toBe(true);
  });
});
