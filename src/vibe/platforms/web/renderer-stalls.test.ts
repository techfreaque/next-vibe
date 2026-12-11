import { afterEach, describe, expect, it } from "bun:test";

import {
  recordRendererTick,
  rendererStallsBetween,
  resetRendererStallsForTests,
} from "./renderer-stalls";

describe("renderer stalls", () => {
  afterEach(() => {
    resetRendererStallsForTests();
  });

  it("ignores ordinary tick jitter", () => {
    expect(recordRendererTick(1_000, 1_250, () => "none")).toBeNull();
    expect(rendererStallsBetween(0, 10_000)).toEqual([]);
  });

  it("records a frozen loop with the work in flight when it came back", () => {
    // prod 12-11 16:14 S1: ~11 s freeze while the first AI stream POST ran
    const stall = recordRendererTick(
      10_000,
      21_200,
      () => "POST vibe/agent/ai-stream/stream handler age=11s",
    );
    expect(stall).toEqual({
      startedAt: 10_000,
      endedAt: 21_200,
      stallMs: 11_100,
      inFlight: "POST vibe/agent/ai-stream/stream handler age=11s",
    });
    // A request that started inside the stall sees it; one after does not.
    expect(rendererStallsBetween(15_000, 30_000)).toHaveLength(1);
    expect(rendererStallsBetween(21_300, 30_000)).toHaveLength(0);
  });

  it("keeps the latest eight stalls", () => {
    for (let i = 0; i < 10; i++) {
      recordRendererTick(i * 10_000, i * 10_000 + 3_000, () => "none");
    }
    const stalls = rendererStallsBetween(0, 1_000_000);
    expect(stalls).toHaveLength(8);
    expect(stalls[0]?.startedAt).toBe(20_000);
  });
});
