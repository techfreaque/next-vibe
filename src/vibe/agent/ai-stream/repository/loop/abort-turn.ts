/** What happens when a turn is stopped or cut off. */

import "server-only";

import { APICallError, type JSONValue } from "ai";
import { hasSomeoneToAsk } from "next-vibe/core/execution-context";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";

import { AiRunOutcome } from "../../run/enum";
import { billCompletedSteps } from "../billing/early-end-charge";
import {
  AbortReason,
  isProviderTimeoutAbort,
  isReplaced,
  isStreamAbort,
  StreamErrorType,
} from "../run-state/constants";
import { wasTakenOver } from "../run-state/turn-record";
import { cutOffPrompt } from "./cut-off-prompt";
import { handOverTurn } from "./hand-over";
import { endLoopNeedsAnswerStep } from "./helpers";
import { absorbProviderCutStep } from "./provider-cut";
import { inFlightGenerationId } from "./provider-request-ids";
import type { StreamLoopState } from "./state";

export function abortReasonAsError(
  reason: JSONValue | Error | undefined,
): Error {
  if (reason instanceof Error) {
    return reason;
  }
  if (reason === undefined || reason === null) {
    return new Error("Stream aborted");
  }
  return new Error(
    typeof reason === "object" ? JSON.stringify(reason) : String(reason),
  );
}

/**
 * Whether the request in flight has written no answer text and no image so
 * far. A run that metered itself (native) is billed for what it measured.
 */
function stepWroteNothing({ p, meter }: StreamLoopState): boolean {
  const { ctx } = p;
  return (
    !meter?.measured() &&
    ctx.stepPricingStartedAt !== undefined &&
    ctx.lastStep?.startedAt !== ctx.stepPricingStartedAt &&
    !ctx.stepHasAnswerText &&
    ctx.stepImageCount === 0
  );
}

/** ONE abort-handler invocation shared by the pump-return and catch paths
 *  (previously duplicated verbatim). Bills finished steps first: every path
 *  that reaches here skipped complete(). */
