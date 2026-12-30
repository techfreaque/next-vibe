import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";

import {
  isContextRefusalCause,
  StreamErrorType,
} from "../../../../../ai-stream/repository/run-state/constants";
import type { ChatMessage } from "../../../../db";
import { ChatMessageRole } from "../../../../enum";

type MessageLink = Pick<ChatMessage, "id" | "role" | "parentId">;

export function findFailedTurnUserMessage(
  message: Pick<ChatMessage, "parentId">,
  group: readonly MessageLink[] | undefined,
  readThread: () => readonly MessageLink[],
): string | null {
  const links = new Map(group?.map((row) => [row.id, row]));
  let cached: Map<string, MessageLink> | undefined;
  let parentId = message.parentId;
  // Only walk the failed branch. A separate branch's newer user turn may be
  // visible in the same thread, especially after a retry.
  for (let hops = 0; parentId && hops < 50; hops++) {
    let parent = links.get(parentId);
    if (!parent) {
      cached ??= new Map(readThread().map((row) => [row.id, row]));
      parent = cached.get(parentId);
    }
    if (!parent) {
      return null;
    }
    if (parent.role === ChatMessageRole.USER) {
      return parent.id;
    }
    parentId = parent.parentId;
  }
  return null;
}

export interface ErrorBubbleLogClassification {
  level: "info" | "warn" | "error";
  message: string;
  /**
   * A report of this failure really exists (an error row from the bubble, the
   * server or the transport). False for refusals that are only counted: the
   * bubble must then not say "reported automatically".
   */
  reported: boolean;
}

export function hasSavedOutputBeforeError(
  message: Pick<ChatMessage, "parentId">,
  group: readonly MessageLink[] | undefined,
  readThread: () => readonly MessageLink[],
): boolean {
  if (!message.parentId) {
    return false;
  }
  // Errors and their tool-result parent can have different sequence IDs.
  const parent =
    group?.find((row) => row.id === message.parentId) ??
    readThread().find((row) => row.id === message.parentId);
  return (
    parent?.role === ChatMessageRole.ASSISTANT ||
    parent?.role === ChatMessageRole.TOOL
  );
}

/** Server-reported connection interruptions and malformed tool calls can be
 * continued even before the first assistant output. */
export function canContinueFromError({
  hasContinuation,
  followsPartialAnswer,
  isLocalOnly,
  streamErrorCause,
}: {
  hasContinuation: boolean;
  followsPartialAnswer: boolean;
  isLocalOnly: boolean;
  streamErrorCause: string | null | undefined;
}): boolean {
  return (
    hasContinuation &&
    (followsPartialAnswer ||
      (!isLocalOnly &&
        (streamErrorCause === "errors.malformedToolCall" ||
          streamErrorCause === "errors.upstreamConnectionClosed")))
  );
}

/**
 * Determine how an ErrorMessageBubble presentation should be logged.
 *
 * - Credit refusals render as `OutOfCreditsCard` (logged at `info`).
 * - Server-persisted provider content-filter refusals (`CONTENT_FILTERED`,
 *   `isLocalOnly !== true`) are already logged once server-side with full
 *   provider/model/finish-reason/runId diagnostics (`finalize.ts`), verified
 *   unbilled, and rendered with localized refusal copy plus Retry and
 *   Try-another-model actions: count them as a client operational outcome
 *   instead of opening a duplicate warning row.
 * - Server-persisted pre-call context-window refusals (streamError.cause is a
 *   CONTEXT_REFUSAL_CAUSES id) are logged once server-side ("Refused before
 *   the provider call", tokens needed, window, suggested models), unbilled,
 *   and the bubble names what to do: count them like content-filter refusals.
 * - Any other server-persisted stream error with its server cause
 *   (streamError.cause) was written by the run that failed, which logged it
 *   once with the provider, route, run and message ids (errors.ts: "Stream
 *   error", or the provider failure it ended on, plus "AI stream error bubble
 *   created"). The bubble showing it is the same event: counted, not a second
 *   error row (prod mgGUNQ9DPDvn8fNy 76 rows, iJL9ThUGgrdtXajb,
 *   UHmaxfxkWu11OrUY, HHoRYcnhbG_BoFMo: upstream drop, empty answer, busy
 *   provider, each already an error or provider row on the server).
 * - A setup failure with a server report is counted once per presentation.
 *   An HTTP failure can reuse a previous card, so its request must match.
 *   Only the server writes that report, so it also counts on a card that no
 *   database row holds: an incognito chat, or a chat that failed before it was
 *   created (prod YkOmWHqYZcksq6vy, EcCWX6x_t3TQBz8K).
 * - All other errors stay at `error` (or `warn` for a local-only refusal):
 *   without a server report or cause, no server row is known behind them.
 */
