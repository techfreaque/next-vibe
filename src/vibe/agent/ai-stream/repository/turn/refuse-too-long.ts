/** Ends a turn whose prompt no longer fits the model, before anything is paid. */

import "server-only";

import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";

import type { getEnvAvailability } from "../../../availability/env-availability";
import { estimateModelMessageTokens } from "../billing/token-estimator";
import {
  buildContextRefusal,
  contextRefusalLogEntry,
  largestAttachedFile,
} from "../context/context-refusal";
import type {
  planContextTruncation,
  shouldTriggerCompacting,
  tokenCalibrationForModel,
} from "../context/token-budget";
import { StreamErrorType } from "../run-state/constants";
import type { ToolExecutionContextImpl } from "../run-state/stream";
import type { Turn } from "./turn";

export async function refuseTooLong({
  turn,
  ctx,
  compactingCheck,
  contextEstimate,
  currentUserCannotFit,
  latestUserFarOverBudget,
  latestUserTokens,
  messagesBeforeTruncation,
  reservedOutputTokens,
  streamAvailability,
  tokenCalibration,
  truncation,
}: {
  turn: Turn;
  ctx: ToolExecutionContextImpl;
  compactingCheck: Awaited<ReturnType<typeof shouldTriggerCompacting>>;
  contextEstimate: number;
  currentUserCannotFit: boolean;
  latestUserFarOverBudget: boolean;
  latestUserTokens: number;
  messagesBeforeTruncation: number;
  reservedOutputTokens: number;
  streamAvailability: Awaited<ReturnType<typeof getEnvAvailability>>;
  tokenCalibration: ReturnType<typeof tokenCalibrationForModel>;
  truncation: Awaited<ReturnType<typeof planContextTruncation>>;
}): Promise<void> {
  const { data, outcome } = turn;
  const { locale, logger, user } = turn.asked;
  const {
    effectiveContent,
    threadId,
    messages,
    systemPrompt,
    userMessageMetadata,
    modelConfig,
    tools,
  } = turn.ready;

  // Nothing of the user's message is cut: the refusal names the
  // models that can read all of it, or says how to make it fit.
  const contextRefusal = buildContextRefusal({
    promptTokens: contextEstimate,
    reservedOutputTokens,
    current: modelConfig,
    hasAttachments: (userMessageMetadata?.attachments?.length ?? 0) > 0,
    largestFile: largestAttachedFile(messages, (text) =>
      estimateModelMessageTokens(
        [{ role: "user", content: text }],
        tokenCalibration,
      ),
    ),
    user,
    availability: streamAvailability,
    locale,
  });
  const refusalLog = contextRefusalLogEntry(contextRefusal);
  const occurrenceEvidence = {
    model: data.model,
    presentedCause: contextRefusal.causeKey,
    neededTokens: contextRefusal.neededTokens,
    largestAvailableWindow: contextRefusal.largestWindow,
    modelContextWindow: compactingCheck.modelContextWindow,
    latestUserTokens,
    currentUserAttachmentCount: userMessageMetadata?.attachments?.length ?? 0,
    skippedCompactionForProtectedInput:
      compactingCheck.shouldCompact && currentUserCannotFit,
    reservedOutputTokens,
  };
  const refusalEvidence = {
    ...occurrenceEvidence,
    suggestedModelIds: contextRefusal.suggestedModelIds,
    truncation: truncation.report?.detail ?? null,
    estimatedTokens: contextEstimate,
    currentUserTextLength: effectiveContent?.length ?? 0,
    streamFailureEvidence: {
      providerRequestSent: false,
      configuredContextWindow: compactingCheck.modelContextWindow,
      refusalAtTokens:
        compactingCheck.modelContextWindow - reservedOutputTokens,
      systemPromptChars: systemPrompt.length,
      messagesBeforeTruncation,
      offeredToolCount: Object.keys(tools ?? {}).length,
      latestUserFarOverBudget,
    },
    messageCount: messages.length,
  };
  if (refusalLog.level === "info") {
    logger.info(refusalLog.message, refusalEvidence);
  } else {
    logger.warn(refusalLog.message, { ...refusalEvidence, occurrenceEvidence });
  }
  const contextRefusalError = fail({
    message: contextRefusal.message,
    errorType: ErrorResponseTypes.INVALID_REQUEST_ERROR,
  });
  await ctx.dbWriter.emitErrorMessage({
    threadId,
    errorType: StreamErrorType.STREAM_ERROR,
    error: contextRefusalError,
    content: contextRefusal.message,
    parentId: ctx.lastParentId,
    sequenceId: ctx.lastSequenceId,
    user,
    causeKey: contextRefusal.causeKey,
  });
  // Headless callers (ai-run on CLI/MCP, cron, sub-agents) get the
  // same answer as the bubble instead of an empty result.
  outcome.refusal = contextRefusalError;
  ctx.cleanup();
}
