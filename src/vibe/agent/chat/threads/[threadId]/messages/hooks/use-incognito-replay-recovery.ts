"use client";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";
import { onChannelResync } from "next-vibe/realtime/client/client";
import { buildUserWsChannel } from "next-vibe/realtime/core/channel";
import { useWidgetUser } from "next-vibe/unified-ui/_shared/use-widget-context";
import { flushCacheWrites } from "next-vibe/unified-ui/hooks/coalesced-cache-writes";
import { buildKey } from "next-vibe/unified-ui/hooks/query-key-builder";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useEffect } from "react";

import { useAIStreamStore } from "../../../../../ai-stream/stream/hooks/store";
import { useChatStore } from "../../../../hooks/store";
import { finishIncognitoThreadIfIncognito } from "../../../../incognito/event-persist";
import definition from "../definition";
import { ChatMessagesRepositoryClient } from "../repository-client";

export function useIncognitoReplayRecovery(
  threadId: string | null,
  ownerId: string | undefined,
  logger: EndpointLogger,
  locale: CountryLanguage,
): void {
  const user = useWidgetUser();
  useEffect((): (() => void) | undefined => {
    if (!threadId || !ownerId) {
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
    const key = buildKey(
      "query",
      definition.GET,
      urlPathParams,
      logger,
      requestData,
    );
    const hasLocalRun = (): boolean => {
      const { incognitoStreams, isAborting } = useAIStreamStore.getState();
      return incognitoStreams.has(threadId) || isAborting(threadId);
    };

    // Incognito can replay retained socket events, but a gap in that replay
    // has no server snapshot. Discard the interrupted tail and release the
    // local stop control without cancelling the server's run.
    const recover = async (): Promise<void> => {
      if (!hasLocalRun()) {
        return;
      }
      let runSettled = false;
      const unsubscribe = useAIStreamStore.subscribe(() => {
        runSettled ||= !hasLocalRun();
      });
      try {
        const saved = await ChatMessagesRepositoryClient.listMessages(
          threadId,
          {},
          logger,
          locale,
          user,
        );
        if (runSettled || !saved.success) {
          return;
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
      } catch (error) {
        logger.error(
          "Could not recover the local incognito thread",
          parseError(error),
        );
      } finally {
        unsubscribe();
      }
    };

    const stop = onChannelResync(
      channel,
      () => void recover(),
      () => false,
    );
    return (): void => {
      // The keeper still receives the runtime events when the view changes.
      // Keep listening for a replay gap for as long as it holds this run.
      if (!hasLocalRun()) {
        stop();
        return;
      }
      const unsubscribe = useAIStreamStore.subscribe(() => {
        if (!hasLocalRun()) {
          stop();
          unsubscribe();
        }
      });
    };
  }, [threadId, ownerId, logger, locale, user]);
}
