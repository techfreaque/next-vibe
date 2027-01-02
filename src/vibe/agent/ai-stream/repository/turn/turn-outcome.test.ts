/**
 * What a caller that waits for the turn gets as its text. A turn that answered,
 * renamed the thread and closed with an empty step (Atlas 2026-12-29) gave
 * ai-run callers an empty text although the chat showed the answer.
 */
import { expect, it } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";

import { ToolExecutionContextImpl } from "../run-state/stream";
import { TurnOutcome } from "./turn-outcome";

const locale = "en-US";
const EMPTY_CLOSE = "<think>Nothing left to do.</think>";

/** Steps as the loop records them: the text shown, then the tools called. */
function textAfter(
  steps: { text?: string; tool?: string }[],
  lastMessage: string,
): string | null {
  const ctx = new ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: null,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: true,
    logger: createEndpointLogger(false, locale),
    creditsT: creditsScopedTranslation.scopedT(locale).t,
    locale,
    wsEmit: (): ReturnType<ToolExecutionContextImpl["wsEmit"]> => ({
      delivered: false,
      relayed: false,
      dropped: true,
    }),
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  for (const { text, tool } of steps) {
    if (text) {
      ctx.answerContent = text;
    }
    if (tool) {
      ctx.consumerEndLoop.recordCall(crypto.randomUUID(), tool, undefined);
    }
    ctx.consumerEndLoop.recordText(Boolean(text));
    ctx.consumerEndLoop.finishStep();
  }
  ctx.dbWriter.lastAssistantMessageId = crypto.randomUUID();
  ctx.dbWriter.lastAssistantContent = lastMessage;
  const outcome = new TurnOutcome(crypto.randomUUID());
  outcome.settle(ctx);
  return outcome.lastAiMessageContent;
}

it("returns the answer when the turn closed with an empty step after it", () => {
  expect(
    textAfter(
      [
        { tool: "cortex-write" },
        { text: "It is saved.", tool: "rename-thread" },
        {},
      ],
      EMPTY_CLOSE,
    ),
  ).toBe("It is saved.");
});

it("does not pass off an introduction as the answer", () => {
  expect(
    textAfter([{ text: "Let me save it.", tool: "cortex-write" }, {}], EMPTY_CLOSE),
  ).toBe(EMPTY_CLOSE);
});

it("keeps the last message when it has text", () => {
  expect(
    textAfter([{ text: "First." }, { text: "Second." }], "Second."),
  ).toBe("Second.");
});

it("prepares no summary once the reply's end started the next turn", () => {
  const outcome = new TurnOutcome(crypto.randomUUID());
  expect(outcome.leavesNextTurnAhead).toBe(false);
  outcome.assistantMessageWritten = true;
  expect(outcome.leavesNextTurnAhead).toBe(true);
  // A message waited behind the reply and its turn runs already.
  outcome.queuedTurnStarted = true;
  expect(outcome.leavesNextTurnAhead).toBe(false);
});
