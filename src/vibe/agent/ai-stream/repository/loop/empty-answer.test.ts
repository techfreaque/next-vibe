/**
 * Empty-answer guards (prod 11-14..16: turns that ended on the silent
 * rename-thread + endLoop before any answer text showed a blank bubble but
 * were billed in full).
 */

import { describe, expect, it } from "bun:test";

import {
  emptyStepAfterTools,
  endLoopNeedsAnswerStep,
  isAnswerHousekeepingCall,
  isThreadRenameCall,
  missingFinalAnswer,
  needsReasoningOnlyAnswerRetry,
  promptOwesNoAnswer,
  stepLeavesToolResultsToAnswer,
} from "./helpers";

describe("isThreadRenameCall", () => {
  it("matches the rename direct, via execute-tool and relayed", () => {
    expect(isThreadRenameCall("rename-thread", undefined)).toBe(true);
    expect(isThreadRenameCall("execute-tool", "rename-thread")).toBe(true);
    expect(isThreadRenameCall("execute-tool", "thea__rename-thread")).toBe(
      true,
    );
  });

  it("leaves every other endLoop tool alone", () => {
    expect(isThreadRenameCall("execute-tool", "generate_image")).toBe(false);
    expect(isThreadRenameCall("execute-tool", undefined)).toBe(false);
    expect(isThreadRenameCall("self-instance-id", undefined)).toBe(false);
  });
});

describe("isAnswerHousekeepingCall", () => {
  it("covers the rename and the tool catalog, direct, wrapped and relayed", () => {
    expect(isAnswerHousekeepingCall("rename-thread", undefined)).toBe(true);
    expect(isAnswerHousekeepingCall("tool-help", undefined)).toBe(true);
    expect(isAnswerHousekeepingCall("execute-tool", "tool-help")).toBe(true);
    expect(isAnswerHousekeepingCall("execute-tool", "thea__tool-help")).toBe(true);
  });

  it("leaves tools that act alone", () => {
    expect(isAnswerHousekeepingCall("fetch-url-content", undefined)).toBe(false);
    expect(isAnswerHousekeepingCall("execute-tool", "generate_image")).toBe(false);
    expect(isAnswerHousekeepingCall("execute-tool", undefined)).toBe(false);
    expect(isAnswerHousekeepingCall("memories-add", undefined)).toBe(false);
  });
});

describe("endLoopNeedsAnswerStep", () => {
  it("applies to interactive turns, not background tasks", () => {
    expect(endLoopNeedsAnswerStep({})).toBe(true);
    expect(endLoopNeedsAnswerStep({ cronTaskId: "task-1" })).toBe(false);
  });
});

// Prod 2026-12-15 (GPT-6.1 Terra on AI/ML API): step 1 wrote text and called
// two tools; the step answering their results ended `stop` with 4 output
// tokens and no text. The user saw only the step-1 text; the turn counted as
// complete.
describe("missing final answer after tool results", () => {
  const step = {
    stepIndex: 2,
    answeredToolResults: true,
    text: "",
    toolCallCount: 0,
    fileCount: 0,
    finishReason: "stop",
    outputTokens: 4,
    apiProvider: "aimlapi",
    providerModel: "openai/gpt-6.1-terra",
  };

  it("records an empty step that answered tool results", () => {
    expect(emptyStepAfterTools(step)).toEqual({
      stepIndex: 2,
      finishReason: "stop",
      outputTokens: 4,
      apiProvider: "aimlapi",
      providerModel: "openai/gpt-6.1-terra",
    });
    // Whitespace and a bare <think> block are no answer either.
    expect(emptyStepAfterTools({ ...step, text: "  \n" })).not.toBeNull();
    expect(
      emptyStepAfterTools({ ...step, text: "<think>done</think>" }),
    ).not.toBeNull();
  });

  it("names the tools whose results the empty step answered (prod 12-18 B_xos_dz)", () => {
    expect(
      emptyStepAfterTools({
        ...step,
        answeredToolNames: ["rename-thread", "memory-add"],
      })?.answeredToolNames,
    ).toEqual(["rename-thread", "memory-add"]);
  });

  it("ignores steps with output and steps that did not follow a tool call", () => {
    expect(emptyStepAfterTools({ ...step, text: "Here it is." })).toBeNull();
    expect(emptyStepAfterTools({ ...step, toolCallCount: 1 })).toBeNull();
    expect(emptyStepAfterTools({ ...step, fileCount: 1 })).toBeNull();
    expect(
      emptyStepAfterTools({ ...step, answeredToolResults: false }),
    ).toBeNull();
  });

  const turn = {
    emptyStep: emptyStepAfterTools(step),
    turnHasAnswerText: true,
    producedMedia: false,
    needsAnswer: true,
  };

  it("flags a turn whose earlier text hid the empty final step", () => {
    expect(missingFinalAnswer(turn)).toBe(true);
  });

  it("leaves other endings to their own handling", () => {
    // Answered by the last step, or no text at all (plain empty answer).
    expect(missingFinalAnswer({ ...turn, emptyStep: null })).toBe(false);
    expect(missingFinalAnswer({ ...turn, turnHasAnswerText: false })).toBe(
      false,
    );
    // Media is the answer; background tasks may end without prose.
    expect(missingFinalAnswer({ ...turn, producedMedia: true })).toBe(false);
    expect(missingFinalAnswer({ ...turn, needsAnswer: false })).toBe(false);
    // Output limit pauses the turn; a content filter shows its own notice.
    for (const finishReason of ["length", "content-filter"]) {
      expect(
        missingFinalAnswer({
          ...turn,
          emptyStep: emptyStepAfterTools({ ...step, finishReason }),
        }),
      ).toBe(false);
    }
  });
});

