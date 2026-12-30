import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ErrorResponseType } from "next-vibe/core/route/response.schema";
import {
  isToolCallCancelled,
  toolCancelledResult,
} from "next-vibe/execute-tool/tool-cancel";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  AbortReason,
  isStreamAbort,
} from "../../ai-stream/repository/run-state/constants";
import type { MediaRequestReceipt } from "./media-request-trace";

/** Who ended the call, or null when the abort was no confirmed Stop. */
function confirmedStopSource(
  // eslint-disable-next-line restricted/no-unknown -- a caught value can be anything
  error: unknown,
  signal: AbortSignal | undefined,
): string | null {
  if (isToolCallCancelled(error, signal)) {
    return "tool-control";
  }
  if (
    !signal?.aborted ||
    error !== signal.reason ||
    !(error instanceof Error) ||
    !isStreamAbort(error)
  ) {
    return null;
  }
  const stopped =
    error.reason === AbortReason.USER_CANCELLED &&
    (error.cancelSource === "cancel-request" ||
      error.cancelSource === "local-request");
  // The person sent a new message, whose run replaced this one.
  const replaced =
    error.reason === AbortReason.SUPERSEDED &&
    error.cancelSource === "replacement";
  return stopped || replaced ? (error.cancelSource ?? null) : null;
}

/**
 * The tool cancellation for a provider request that a person's Stop or new
 * message ended, counted as an outcome. Null for every other failure, which
 * the provider logs as its error.
 */
export function stoppedMediaCall(params: {
  // eslint-disable-next-line restricted/no-unknown -- a caught value can be anything
  error: unknown;
  signal: AbortSignal | undefined;
  provider: string;
  model: string;
  locale: CountryLanguage;
  logger: EndpointLogger;
  receipt?: MediaRequestReceipt;
}): ErrorResponseType | null {
  const cancelSource = confirmedStopSource(params.error, params.signal);
  if (!cancelSource) {
    return null;
  }
  params.logger.info(OperationalOutcome.MEDIA_USER_CANCELLED, {
    provider: params.provider,
    model: params.model,
    cancelSource,
    ...params.receipt,
  });
  return toolCancelledResult(params.locale);
}