export async function runAbortHandler(
  state: StreamLoopState,
  error: Error,
): Promise<{ wasHandled: boolean }> {
  if (
    isStreamAbort(error) &&
    error.reason === AbortReason.SERVER_SHUTDOWN &&
    !state.p.ctx.abortHandled &&
    (await handOverTurn(state, error))
  ) {
    return { wasHandled: true };
  }
  const { recordedRunId } = state.p.ctx.dbWriter.engine;
  if (
    recordedRunId &&
    isReplaced(error) &&
    (await wasTakenOver(state.p.threadId, recordedRunId))
  ) {
    // This server was cut off for a while. The answer goes on elsewhere, and
    // whatever is still here is older than what the reader sees.
    state.p.ctx.tokensBilled = true;
    state.p.ctx.abortHandled = true;
    return { wasHandled: true };
  }
  // The tracker can identify a resend before its first chunk. A tracked
  // resend with no ID clears the earlier attempt's cached SDK ID.
  state.p.ctx.activeProviderRequestId = inFlightGenerationId(
    state.p.provider,
    state.p.ctx.stepPricingStartedAt,
    state.p.ctx.activeProviderRequestId,
  );
  if (!state.meter?.measured()) {
    // The SDK reports a step it finished before the abort first (as in
    // billCompletedSteps); only a step still in its tool phase is left.
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 0);
    });
  }
  const alreadyHandled = state.p.ctx.abortHandled;
  const cutOffStepSettled = state.settleFinishedModelCall?.() ?? false;
  const cutWithoutText =
    !alreadyHandled &&
    !cutOffStepSettled &&
    isStreamAbort(error) &&
    error.endedByCaller &&
    stepWroteNothing(state);
  if (cutWithoutText) {
    // Every route that prices its own requests leaves this one out.
    state.p.ctx.unchargedRequests.push({
      reason: "cut-without-text",
      requestId: state.p.ctx.activeProviderRequestId,
      startedAt: state.p.ctx.stepPricingStartedAt,
      finishedAt: Date.now(),
    });
  }
  const completedCharge = await billCompletedSteps(state, error);
  if (state.p.nativeSession && state.p.streamAbortController.signal.aborted) {
    await state.p.ctx.dbWriter.flushAll();
    const park =
      isStreamAbort(error) &&
      (error.reason === AbortReason.TOOL_CONFIRMATION ||
        error.reason === AbortReason.LOOP_STOP ||
        error.reason === AbortReason.REMOTE_TOOL_WAIT);
    await state.p.nativeSession.finalize(
      park ? state.p.ctx.lastParentId : null,
      state.p.logger,
    );
  }
  const { AbortErrorHandler } = await import("../errors/errors");
  const cutOffStepFailedOver = state.cutOffStepFailedOver?.() ?? false;
  const { ctx, toolExecutionContext, threadId, logger, t, user } = state.p;
  if (isStreamAbort(error)) {
    if (isProviderTimeoutAbort(error)) {
      ctx.answerOutcome = AiRunOutcome.STOPPED_BY_PROVIDER;
    } else if (
      error.reason === AbortReason.LOOP_STOP &&
      (ctx.sdkLastStepWroteAnswer || ctx.consumerEndLoop.hasCompletedAnswer())
    ) {
      ctx.answerOutcome = AiRunOutcome.ANSWERED;
    }
  }
  // endLoop intentionally stops inference at a settled tool boundary. If the
  // model still owes a reply, expose that boundary without restarting or
  // rebilling the completed work. Background calls keep their endLoop result.
  if (
    !alreadyHandled &&
    isStreamAbort(error) &&
    error.reason === AbortReason.LOOP_STOP &&
    ctx.sdkLastStepCalledTools &&
    // The same step wrote the answer and ended the loop (T-216: answer text
    // plus a memory write): nothing is owed, so no Continue notice.
    !ctx.sdkLastStepWroteAnswer &&
    ctx.pendingToolMessages.size === 0 &&
    ctx.lastParentId &&
    endLoopNeedsAnswerStep(toolExecutionContext) &&
    hasSomeoneToAsk(toolExecutionContext)
  ) {
    const content = t("info.turnEndedAfterTools");
    await ctx.dbWriter
      .emitErrorMessage({
        threadId,
        errorType: StreamErrorType.TURN_ENDED_AFTER_TOOLS,
        error: fail({
          message: content,
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        content,
        parentId: ctx.lastParentId,
        sequenceId: ctx.lastSequenceId,
        user,
      })
      .catch((failure: Error) => {
        logger.error("[AI Stream] Failed to save endLoop notice", {
          threadId,
          streamRunId: ctx.streamRunId,
          errorType: failure.name,
        });
      });
  }
  // The handler closes the message it saves the cut answer in.
  const cutMessageId =
    ctx.currentAssistantMessageId ?? ctx.lastAssistantMessageId;
  const result = await AbortErrorHandler.handleAbortError({
    error,
    ctx: state.p.ctx,
    completedCharge,
    openUncensoredSettled: Boolean(await state.takeWireCharge?.()),
    cutOffStepFailedOver,
    cutOffStepSettled,
    cutWithoutText,
    measuredUsage: state.meter?.measured() ?? undefined,
    logger: state.p.logger,
    threadId: state.p.threadId,
    isIncognito: state.p.isIncognito,
    userId: state.p.userId,
    model: state.p.model,
    modelConfig: state.p.modelConfig,
    user: state.p.user,
    t: state.p.t,
  });
  // The provider cut the step in flight: it stalled or never sent a first
  // token (our provider timeout), or its response body failed mid-stream
  // (thrown as an APICallError on the 2xx response). The handler billed
  // nothing for it; the request is absorbed provider cost. A user stop or a
  // client disconnect, a retry and an edit are billed in the handler for the
  // text the step wrote; a step without any is absorbed here too.
  const providerCut = isStreamAbort(error)
    ? isProviderTimeoutAbort(error)
    : !result.wasHandled && isResponseBodyFailure(error);
  if (
    (providerCut ||
      (cutWithoutText &&
        (ctx.stepStreamedOutputChars > 0 ||
          ctx.activeProviderRequestId !== null))) &&
    !alreadyHandled &&
    !cutOffStepSettled &&
    !cutOffStepFailedOver &&
    state.p.ctx.stepPricingStartedAt !== undefined
  ) {
    absorbProviderCutStep(
      state.p.modelConfig,
      {
        cause: cutWithoutText
          ? "cut-without-text"
          : isStreamAbort(error)
            ? "provider-timeout"
            : "stream-failed",
        inputTokens: 0,
        outputTokens: 0,
        reportedCostUsd: null,
        streamedOutputChars: Math.max(
          ctx.stepStreamedOutputChars,
          ctx.currentAssistantContent.length - ctx.resumedChars,
        ),
        // The turn's first request has no finished step to size it by.
        promptTokensEstimate:
          ctx.lastStepInputTokens ||
          cutOffPrompt(ctx.estimatedInputTokens, ctx.measuredPrompt).cost
            .inputTokens,
        providerRequestId: ctx.activeProviderRequestId,
        afterAttemptRecorded:
          cutWithoutText && "generationAttempts" in state.p.provider
            ? state.p.provider.generationAttempts.flush()
            : undefined,
        startedAt: ctx.stepPricingStartedAt,
        threadId: state.p.threadId,
        messageId: cutMessageId,
      },
      state.p.logger,
    );
  }
  return result;
}

/** The provider's 2xx response body failed mid-stream (AI SDK rethrows it). */
function isResponseBodyFailure(error: Error): boolean {
  return (
    APICallError.isInstance(error) &&
    error.statusCode !== undefined &&
    error.statusCode >= 200 &&
    error.statusCode < 300
  );
}