// Prod 2026-12-15 (Gemini 4 Argon, GPT-6.1 Terra; NanoGPT and AI/ML API
// alike): the step wrote the answer and fired only rename-thread without
// endLoop; the step after it closed with 1-4 tokens and no text. That close is
// legitimate: the answer was already there.
describe("stepLeavesToolResultsToAnswer", () => {
  const step = { toolCallCount: 1, onlyHousekeepingCalls: true, text: "The answer." };

  it("a rename riding the answer text leaves nothing to answer", () => {
    expect(stepLeavesToolResultsToAnswer(step)).toBe(false);
  });

  it("still owes the answer without text or after any other tool", () => {
    expect(stepLeavesToolResultsToAnswer({ ...step, text: "" })).toBe(true);
    expect(stepLeavesToolResultsToAnswer({ ...step, text: " \n" })).toBe(true);
    expect(
      stepLeavesToolResultsToAnswer({ ...step, text: "<think>plan</think>" }),
    ).toBe(true);
    expect(
      stepLeavesToolResultsToAnswer({ ...step, onlyHousekeepingCalls: false }),
    ).toBe(true);
  });

  it("a step without tool calls leaves nothing to answer", () => {
    expect(
      stepLeavesToolResultsToAnswer({
        toolCallCount: 0,
        onlyHousekeepingCalls: false,
        text: "",
      }),
    ).toBe(false);
  });
});

