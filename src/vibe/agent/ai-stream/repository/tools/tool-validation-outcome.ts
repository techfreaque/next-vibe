/** Did the model read why its tool call was refused, and who ended the turn if not. */

import "server-only";

import {
  OperationalOutcome,
  type OperationalOutcomeName,
} from "next-vibe/logger/operational-outcomes";
import type { LoggerMetadata } from "next-vibe/logger/types";

import type { StreamLoopState } from "../loop/state";
import { AbortReason, isStreamAbort } from "../run-state/constants";

/**
 * The loop stopped on a limit the user is shown (the balance could not pay
 * another step, or the user's own per-turn credit or step limit), so the
 * model could not answer the refusal in this turn. It is stored as the tool
 * result and rides the next turn's history.
 * - No next request at all. Prod 6rxeCp + kfk2vz (2026-12-08 13:51,
 *   UncensoredLM image call, 1 step, then "balance cannot pay another step").
 * - The next request carried this refusal and was accepted (2xx), but the
 *   step it started did not finish with an answer before the limit stopped
 *   the turn. Prod fyJT4TRh (2026-12-08 11:11, UncensoredLM generate_image
 *   with unknown style/nsfw keys: one later 2xx request carrying the
 *   refusal, then the balance stop).
 */
export function stoppedAtUserLimit(
  requests: {
    laterProviderRequests: number;
    laterSuccessfulRequestsCarryingReceipt: number;
  },
  turnEnd: {
    aborted: boolean;
    creditBudgetStopped: boolean;
    turnCreditLimit: boolean;
    turnStepLimit: number | null;
  },
): boolean {
  const limitStop =
    turnEnd.creditBudgetStopped ||
    turnEnd.turnCreditLimit ||
    turnEnd.turnStepLimit !== null;
  return (
    limitStop &&
    !turnEnd.aborted &&
    (requests.laterProviderRequests === 0 ||
      requests.laterSuccessfulRequestsCarryingReceipt > 0)
  );
}

/**
 * A model mistake the model read back counts as an outcome; one it never read
 * (the turn ended first, or the request lost it) stays a warning that says
 * which. Returns false when this turn cannot prove delivery.
 */
export function reportOnDelivery(
  state: StreamLoopState,
  receipt: string,
  warning: string,
  metadata: LoggerMetadata,
  outcome: OperationalOutcomeName = OperationalOutcome.MODEL_TOOL_VALIDATION_DELIVERED,
): boolean {
  const { logger, timing, ctx, streamAbortController } = state.p;
  if (!timing) {
    return false;
  }
  timing.reportToolValidation(receipt, (delivered, requests) => {
    if (delivered) {
      logger.info(outcome, metadata);
      return;
    }
    const { signal } = streamAbortController;
    const abortSignalReason =
      signal.reason instanceof Error ? signal.reason : null;
    const turnEnd = {
      aborted: streamAbortController.signal.aborted,
      // Who ended the turn (user stop, tab closed, timeout ...):
      // prod ShKryx 12-09 05:41 had aborted + endLoop and no way to tell a
      // user's stop from our own.
      abortReason:
        abortSignalReason !== null && isStreamAbort(abortSignalReason)
          ? abortSignalReason.reason
          : null,
      creditBudgetStopped: ctx.creditBudgetStopped,
      turnCreditLimit: ctx.reachedTurnCreditLimit !== null,
      turnStepLimit: ctx.reachedTurnStepLimit,
      endLoop: ctx.sdkStopReason === "end-loop",
      sdkStopReason: ctx.sdkStopReason,
      renameRepairsExhausted: ctx.renameRepairsExhausted,
      awaitingConfirmation: ctx.stepHasToolsAwaitingConfirmation,
    };
    if (stoppedAtUserLimit(requests, turnEnd)) {
      logger.info(
        OperationalOutcome.MODEL_TOOL_VALIDATION_TURN_STOPPED,
        metadata,
        {
          refusalOutcome: outcome,
          turnEnd,
        },
      );
      return;
    }
    // A request that carried this exact error was accepted (2xx), then the
    // user stopped the turn or sent a new message before that step finished.
    // Prod EIiTX 12-10 18:00 (GLM empty generate_image input): one later 2xx
    // request carried the correction, abortReason "superseded".
    const endedByUser =
      requests.laterSuccessfulRequestsCarryingReceipt > 0 &&
      turnEnd.aborted &&
      (turnEnd.abortReason === AbortReason.SUPERSEDED ||
        turnEnd.abortReason === AbortReason.USER_CANCELLED);
    if (endedByUser) {
      logger.info(
        OperationalOutcome.MODEL_TOOL_VALIDATION_SENT_USER_ENDED,
        metadata,
        { refusalOutcome: outcome, turnEnd, requests },
      );
      return;
    }
    // The failure itself is already an error row; this is evidence only.
    logger.info(`${warning}: not delivered to the model`, metadata, {
      undeliveredValidation: { ...requests, turnEnd },
    });
  });
  return true;
}
