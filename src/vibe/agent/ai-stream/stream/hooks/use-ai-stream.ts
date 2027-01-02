/**
 * AI Stream Hook - POST Trigger + Cancel
 *
 * Pure fire-and-forget: makes the POST request to start a stream,
 * handles HTTP errors, and provides cancel functionality.
 *
 * All WS event handling (deltas, stream lifecycle, etc.) is owned
 * by useMessagesSubscription in the messages widget.
 *
 * Streaming state is derived from the framework's cache (streamingState
 * on messagesDefinition.GET), NOT from this hook.
 */

import { MAX_UPLOAD_BYTES } from "next-vibe/core/route/body-limit";
import {
  ErrorResponseTypes,
  type InferenceAccessRefusal,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import {
  isBrowserNetworkLossFailure,
  isBrowserNetworkLossMessage,
  parseError,
} from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";
import {
  type ChannelDeliveryCheck,
  confirmChannelDelivery,
  describeChannelDelivery,
  hasChannelListener,
  preWarmChannel,
  waitForChannelListener,
} from "next-vibe/realtime/client/client";
import {
  buildUserWsChannel,
  buildWsChannel,
} from "next-vibe/realtime/core/channel";
import { useRouter } from "next-vibe/ui/hooks/use-navigation";
import { toast } from "next-vibe/ui/hooks/use-toast";
import { addDocumentListener, getVisibilityState } from "next-vibe/ui/lib/dom";
import { isOnline } from "next-vibe/ui/lib/media";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  type ReportLostWrite,
  shareLostWriteHold,
} from "next-vibe/unified-ui/hooks/lost-write-report";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { useCallback, useMemo } from "react";
import { z } from "zod";

import { creditPolicyReason } from "@/credits/anti-farming/reason";

import { DefaultFolderId } from "../../../../core/execution-context";
import { nearbyBrowserTransportFailure } from "../../../../logger/browser-transport-evidence";
import { MESSAGE_GIVEN_BACK } from "../../../../logger/error-monitor/client-log/constants";
import { isServedByOtherBuild } from "../../../../logger/stale-build";
import { showUpdateNotice } from "../../../../logger/update-notice";
import { useProviderAvailability } from "../../../availability/env-availability-store";
import { useModelSelectorState } from "../../../chat/hooks/model-selector-state";
import { useChatNavigationStoreApi } from "../../../chat/hooks/use-chat-navigation-store";
import { isAllowedFileType } from "../../../chat/incognito/file-utils";
import { chatModelPausedUntil } from "../../../chat/settings/link-model";
import threadDefinitions from "../../../chat/threads/[threadId]/definition";
import { messagesUseResourceChannel } from "../../../chat/threads/[threadId]/messages/constants";
import messagesDefinitions from "../../../chat/threads/[threadId]/messages/definition";
import {
  addErrorMessageToChat,
  discardOptimisticTurn,
  getCachedMessages,
  getVisibleRunId,
  removeAllOptimistic,
  removeMessage,
  removeOptimisticByParentId,
} from "../../../chat/threads/[threadId]/messages/hooks/update-messages";
import { isChatModelGone } from "../../../models/selection/model-retirement";
import { isUncensoredContent } from "../../../models/uncensored-consent/constants";
import {
  markUncensoredConsentMissing,
  refreshPublicFolderConsent,
  resolveUncensoredConsent,
  useUncensoredConsentGate,
} from "../../../models/uncensored-consent/hooks";
import cancelEndpoints from "../../cancel/definition";
import { getChatModelById } from "../../models";
import type { AiStreamPostRequestOutput } from "../definition";
import definitions from "../definition";
import { scopedTranslation } from "../i18n";
import { getAudioQueue } from "./audio-queue";
import type { CancelOutcome, CancelStream } from "./call-mode/cancel";
import { callSpeechSignal, dropCallSpeech } from "./call-mode/captions";
import { cancelUntilAnswered } from "./cancel-until-answered";
import {
  canResendUnadmittedSend,
  confirmSendAdmitted,
  followAdmittedSend,
  hasCachedAdmission,
  isResendableApproval,
  type SendAttempt,
  sendUntilAnswered,
} from "./confirm-admitted-send";
import { sendGivenBackAgain, watchGivenBack } from "./given-back";
import { useAIStreamStore } from "./store";
import { watchUnconfirmedSend } from "./unconfirmed-send";
import {
  fitIncognitoMessageHistoryToBodyLimit,
  getStreamBodyLimitFailure,
  streamBodyBytes,
} from "./upload-limit";

/**
 * Stream POSTs still in flight, per thread: resolves true when the server
 * accepted the stream. A cancel sent in this window names the message it stops,
 * so the server ends its run even when the run starts later and this page is
 * gone. Its answer can still describe the moment before the run existed:
 * cancelStream waits for the POST and asks again, to settle the button.
 */
const streamPostsInFlight = new Map<
  string,
  {
    accepted: Promise<boolean>;
    attempt: { requestId?: string };
    startedAt: number;
    messageId?: string;
    abortController: AbortController;
    cancelledByUser: boolean;
    hasMultipartUpload: boolean;
  }
>();

/**
 * How long a message may go without any sign that it got through before the
 * person has it back. Firefox needs about 70 s to notice a dead connection by
 * itself; a slow upload that blocks the question gets time for its size. An
 * incognito message carries the chat so far: counted by its files alone, a
 * 3.1 MB message was cut while it still arrived (prod DM4DiAXFdaX4cyGy).
 */
const GIVE_UP_AFTER_MS = 120_000;
const SLOWEST_UPLOAD_BYTES_PER_MS = 25;

function giveUpAfterMs(data: AiStreamPostRequestOutput): number {
  return GIVE_UP_AFTER_MS + streamBodyBytes(data) / SLOWEST_UPLOAD_BYTES_PER_MS;
}

/** Messages this page sent: the server may keep the refusal of an earlier try. */
const sentMessageIds = new Set<string>();

/**
 * Hook return type
 */
export interface StreamFailure {
  stage:
    | "consent"
    /** The chat's model is gone or paused: the picker opened, nothing was sent. */
    | "model-choice"
    | "upload-limit"
    | "call-listener"
    | "transport"
    | "non-api-response"
    | "server-rejection"
    /** The user pressed Stop while the multipart upload was still running. */
    | "user-cancel"
    /** A picked file's backing file was gone (CHAT_ATTACHMENT_FILE_GONE, toast). */
    | "attachment-unreadable"
    /** A large attachment's chunked upload failed before the stream request. */
    | "upload-interrupted"
    /** The send threw; the "Failed to send message" error row explains it. */
    | "client-error";
  requestId?: string;
  errorKey?: string;
  errorCode?: number;
  inferenceAccess?: InferenceAccessRefusal;
  /** What the server told the user, in their language. */
  message?: string;
}

export interface UseAIStreamReturn {
  startStream: (
    data: AiStreamPostRequestOutput,
    onFailure?: (failure: StreamFailure) => void,
  ) => Promise<boolean>;
  cancelStream: CancelStream;
}

/**
 * Hook for AI streaming operations.
 *
 * POST is fire-and-forget - it returns immediately with threadId.
 * All stream events arrive via WebSocket and are handled by
 * useMessagesSubscription in the messages widget.
 *
 * Cancel sends a server-side abort via the cancel endpoint.
 */
/**
 * `cancelMutation.mutateAsync` runs through `callApi`, which (or the server
 * for echoed 4xx refusals) already logs the canonical failure under the same
 * `requestId`. Only log the hook-level fallback at `error` when no `requestId`
 * was issued before the failure.
 */
export function shouldLogCancelFailureAsError(
  requestId: string | null,
): boolean {
  return requestId === null;
}