// Prod 2026-12-18 11:02 XWzs9e8mACe9ARgP: the request after answer + rename.
describe("promptOwesNoAnswer", () => {
  const user = { role: "user" as const, content: [{ type: "text" as const, text: "Hi" }] };
  const call = (toolName: string, id: string) => ({
    type: "tool-call" as const,
    toolCallId: id,
    toolName,
    input: { title: "Fixture" },
  });
  const result = (toolName: string, id: string) => ({
    role: "tool" as const,
    content: [
      {
        type: "tool-result" as const,
        toolCallId: id,
        toolName,
        output: { type: "text" as const, value: "ok" },
      },
    ],
  });
  const assistant = (
    text: string,
    calls: ReturnType<typeof call>[],
  ) => ({
    role: "assistant" as const,
    content: [...(text ? [{ type: "text" as const, text }] : []), ...calls],
  });

  it("owes nothing after an answer and renames only", () => {
    expect(
      promptOwesNoAnswer([
        user,
        assistant("The answer.", [call("rename-thread", "r1")]),
        result("rename-thread", "r1"),
      ]),
    ).toBe(true);
    expect(
      promptOwesNoAnswer([
        user,
        assistant("The answer.", [call("rename-thread", "r1")]),
        result("rename-thread", "r1"),
        assistant("", [call("rename-thread", "r2")]),
        result("rename-thread", "r2"),
      ]),
    ).toBe(true);
  });

  // Prod 2026-12-18 14:50 ptDY3XYRJ_OQMmjF: answer + tool-help + rename-thread
  // in one step, then NanoGPT and AI/ML API both closed the next step empty.
  it("owes nothing after an answer with only tool-help and rename calls", () => {
    expect(
      promptOwesNoAnswer([
        user,
        assistant("The answer.", [
          call("tool-help", "h1"),
          call("rename-thread", "r1"),
        ]),
        result("tool-help", "h1"),
        result("rename-thread", "r1"),
      ]),
    ).toBe(true);
    expect(
      promptOwesNoAnswer([
        user,
        assistant("The answer.", [
          call("execute-tool", "h1"),
          call("generate_image", "g1"),
        ]),
        result("execute-tool", "h1"),
        result("generate_image", "g1"),
      ]),
    ).toBe(false);
  });

  it("owes the answer after a lookup, without text, or on a user turn", () => {
    expect(
      promptOwesNoAnswer([
        user,
        assistant("Let me look.", [call("web-search", "s1")]),
        result("web-search", "s1"),
        assistant("", [call("rename-thread", "r1")]),
        result("rename-thread", "r1"),
      ]),
    ).toBe(false);
    expect(
      promptOwesNoAnswer([
        user,
        assistant("", [call("rename-thread", "r1")]),
        result("rename-thread", "r1"),
      ]),
    ).toBe(false);
    expect(promptOwesNoAnswer([user])).toBe(false);
  });
});

// Prod 2026-12-23 (H4g9I5BKynq7WET3 / n2JStfd_lW6WxvB9): Obliteratus on Venice
// stopped with finishReason "stop", reasoning tokens, and 0 content chars.
describe("needsReasoningOnlyAnswerRetry", () => {
  const base = {
    finishReason: "stop",
    finalStepToolCallCount: 0,
    finalStepFileCount: 0,
    finalStepReasoningTokens: 388,
    finalStepReasoningText: "Working through the reply.",
    turnHasAnswerText: false,
    producedMedia: false,
    emptyStepAfterTools: null,
    needsAnswer: true,
    forcedAnswerStepUsed: false,
    hasProviderError: false,
    isNativeSession: false,
    pausedOrStopped: false,
  };

  it("triggers one recovery step for a reasoning-only stop without visible text", () => {
    expect(needsReasoningOnlyAnswerRetry(base)).toBe(true);
    expect(
      needsReasoningOnlyAnswerRetry({
        ...base,
        finalStepReasoningTokens: 0,
        finalStepReasoningText: "Reasoning text only",
      }),
    ).toBe(true);
  });

  it("triggers one recovery step when final step after tool results is empty even without reasoning tokens", () => {
    expect(
      needsReasoningOnlyAnswerRetry({
        ...base,
        finalStepReasoningTokens: 0,
        finalStepReasoningText: undefined,
        turnHasAnswerText: true,
        emptyStepAfterTools: emptyStepAfterTools({
          stepIndex: 5,
          finishReason: "stop",
          text: "",
          toolCallCount: 0,
          fileCount: 0,
          outputTokens: 130,
          apiProvider: "venice-ai",
          providerModel: "obliteratus-kimi-k3-1-pro",
          answeredToolResults: true,
          answeredToolNames: ["run_code"],
        }),
      }),
    ).toBe(true);
  });

  it("does not retry length limits, non-reasoning empties, answered turns, or a second time", () => {
    expect(
      needsReasoningOnlyAnswerRetry({ ...base, finishReason: "length" }),
    ).toBe(false);
    expect(
      needsReasoningOnlyAnswerRetry({
        ...base,
        finalStepReasoningTokens: 0,
        finalStepReasoningText: undefined,
      }),
    ).toBe(false);
    expect(
      needsReasoningOnlyAnswerRetry({ ...base, turnHasAnswerText: true }),
    ).toBe(false);
    expect(
      needsReasoningOnlyAnswerRetry({ ...base, forcedAnswerStepUsed: true }),
    ).toBe(false);
    expect(
      needsReasoningOnlyAnswerRetry({ ...base, hasProviderError: true }),
    ).toBe(false);
    expect(
      needsReasoningOnlyAnswerRetry({ ...base, needsAnswer: false }),
    ).toBe(false);
  });
});
