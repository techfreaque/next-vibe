/** Says why a caller that waits gets no answer, and where its chat goes on. */

import "server-only";

import { isProviderRequestFailureLogged } from "../../providers/wire/provider-failure-receipt";
import { findLatestThreadMessage } from "../context/tree-walk";
import { logHeadlessMissingAssistant } from "../run-result";
import { AbortReason, isStreamAbort } from "../run-state/constants";
import type { ToolExecutionContextImpl } from "../run-state/stream";
import type { Turn } from "./turn";

export async function reportMissingAnswer(
  turn: Turn,
  ctx: ToolExecutionContextImpl,
  servedBy: Turn["ready"]["modelConfig"],
): Promise<void> {
  const { data, outcome } = turn;
  const { logger, parentThreadId } = turn.asked;
  const { isIncognito, threadId, aiMessageId, streamAbortController } =
    turn.ready;

  // The pre-generated assistant ID never reached the DB. Find a
  // committed ID for callers that chain follow-up messages.
  const lastCommitted = isIncognito
    ? null
    : await findLatestThreadMessage(threadId);
  if (lastCommitted) {
    outcome.lastAiMessageId = lastCommitted.id;
  }
  const reason =
    streamAbortController.signal.reason instanceof Error
      ? streamAbortController.signal.reason
      : null;
  const streamAbort =
    reason instanceof Error && isStreamAbort(reason) ? reason : null;
  const abortReason = streamAbort?.reason ?? null;
  if (abortReason === AbortReason.TOOL_CONFIRMATION) {
    // The run goes on after a person decided. It owes no answer yet.
    return;
  }
  const providerCause =
    ctx.providerFailureFinishReason === "content-filter"
      ? "provider-content-filter"
      : ctx.lastProviderErrorText || ctx.providerFailureFinishReason
        ? "provider-failure"
        : "no-answer";
  outcome.cancelledBeforeOutput = logHeadlessMissingAssistant(logger, {
    aiMessageId,
    resolvedLastAiMessageId: lastCommitted?.id ?? null,
    threadId,
    missingAssistantCause:
      abortReason ??
      (ctx.dbWriter.threadGoneWrites > 0
        ? "thread-gone"
        : ctx.turnHasAnswerText
          ? "answer-streamed-without-write"
          : providerCause),
    // Why nothing was written: the upstream error part (if any)
    // plus which model/provider produced it, and the caller chain
    // (parentThreadId = the thread whose tool spawned this run).
    providerError: ctx.lastProviderErrorText ?? ctx.providerFailureFinishReason,
    model: data.model,
    apiProvider: servedBy.apiProvider,
    providerModel: servedBy.providerModel,
    isIncognito,
    parentThreadId: parentThreadId ?? null,
    streamFailureEvidence: {
      finishReason: ctx.providerFinishReason,
      aborted: streamAbortController.signal.aborted,
      abortHandled: ctx.abortHandled,
      abortReason,
      cancelSource: streamAbort?.cancelSource,
      ...ctx.toolLoopFailureEvidence(),
      providerRequestIds: [
        ...new Set([...ctx.providerJobIds, ctx.activeProviderRequestId]),
      ].filter((id) => id !== null && /^[a-z0-9_.:-]{1,128}$/i.test(id)),
      answerTextStreamed: ctx.turnHasAnswerText,
      completedSteps: ctx.tokenStepCount,
      threadGoneWrites: ctx.dbWriter.threadGoneWrites,
      creditsDeducted: ctx.dbWriter.totalCreditsDeducted,
      terminalProviderFailure: ctx.providerFailureFinishReason,
      providerFailureRecorded:
        ctx.lastProviderErrorRecorded ||
        isProviderRequestFailureLogged(ctx.activeProviderRequestId),
      recoveredFrom: lastCommitted ? "stored-thread-tip" : null,
      lastWriterParentId: ctx.lastParentId,
      pendingToolCount: ctx.pendingToolMessages.size,
    },
  });
}