/**
 * After the 18+ consent the composer sends its text by itself. A recording is
 * no text: what is typed next to it was never sent and must not go out.
 */
export function sendsDraftAfterConsent(
  data: Pick<AiStreamPostRequestOutput, "operation" | "audioInput">,
): boolean {
  return data.operation === "send" && !data.audioInput?.file;
}

/**
 * When `callApi` already logged the canonical client error row for this exact
 * `requestId` (via `onTransportFailureReported`, covering both `Endpoint
 * transport failed: POST request` and 5xx `Endpoint call failed` such as a
 * Caddy 503), avoid opening duplicate client warn/error rows in `useAIStream`
 * and `ErrorMessageBubble` for the same failed send (prod `LD1dHf8oQocKHib6` +
 * `aze-O4EY80c7Fm-i`, and `FSXtwp72UB1zSOoB` + `6uShU0rNTwGyIIMF` paired with
 * `IAO0_mU8LVcHmExR`).
 */
export function isStreamTransportAlreadyReported(
  requestId: string | undefined,
  transportFailureReportedId: string | undefined,
): boolean {
  return requestId !== undefined && transportFailureReportedId === requestId;
}

/**
 * When the user presses Stop while a multipart attachment/audio stream POST is
 * still uploading (e.g. 1.1 MB on a 3G link, prod u1S3UPXklgqEioeR /
 * jQbvbk8S_xl76JAP / 7mQjHuOLKyynwx73), aborting the upload frees the shared
 * HTTP/2 connection so `POST /cancel` is not queued behind the upload for tens
 * of seconds. Small JSON POSTs keep waiting for `postAtCancel.accepted` so the
 * follow-up resend cancel handles any server-side registration race. A send
 * that does not get through (dead line) goes out again and again: Stop ends
 * that and gives the text back.
 */
export function shouldAbortInFlightStreamPost(params: {
  hasMultipartUpload: boolean;
  undelivered?: boolean;
}): boolean {
  return params.hasMultipartUpload || params.undelivered === true;
}

export const CANCEL_STREAM_FINISHED_SAFETY_MS = 15_000;

export interface CancelStreamInFlightPost {
  accepted: Promise<boolean>;
  attempt: { requestId?: string };
  startedAt: number;
  /** The message this send asks to answer. */
  messageId?: string;
  hasMultipartUpload: boolean;
  abortController: AbortController;
  cancelledByUser: boolean;
}

export interface ExecuteCancelStreamParams {
  threadId: string;
  logger: EndpointLogger;
  postAtCancel: CancelStreamInFlightPost | null;
  sendCancel: (params: {
    requestData: {
      threadId: string;
      messageId?: string;
      runId?: string;
      withdraw?: boolean;
    };
    onRequestId: (id: string) => void;
    /**
     * A cancel is safe to send twice: the server answers a repeat with
     * `cancelled: false` (IDLE) or keeps the running abort (ABORTING). So a
     * cancel lost on the network is resent once (hidden: once visible), also
     * on Safari, where no ResourceTiming proof of "never sent" exists (prod
     * a_YdKZQAtIFQSIjI 2026-12-19: iOS "Load failed" 2.4 s in on a visible
     * page; neither edge logged the cancel).
     */
    retryPreRequestTransport: { idempotent: true };
  }) => Promise<ResponseType<{ cancelled: boolean }>>;
  setAborting: (threadId: string, aborting: boolean) => void;
  clearThread: (threadId: string) => void;
  isAborting: (threadId: string) => boolean;
  isPending: (threadId: string) => boolean;
  isIncognito: (threadId: string) => boolean;
  /** The thread's message did not get through yet (dead line). */
  isUndelivered?: (threadId: string) => boolean;
  /** The run whose answer this page shows: Stop ends no later one. */
  visibleRunId?: (threadId: string) => string | undefined;
  stopAudio: () => void;
  getOnline?: () => boolean;
  getVisibility?: () => string;
  /** Call mode waits for the cancel's answer before it records again. */
  onOutcome?: (outcome: CancelOutcome) => void;
  /**
   * Whether a mounted view listens on the thread's messages channel. Without
   * one, stream-finished has no receiver on this page.
   */
  hasThreadListener?: (threadId: string) => boolean;
  /** How events of the thread's messages channel reach this page now. */
  describeThreadDelivery?: (threadId: string) => LoggerMetadata;
  /** The thread's streaming state on the server, or why it was not read. */
  readServerStreamingState?: (threadId: string) => Promise<string>;
  /**
   * Asks the hub for everything after the last event this page received on the
   * thread's channel. Null: no mounted view listens on the thread.
   */
  confirmThreadDelivery?: (
    threadId: string,
  ) => Promise<ChannelDeliveryCheck | null>;
}

/**
 * Which side lost a stop's stream-finished. The hub keeps the channel's events
 * for replay, so its answer decides: `replayed` = it was published and never
 * reached this page, `not-published` = the server never sent it.
 */
export function missedFinishVerdict(
  check: ChannelDeliveryCheck | null,
): "replayed" | "not-published" | "unknown" {
  if (check?.deliveredEvents.includes("stream-finished")) {
    return "replayed";
  }
  return check?.outcome === "answered" && check.complete === true
    ? "not-published"
    : "unknown";
}

/**
 * The latest Stop of each thread. Its own wait decides when the button is free
 * again: the timer of an earlier Stop, whose answer had long ended, cut the
 * wait of the next one short (prod 0MRyEZtzAHWSElAZ, 9qxI9-qMYSUZPQjI).
 */
const latestStops = new Map<string, symbol>();

/**
 * Execute the full client-side cancel lifecycle for a thread.
 *
 * The 15 s safety timeout bounds ONLY the post-ACK wait for the server's
 * `stream-finished` WebSocket event (after the server's 8 s orphan reap).
 * Arming it before the HTTP cancel POST returned previously cut off slow-link
 * 200 OK cancels at 15 s and logged duplicate warnings (prod `qSytvZ4ohW0zNIoh`
 * + `XzHm8gI4yBGhTdRQ`), and could also expire before the server's 8 s orphan
 * reap whenever the HTTP cancel took >7 s.
 */
