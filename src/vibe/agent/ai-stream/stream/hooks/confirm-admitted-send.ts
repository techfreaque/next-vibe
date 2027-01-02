/**
 * Proof that a stream send whose HTTP response the browser lost was stored.
 *
 * iOS and Android drop the response of a request that is in flight when the
 * user switches apps. The server can still accept the send and answer it
 * (prod a_YdKZQAtIFQSIjI 2026-12-07: handler 200, user message and reply
 * stored, client "Load failed" 41 s later, user sent the text again). The
 * thread's latest messages show whether the server holds this send's user
 * message id. A server reply received on the thread socket confirms the
 * same parent locally, including for incognito and newly created threads.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { IDEMPOTENT_RETENTION_MS } from "next-vibe/core/route/idempotency/constants";
import type {
  ErrorResponseType,
  ResponseType,
} from "next-vibe/core/route/response.schema";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { toast } from "next-vibe/ui/hooks/use-toast";
import {
  armLostWriteHold,
  type ReportLostWrite,
  settleLostWrite,
} from "next-vibe/unified-ui/hooks/lost-write-report";
import {
  waitForInterruptedWriteRetry,
  waitForRequestRetry,
} from "next-vibe/unified-ui/hooks/request-retry";
import { apiClient } from "next-vibe/unified-ui/hooks/store";

import { DefaultFolderId } from "../../../../core/execution-context";
import { ChatMessageRole } from "../../../chat/enum";
import { useChatStore } from "../../../chat/hooks/store";
import type { MessageGetResponseOutput } from "../../../chat/threads/[threadId]/messages/[messageId]/definition";
import messageDefinition from "../../../chat/threads/[threadId]/messages/[messageId]/definition";
import messagesDefinitions from "../../../chat/threads/[threadId]/messages/definition";
import { getCachedMessages } from "../../../chat/threads/[threadId]/messages/hooks/update-messages";
import { hasAnswerAsAiSendKey, storesUserMessage } from "../constants";
import type { AiStreamPostRequestOutput } from "../definition";
import { scopedTranslation } from "../i18n";
import { readAttachmentsForResend } from "./attachment-full-read";
import { isBackingFileGone } from "./attachment-readability";
import { isLeftToNextPage } from "./kept-message";
import { isServerCopy } from "./store";

/** One chat message (new, regenerated or edited): lost first try and resend. */
export interface SendAttempt {
  requestId?: string;
  lostResponseAdmitted?: boolean;
  /** The server's refusal of this send whose HTTP answer the browser lost. */
  serverRefusal?: ErrorResponseType;
}

/** The just-sent user message sits on the latest page well inside this. */
const ADMISSION_PROOF_PAGE_SIZE = 20;

/**
 * Only an existing stored thread can be checked over HTTP. A new thread
 * may still be missing when the message list request reaches the server.
 */
export function canProveSendAdmission(
  data: AiStreamPostRequestOutput,
  isThreadPendingCreate: (threadId: string) => boolean,
): boolean {
  return (
    storesUserMessage(data.operation) &&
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
    isResendableApproval(data) ||
    isResendableIncognitoSend(data) ||
    isResendableNewThreadSend(data, isThreadPendingCreate) ||
    hasAnswerAsAiSendKey(data)
  );
}

/**
 * The first send of a new stored thread creates the thread. A copy with the
 * same userMessageId is answered as accepted once that message is stored
 * (runAutoQueueBranch "Duplicate send ignored"), and the message id is the
 * row's primary key, so a late first copy never starts a second run. Without
 * the resend the composer came back and the user sent the text again into a
 * second new thread (prod MC8EMYt1tqiS9GYk 12-18 08:09: Android tab hidden
 * 4.6 s into an 854-byte send, the edge received it, the app never did, no
 * thread exists; lostWriteSettledBy "not-resendable").
 */
