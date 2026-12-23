/**
 * T-217 (2026-12-23): the silent rename's endLoop rode with acting tool calls
 * (cortex-edit, crop_image) and ended the turn before the model could answer
 * their results or do the work it had announced.
 */

import { describe, expect, it } from "bun:test";

import { renameEndLoopDecision } from "./helpers";

const base = {
  onlyHousekeepingCalls: true,
  turnHasAnswerText: false,
  forcedAnswerStepUsed: false,
  needsAnswer: true,
};

describe("renameEndLoopDecision", () => {
  it("keeps going when the step also called an acting tool", () => {
    expect(
      renameEndLoopDecision({
        ...base,
        onlyHousekeepingCalls: false,
        turnHasAnswerText: true,
      }),
    ).toBe("continue");
  });

  it("asks for one text-only answer when nothing was written yet", () => {
    expect(renameEndLoopDecision(base)).toBe("force-answer");
  });

  it("stops after a rename-only step that follows the written answer", () => {
    expect(renameEndLoopDecision({ ...base, turnHasAnswerText: true })).toBe(
      "stop",
    );
  });

  it("stops after the forced answer step or in a background turn", () => {
    expect(renameEndLoopDecision({ ...base, forcedAnswerStepUsed: true })).toBe(
      "stop",
    );
    expect(renameEndLoopDecision({ ...base, needsAnswer: false })).toBe("stop");
  });
});
