import { expect, it } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EmitResult } from "next-vibe/realtime/core/structured-events";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";

import { ChatModelId } from "../../../models";

it("closes an open message without text and leaves a finished answer alone", async () => {
  const stream = await import("../../run-state/stream");
  const sent: string[] = [];
  const ctx = new stream.ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: null,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: true,
    logger: createEndpointLogger(false, "en-US"),
    creditsT: creditsScopedTranslation.scopedT("en-US").t,
    locale: "en-US",
    wsEmit: (name, payload): EmitResult => {
      const data = payload?.responseData;
      const message =
        data && "messages" in data ? data.messages?.[0] : undefined;
      sent.push(
        name === "content-done" && message && "content" in message
          ? `${name} ${message.content}`
          : name,
      );
      return { delivered: true, relayed: false, dropped: false };
    },
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  const messageId = crypto.randomUUID();
  const close = (content: string): void =>
    ctx.dbWriter.emitContentDoneRaw({
      messageId,
      content,
      totalTokens: null,
      finishReason: "stopped",
    });
  const open = (): Promise<void> =>
    ctx.dbWriter.emitMessageCreated({
      messageId,
      threadId: crypto.randomUUID(),
      content: "The whole answer",
      parentId: null,
      userId: undefined,
      model: ChatModelId.GLM_5_3_UNCENSORED,
      skill: "default",
      sequenceId: null,
    });

  await open();
  await ctx.dbWriter.emitContentDone({
    messageId,
    content: "The whole answer",
    finishReason: null,
    totalTokens: null,
    promptTokens: null,
    completionTokens: null,
  });
  // Stop while a tool still runs after the answer: nothing is left to write.
  close("");
  expect(sent).toEqual(["message-created", "content-done The whole answer"]);

  // An attempt that was thrown away is still open: it closes without text.
  sent.length = 0;
  await open();
  close("");
  close("Half an answer");
  expect(sent).toEqual([
    "message-created",
    "content-done ",
    "content-done Half an answer",
  ]);
});
