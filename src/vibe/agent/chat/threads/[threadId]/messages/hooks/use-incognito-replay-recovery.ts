"use client";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { onChannelResync } from "next-vibe/realtime/client/client";
import { buildUserWsChannel } from "next-vibe/realtime/core/channel";
import {
  addDocumentListener,
  addWindowListener,
  getVisibilityState,
} from "next-vibe/ui/lib/dom";
import { useWidgetUser } from "next-vibe/unified-ui/_shared/use-widget-context";
import { flushCacheWrites } from "next-vibe/unified-ui/hooks/coalesced-cache-writes";
import { onNextNetworkReachable } from "next-vibe/unified-ui/hooks/network-reachable";
import { buildKey } from "next-vibe/unified-ui/hooks/query-key-builder";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useEffect } from "react";
import { z } from "zod";

import resumeDefinition from "../../../../../ai-stream/resume/definition";
import { useAIStreamStore } from "../../../../../ai-stream/stream/hooks/store";
import { ThreadStreamingState } from "../../../../enum";
import { useChatStore } from "../../../../hooks/store";
import { finishIncognitoThreadIfIncognito } from "../../../../incognito/event-persist";
import { saveMessage } from "../../../../incognito/storage";
import definition from "../definition";
import { ChatMessagesRepositoryClient } from "../repository-client";
import { removeAllOptimistic, upsertMessage } from "./update-messages";

/** Coalesce simultaneous resync / pageshow / visibilitychange / mount checks. */
const inFlightRecoveries = new Map<
  string,
  { result: Promise<boolean>; fromReplayGap: boolean; cancelRead: () => void }
>();

/**
 * Mailbox reads lost before any HTTP response, per thread. Without another
 * read the finished reply stays on the server until the visitor switches
 * tabs. Twice per loss streak, like a query hook's lost read, so a mailbox
 * that only ever fails at the transport cannot loop on other answers.
 */
const LOST_MAILBOX_READ_RETRIES = 2;
const lostMailboxReads = new Map<string, number>();

function hasLocalIncognitoRun(threadId: string): boolean {
  const { incognitoStreams, isAborting } = useAIStreamStore.getState();
  return incognitoStreams.has(threadId) || isAborting(threadId);
}

/**
 * Fetch any pending incognito turn delivery from the server mailbox, merge and
 * persist its messages into localStorage and the query cache, and acknowledge
 * receipt once the turn is finished so the server deletes its buffered copy.
 *
 * Returns true when a server delivery was applied.
 */
export async function recoverIncognitoThreadDelivery(params: {
  threadId: string;
  user: JwtPayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
  fromReplayGap: boolean;
  /** Request a new mailbox snapshot after the currently held read. */
  freshReadRequired?: boolean;
}): Promise<boolean> {
  const { threadId, user, logger, locale, fromReplayGap } = params;
  if (!z.uuid().safeParse(threadId).success) {
    return false;
  }

  const existing = inFlightRecoveries.get(threadId);
  if (existing) {
    if (params.freshReadRequired) {
      // The resumed page or live channel asks for a fresh snapshot. A read
      // held on the old connection must release the slot, but once its
      // delivery is being applied, let that write and acknowledgement finish.
      existing.cancelRead();
      await existing.result;
      return recoverIncognitoThreadDelivery({
        ...params,
        freshReadRequired: false,
      });
    }
    if (!fromReplayGap || existing.fromReplayGap) {
      return existing.result;
    }
    const recovered = await existing.result;
    // A foreground read can start before the replay gap. Its empty response
    // is too old to reconcile the run, so let the gap own a fresh read.
    return !recovered && hasLocalIncognitoRun(threadId)
      ? recoverIncognitoThreadDelivery(params)
      : recovered;
  }

  const controller = new AbortController();
  let reading = true;
  const run = (async (): Promise<boolean> => {
    const rootFolderId = DefaultFolderId.INCOGNITO;
    const urlPathParams = { threadId };
    const requestData = { rootFolderId };
    const key = buildKey(
      "query",
      definition.GET,
      urlPathParams,
      logger,
      requestData,
    );
    const hadLocalRun = hasLocalIncognitoRun(threadId);
    let runSettledDuringFetch = false;
    const unsubscribe = hadLocalRun
      ? useAIStreamStore.subscribe(() => {
          runSettledDuringFetch ||= !hasLocalIncognitoRun(threadId);
        })
      : undefined;

    try {
      const pending = await apiClient.fetch(
        resumeDefinition.GET,
        logger,
        user,
        { threadId },
        undefined,
        locale,
        { refetchesOnReconnect: true, signal: controller.signal },
      );
      reading = false;
      if (controller.signal.aborted) {
        return false;
      }

      // A transport failure leaves the mailbox state unknown. Clearing the
      // run here would remove Stop even if the server still has an active turn.
      if (!pending.success) {
        const retries = lostMailboxReads.get(threadId) ?? 0;
        if (pending.noHttpResponse && retries < LOST_MAILBOX_READ_RETRIES) {
          lostMailboxReads.set(threadId, retries + 1);
          onNextNetworkReachable(() => {
            void recoverIncognitoThreadDelivery(params);
          });
        }
        return false;
      }
      lostMailboxReads.delete(threadId);

      if (
        pending.data.deliveryId !== null ||
        pending.data.messages.length > 0
      ) {
        flushCacheWrites(key);
        const delivered = pending.data.messages;
        for (const msg of delivered) {
          upsertMessage(threadId, rootFolderId, logger, msg);
          const stored = await saveMessage(msg, logger);
          if (stored !== msg) {
            // Storage knows the row's place and files, the delivery may not.
            upsertMessage(threadId, rootFolderId, logger, stored);
          }
        }

        const nextState =
          pending.data.streamingState ?? ThreadStreamingState.IDLE;
        apiClient.updateEndpointData(
          definition.GET,
          logger,
          (old) => {
            if (!old?.success) {
              return old;
            }
            return {
              ...old,
              data: {
                ...old.data,
                streamingState: nextState,
              },
            };
          },
          { urlPathParams, requestData },
        );

        if (nextState !== ThreadStreamingState.STREAMING) {
          removeAllOptimistic(threadId, logger);
          const streamState = useAIStreamStore.getState();
          streamState.clearThread(threadId);
          streamState.removeIncognitoStream(threadId);
          useChatStore.getState().clearThreadPendingCreate(threadId);
          await finishIncognitoThreadIfIncognito(
            threadId,
            rootFolderId,
            logger,
          );
          if (pending.data.deliveryId) {
            void apiClient.mutate(
              resumeDefinition.POST,
              logger,
              user,
              { threadId, deliveryId: pending.data.deliveryId },
              undefined,
              locale,
            );
          }
        }
        return true;
      }

      // No pending delivery on the server. If this was a replay gap while a
      // local run was still marked active, reconcile from localStorage and
      // release the local stop control without cancelling a server run.
      if (!fromReplayGap || !hadLocalRun || runSettledDuringFetch) {
        return false;
      }
      const saved = await ChatMessagesRepositoryClient.listMessages(
        threadId,
        {},
        logger,
        locale,
        user,
      );
      if (runSettledDuringFetch || !saved.success) {
        return false;
      }
      flushCacheWrites(key);
      apiClient.updateEndpointData(definition.GET, logger, () => saved, {
        urlPathParams,
        requestData,
      });
      const streamState = useAIStreamStore.getState();
      streamState.clearThread(threadId);
      streamState.removeIncognitoStream(threadId);
      useChatStore.getState().clearThreadPendingCreate(threadId);
      await finishIncognitoThreadIfIncognito(threadId, rootFolderId, logger);
      return false;
    } catch (error) {
      if (controller.signal.aborted) {
        return false;
      }
      logger.error(
        "Could not recover the local incognito thread",
        parseError(error),
      );
      return false;
    } finally {
      unsubscribe?.();
    }
  })().finally(() => {
    if (inFlightRecoveries.get(threadId)?.result === run) {
      inFlightRecoveries.delete(threadId);
    }
  });

  inFlightRecoveries.set(threadId, {
    result: run,
    fromReplayGap,
    cancelRead: () => {
      if (reading) {
        controller.abort();
      }
    },
  });
  return run;
}

