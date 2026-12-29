/**
 * A new assistant message's first content (a turn's opening <think>) travels
 * WITH message-created. Sent as its own content-delta it could miss the
 * client's item while every later reasoning delta landed, and the chat showed
 * the model's reasoning as its answer (T-101, 2026-12-12).
 */

import { expect, it, mock } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { EmitResult } from "next-vibe/realtime/core/structured-events";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";

import { ChatModelId } from "../../../models";

const logger: EndpointLogger = {
  isDebugEnabled: false,
  error: mock<EndpointLogger["error"]>(() => undefined),
  debug: () => undefined,
  info: () => undefined,
  warn: () => undefined,
  vibe: () => undefined,
};

it("sends the opening <think> inside message-created, never as a separate delta", async () => {
  const stream = await import("../../run-state/stream");
  const events: { name: string; content: string | null | undefined }[] = [];
  const ctx = new stream.ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: null,
    initialAssistantMessageId: crypto.randomUUID(),
    // Incognito: no DB write, only the wire.
    isIncognito: true,
    logger,
    creditsT: creditsScopedTranslation.scopedT("en-US").t,
    locale: "en-US",
    wsEmit: (name, payload): EmitResult => {
      const data = payload?.responseData;
      const message =
        data && "messages" in data ? data.messages?.[0] : undefined;
      events.push({
        name,
        content:
          message && "content" in message && typeof message.content === "string"
            ? message.content
            : undefined,
      });
      return { delivered: true, relayed: false, dropped: false };
    },
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  const onEmitted = mock(() => undefined);

  await ctx.dbWriter.emitMessageCreated({
    messageId: crypto.randomUUID(),
    threadId: crypto.randomUUID(),
    content: "<think>",
    parentId: null,
    userId: undefined,
    model: ChatModelId.GLM_5_3_UNCENSORED,
    skill: "default",
    sequenceId: null,
    onEmitted,
  });

  expect(events).toEqual([{ name: "message-created", content: "<think>" }]);
  expect(onEmitted).toHaveBeenCalledTimes(1);
});

it("tells pages where each delta starts, also after a replaced attempt", async () => {
  const stream = await import("../../run-state/stream");
  const offsets: (number | undefined)[] = [];
  const ctx = new stream.ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: null,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: true,
    logger,
    creditsT: creditsScopedTranslation.scopedT("en-US").t,
    locale: "en-US",
    wsEmit: (name, payload): EmitResult => {
      if (name === "content-delta") {
        const position = payload?.payload;
        offsets.push(
          position && "offset" in position && typeof position.offset === "number"
            ? position.offset
            : undefined,
        );
      }
      return { delivered: true, relayed: false, dropped: false };
    },
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  const messageId = crypto.randomUUID();
  await ctx.dbWriter.emitMessageCreated({
    messageId,
    threadId: crypto.randomUUID(),
    content: "<think>",
    parentId: null,
    userId: undefined,
    model: ChatModelId.GLM_5_3_UNCENSORED,
    skill: "default",
    sequenceId: null,
  });
  ctx.dbWriter.emitDeltaAndSchedule(messageId, "plan", "<think>plan");
  ctx.dbWriter.emitClosingDelta(messageId, "</think>");
  ctx.dbWriter.emitContentReplaced(messageId, "New");
  ctx.dbWriter.emitDelta(messageId, " text");
  ctx.dbWriter.emitDelta(messageId, "!");
  expect(offsets).toEqual([7, 11, 3, 8]);
});
