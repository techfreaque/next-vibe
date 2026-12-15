/**
 * Proof that a stream send whose HTTP response the browser lost was stored.
 *
 * iOS and Android drop the response of a request that is in flight when the
 * user switches apps. The server can still accept the send and answer it
 * (prod a_YdKZQAtIFQSIjI 2026-12-07: handler 200, user message and reply
 * stored, client "Load failed" 41 s later, user sent the text again). The
 * thread's latest messages show whether the server holds this send's user
 * message id: only then is the send treated as sent.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { waitForRequestRetry } from "next-vibe/unified-ui/hooks/call-api";
import { apiClient } from "next-vibe/unified-ui/hooks/store";

import { DefaultFolderId } from "../../../../core/execution-context";
import { useChatStore } from "../../../chat/hooks/store";
import messagesDefinitions from "../../../chat/threads/[threadId]/messages/definition";
import type { AiStreamPostRequestOutput } from "../definition";

/** The just-sent user message sits on the latest page well inside this. */
const ADMISSION_PROOF_PAGE_SIZE = 20;

/**
 * Only a send into a thread the server already holds can be proven: a new
 * thread may not exist (its list read would be a logged 404) and incognito
 * threads are never stored.
 */
export function canProveSendAdmission(
  data: AiStreamPostRequestOutput,
  isThreadPendingCreate: (threadId: string) => boolean,
): boolean {
  return (
    data.operation === "send" &&
    !!data.threadId &&
    !!data.userMessageId &&
    data.rootFolderId !== DefaultFolderId.INCOGNITO &&
    !isThreadPendingCreate(data.threadId)
  );
}

/**
 * A send that only answers pending tool approvals of a stored thread can be
 * sent again safely: the server claims each waiting call atomically and a
 * repeat finds it decided and starts nothing. Android cuts the stream POST
 * when the page goes hidden right after Confirm (2026-12-08: "Failed to
 * fetch" 8.3 s in, the call stayed waiting until a reload showed it so).
 * callApi resends such a send once the page is visible again. Incognito
 * approvals are decided from the sent history, not claimed, so a repeat
 * would run the tool twice: never resent.
 */
export function isResendableApproval(data: AiStreamPostRequestOutput): boolean {
  return (
    data.operation === "send" &&
    !!data.threadId &&
    !!data.toolConfirmations &&
    data.toolConfirmations.length > 0 &&
    data.rootFolderId !== DefaultFolderId.INCOGNITO &&
    !data.attachments?.length &&
    !data.audioInput?.file
  );
}

/** Whether a send the server does not hold may be sent again unchanged. */
export function canResendUnadmittedSend(
  data: AiStreamPostRequestOutput,
  isThreadPendingCreate: (threadId: string) => boolean = (id) =>
    useChatStore.getState().isThreadPendingCreate(id),
): boolean {
  return (
    canProveSendAdmission(data, isThreadPendingCreate) ||
    isResendableIncognitoSend(data)
  );
}

/**
 * Incognito sends are never stored, so no admission proof exists, but the
 * server claims each incognito userMessageId and answers a copy as accepted
 * without a second run: sending the same send again is safe.
 */
export function isResendableIncognitoSend(
  data: AiStreamPostRequestOutput,
): boolean {
  return (
    data.operation === "send" &&
    !!data.threadId &&
    !!data.userMessageId &&
    data.rootFolderId === DefaultFolderId.INCOGNITO
  );
}

/**
 * A send into a stored thread whose upload died on the wire and whose user
 * message the server does NOT hold (admission proof answered "not stored")
 * never started a run. Send it once more with the same userMessageId; the
 * server answers a copy of an already stored id as accepted without a second
 * run. Incognito claims the same id at admission. Wait for the page to be
 * visible and online before resending an upload: Android cut one 5.6 MB POST
 * after the tab went hidden and cut its hidden retry again.
 */
export async function sendWithOneResend<
  R extends { success: boolean; noHttpResponse?: boolean },
>({
  data,
  attempt,
  signal,
  sendPost,
  logger,
  isThreadPendingCreate,
}: {
  data: AiStreamPostRequestOutput;
  attempt: { requestId?: string; lostResponseAdmitted?: boolean };
  signal: AbortSignal;
  sendPost: () => Promise<R>;
  logger: EndpointLogger;
  isThreadPendingCreate?: (threadId: string) => boolean;
}): Promise<R> {
  const startedAt = Date.now();
  const first = await sendPost();
  if (
    first.success ||
    !first.noHttpResponse ||
    attempt.lostResponseAdmitted !== false ||
    signal.aborted ||
    !canResendUnadmittedSend(data, isThreadPendingCreate)
  ) {
    return first;
  }
  if (
    typeof document !== "undefined" &&
    (data.attachments?.length || data.audioInput?.file)
  ) {
    const retry = await waitForRequestRetry(startedAt, signal);
    if (retry.outcome !== "retry" || signal.aborted) {
      return first;
    }
  }
  logger.info("Stream send lost on the wire, sending again once", {
    threadId: data.threadId,
    userMessageId: data.userMessageId,
    firstRequestId: attempt.requestId,
  });
  attempt.lostResponseAdmitted = undefined;
  return sendPost();
}

export async function confirmSendAdmitted({
  data,
  logger,
  user,
  locale,
}: {
  data: AiStreamPostRequestOutput;
  logger: EndpointLogger;
  user: JwtPayloadType;
  locale: CountryLanguage;
}): Promise<boolean> {
  const { threadId, userMessageId } = data;
  if (
    !threadId ||
    !userMessageId ||
    !canProveSendAdmission(data, (id) =>
      useChatStore.getState().isThreadPendingCreate(id),
    )
  ) {
    return false;
  }
  const response = await apiClient.fetch(
    messagesDefinitions.GET,
    logger,
    user,
    { rootFolderId: data.rootFolderId, limit: ADMISSION_PROOF_PAGE_SIZE },
    { threadId },
    locale,
  );
  return (
    response.success &&
    response.data.messages.some((message) => message.id === userMessageId)
  );
}

/** Load the stored turn: the reply may have finished while the page was away. */
export function followAdmittedSend(
  threadId: string,
  rootFolderId: AiStreamPostRequestOutput["rootFolderId"],
  logger: EndpointLogger,
): void {
  void apiClient.refetchEndpoint(messagesDefinitions.GET, logger, {
    urlPathParams: { threadId },
    requestData: { rootFolderId },
  });
}
