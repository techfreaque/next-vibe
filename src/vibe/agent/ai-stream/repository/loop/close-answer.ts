/** Repairs and saves the final text of an answer. */

import "server-only";

import type { ModelMessage } from "ai";
import { coreEnv } from "next-vibe/core/env";

import { chatMediaNames } from "../../../chat/storage/chat-media-names";
import {
  repairGarbledStorageThreadIdsInText,
  repairMangledStorageUrlsInText,
} from "../../../chat/storage/storage-url";
import { repairMiscopiedFileLinks } from "./answer-file-links";
import type { StreamLoopState } from "./state";

/**
 * Finalize ASSISTANT message at stream end.
 *
 * Closes any open reasoning block, emits CONTENT_DONE SSE, flushes + writes
 * final content to DB, writes token metadata, and returns the saved text.
 * Pass null for token params
 * when usage is not available (e.g. mid-stream tool-loop step finalization).
 */
export async function finalizeAssistant(
  state: StreamLoopState,
  params: {
    currentAssistantMessageId: string;
    currentAssistantContent: string;
    isInReasoningBlock: boolean;
    finishReason: string | null | undefined;
    totalTokens: number | null | undefined;
    promptTokens: number | null | undefined;
    completionTokens: number | null | undefined;
    /** What the model was sent: the file links it could have copied. */
    promptMessages: readonly ModelMessage[];
  },
): Promise<string> {
  const { logger } = state.p;
  const { dbWriter, currentReasoningSignature, currentReasoningRedactedData } =
    state.p.ctx;
  const {
    currentAssistantMessageId,
    isInReasoningBlock,
    finishReason,
    totalTokens,
    promptTokens,
    completionTokens,
  } = params;

  // Models rebuilding a media link from a tool result's bare URL drop the
  // /files segment or garble the thread id: repair exactly those patterns
  // before it is persisted (CONTENT_DONE carries the repaired content to the
  // client too).
  let currentAssistantContent = repairGarbledStorageThreadIdsInText(
    repairMangledStorageUrlsInText(params.currentAssistantContent),
    state.p.threadId,
    coreEnv.NEXT_PUBLIC_APP_URL,
  );

  currentAssistantContent =
    (await chatMediaNames(state.p.toolExecutionContext)?.answerText(
      currentAssistantContent,
    )) ?? currentAssistantContent;

  currentAssistantContent = await repairMiscopiedFileLinks({
    answer: currentAssistantContent,
    promptMessages: params.promptMessages,
    logger,
  });

  // If reasoning block is still open, close it
  if (isInReasoningBlock) {
    const thinkCloseTag = "</think>";
    currentAssistantContent += thinkCloseTag;
    dbWriter.emitClosingDelta(currentAssistantMessageId, thinkCloseTag);
  }

  // Emit CONTENT_DONE + flush + write final content + token metadata to DB
  await dbWriter.emitContentDone({
    messageId: currentAssistantMessageId,
    content: currentAssistantContent,
    finishReason: finishReason ?? null,
    totalTokens: totalTokens ?? null,
    promptTokens: promptTokens ?? null,
    completionTokens: completionTokens ?? null,
    reasoningSignature: currentReasoningSignature ?? undefined,
    reasoningRedactedData: currentReasoningRedactedData ?? undefined,
  });

  logger.debug("[FinalizationHandler] Persisted ASSISTANT message", {
    messageId: currentAssistantMessageId,
    contentLength: currentAssistantContent.length,
  });
  return currentAssistantContent;
}