export async function executeCancelStream({
  threadId,
  logger,
  postAtCancel,
  sendCancel,
  setAborting,
  clearThread,
  isAborting,
  isPending,
  isIncognito,
  isUndelivered = (): boolean => false,
  visibleRunId = (): string | undefined => undefined,
  stopAudio,
  getOnline = isOnline,
  getVisibility = getVisibilityState,
  onOutcome,
  hasThreadListener = (): boolean => true,
  describeThreadDelivery = (): LoggerMetadata => null,
  readServerStreamingState = async (): Promise<string> => "not-read",
  confirmThreadDelivery = async (): Promise<ChannelDeliveryCheck | null> =>
    null,
}: ExecuteCancelStreamParams): Promise<void> {
  logger.info("Cancel stream requested by user", { threadId });
  const pendingAtStart = isPending(threadId);
  const incognitoAtStart = isIncognito(threadId);
  const undelivered = isUndelivered(threadId);
  const named = {
    threadId,
    messageId: postAtCancel?.messageId,
    runId: visibleRunId(threadId),
  };

  // Abort an in-flight multipart upload immediately so it stops saturating
  // the shared HTTP/2 connection while POST /cancel is dispatched.
  if (
    postAtCancel &&
    shouldAbortInFlightStreamPost({
      hasMultipartUpload: postAtCancel.hasMultipartUpload,
      undelivered,
    })
  ) {
    postAtCancel.cancelledByUser = true;
    postAtCancel.abortController.abort();
  }

  // Stop audio immediately
  stopAudio();

  // Set aborting - shows spinner on stop button until stream-finished arrives
  const thisStop = Symbol(threadId);
  latestStops.set(threadId, thisStop);
  const isWaiting = (): boolean =>
    latestStops.get(threadId) === thisStop && isAborting(threadId);
  const settle = (): void => {
    if (latestStops.get(threadId) === thisStop) {
      latestStops.delete(threadId);
      clearThread(threadId);
    }
  };
  setAborting(threadId, true);

  const cancelStartedAt = Date.now();
  const attempt: {
    outcome: "pending" | "cancelled" | "idle";
    ackMs: number | null;
    requestId: string | null;
    requestStartedAt: number | null;
    resend: {
      postStarted: boolean;
      outcome: "pending" | "cancelled" | "idle" | "failed";
      ackMs: number | null;
      requestId: string | null;
    } | null;
  } = {
    outcome: "pending",
    ackMs: null,
    requestId: null,
    requestStartedAt: null,
    resend: null,
  };

  let safetyTimeout: ReturnType<typeof setTimeout> | null = null;
  const clearSafetyTimeout = (): void => {
    if (safetyTimeout !== null) {
      clearTimeout(safetyTimeout);
      safetyTimeout = null;
    }
  };
  const onSafetyTimeout = (): void => {
    safetyTimeout = null;
    if (!isWaiting()) {
      return;
    }
    // A hidden tab suspends its WebSocket, so the courtesy stream-finished
    // event cannot arrive. The acknowledged cancel is authoritative: settle
    // it when the tab is visible again instead of waiting for a missed event
    // and logging a warning for it (prod OlYB1B8C).
    if (getVisibility() === "hidden") {
      const stopWatching = addDocumentListener("visibilitychange", () => {
        if (getVisibility() === "hidden") {
          return;
        }
        stopWatching();
        if (!isWaiting()) {
          return;
        }
        logger.info("Cancel settled from the acknowledged cancel on resume", {
          threadId,
          requestId: attempt.resend
            ? attempt.resend.requestId
            : attempt.requestId,
          elapsedMs: Date.now() - cancelStartedAt,
        });
        settle();
      });
      return;
    }
    // The user left the thread (new chat, another thread) after pressing
    // Stop: its messages channel has no listener on this page, so the
    // server's stream-finished has no receiver here by design. The
    // acknowledged cancel settles it (prod M8jsmzA1 / e3IQmtPa: timeout on
    // /threads/incognito/new for another thread).
    if (!hasThreadListener(threadId)) {
      logger.info(
        "Cancel settled from the acknowledged cancel after leaving the thread",
        {
          threadId,
          requestId: attempt.resend
            ? attempt.resend.requestId
            : attempt.requestId,
          cancelOutcome: attempt.resend
            ? attempt.resend.outcome
            : attempt.outcome,
          elapsedMs: Date.now() - cancelStartedAt,
        },
      );
      settle();
      return;
    }
    const resend = attempt.resend;
    const timeoutContext = {
      threadId,
      cancelOutcome: resend ? resend.outcome : attempt.outcome,
      cancelAckMs: resend ? resend.ackMs : attempt.ackMs,
      requestId: resend ? resend.requestId : attempt.requestId,
      cancelDispatchMs:
        attempt.requestStartedAt === null
          ? null
          : attempt.requestStartedAt - cancelStartedAt,
      elapsedMs: Date.now() - cancelStartedAt,
      isPending: isPending(threadId),
      postInFlightAtCancel: postAtCancel !== null,
      cancelDeliveryStage: "awaiting-stream-finished",
      missingAck: "stream-finished-ws-event",
      cancelStreamContext: {
        pendingAtStart,
        incognitoAtStart,
        incognitoAtTimeout: isIncognito(threadId),
        postInFlightAtCancel: postAtCancel !== null,
        resend: attempt.resend,
        deliveryStage: "awaiting-stream-finished",
      },
      cancelRequestAcknowledged: true,
      online: getOnline(),
      visibilityState: getVisibility(),
      channelDelivery: describeThreadDelivery(threadId),
    };
    settle();
    // Cause still open (prod Ba6Kg9la / eFUn1RZc: cancel acknowledged
    // "cancelled" in 0.3 s on a visible page with the thread open, no
    // stream-finished in 15 s). The socket and channel state above and the
    // thread's server state tell a missed event (server idle) from a run that
    // never finished (streaming / aborting).
    void (async (): Promise<void> => {
      const delivery = await confirmThreadDelivery(threadId);
      const serverStreamingState = await readServerStreamingState(threadId);
      logger.warn(
        "Cancel safety timeout fired - force-clearing aborting state",
        {
          ...timeoutContext,
          serverStreamingStateAtTimeout: serverStreamingState,
          finishEvent: missedFinishVerdict(delivery),
          deliveryCheckOutcome: delivery?.outcome ?? "no-listening-view",
          deliveryCheckMs: delivery?.answerMs ?? null,
          deliveryCheckComplete: delivery?.complete ?? null,
          deliveryCheckEvents: delivery?.deliveredEvents.join(",") ?? null,
        },
      );
    })();
  };
  const armStreamFinishedSafetyTimeout = (): void => {
    // The rest of this Stop arrives as an event: prove the socket delivers.
    void confirmThreadDelivery(threadId);
    clearSafetyTimeout();
    // If stream-finished already arrived over WS before the HTTP 200 body
    // finished reading, aborting is already cleared and no timer is needed.
    if (!isWaiting()) {
      return;
    }
    safetyTimeout = setTimeout(
      onSafetyTimeout,
      CANCEL_STREAM_FINISHED_SAFETY_MS,
    );
  };
  const finish = (outcome: CancelOutcome): void => {
    clearSafetyTimeout();
    settle();
    onOutcome?.(outcome);
  };

  // Placeholder ids (e.g. "new" before the thread exists) have nothing to
  // cancel server-side - the endpoint would just reject them as invalid UUIDs.
  if (!z.string().uuid().safeParse(threadId).success) {
    logger.warn("Cancel skipped: thread id is not a UUID", { threadId });
    finish("idle");
    return;
  }

  // Call server-side cancel endpoint via typesafe mutation
  try {
    // The message never arrived and no answer is on the page: there is nothing
    // to end here, only this message to take back.
    if (undelivered && named.messageId && !named.runId) {
      const takenBack = await sendCancel({
        requestData: { ...named, withdraw: true },
        retryPreRequestTransport: { idempotent: true },
        onRequestId: (id) => {
          attempt.requestId = id;
        },
      });
      if (takenBack.success && takenBack.data.cancelled) {
        finish("idle");
        return;
      }
    }
    const result = await sendCancel({
      requestData: named,
      // Prod 338415f6: Android cut a Stop POST 20 s after the tab hid,
      // before it left the browser; the run went on until its own end.
      retryPreRequestTransport: { idempotent: true },
      onRequestId: (id) => {
        attempt.requestId = id;
        attempt.requestStartedAt = Date.now();
      },
    });
    const elapsedMs = Date.now() - cancelStartedAt;

    if (!result.success) {
      const logCancelFailure = shouldLogCancelFailureAsError(attempt.requestId)
        ? logger.error.bind(logger)
        : logger.debug.bind(logger);
      logCancelFailure("Cancel endpoint returned error", {
        message: result.message,
        threadId,
        requestId: attempt.requestId,
        elapsedMs,
        errorKey: result.errorType.errorKey,
        status: result.errorType.errorCode,
      });
      // Even if cancel endpoint fails, clear aborting UI
      finish("failed");
      return;
    }

    attempt.ackMs = elapsedMs;
    attempt.outcome = result.data.cancelled ? "cancelled" : "idle";
    logger.info("Cancel endpoint called successfully", {
      threadId,
      requestId: attempt.requestId,
      cancelOutcome: attempt.outcome,
      cancelAckMs: attempt.ackMs,
      postInFlightAtCancel: postAtCancel !== null,
    });
    if (!postAtCancel) {
      // "idle": the server saw no live stream and already reset the thread
      // to IDLE. Its stream-finished WS event is only a courtesy copy and
      // is lost whenever the socket is suspended (hidden mobile tab).
      // The HTTP answer is authoritative: unlock now.
      if (result.data.cancelled) {
        onOutcome?.("requested");
        armStreamFinishedSafetyTimeout();
      } else {
        finish("idle");
      }
      return;
    }
  } catch (error) {
    logger.error("Failed to call cancel endpoint", {
      error: parseError(error).message,
      threadId,
      requestId: attempt.requestId,
      elapsedMs: Date.now() - cancelStartedAt,
    });
    // Even if cancel endpoint fails, clear aborting UI
    finish("failed");
    return;
  }

  // Stop pressed while the stream POST was in flight. The answer above
  // ("idle" or "cancelled") may describe the moment before the run
  // existed, and a stream-finished from that answer is no proof the run
  // stopped. Once the POST settles the run is registered and subscribed:
  // cancel it again. That second answer is authoritative.
  const postStarted = await postAtCancel.accepted;
  const resend: NonNullable<typeof attempt.resend> = {
    postStarted,
    outcome: "pending",
    ackMs: null,
    requestId: null,
  };
  attempt.resend = resend;
  if (!postStarted) {
    // The server refused the stream: nothing runs, nothing to stop.
    finish("idle");
    return;
  }
  // Keep the spinner up (a courtesy stream-finished from the first answer
  // may have cleared it) until the authoritative resend settles.
  setAborting(threadId, true);
  const resendStartedAt = Date.now();
  try {
    const second = await sendCancel({
      requestData: named,
      retryPreRequestTransport: { idempotent: true },
      onRequestId: (id) => {
        resend.requestId = id;
      },
    });
    if (!second.success) {
      resend.outcome = "failed";
      const logResendFailure = shouldLogCancelFailureAsError(resend.requestId)
        ? logger.error.bind(logger)
        : logger.debug.bind(logger);
      logResendFailure("Cancel resend after the stream POST failed", {
        message: second.message,
        threadId,
        requestId: resend.requestId,
        firstRequestId: attempt.requestId,
        errorKey: second.errorType.errorKey,
        status: second.errorType.errorCode,
      });
      finish("failed");
      return;
    }
    resend.ackMs = Date.now() - resendStartedAt;
    resend.outcome = second.data.cancelled ? "cancelled" : "idle";
    logger.info("Cancel resent after the in-flight stream POST settled", {
      threadId,
      requestId: resend.requestId,
      firstRequestId: attempt.requestId,
      firstOutcome: attempt.outcome,
      resendOutcome: resend.outcome,
      resendAckMs: resend.ackMs,
    });
    if (second.data.cancelled) {
      onOutcome?.("requested");
      armStreamFinishedSafetyTimeout();
    } else {
      finish("idle");
    }
  } catch (error) {
    resend.outcome = "failed";
    logger.error("Cancel resend after the stream POST failed", {
      error: parseError(error).message,
      threadId,
      requestId: resend.requestId,
      firstRequestId: attempt.requestId,
    });
    finish("failed");
  }
}

