/** Requests no client of ours sends: refused before anything is reserved. */

import "server-only";

import type { ErrorResponseType } from "next-vibe/core/route/response.schema";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { foreignScriptRejectionOutcome } from "next-vibe/logger/http-refusal";
import {
  httpCallerForLogger,
  httpValidationEvidence,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";

import type { AiStreamPostRequestOutput } from "../../stream/definition";
import type { AiStreamSetupParams } from "./setup";

export function refuseBadRequest(
  { aiStreamT, logger }: AiStreamSetupParams,
  data: AiStreamPostRequestOutput,
  isIncognito: boolean,
): ErrorResponseType | null {
  // Server threads read their history from the database; only incognito
  // chats carry it in the request. The real client never sends it for a
  // server thread, so this is a crafted request (prod 2026-12-03: one
  // signed-in prober; prod 2026-12-23 RhuI3j_kBPgynDwY: 23 scripted POSTs).
  // Answer it as a typed 400 instead of a thrown 500; foreign scripts are
  // counted via foreignScriptRejectionOutcome while real clients keep warn.
  if (!isIncognito && (data.messageHistory?.length ?? 0) > 0) {
    const scriptedOutcome = foreignScriptRejectionOutcome(
      httpCallerForLogger(logger),
    );
    const metadata = {
      operation: data.operation,
      rootFolderId: data.rootFolderId,
      refusalDetail: {
        messageHistoryLength: data.messageHistory?.length ?? 0,
      },
      ...httpValidationEvidence(logger),
    };
    if (scriptedOutcome === null) {
      logger.warn(
        "[Setup] Message history refused for a server thread",
        metadata,
      );
    } else {
      logger.info(scriptedOutcome, {
        reason: "[Setup] Message history refused for a server thread",
        ...metadata,
      });
    }
    return withRouteFailureSource(
      fail({
        message: aiStreamT("route.errors.invalidRequestData", {
          issue: "messageHistory",
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      }),
      "handler-result",
      "stream-history-for-server-thread",
    );
  }

  // Intake has already normalized the operation. Refuse missing message ids
  // before reserving credits, transcribing audio, or creating a thread.
  if (
    !data.userMessageId &&
    data.operation !== "answer-as-ai" &&
    data.operation !== "wakeup-resume" &&
    !data.toolConfirmations?.length
  ) {
    // A caller input error: the typed validation refusal is the answer, and
    // the HTTP layer records the refused request for every caller (prod
    // ixGkZN_xLnLwHnBR 2026-12-19 23:52: an error-level server row for a
    // script's ai-stream POST with userMessageId null).
    return fail({
      message: aiStreamT("route.errors.invalidRequestData", {
        issue: "userMessageId is required",
      }),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  return null;
}