export function isResendableNewThreadSend(
  data: AiStreamPostRequestOutput,
  isThreadPendingCreate: (threadId: string) => boolean,
): boolean {
  return (
    storesUserMessage(data.operation) &&
    !!data.threadId &&
    !!data.userMessageId &&
    data.rootFolderId !== DefaultFolderId.INCOGNITO &&
    isThreadPendingCreate(data.threadId)
  );
}

/**
 * The server claims each incognito userMessageId and accepts a copy with
 * the same ID without starting a second run.
 */
export function isResendableIncognitoSend(
  data: AiStreamPostRequestOutput,
): boolean {
  return (
    storesUserMessage(data.operation) &&
    !!data.threadId &&
    !!data.userMessageId &&
    data.rootFolderId === DefaultFolderId.INCOGNITO
  );
}

/** A server-confirmed user message or its sequenced child proves admission. */
export function hasCachedAdmission(
  data: Pick<
    AiStreamPostRequestOutput,
    "operation" | "rootFolderId" | "threadId" | "userMessageId"
  >,
  logger: EndpointLogger,
): boolean {
  return (
    storesUserMessage(data.operation) &&
    !!data.threadId &&
    !!data.userMessageId &&
    getCachedMessages(data.threadId, data.rootFolderId, logger).some(
      (message) =>
        !message.metadata?.isLocalOnly &&
        !message.metadata?.isOptimistic &&
        ((message.id === data.userMessageId &&
          message.role === ChatMessageRole.USER &&
          isServerCopy(message)) ||
          (!!message.sequenceId &&
            message.parentId === data.userMessageId &&
            (message.role === ChatMessageRole.ASSISTANT ||
              message.role === ChatMessageRole.TOOL ||
              message.role === ChatMessageRole.ERROR))),
    )
  );
}

/**
 * A send into a stored thread whose upload died on the wire and whose user
 * message the server does NOT hold (admission proof answered "not stored")
 * never started a run. Send it again with the same userMessageId until the
 * server answers: a browser keeps sending over a connection that died
 * unnoticed for a minute and more, so one more copy can get lost as well. The
 * server answers a copy of an already stored id as accepted without a second
 * run. Incognito claims the same id at admission. Wait for the page to be
 * visible and online before resending: suspended browsers interrupt both
 * uploads and text-only POSTs.
 */
export async function sendUntilAnswered<
  R extends {
    success: boolean;
    noHttpResponse?: boolean;
    interruptedWriteResponse?: boolean;
    errorType?: { errorCode?: number };
  },
>({
  data,
  attempt,
  signal,
  sendPost,
  logger,
  isThreadPendingCreate,
  locale,
  onUndelivered,
  givenBack = () => null,
}: {
  data: AiStreamPostRequestOutput;
  attempt: SendAttempt;
  signal: AbortSignal;
  sendPost: () => Promise<R>;
  logger: EndpointLogger;
  isThreadPendingCreate?: (threadId: string) => boolean;
  /** Locale of the notice shown when a picked file cannot be sent. */
  locale?: CountryLanguage;
  /** The send was lost and goes out again: the server does not have it yet. */
  onUndelivered?: () => void;
  /** Once the page gave the message back: writes the one report of that. */
  givenBack?: () => ReportLostWrite | null;
}): Promise<R> {
  // callApi holds the report of a send lost on the wire until this resend
  // settles (lost-write-report.ts): only a loss nothing recovered is an error.
  armLostWriteHold(signal);
  let settled = false;
  let answered = false;
  const settle = (outcome: Parameters<typeof settleLostWrite>[1]): void => {
    settled = true;
    const report = givenBack();
    if (
      report &&
      !outcome.recovered &&
      !answered &&
      !attempt.lostResponseAdmitted &&
      !attempt.serverRefusal
    ) {
      settleLostWrite(signal, {
        recovered: false,
        settledBy: "given-back",
        report,
      });
      return;
    }
    settleLostWrite(
      signal,
      !outcome.recovered &&
        !signal.aborted &&
        isLeftToNextPage(data.userMessageId)
        ? { recovered: false, settledBy: "left-to-next-page" }
        : outcome,
    );
  };
  try {
    const result = await resendUntilAnswered({
      data,
      attempt,
      signal,
      sendPost,
      logger,
      isThreadPendingCreate,
      settle,
      locale,
      onUndelivered,
    });
    answered = result.success;
    return result;
  } finally {
    if (!settled) {
      settle({
        recovered: false,
        settledBy: signal.aborted ? "caller-aborted" : "not-resendable",
      });
    }
  }
}

