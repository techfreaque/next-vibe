/** Tells the person why a turn paused and that it can go on. */

import "server-only";

import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";

import { StreamErrorType } from "../run-state/constants";
import type { StreamLoopState } from "./state";
import {
  formatTurnCredits,
  roundTurnCredits,
  type TurnPause,
} from "./turn-pause";

export async function showPause(
  state: StreamLoopState,
  pausedAt: TurnPause,
): Promise<void> {
  const { ctx, t, threadId, user } = state.p;
  let content: TranslatedKeyType;
  let errorType: StreamErrorType;
  switch (pausedAt.kind) {
    case "steps":
      errorType =
        state.p.maxToolCalls === undefined
          ? StreamErrorType.TURN_STEP_LIMIT
          : StreamErrorType.RUN_STEP_LIMIT;
      content = t(
        errorType === StreamErrorType.RUN_STEP_LIMIT
          ? "info.runStepLimit"
          : "info.turnStepLimit",
        { steps: pausedAt.steps.toString() },
      );
      break;
    case "credits":
      content = t("info.turnCreditLimit", {
        used: formatTurnCredits(pausedAt.used),
        limit: pausedAt.limit.toString(),
      });
      errorType = StreamErrorType.TURN_CREDIT_LIMIT;
      break;
    case "output":
      content = t("info.turnOutputLimit");
      errorType = StreamErrorType.TURN_OUTPUT_LIMIT;
      break;
    case "truncated":
      content = t("info.truncatedToolCall", { tool: pausedAt.toolName });
      errorType = StreamErrorType.TURN_TRUNCATED_TOOL_CALL;
      break;
    case "unavailable":
      content = t("info.unavailableNextStep");
      errorType = StreamErrorType.TURN_NEXT_STEP_UNAVAILABLE;
      break;
  }
  await ctx.dbWriter.emitErrorMessage({
    threadId,
    errorType,
    error: fail({
      message: content,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    }),
    content,
    ...(pausedAt.kind === "steps" ? { turnStepLimit: pausedAt.steps } : {}),
    ...(pausedAt.kind === "credits"
      ? {
          turnCreditLimit: {
            limit: pausedAt.limit,
            used: roundTurnCredits(pausedAt.used),
          },
        }
      : {}),
    parentId:
      pausedAt.kind === "output"
        ? ctx.currentAssistantMessageId
        : ctx.lastParentId,
    sequenceId: ctx.lastSequenceId,
    user,
  });
}