/** Stops the server has not answered yet, by thread. */
const unansweredStops = new Map<string, Promise<void>>();

function trackStop<R>(threadId: string, answer: Promise<R>): Promise<R> {
  const settled = answer.then(
    () => undefined,
    () => undefined,
  );
  unansweredStops.set(threadId, settled);
  void settled.then(() => {
    if (unansweredStops.get(threadId) === settled) {
      unansweredStops.delete(threadId);
    }
    return undefined;
  });
  return answer;
}

/** The thread's messages channel a mounted view listens on, if any. */
function listeningThreadChannel(
  threadId: string,
  user: JwtPayloadType,
  logger: EndpointLogger,
): { rootFolderId: DefaultFolderId; channel: string } | null {
  const ownerId = user.isPublic ? user.leadId : user.id;
  for (const rootFolderId of Object.values(DefaultFolderId)) {
    const params = { threadId };
    const scope = { rootFolderId };
    const channel = messagesUseResourceChannel(rootFolderId)
      ? buildWsChannel(messagesDefinitions.GET, params, scope, logger)
      : buildUserWsChannel(
          messagesDefinitions.GET,
          ownerId,
          params,
          scope,
          logger,
        );
    if (hasChannelListener(channel)) {
      return { rootFolderId, channel };
    }
  }
  return null;
}