/** Pause before the second, third and every later copy of a lost send. */
const RESEND_BACKOFF_MS = [2_000, 5_000, 10_000] as const;

function pauseBeforeCopy(copy: number, signal: AbortSignal): Promise<void> {
  const ms = RESEND_BACKOFF_MS[copy - 1] ?? 10_000;
  if (signal.aborted) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const end = (): void => {
      clearTimeout(timer);
      signal.removeEventListener("abort", end);
      resolve();
    };
    const timer = setTimeout(end, ms);
    signal.addEventListener("abort", end, { once: true });
  });
}

/** Read anew: sendPost writes the outcome of each copy into the attempt. */
function wasNotAdmitted(attempt: SendAttempt): boolean {
  return attempt.lostResponseAdmitted === false;
}

async function resendUntilAnswered<
  R extends {
    success: boolean;
    noHttpResponse?: boolean;
    interruptedWriteResponse?: boolean;
    errorType?: { errorCode?: number };
  },
>({
  data,
  attempt,
  signal,
  sendPost,
  logger,
  isThreadPendingCreate,
  settle,
  locale,
  onUndelivered,
}: {
  data: AiStreamPostRequestOutput;
  attempt: SendAttempt;
  signal: AbortSignal;
  sendPost: () => Promise<R>;
  logger: EndpointLogger;
  isThreadPendingCreate?: (threadId: string) => boolean;
  settle: (outcome: Parameters<typeof settleLostWrite>[1]) => void;
  locale?: CountryLanguage;
  onUndelivered?: () => void;
}): Promise<R> {
  const startedAt = Date.now();
  let first = await sendPost();
  // Every copy carries the same message id, and the server takes that id once:
  // copies go out until it answers, the user stops, or the page is gone.
  for (let copy = 0; ; copy++) {
    if (
      first.success ||
      (!first.noHttpResponse && !first.interruptedWriteResponse) ||
      attempt.lostResponseAdmitted !== false ||
      signal.aborted
    ) {
      return first;
    }
    if (hasCachedAdmission(data, logger)) {
      attempt.lostResponseAdmitted = true;
      settle({ recovered: true, settledBy: "send-admitted" });
      return first;
    }
    if (attempt.serverRefusal) {
      // The server answered (e.g. 402 out of credits); a copy gets the same
      // answer. The caller shows the refusal instead of the lost connection.
      settle({ recovered: true, settledBy: "server-answered" });
      return first;
    }
    if (!canResendUnadmittedSend(data, isThreadPendingCreate)) {
      settle({
        recovered: false,
        settledBy: "not-resendable",
        evidence: {
          sendAdmission: {
            operation: data.operation,
            incognito: data.rootFolderId === DefaultFolderId.INCOGNITO,
            hasThreadId: Boolean(data.threadId),
            hasUserMessageId: Boolean(data.userMessageId),
            hasAnswerAsAiSendKey: hasAnswerAsAiSendKey(data),
          },
        },
      });
      return first;
    }
    onUndelivered?.();
    if (copy > 0) {
      await pauseBeforeCopy(copy, signal);
    }
    if (typeof document !== "undefined") {
      const retry = await waitForInterruptedWriteRetry(
        startedAt,
        attempt.requestId,
        signal,
      );
      if (!retry || signal.aborted) {
        settle({
          recovered: false,
          settledBy: signal.aborted ? "caller-aborted" : "resend-not-started",
        });
        return first;
      }
      if (hasCachedAdmission(data, logger)) {
        attempt.lostResponseAdmitted = true;
        settle({ recovered: true, settledBy: "send-admitted" });
        return first;
      }
    }
    // A stored message is recognised by its row for good. Incognito and
    // Answer as AI have only the server's claim, kept this long.
    const replayUntil =
      isResendableIncognitoSend(data) || hasAnswerAsAiSendKey(data)
        ? startedAt + IDEMPOTENT_RETENTION_MS
        : Infinity;
    const claimExpired = (): boolean => {
      if (Date.now() < replayUntil) {
        return false;
      }
      settle({
        recovered: false,
        settledBy: "claim-expired",
        evidence: { sendAgeMs: Date.now() - startedAt },
      });
      return true;
    };
    if (claimExpired()) {
      return first;
    }
    // A picked file the browser cannot read whole fails the resend the same
    // way: name it and let the user select it again instead. Files it reads
    // whole go out again as in-memory copies (readAttachmentsForResend).
    const resendFiles =
      (storesUserMessage(data.operation) || hasAnswerAsAiSendKey(data)) &&
      data.attachments?.length
        ? await readAttachmentsForResend(data.attachments)
        : null;
    if (
      resendFiles?.copies &&
      !signal.aborted &&
      typeof document !== "undefined"
    ) {
      // Reading a picked file can cross another background/freeze cycle.
      // Recheck the page before uploading the in-memory copy.
      const readiness = await waitForRequestRetry(startedAt, signal);
      if (readiness.outcome !== "retry") {
        settle({
          recovered: false,
          settledBy: signal.aborted ? "caller-aborted" : "resend-not-started",
        });
        return first;
      }
    }
    if (signal.aborted) {
      settle({ recovered: false, settledBy: "caller-aborted" });
      return first;
    }
    if (claimExpired()) {
      return first;
    }
    if (resendFiles && hasCachedAdmission(data, logger)) {
      attempt.lostResponseAdmitted = true;
      settle({ recovered: true, settledBy: "send-admitted" });
      return first;
    }
    const unreadable = resendFiles?.failure ?? null;
    if (unreadable) {
      settle({
        recovered: false,
        settledBy: isBackingFileGone(unreadable.errorName)
          ? "attachment-file-gone"
          : "attachment-unreadable",
        evidence: {
          unreadableAttachmentIndex: unreadable.index,
          unreadableAttachmentBytes: unreadable.bytes,
          unreadableAttachmentBytesRead: unreadable.bytesRead,
          unreadableAttachmentErrorName: unreadable.errorName,
          attachmentCount: data.attachments?.length ?? 0,
        },
      });
      if (locale) {
        const { t } = scopedTranslation.scopedT(locale);
        toast({
          description: t("input.attachments.unreadable"),
          variant: "destructive",
        });
      }
      return first;
    }
    logger.info("Stream send lost on the wire, sending again", {
      threadId: data.threadId,
      userMessageId: data.userMessageId,
      lostRequestId: attempt.requestId,
      copy: copy + 1,
    });
    attempt.lostResponseAdmitted = undefined;
    if (resendFiles?.copies) {
      // sendPost sends this same request object.
      data.attachments = resendFiles.copies;
    }
    const second = await sendPost();
    if (
      !signal.aborted &&
      !second.success &&
      (second.noHttpResponse || second.interruptedWriteResponse) &&
      hasCachedAdmission(data, logger)
    ) {
      // The reply can arrive after the replay's HTTP confirmation read finishes.
      // Keep the accepted turn instead of restoring the composer for a third send.
      attempt.lostResponseAdmitted = true;
    }
    const resendAnsweredByServer =
      !signal.aborted &&
      !second.noHttpResponse &&
      !second.interruptedWriteResponse &&
      (second.errorType?.errorCode ?? 500) >= 400 &&
      (second.errorType?.errorCode ?? 500) < 500;
    if (
      !signal.aborted &&
      !second.success &&
      (second.noHttpResponse || second.interruptedWriteResponse) &&
      wasNotAdmitted(attempt) &&
      !attempt.serverRefusal
    ) {
      // Lost again, and the server says it has no such message.
      first = second;
      continue;
    }
    if (second.success || attempt.lostResponseAdmitted) {
      settle({
        recovered: true,
        settledBy: second.success ? "resend-succeeded" : "send-admitted",
      });
    } else if (
      resendAnsweredByServer ||
      (!signal.aborted &&
        (second.noHttpResponse || second.interruptedWriteResponse) &&
        attempt.serverRefusal)
    ) {
      // The resend reached our server and received a clean 4xx refusal (prod
      // p8jkhGbpP2IoS0Ok 12-20 04:40Z: hidden iOS upload cut, resend answered
      // with a server refusal so lostWriteAttempts stayed 1), or a lost resend
      // had its refusal confirmed by the message check.
      settle({ recovered: true, settledBy: "server-answered" });
    } else {
      settle({
        recovered: false,
        settledBy: signal.aborted ? "caller-aborted" : "resend-failed",
        ...(resendFiles?.copies && {
          evidence: {
            resendAttachmentsInMemory: resendFiles.copies.length,
            attachmentCount: data.attachments?.length ?? 0,
          },
        }),
      });
    }
    return second;
  }
}