export function classifyErrorBubbleLog({
  errorType,
  isCreditRefusal,
  isLocalOnly,
  isExpectedClientFailure = false,
  isReportedByTransport = false,
  hasClientRequestId = false,
  streamErrorCause = null,
  serverSetupReport,
  clientFailureRequestId,
}: {
  errorType: string | null | undefined;
  isCreditRefusal: boolean;
  isLocalOnly: boolean;
  isExpectedClientFailure?: boolean;
  isReportedByTransport?: boolean;
  hasClientRequestId?: boolean;
  streamErrorCause?: string | null;
  serverSetupReport?: { requestId: string; status: number };
  clientFailureRequestId?: string;
}): ErrorBubbleLogClassification {
  if (isCreditRefusal) {
    return {
      level: "info",
      message: "Chat: Error message bubble shown to user",
      reported: false,
    };
  }
  if (
    errorType === "HTTP_ERROR" &&
    (isExpectedClientFailure ||
      (isLocalOnly && (isReportedByTransport || hasClientRequestId)))
  ) {
    return {
      level: "info",
      message: "Chat: Error message bubble shown to user",
      reported: isReportedByTransport,
    };
  }
  if (
    serverSetupReport &&
    (errorType === "HTTP_ERROR" || clientFailureRequestId !== undefined
      ? clientFailureRequestId === serverSetupReport.requestId
      : errorType === String(serverSetupReport.status))
  ) {
    return {
      level: "info",
      message: OperationalOutcome.SERVER_LOGGED_STREAM_ERROR_BUBBLE_SHOWN,
      reported: true,
    };
  }
  // The server counted it (PROVIDER_ACCOUNT_HOLD_REFUSAL) only while its
  // provider account hold was recorded; the episode itself was logged once
  // at warn by the provider wrapper. A local-only copy has no server proof.
  if (errorType === StreamErrorType.PROVIDER_ACCOUNT_HELD && !isLocalOnly) {
    return {
      level: "info",
      message: OperationalOutcome.PROVIDER_HOLD_BUBBLE_SHOWN,
      reported: true,
    };
  }
  if (isContextRefusalCause(streamErrorCause) && !isLocalOnly) {
    return {
      level: "info",
      message: OperationalOutcome.CONTEXT_REFUSAL_BUBBLE_SHOWN,
      reported: false,
    };
  }
  if (errorType === StreamErrorType.CONTENT_FILTERED) {
    if (!isLocalOnly) {
      return {
        level: "info",
        message: OperationalOutcome.CONTENT_FILTER_BUBBLE_SHOWN,
        reported: false,
      };
    }
    return {
      level: "warn",
      message: "Chat: Error message bubble shown to user",
      reported: true,
    };
  }
  if (
    errorType === StreamErrorType.STREAM_ERROR &&
    !isLocalOnly &&
    typeof streamErrorCause === "string" &&
    streamErrorCause.length > 0
  ) {
    return {
      level: "info",
      message: OperationalOutcome.SERVER_LOGGED_STREAM_ERROR_BUBBLE_SHOWN,
      reported: true,
    };
  }
  return {
    level: "error",
    message: "Chat: Error message bubble shown to user",
    reported: true,
  };
}

/**
 * Resolve the user-facing header/code presentation for an error bubble.
 * Provider content-policy refusals (`CONTENT_FILTERED`) surface their own
 * refusal code and label instead of a generic HTTP 500 external-service crash.
 */
export function resolveErrorBubblePresentation(params: {
  errorType: string | null | undefined;
  structuredErrorCode: number | undefined;
  /** From classifyErrorBubbleLog: a report of this failure really exists. */
  reported: boolean;
}): {
  isContentFiltered: boolean;
  displayErrorCode: string | number | undefined;
  showAutoReported: boolean;
} {
  const isContentFiltered =
    params.errorType === StreamErrorType.CONTENT_FILTERED;
  return {
    isContentFiltered,
    displayErrorCode: isContentFiltered
      ? StreamErrorType.CONTENT_FILTERED
      : params.structuredErrorCode,
    showAutoReported: params.reported && !isContentFiltered,
  };
}