export function useAIStream(): UseAIStreamReturn {
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const locale = useWidgetLocale();
  const { t } = useMemo(() => scopedTranslation.scopedT(locale), [locale]);
  const navigation = useChatNavigationStoreApi();
  const availability = useProviderAvailability();
  const router = useRouter();
  /**
   * Says that a send failed, unless its card in the open chat says it already.
   * Returns how to take it back.
   */
  const toastFailedSend = useCallback(
    (
      cardThreadId: string | null,
      message: string,
      duration?: number,
    ): (() => void) => {
      if (
        cardThreadId &&
        navigation.getState().activeThreadId === cardThreadId
      ) {
        return () => undefined;
      }
      return toast({
        title: t("error.title"),
        description: message,
        variant: "destructive",
        duration,
      }).dismiss;
    },
    [navigation, t],
  );
  const storeSetAborting = useAIStreamStore((s) => s.setAborting);
  const storeClearThread = useAIStreamStore((s) => s.clearThread);
  const storeSetPending = useAIStreamStore((s) => s.setPending);
  const streamMutation = useApiMutation(definitions.POST, logger, user);
  const cancelMutation = useApiMutation(cancelEndpoints.POST, logger, user);

  /**
   * Consent missing for an uncensored model (client check or server 403
   * CONSENT_REQUIRED): drop the optimistic turn, keep the composer text (the
   * caller restores it) and open the consent dialog. A plain send goes out by
   * itself right after the person agrees. Never an error bubble or toast.
   */
  const holdForConsent = useCallback(
    (data: AiStreamPostRequestOutput, modelName: string): void => {
      if (data.threadId) {
        discardOptimisticTurn(
          data.threadId,
          data.rootFolderId,
          logger,
          data.userMessageId,
        );
      }
      logger.info("Stream held: uncensored model needs consent", {
        model: data.model,
        operation: data.operation,
        threadId: data.threadId,
      });
      useUncensoredConsentGate.getState().request({
        prompt: "send",
        modelName,
        resendOnAgree: sendsDraftAfterConsent(data),
      });
    },
    [logger],
  );

  /**
   * Start an AI stream.
   *
   * 1. Pre-warms WS channel
   * 2. Makes the POST request (fire-and-forget on server)
   * 3. On HTTP error, adds error message to chat and cleans up
   *
   * WS subscription is handled by useMessagesSubscription (always-on).
   * Streaming state is tracked by the framework via WS events - not here.
   */
  const startStream = useCallback(
    async (
      data: AiStreamPostRequestOutput,
      onFailure?: (failure: StreamFailure) => void,
    ): Promise<boolean> => {
      const threadId = data.threadId ?? "";

      // The composer asks before it sends. A reply, a retry and "Continue" on
      // a message come straight here with the chat's model.
      const isPaused =
        data.rootFolderId !== DefaultFolderId.REMOTE &&
        chatModelPausedUntil(data.model, availability, user) !== undefined;
      if (isPaused || isChatModelGone(data.model, availability, user)) {
        onFailure?.({ stage: "model-choice" });
        if (data.threadId) {
          discardOptimisticTurn(
            data.threadId,
            data.rootFolderId,
            logger,
            data.userMessageId,
          );
        }
        logger.info("Stream held: the chat's model cannot answer", {
          model: data.model,
          reason: isPaused ? "paused" : "gone",
          operation: data.operation,
          threadId: data.threadId,
        });
        useModelSelectorState.setState({
          modelSelectorOpen: true,
          heldForPausedModel: isPaused ? data.model : null,
        });
        if (isPaused) {
          // The provider can be back before the time this page was given.
          router.refresh();
        }
        return false;
      }

      // Uncensored model without the one-time 18+ consent: hold the send and
      // show the consent dialog instead of a request the server refuses.
      // Tool confirmations continue a turn that already runs - never held.
      // The composer asks before it sends, but a reply, a retry and "Continue"
      // come straight here, and a new identity drops the status in between.
      const model = getChatModelById(data.model);
      const isContinuation =
        !!data.toolConfirmations && data.toolConfirmations.length > 0;
      const consentAtSend =
        !isContinuation && isUncensoredContent(model?.content)
          ? await resolveUncensoredConsent(user, logger, locale)
          : null;
      if (consentAtSend === false) {
        onFailure?.({ stage: "consent" });
        holdForConsent(data, model?.name ?? data.model);
        return false;
      }

      // For incognito turns, strip older inline base64 attachment bytes from
      // the wire copy (leaving local IndexedDB intact) if saved attachments
      // alone would push a follow-up send past MAX_UPLOAD_BYTES.
      let requestData = data;
      if (
        data.rootFolderId === DefaultFolderId.INCOGNITO &&
        data.messageHistory &&
        data.messageHistory.length > 0
      ) {
        const fitted = fitIncognitoMessageHistoryToBodyLimit(data);
        if (fitted.trimmedInlineAttachments > 0) {
          requestData = {
            ...data,
            messageHistory: fitted.messageHistory,
          };
          logger.info(
            "Trimmed older inline incognito attachments to fit stream body limit",
            {
              operation: data.operation,
              threadId: data.threadId,
              trimmedInlineAttachments: fitted.trimmedInlineAttachments,
              trimmedBytes: fitted.trimmedBytes,
              historyMessageCount: fitted.messageHistory.length,
            },
          );
        }
      }

      // The proxy limit includes incognito history and the current upload.
      const bodyLimitFailure = getStreamBodyLimitFailure(requestData, locale);
      if (bodyLimitFailure) {
        onFailure?.({ stage: "upload-limit" });
        if (
          requestData.rootFolderId === DefaultFolderId.INCOGNITO &&
          requestData.userMessageId
        ) {
          const unsentMessageId = requestData.userMessageId;
          const unsentThreadId = requestData.threadId ?? undefined;
          void import("../../../chat/incognito/storage").then(
            ({ deleteMessage }) =>
              deleteMessage(unsentMessageId, logger, unsentThreadId),
          );
        }
        const errorMessageId = requestData.threadId
          ? addErrorMessageToChat(
              requestData.threadId,
              requestData.rootFolderId,
              bodyLimitFailure.message,
              "HTTP_ERROR",
              null,
              null,
              logger,
              {
                key: ErrorResponseTypes.VALIDATION_ERROR.errorKey,
                status: 413,
                expected: true,
              },
            )
          : null;
        logger.info("Stream request blocked: upload too large", {
          operation: requestData.operation,
          threadId: requestData.threadId,
          errorMessageId,
          rootFolderId: requestData.rootFolderId,
          attachmentCount: requestData.attachments?.length ?? 0,
          uploadLimitBytes: MAX_UPLOAD_BYTES,
          audioUploadBytes: requestData.audioInput?.file?.size ?? 0,
          uploadBytes: bodyLimitFailure.uploadBytes,
          historyBytes: bodyLimitFailure.historyBytes,
          historyMessageCount: requestData.messageHistory?.length ?? 0,
          contentBytes: bodyLimitFailure.contentBytes,
          historySizeDetail: bodyLimitFailure.historySizeDetail,
        });
        toastFailedSend(
          errorMessageId ? (requestData.threadId ?? null) : null,
          bodyLimitFailure.message,
        );
        return false;
      }

      // Reset audio queue to prevent old audio from playing
      const audioQueue = getAudioQueue(logger);
      audioQueue.stop();

      // Incognito content exists ONLY in localStorage and arrives ONLY via WS
      // events — register the stream so the IncognitoStreamKeeper holds a
      // headless subscription even if the user navigates away mid-stream.
      // stream-finished (messages definition onEvent) unregisters it.
      const isIncognitoStream =
        data.rootFolderId === DefaultFolderId.INCOGNITO && !!threadId;
      if (isIncognitoStream) {
        useAIStreamStore.getState().addIncognitoStream(threadId);
      }

      // Warm the same channel the message emitter uses. On the first send
      // the view and keeper may not have mounted the new thread's listener.
      const callSignal = data.audioInput?.file
        ? callSpeechSignal(data.audioInput.file)
        : undefined;
      if (threadId && callSignal) {
        const params = { threadId };
        const scope = { rootFolderId: data.rootFolderId };
        const userId = user.isPublic ? user.leadId : user.id;
        const channel = messagesUseResourceChannel(data.rootFolderId)
          ? buildWsChannel(messagesDefinitions.GET, params, scope, logger)
          : userId
            ? buildUserWsChannel(
                messagesDefinitions.GET,
                userId,
                params,
                scope,
                logger,
              )
            : null;
        // The widget or incognito keeper opens this exact subscription. A
        // prewarm ACK by itself has no handler and cannot preserve an utterance.
        if (
          !channel ||
          !(await waitForChannelListener(channel, "__event__", callSignal)) ||
          callSignal.aborted
        ) {
          onFailure?.({ stage: "call-listener" });
          if (data.userMessageId) {
            removeOptimisticByParentId(threadId, data.userMessageId, logger);
            removeMessage(
              threadId,
              data.rootFolderId,
              logger,
              data.userMessageId,
            );
          }
          if (isIncognitoStream) {
            useAIStreamStore.getState().removeIncognitoStream(threadId);
          }
          return false;
        }
      } else if (threadId) {
        const urlPathParams = { threadId };
        const scope = { rootFolderId: data.rootFolderId };
        const channel = messagesUseResourceChannel(data.rootFolderId)
          ? buildWsChannel(
              messagesDefinitions.GET,
              urlPathParams,
              scope,
              logger,
            )
          : buildUserWsChannel(
              messagesDefinitions.GET,
              user.isPublic ? user.leadId : user.id,
              urlPathParams,
              scope,
              logger,
            );
        preWarmChannel(channel, locale, logger, {
          endpointPath: messagesDefinitions.GET.path,
          method: messagesDefinitions.GET.method,
          urlPathParams,
          requestData: scope,
        });
      }

      // Mark thread as pending immediately — shows stop button before first WS event.
      if (threadId) {
        storeSetPending(threadId, true);
      }

      // Make the POST request via useApiMutation (type-safe, handles
      // FormData automatically when File objects are present).
      // The server fires-and-forgets the stream - POST returns immediately.
      // WS events (handled by useMessagesSubscription) drive all UI updates.
      logger.debug("Making AI stream request", {
        operation: requestData.operation,
        model: requestData.model,
        hasAudioInput: !!requestData.audioInput?.file,
        messageHistoryLength: requestData.messageHistory?.length ?? 0,
      });

      const attempt: SendAttempt & { transportFailureReportedId?: string } = {};
      const requestStartedAt = performance.now();
      const requestVisibility = getVisibilityState();
      const abortController = new AbortController();
      const hasMultipartUpload =
        (requestData.attachments?.length ?? 0) > 0 ||
        Boolean(requestData.audioInput?.file);
      const wasGivenBack =
        !!data.userMessageId && sendGivenBackAgain(data.userMessageId);
      const giveUp = new AbortController();
      const givenBack: { report: ReportLostWrite | null } = { report: null };
      const copies: AbortController[] = [];
      const sendPost = async (): ReturnType<
        typeof streamMutation.mutateAsync
      > => {
        const { signal } = abortController;
        const copy = new AbortController();
        const stop = (): void => copy.abort(signal.reason);
        if (signal.aborted) {
          stop();
        } else {
          signal.addEventListener("abort", stop, { once: true });
        }
        shareLostWriteHold(signal, copy.signal);
        copies.push(copy);
        const result = await streamMutation.mutateAsync({
          requestData,
          // An approval lost while the page was hidden is sent again on return.
          retryIdempotentTransport: isResendableApproval(requestData),
          signal: copy.signal,
          onRequestId: (id) => {
            attempt.requestId = id;
          },
          onTransportFailureReported: (id) => {
            attempt.transportFailureReportedId = id;
          },
          confirmLostWrite: async (...[, accepted]) => {
            // Our 2xx arrived, only its body did not: the run started. An
            // incognito send has nothing stored to look it up by (prod
            // -Q2SkMR195fxnvIY 12-27: "connection dropped" over a running
            // answer after the phone hid the page).
            attempt.lostResponseAdmitted =
              accepted ||
              (await confirmSendAdmitted({
                signal: copy.signal,
                data: requestData,
                logger,
                user,
                locale,
                onRefusal: (refusal) => {
                  attempt.serverRefusal = refusal;
                },
              }));
            return attempt.lostResponseAdmitted;
          },
        });
        signal.removeEventListener("abort", stop);
        if (!copy.signal.aborted || result.success || signal.aborted) {
          return result;
        }
        // Lost, and the server says so: sendUntilAnswered sends the next copy.
        attempt.lostResponseAdmitted = false;
        return { ...result, noHttpResponse: true };
      };
      const sentMessageId = requestData.userMessageId ?? null;
      const sentEarlier =
        sentMessageId !== null && sentMessageIds.has(sentMessageId);
      if (sentMessageId !== null) {
        sentMessageIds.add(sentMessageId);
      }
      const sayNotArrived = (): void => {
        if (threadId) {
          useAIStreamStore
            .getState()
            .updateSend(threadId, sentMessageId, { notArrived: true });
        }
      };
      if (threadId) {
        useAIStreamStore.getState().beginSend(
          threadId,
          sentMessageId,
          getCachedMessages(threadId, data.rootFolderId, logger).filter(
            (row) =>
              sentMessageId !== null &&
              (row.id === sentMessageId ||
                (row.parentId === sentMessageId && row.metadata?.isOptimistic)),
          ),
        );
      }
      const endWatch = watchUnconfirmedSend({
        onLineDead: sayNotArrived,
        requestId: () =>
          canResendUnadmittedSend(requestData)
            ? (attempt.requestId ?? null)
            : null,
        onRequestLost: (lostRequestId) => {
          logger.info("Stream send never reached the server, dropping it", {
            threadId,
            userMessageId: sentMessageId,
            lostRequestId,
          });
          sayNotArrived();
          copies.at(-1)?.abort();
        },
        giveUpAfterMs: () =>
          canResendUnadmittedSend(requestData)
            ? giveUpAfterMs(requestData)
            : Infinity,
        // A refusal (e.g. 402) writes nothing into the chat, so a lost one
        // leaves no other trace here (prod iO6XZrW6SOkr9PvZ: refused after
        // 1 s, "not delivered" after 213 s).
        onAnswerMissing: () => {
          const copy = copies.at(-1);
          if (!copy || sentEarlier) {
            return;
          }
          void confirmSendAdmitted({
            signal: copy.signal,
            data: requestData,
            logger,
            user,
            locale,
            onRefusal: (refusal) => {
              if (!copy.signal.aborted && copies.at(-1) === copy) {
                attempt.serverRefusal = refusal;
                copy.abort();
              }
            },
          });
        },
        onStuck: () => {
          sayNotArrived();
          if (threadId) {
            useAIStreamStore.getState().updateSend(threadId, sentMessageId, {
              // The next copy has the same id, text and files: a server that
              // has the message answers it without a second run.
              sendAgain: () => copies.at(-1)?.abort(),
            });
          }
        },
        isConfirmed: () => hasCachedAdmission(requestData, logger),
        onGiveUp: (lineEvidence) => {
          const evidence = {
            threadId,
            userMessageId: sentMessageId,
            requestId: attempt.requestId,
            operation: requestData.operation,
            waitedMs: Math.round(performance.now() - requestStartedAt),
            copiesSent: copies.length,
            ...lineEvidence,
            online: isOnline(),
          };
          givenBack.report = (loss): void =>
            logger.error(MESSAGE_GIVEN_BACK, { ...loss, ...evidence });
          giveUp.abort();
          abortController.abort();
        },
      });
      // The Stop goes first: the server must know that this message was written
      // after it, or it counts as one of those the person stopped.
      const earlierStop = threadId ? unansweredStops.get(threadId) : undefined;
      const post = sendUntilAnswered({
        data: requestData,
        attempt,
        signal: abortController.signal,
        sendPost: async () => {
          await earlierStop;
          return sendPost();
        },
        logger,
        locale,
        onUndelivered: sayNotArrived,
        givenBack: () => givenBack.report,
      });
      const postStarted = post.then(
        (response) => response.success,
        () => false,
      );
      const inFlight = {
        accepted: postStarted,
        attempt,
        startedAt: requestStartedAt,
        messageId: requestData.userMessageId ?? undefined,
        abortController,
        cancelledByUser: false,
        hasMultipartUpload,
      };
      if (threadId) {
        streamPostsInFlight.set(threadId, inFlight);
      }
      const meanwhile = { answerFinished: false };
      const received = await post.finally(() => {
        endWatch();
        if (threadId) {
          meanwhile.answerFinished =
            useAIStreamStore.getState().endSend(threadId, sentMessageId)
              ?.sawFinish === true;
        }
        if (streamPostsInFlight.get(threadId) === inFlight) {
          streamPostsInFlight.delete(threadId);
        }
      });
      // The browser lost the server's answer, but the server kept its refusal
      // of this send (e.g. 402 out of credits): handle that answer below, not
      // the lost connection (prod MC8EMYt1tqiS9GYk 12-19).
      const result =
        !received.success &&
        !attempt.lostResponseAdmitted &&
        !inFlight.cancelledByUser &&
        attempt.serverRefusal
          ? attempt.serverRefusal
          : received;
      if (!result.success) {
        // The browser lost the response, but the server stored this send
        // (callApi counted it): the run goes on, and WS events or the refetch
        // bring its reply. Its user message is confirmed, so not pending.
        if (attempt.lostResponseAdmitted && threadId) {
          storeSetPending(threadId, false);
          useAIStreamStore.getState().setCreditRefusal(false);
          followAdmittedSend(threadId, data.rootFolderId, logger);
          return true;
        }
        if (threadId) {
          storeSetPending(threadId, false);
        }
        if (isIncognitoStream) {
          useAIStreamStore.getState().removeIncognitoStream(threadId);
        }
        if (inFlight.cancelledByUser) {
          if (data.threadId) {
            if (data.operation === "send") {
              discardOptimisticTurn(
                data.threadId,
                data.rootFolderId,
                logger,
                data.userMessageId,
              );
            } else {
              removeAllOptimistic(data.threadId, logger);
            }
          }
          logger.info("Stream upload aborted by user cancel", {
            threadId: data.threadId,
            requestId: attempt.requestId,
            operation: data.operation,
          });
          // The send rollback that follows is the cancel's own result, not
          // an unexplained failure (prod 144a8e15 / 309fded7: a Stop during
          // the attachment upload logged two rollback warnings).
          onFailure?.({ stage: "user-cancel", requestId: attempt.requestId });
          return false;
        }
        if (result.inferenceAccess) {
          onFailure?.({
            stage: "server-rejection",
            requestId: attempt.requestId,
            errorKey: result.errorType.errorKey,
            errorCode: result.errorType.errorCode,
            inferenceAccess: result.inferenceAccess,
          });
          useAIStreamStore.getState().setCreditRefusal(false);
          if (data.threadId) {
            addErrorMessageToChat(
              data.threadId,
              data.rootFolderId,
              JSON.stringify(result),
              "HTTP_ERROR",
              null,
              null,
              logger,
              undefined,
              data.userMessageId ?? null,
            );
          }
          logger.info("Remote inference request refused", {
            requestId: attempt.requestId,
            threadId: data.threadId,
            reason: result.inferenceAccess.reason,
          });
          return false;
        }
        // mutateAsync resolves with the full ErrorResponseType on non-success
        // responses - BOTH a server-returned failure (403, 402, 500 ...) AND a
        // browser-level fetch failure (callApi wraps those as an
        // INTERNAL_ERROR "Request to ... failed: Failed to fetch").
        const parsedErr = parseError(result);
        const failMessage = parsedErr.message;
        const { errorType } = result;
        // Browser-level connectivity loss ("Load failed" on Safari, "Failed
        // to fetch" on Chrome, Firefox's NetworkError) is most likely the
        // user's network (a server outage looks the same) - warn. Anything
        // else (timeout, malformed response, server rejection) stays an error.
        const isBrowserNetworkLoss =
          giveUp.signal.aborted || isBrowserNetworkLossFailure(result);
        if (
          errorType.errorKey ===
          ErrorResponseTypes.PUBLIC_RULES_CONSENT_REQUIRED.errorKey
        ) {
          if (data.threadId) {
            discardOptimisticTurn(
              data.threadId,
              data.rootFolderId,
              logger,
              data.userMessageId,
            );
          }
          refreshPublicFolderConsent(logger);
          return false;
        }
        // Credit refusal (402) is an expected outcome, shown as a card below.
        const isCreditRefusal =
          errorType.errorCode === ErrorResponseTypes.PAYMENT_REQUIRED.errorCode;
        // Consent refusal (403 CONSENT_REQUIRED) is expected too: dialog below.
        const isConsentRefusal =
          errorType.errorKey === ErrorResponseTypes.CONSENT_REQUIRED.errorKey;
        // HTTP_ERROR = callApi got a response that is not our API's JSON
        // (e.g. a 200 text/html page from a proxy, captive portal or content
        // filter). It is not a handler rejection: the HTTP status, headers and
        // body snippet live on the "callApi: non-JSON response" row with the
        // same tabId, and errorCode below is only the type's default (500).
        const isNonApiResponse =
          errorType.errorKey === ErrorResponseTypes.HTTP_ERROR.errorKey;
        const isExpectedNonApiResponse =
          isNonApiResponse && result.expected === true;
        // "Message given back" is the report of a send this page gave up.
        const transportAlreadyReported =
          giveUp.signal.aborted ||
          isStreamTransportAlreadyReported(
            attempt.requestId,
            attempt.transportFailureReportedId,
          );
        // An older page can ask for what this build dropped, such as a retired
        // model (prod MMxlu_PTIAPWsrB2): the notice offers the reload.
        const isRefusedAcrossBuilds =
          errorType.errorKey === ErrorResponseTypes.VALIDATION_ERROR.errorKey &&
          isServedByOtherBuild();
        if (isRefusedAcrossBuilds) {
          showUpdateNotice(logger, "refused-request");
        }
        // The page fills in a decision by itself: its refusal there is the
        // page's format, not the person's input.
        const isDecisionUnread = isContinuation && isRefusedAcrossBuilds;
        const userFailMessage = isDecisionUnread
          ? t("post.toolConfirmation.errors.olderPage")
          : giveUp.signal.aborted
            ? t("post.errors.connectionGone.description")
            : // callApi's own words stay, only the browser's are replaced.
              isBrowserNetworkLossMessage(failMessage)
              ? t("post.errors.network.description")
              : failMessage;
        // Only a request that never got a response is a "network error"; a
        // server answer (4xx/5xx) is labelled as such with its status.
        const label = isBrowserNetworkLoss
          ? "Stream request network error"
          : isNonApiResponse
            ? "Stream request got a non-API response"
            : "Stream request rejected by server";
        onFailure?.({
          stage: isBrowserNetworkLoss
            ? "transport"
            : isNonApiResponse
              ? "non-api-response"
              : "server-rejection",
          requestId: attempt.requestId,
          errorKey: errorType.errorKey,
          errorCode: errorType.errorCode,
          message:
            isBrowserNetworkLoss || isNonApiResponse
              ? undefined
              : result.message,
        });
        const activeThreadId = data.threadId;
        // A voice-call clip the server refused as a recording (too short,
        // audio every speech route rejected, our own reply heard through the
        // speakers) starts no turn: drop it and keep the call listening. No
        // card, no toast; the server leaves no thread card for it either.
        const callClip = callSignal ? data.audioInput?.file : null;
        if (
          callClip &&
          (errorType.errorKey ===
            ErrorResponseTypes.VALIDATION_ERROR.errorKey ||
            errorType.errorKey === ErrorResponseTypes.BAD_REQUEST.errorKey)
        ) {
          if (activeThreadId) {
            discardOptimisticTurn(
              activeThreadId,
              data.rootFolderId,
              logger,
              data.userMessageId,
            );
          }
          dropCallSpeech(callClip);
          logger.info("Call clip refused as a recording, dropped", {
            requestId: attempt.requestId,
            errorKey: errorType.errorKey,
            threadId: data.threadId,
            fileSize: callClip.size,
          });
          return false;
        }
        const errorMessageId =
          activeThreadId && !isCreditRefusal && !isConsentRefusal
            ? addErrorMessageToChat(
                activeThreadId,
                data.rootFolderId,
                userFailMessage,
                "HTTP_ERROR",
                null,
                null,
                logger,
                {
                  key: errorType.errorKey,
                  status: errorType.errorCode,
                  requestId: attempt.requestId,
                  ...(isExpectedNonApiResponse ? { expected: true } : {}),
                  ...(transportAlreadyReported
                    ? { reportedByTransport: true }
                    : {}),
                },
              )
            : null;
        const occurrence = {
          message: failMessage,
          model: data.model,
          threadId: data.threadId,
          rootFolderId: data.rootFolderId,
        };
        // Credit refusal: a normal product state with its verified recovery
        // below (top-up / sign-up card), logged as an info business event.
        // Verified third-party HTML portal intercepts are already counted once
        // by callApi under OperationalOutcome.NETWORK_PORTAL_INTERCEPTED.
        // Browser network drops already logged as canonical error rows by
        // callApi under the same requestId stay at debug here.
        (isExpectedNonApiResponse || transportAlreadyReported
          ? logger.debug.bind(logger)
          : isCreditRefusal
            ? logger.info.bind(logger)
            : isBrowserNetworkLoss || isConsentRefusal
              ? logger.warn.bind(logger)
              : logger.error.bind(logger))(label, {
          requestId: attempt.requestId,
          errorKey: errorType.errorKey,
          errorCode: errorType.errorCode,
          errorName: parsedErr.name,
          operation: data.operation,
          errorMessageId,
          online: isOnline(),
          ...(isBrowserNetworkLoss
            ? {
                browserTransportDetail: nearbyBrowserTransportFailure(
                  "websocket",
                  Date.now(),
                ),
                refusalDetail: {
                  visibilityAtStart: requestVisibility,
                  visibilityAtFailure: getVisibilityState(),
                  requestDurationMs: Math.round(
                    performance.now() - requestStartedAt,
                  ),
                  chatErrorCached: errorMessageId !== null,
                },
              }
            : {}),
          ...(isConsentRefusal
            ? {
                refusalDetail: { consentAtSend, isContinuation },
              }
            : {}),
          ...(errorType.errorKey ===
            ErrorResponseTypes.VALIDATION_ERROR.errorKey &&
          requestData.attachments?.length
            ? {
                refusalDetail: {
                  attachmentCount: requestData.attachments.length,
                  attachmentsWithDeclaredType: requestData.attachments.filter(
                    ({ type }) => type !== "",
                  ).length,
                  attachmentsWithAllowedType: requestData.attachments.filter(
                    ({ type }) => isAllowedFileType(type),
                  ).length,
                },
              }
            : {}),
          // A credit refusal is ONE client row per refusal (callApi leaves it
          // to the server, the rollback below is its designed recovery). The
          // translated amounts, model and thread stay out of the fingerprint.
          ...(isCreditRefusal
            ? {
                refusalDetail: {
                  ...occurrence,
                  recovery: data.threadId
                    ? "optimistic turn discarded, draft restored, top-up card shown"
                    : "top-up card shown",
                },
              }
            : occurrence),
        });

        // The provider paused this model after the page was rendered: read the
        // pauses again, so that the picker and the next send know it.
        if (
          errorType.errorKey ===
          ErrorResponseTypes.EXTERNAL_SERVICE_ERROR.errorKey
        ) {
          router.refresh();
        }

        // Consent refusal (uncensored model, no 18+ confirmation yet): the
        // consent dialog, not an error. Status is stale - mark it missing.
        if (isConsentRefusal) {
          markUncensoredConsentMissing(logger);
          holdForConsent(data, model?.name ?? data.model);
          return false;
        }

        // Credit refusal (402): the composer shows a sign-up / top-up card
        // (visible on new and existing threads alike) - no error bubble, no
        // destructive toast.
        if (isCreditRefusal) {
          if (activeThreadId) {
            discardOptimisticTurn(
              activeThreadId,
              data.rootFolderId,
              logger,
              data.userMessageId,
            );
          }
          useAIStreamStore
            .getState()
            .setCreditRefusal(
              creditPolicyReason(errorType.errorKey) ?? true,
              result.message,
              result.allowance,
              data.model,
            );
          return false;
        }
        const dismissToast = toastFailedSend(
          errorMessageId ? (activeThreadId ?? null) : null,
          userFailMessage,
          Infinity,
        );
        if (isBrowserNetworkLoss) {
          watchGivenBack(data, logger, () => {
            dismissToast();
            if (activeThreadId && errorMessageId) {
              removeMessage(
                activeThreadId,
                data.rootFolderId,
                logger,
                errorMessageId,
              );
            }
          });
        }

        return false;
      }

      // POST returned successfully - stream is now running on the server.
      // WS events will drive all UI updates. stream-finished will clean up.
      useAIStreamStore.getState().setCreditRefusal(false);
      logger.debug("Stream triggered successfully (fire-and-forget)", {
        threadId,
      });
      if ((meanwhile.answerFinished || wasGivenBack) && threadId) {
        // That can have been this message's own answer, its events lost with
        // the line, or an earlier copy got it: read the thread instead of
        // waiting for them.
        storeSetPending(threadId, false);
        followAdmittedSend(threadId, data.rootFolderId, logger);
      }
      return true;
    },
    [
      logger,
      t,
      streamMutation,
      locale,
      storeSetPending,
      holdForConsent,
      user,
      availability,
      router,
      toastFailedSend,
    ],
  );

  /**
   * Cancel the stream for a specific thread.
   *
   * 1. Calls the server-side cancel endpoint (triggers AbortErrorHandler for credits).
   * 2. Stops audio playback immediately.
   * 3. Sets aborting state so the stop button shows a spinner.
   * 4. WS stream-finished event (handled by framework + onEvent) does final cleanup.
   * 5. Stop pressed while the stream POST was still in flight: the first cancel
   *    may have reached the server before the run could hear it, so the cancel
   *    is sent again once the POST settles.
   */
  const cancelStream = useCallback<CancelStream>(
    (threadId, onOutcome) =>
      executeCancelStream({
        threadId,
        logger,
        postAtCancel: streamPostsInFlight.get(threadId) ?? null,
        sendCancel: (params) =>
          trackStop(
            threadId,
            cancelUntilAnswered(
              () => cancelMutation.mutateAsync(params),
              () => useAIStreamStore.getState().isAborting(threadId),
            ),
          ),
        setAborting: storeSetAborting,
        clearThread: storeClearThread,
        isAborting: (id) => useAIStreamStore.getState().isAborting(id),
        isPending: (id) => useAIStreamStore.getState().isPending(id),
        isIncognito: (id) =>
          useAIStreamStore.getState().incognitoStreams.has(id),
        isUndelivered: (id) =>
          useAIStreamStore.getState().unconfirmedSends.get(id)?.notArrived ===
          true,
        visibleRunId: (id) => {
          const listening = listeningThreadChannel(id, user, logger);
          return listening
            ? getVisibleRunId(id, listening.rootFolderId, logger)
            : undefined;
        },
        stopAudio: () => getAudioQueue(logger).stop(),
        onOutcome,
        hasThreadListener: (id) => {
          // Same channel the messages view subscribes and the emitter uses.
          const ownerId = user.isPublic ? user.leadId : user.id;
          return Object.values(DefaultFolderId).some((rootFolderId) => {
            const params = { threadId: id };
            const scope = { rootFolderId };
            return hasChannelListener(
              messagesUseResourceChannel(rootFolderId)
                ? buildWsChannel(messagesDefinitions.GET, params, scope, logger)
                : buildUserWsChannel(
                    messagesDefinitions.GET,
                    ownerId,
                    params,
                    scope,
                    logger,
                  ),
            );
          });
        },
        describeThreadDelivery: (id) => {
          const listening = listeningThreadChannel(id, user, logger);
          return listening
            ? {
                rootFolderId: listening.rootFolderId,
                ...describeChannelDelivery(listening.channel),
              }
            : null;
        },
        confirmThreadDelivery: async (id) => {
          const listening = listeningThreadChannel(id, user, logger);
          return listening ? confirmChannelDelivery(listening.channel) : null;
        },
        readServerStreamingState: async (id) => {
          const listening = listeningThreadChannel(id, user, logger);
          if (!listening) {
            return "no-listening-view";
          }
          if (listening.rootFolderId === DefaultFolderId.INCOGNITO) {
            return "incognito-not-stored";
          }
          const response = await apiClient.fetch(
            threadDefinitions.GET,
            logger,
            user,
            { rootFolderId: listening.rootFolderId },
            { threadId: id },
            locale,
          );
          return response.success
            ? response.data.streamingState
            : `read-failed:${response.errorType.errorKey}`;
        },
      }),
    [logger, user, locale, storeSetAborting, storeClearThread, cancelMutation],
  );

  return {
    startStream,
    cancelStream,
  };
}