/**
 * The server's answer to a send it refused, as the message check returns it
 * (send-answer.ts): any 4xx but "not found". A 404 only means not stored; a
 * lost check request (no HTTP response, 5xx) proves nothing.
 */
export function sendRefusalFromCheck(
  response: ResponseType<MessageGetResponseOutput>,
): ErrorResponseType | null {
  if (
    response.success ||
    response.noHttpResponse ||
    response.interruptedWriteResponse ||
    response.errorType.errorCode < 400 ||
    response.errorType.errorCode >= 500 ||
    response.errorType.errorCode === ErrorResponseTypes.NOT_FOUND.errorCode
  ) {
    return null;
  }
  return response;
}

/**
 * Whether the server stores this exact user message. admissionCheck: a
 * missing thread or message is the answer to that question, not a refusal
 * the server logs as a warning. A send the server refused (no credits) is
 * answered with that refusal, passed to onRefusal.
 */
async function readSentMessage({
  data,
  threadId,
  messageId,
  logger,
  user,
  locale,
  onRefusal,
}: {
  data: AiStreamPostRequestOutput;
  threadId: string;
  messageId: string;
  logger: EndpointLogger;
  user: JwtPayloadType;
  locale: CountryLanguage;
  onRefusal?: (refusal: ErrorResponseType) => void;
}): Promise<boolean> {
  const exact = await apiClient.fetch(
    messageDefinition.GET,
    logger,
    user,
    { rootFolderId: data.rootFolderId, admissionCheck: true },
    { threadId, messageId },
    locale,
    { asksAboutLostWrite: true },
  );
  const refusal = sendRefusalFromCheck(exact);
  if (refusal) {
    onRefusal?.(refusal);
  }
  return exact.success;
}

