/** Drops the oldest messages until the prompt fits, or refuses the turn. */

import "server-only";

import { withLogContext } from "next-vibe/logger/with-log-context";

import type { getEnvAvailability } from "../../../availability/env-availability";
import { estimateRequestInputTokens } from "../context/request-input";
import {
  planContextTruncation,
  promptFitsContextWindow,
} from "../context/token-budget";
import type { ToolExecutionContextImpl } from "../run-state/stream";
import type { HistorySize } from "./measure-history";
import { refuseTooLong } from "./refuse-too-long";
import type { Turn } from "./turn";

/** False: the turn is refused, and the person has read why. */
export async function fitContext(
  turn: Turn,
  ctx: ToolExecutionContextImpl,
  size: HistorySize,
  streamAvailability: Awaited<ReturnType<typeof getEnvAvailability>>,
): Promise<boolean> {
  const { timing, data } = turn;
  const { logger } = turn.asked;
  const { threadId, messages, systemPrompt, modelConfig, tools } = turn.ready;
  const {
    compactingCheck,
    continuingExistingTurn,
    currentUserCannotFit,
    latestUserFarOverBudget,
    latestUserTokens,
    reservedOutputTokens,
    tokenCalibration,
  } = size;
  // Hard-truncate safety net: drop oldest non-system messages if we are
  // still over the model's context window (e.g. compacting wasn't enough,
  // or a single message is enormous).
  const messagesBeforeTruncation = messages.length;
  const truncation = await planContextTruncation(
    messages,
    compactingCheck.modelContextWindow,
    systemPrompt,
    tools,
    data.model,
    reservedOutputTokens,
    modelConfig,
    continuingExistingTurn,
  );
  const truncated = truncation.messages;
  if (truncated.length !== messages.length) {
    messages.length = 0;
    messages.push(...truncated);
  }

  // What is left after compaction and truncation (system + the
  // current user turn at least) plus the output the provider reserves
  // does not fit the window: the provider can only reject it, after
  // we paid for the attempt and showed a generic failure (prod
  // 2026-11-27 19:42: a 3.5 MB text attachment to a 32k model;
  // 2026-12-08 01:10: 61,441 Spanish prompt tokens + 4,096 output on
  // a 65,536 window). Refuse before any model call, nothing is
  // charged. The estimate is script-aware and errs on the high side.
  const contextEstimate = await estimateRequestInputTokens({
    messages,
    systemPrompt,
    tools,
    route: modelConfig,
  });
  // Record the estimate with and without route calibration for comparison
  // with the provider's reported prompt tokens.
  timing.recordPromptEstimate({
    tokens: contextEstimate,
    uncalibratedTokens: await estimateRequestInputTokens({
      messages,
      systemPrompt,
      tools,
    }),
  });
  const refuseForContext =
    Boolean(threadId) &&
    !promptFitsContextWindow(
      contextEstimate,
      compactingCheck.modelContextWindow,
      reservedOutputTokens,
    );
  // The truncation outcome is its own row, except when this turn is
  // refused: the refusal row below carries it (one row per event).
  if (truncation.report && !refuseForContext) {
    const truncationLogger = withLogContext(logger, {
      contextWindowStage: "before-provider",
    });
    if (truncation.report.stillOverLimit) {
      truncationLogger.warn(
        truncation.report.message,
        truncation.report.detail,
      );
    } else {
      truncationLogger.info(
        truncation.report.message,
        truncation.report.detail,
      );
    }
  }
  if (threadId && refuseForContext) {
    await refuseTooLong({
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
    });
    return false;
  }
  return true;
}