export function useIncognitoReplayRecovery(
  threadId: string | null,
  ownerId: string | undefined,
  logger: EndpointLogger,
  locale: CountryLanguage,
): void {
  const user = useWidgetUser();
  useEffect((): (() => void) | undefined => {
    if (!threadId || !ownerId || !user) {
      return undefined;
    }
    if (!z.uuid().safeParse(threadId).success) {
      return undefined;
    }

    const rootFolderId = DefaultFolderId.INCOGNITO;
    const urlPathParams = { threadId };
    const requestData = { rootFolderId };
    const channel = buildUserWsChannel(
      definition.GET,
      ownerId,
      urlPathParams,
      requestData,
      logger,
    );

    const recover = (
      fromReplayGap: boolean,
      freshReadRequired = false,
    ): void => {
      void recoverIncognitoThreadDelivery({
        threadId,
        user,
        logger,
        locale,
        fromReplayGap,
        freshReadRequired,
      });
    };

    // Check immediately on mount / thread switch (covers page reload or
    // returning to a thread whose turn finished while away).
    recover(false);

    // 1. WS replay gap (>120 s disconnect or resume-reconcile), or a channel
    // that only went live long after the mount read above. The second one says
    // nothing about a run started here, so an empty mailbox must not end it.
    const stopResync = onChannelResync(
      channel,
      (request) => recover(!request.beforeFirstAck, request.freshReadRequired),
      () => false,
    );

    // 2. BFCache restore (pageshow) — fetch even if WS has not reconnected yet
    // or if no replay cursor existed when the page was hidden.
    const stopPageShow = addWindowListener("pageshow", (event) => {
      recover(false, event.persisted);
    });

    // 3. Tab foreground / mobile wake / React Native AppState active.
    const stopVisibility = addDocumentListener("visibilitychange", () => {
      if (getVisibilityState() === "visible") {
        recover(false, true);
      }
    });

    // 4. A local run also disappears when its start is refused. Only
    // acknowledge a specific finished delivery after recovering its messages,
    // using the same read/persist/ack sequence as a reconnect.
    let wasRunningLocally = hasLocalIncognitoRun(threadId);
    const stopRunWatch = useAIStreamStore.subscribe(() => {
      const isRunningNow = hasLocalIncognitoRun(threadId);
      if (wasRunningLocally && !isRunningNow) {
        recover(false);
      }
      wasRunningLocally = isRunningNow;
    });

    return (): void => {
      stopPageShow();
      stopVisibility();
      stopRunWatch();
      // The keeper still receives the runtime events when the view changes.
      // Keep listening for a replay gap for as long as it holds this run.
      if (!hasLocalIncognitoRun(threadId)) {
        stopResync();
        return;
      }
      const unsubscribe = useAIStreamStore.subscribe(() => {
        if (!hasLocalIncognitoRun(threadId)) {
          stopResync();
          unsubscribe();
        }
      });
    };
  }, [threadId, ownerId, logger, locale, user]);
}