/**
 * The question goes over the line that lost the send, so it can hang as well.
 * It ends as "not confirmed" when the send ends: the person stopped it or
 * gets it back, or its next copy goes out (the server takes an id once).
 */
export function confirmSendAdmitted({
  signal,
  ...check
}: Parameters<typeof askSendAdmitted>[0] & {
  signal?: AbortSignal;
}): Promise<boolean> {
  if (!signal) {
    return askSendAdmitted(check);
  }
  return new Promise((resolve, reject) => {
    const end = (): void => resolve(false);
    signal.addEventListener("abort", end, { once: true });
    if (signal.aborted) {
      end();
    }
    void askSendAdmitted(check)
      .finally(() => signal.removeEventListener("abort", end))
      .then(resolve, reject);
  });
}

async function askSendAdmitted({
  data,
  logger,
  user,
  locale,
  isThreadPendingCreate = (id): boolean =>
    useChatStore.getState().isThreadPendingCreate(id),
  readMessage = readSentMessage,
  onRefusal,
}: {
  data: AiStreamPostRequestOutput;
  logger: EndpointLogger;
  user: JwtPayloadType;
  locale: CountryLanguage;
  isThreadPendingCreate?: (threadId: string) => boolean;
  readMessage?: typeof readSentMessage;
  /**
   * The server refused this send and the browser lost that answer (prod
   * MC8EMYt1tqiS9GYk 12-19: 402 out of credits, the user saw "connection
   * dropped"). The caller shows this refusal instead of the transport error.
   */
  onRefusal?: (refusal: ErrorResponseType) => void;
}): Promise<boolean> {
  const { threadId, userMessageId } = data;
  if (hasCachedAdmission(data, logger)) {
    return true;
  }
  if (hasAnswerAsAiSendKey(data)) {
    if (onRefusal) {
      await readMessage({
        data,
        threadId: data.threadId,
        messageId: data.userMessageId,
        logger,
        user,
        locale,
        onRefusal,
      });
    }
    return false;
  }
  if (!storesUserMessage(data.operation) || !threadId || !userMessageId) {
    return false;
  }
  if (data.rootFolderId === DefaultFolderId.INCOGNITO) {
    // Incognito messages are never stored on the server, so its check can
    // only return the refusal of this send; it never proves admission.
    if (onRefusal) {
      await readMessage({
        data,
        threadId,
        messageId: userMessageId,
        logger,
        user,
        locale,
        onRefusal,
      });
    }
    return hasCachedAdmission(data, logger);
  }
  // A new thread is created by its first send. iOS drops the response of a
  // send the server took while the tab was hidden (prod a_YdKZQAtIFQSIjI
  // 2026-12-18: thread and user message stored 13.7 s after the POST
  // started, "Load failed" at 21.9 s, the user sent the text again into a
  // second new thread). Its exact message answers it: found = stored. Not
  // found = no proof; the send is sent again once the page is back
  // (isResendableNewThreadSend), and the server ignores a copy of a stored id.
  if (canProveSendAdmission(data, isThreadPendingCreate)) {
    const response = await apiClient.fetch(
      messagesDefinitions.GET,
      logger,
      user,
      { rootFolderId: data.rootFolderId, limit: ADMISSION_PROOF_PAGE_SIZE },
      { threadId },
      locale,
      { asksAboutLostWrite: true },
    );
    if (hasCachedAdmission(data, logger)) {
      return true;
    }
    if (response.success) {
      if (
        response.data.messages.some((message) => message.id === userMessageId)
      ) {
        return true;
      }
      if (!response.data.nextBefore && !onRefusal) {
        return false;
      }
    } else {
      // A refused first send may leave no thread. The exact-message check can
      // still recover its refusal by the send's message ID.
      if (
        !onRefusal ||
        response.errorType.errorKey !== ErrorResponseTypes.NOT_FOUND.errorKey
      ) {
        return false;
      }
    }
    // A suspended document can return after later turns have pushed this
    // message off the latest page. Check its exact ID before a replay; the
    // exact check also returns the server's refusal of this send.
  }
  const stored = await readMessage({
    data,
    threadId,
    messageId: userMessageId,
    logger,
    user,
    locale,
    onRefusal,
  });
  return stored || hasCachedAdmission(data, logger);
}

/** Load the stored turn: the reply may have finished while the page was away. */
export function followAdmittedSend(
  threadId: string,
  rootFolderId: AiStreamPostRequestOutput["rootFolderId"],
  logger: EndpointLogger,
): void {
  // The incognito reply is already in the cache by the time it proves admission.
  if (rootFolderId === DefaultFolderId.INCOGNITO) {
    return;
  }
  void apiClient.refetchEndpoint(messagesDefinitions.GET, logger, {
    urlPathParams: { threadId },
    requestData: { rootFolderId },
  });
}
