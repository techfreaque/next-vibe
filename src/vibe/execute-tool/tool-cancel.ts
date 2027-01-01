/**
 * The abort reason of one tool call cancelled through its control channel
 * (the user's per-call Stop, or a remote caller that stopped). Shared so tool
 * implementations can tell that cancel from a real transport failure.
 */
import { scopedTranslation as aiStreamTranslation } from "../agent/ai-stream/stream/i18n";
import type { ToolCall } from "../agent/chat/db";
import {
  type CountryLanguage,
  defaultLocaleConfig,
  LanguagesArr,
} from "../core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  failInline,
} from "../core/route/response.schema";

export const TOOL_CANCELLED_REASON = "tool_cancelled";

/**
 * The tool result of a call stopped before it finished. One shape for every
 * path (the control channel's race, tools that catch their own abort), so the
 * model and the tool card read a cancel as a cancel. The control path once
 * returned a bare "Forbidden" 403 here (prod 2026-12-18 2e6715a5: a stopped
 * ai-run sub-agent looked like a permission denial to the calling model).
 */
export function toolCancelledResult(
  locale: CountryLanguage,
): ErrorResponseType {
  const { t } = aiStreamTranslation.scopedT(locale);
  return fail({
    message: t("errors.userDeclinedTool"),
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
}

/** What a model reads about a stopped call whose file is still on its way. */
export const STILL_BEING_MADE =
  "The user pressed Stop, but the provider already had this request and cannot stop it. The file is still being made, costs its normal price and will appear in the chat on this call by itself. Do not order it again and do not say that it was cancelled.";

/** The tool result of such a call, for a turn that goes on without it. */
export function toolStillBeingMadeResult(): ErrorResponseType {
  return failInline({
    message: STILL_BEING_MADE,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
}

export function toolCancelledError(answerReplaced = false): Error {
  return new Error(
    TOOL_CANCELLED_REASON,
    answerReplaced ? { cause: ANSWER_REPLACED } : undefined,
  );
}

/** The caller ended the call because a retry or an edit took its place. */
const ANSWER_REPLACED = "answer-replaced";

/** True when a call was cancelled for an answer that takes its place. */
export function isAnswerReplaced(signal: AbortSignal | undefined): boolean {
  return (
    signal?.aborted === true &&
    signal.reason instanceof Error &&
    signal.reason.message === TOOL_CANCELLED_REASON &&
    signal.reason.cause === ANSWER_REPLACED
  );
}

/** True when `error` is the cancel reason `signal` aborted with. */
export function isToolCallCancelled(
  // eslint-disable-next-line restricted/no-unknown -- a caught value can be anything
  error: unknown,
  signal: AbortSignal | undefined,
): boolean {
  return (
    signal?.aborted === true &&
    error === signal.reason &&
    error instanceof Error &&
    error.message === TOOL_CANCELLED_REASON
  );
}

let stopSentences: ReadonlySet<string> | undefined;

/** The raw strings the AI tool loader returns for a call the stream stopped. */
const STREAM_STOP_MESSAGES: ReadonlySet<string> = new Set([
  "Stream cancelled",
  "User cancelled stream",
  STILL_BEING_MADE,
]);

/**
 * A stored tool error that is a stop, not a failure: the user's Stop (stream
 * or per call), a declined confirmation, or the task watchdog ending the run.
 * These reach the result as the cancel sentence in the locale of whoever
 * stopped it: the turn's, or a connected instance's own for a relayed call.
 */
export function isToolCancellation(error: ErrorResponseType): boolean {
  stopSentences ??= new Set(
    LanguagesArr.flatMap((language) => {
      const { t } = aiStreamTranslation.scopedT(
        `${language}-${defaultLocaleConfig.country}`,
      );
      return [t("errors.userDeclinedTool"), t("info.taskWatchdog")];
    }),
  );
  return (
    STREAM_STOP_MESSAGES.has(error.message) || stopSentences.has(error.message)
  );
}

/**
 * Marks a stored call that was stopped, so the chat can say "stopped" without
 * knowing the cancel sentence of every language. A declined call keeps its own
 * mark: it never ran.
 */
export function withStoppedMark(toolCall: ToolCall): ToolCall {
  return toolCall.error &&
    !toolCall.isDeclined &&
    !toolCall.isStopped &&
    isToolCancellation(toolCall.error)
    ? { ...toolCall, isStopped: true }
    : toolCall;
}
