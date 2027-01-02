import { describe, expect, test } from "bun:test";

import {
  recordRunCodeStart,
  recordRunCodeTurnTiming,
  takeRunCodeTurnTiming,
} from "./turn-timing-evidence";

const call = { threadId: "t", callerToolCallId: "c" };

describe("run_code turn timing", () => {
  test("a call read while its program runs names the time run so far", async () => {
    recordRunCodeStart(call, undefined);
    await Bun.sleep(30);
    const timing = takeRunCodeTurnTiming(call);
    expect(timing?.outcome).toBe("running");
    expect(timing?.codeWallMs).toBeGreaterThanOrEqual(25);
  });

  test("the finished run replaces the start", () => {
    recordRunCodeStart(call, undefined);
    recordRunCodeTurnTiming(call, { codeWallMs: 7, outcome: "finished" });
    expect(takeRunCodeTurnTiming(call)).toEqual({
      codeWallMs: 7,
      outcome: "finished",
    });
  });
});
