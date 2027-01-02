"use client";

/**
 * IncognitoStreamKeeper
 *
 * Incognito threads live ONLY in localStorage and their streamed content
 * arrives ONLY via WS events on the messages channel — there is no server
 * copy to refetch. The messages widget subscribes only to the ACTIVE thread,
 * so navigating to a different thread/folder mid-stream would silently drop
 * the rest of the response.
 *
 * This keeper holds a headless useEndpoint subscription for every incognito
 * thread with a running stream (tracked in useAIStreamStore.incognitoStreams,
 * registered by useAIStream.startStream, released by the stream-finished
 * onEvent). The read primes the messages query cache from localStorage via
 * the client route, so the framework merge + incognito persistence handlers
 * operate on the real cache even while the thread is not being viewed.
 *
 * The keeper subscribes for the ACTIVE thread too — deliberately overlapping
 * the messages widget's own subscription. A handoff (unsubscribe on navigate,
 * resubscribe here) would drop every chunk emitted in the gap; an overlap
 * drops none. Double-application is impossible: channel subscriptions are
 * ref-counted client-side (one wire subscription, N handlers) and
 * useEndpointSubscription applies each event exactly once per cache key
 * (owner registry) no matter how many instances share it.
 *
 * Each kept chat also joins its page channel, so that the server sees a page is
 * still there when another one says goodbye (incognito-departure).
 */

import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { joinChannel } from "next-vibe/realtime/client/client";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import type { JSX } from "react";
import { useEffect, useMemo } from "react";

import { DefaultFolderId } from "../../../../core/execution-context";
import { useChatNavigationStoreApi } from "../../../chat/hooks/use-chat-navigation-store";
import messagesDefinition from "../../../chat/threads/[threadId]/messages/definition";
import { useIncognitoDeliveryCompletion } from "../../../chat/threads/[threadId]/messages/hooks/use-incognito-replay-recovery";
import { incognitoPageContactChannel } from "../incognito-page-contact";
import { watchIncognitoDeparture } from "./incognito-departure";
import { useAIStreamStore } from "./store";

interface KeeperProps {
  user: JwtPayloadType;
  logger: EndpointLogger;
}

function KeeperSubscription({
  threadId,
  user,
  logger,
}: KeeperProps & { threadId: string }): null {
  const options = useMemo(
    () => ({
      read: {
        urlPathParams: { threadId },
        initialState: { rootFolderId: DefaultFolderId.INCOGNITO },
        queryOptions: { enabled: true, staleTime: Infinity },
      },
      subscribeToEvents: true,
    }),
    [threadId],
  );
  useEndpoint(messagesDefinition, options, logger, user);
  const locale = useWidgetLocale();
  useEffect(
    () =>
      joinChannel(
        incognitoPageContactChannel(
          user.isPublic ? user.leadId : user.id,
          threadId,
        ),
        locale,
        logger,
        user.isPublic,
      ),
    [threadId, locale, logger, user],
  );
  return null;
}

export function IncognitoStreamKeeper({
  user,
  logger,
}: KeeperProps): JSX.Element | null {
  const locale = useWidgetLocale();
  useIncognitoDeliveryCompletion(user, logger, locale);
  const navigation = useChatNavigationStoreApi();
  useEffect(() => {
    watchIncognitoDeparture({
      user,
      logger,
      locale,
      openThreadId: () => {
        const open = navigation.getState();
        return open.currentRootFolderId === DefaultFolderId.INCOGNITO
          ? open.activeThreadId
          : null;
      },
    });
  }, [navigation, user, logger, locale]);
  const incognitoStreams = useAIStreamStore((s) => s.incognitoStreams);
  const abortingThreads = useAIStreamStore((s) => s.abortingThreads);
  const threadIds = useMemo(() => {
    const ids = new Set(incognitoStreams);
    for (const [threadId, keepIncognito] of abortingThreads) {
      if (keepIncognito) {
        ids.add(threadId);
      }
    }
    return [...ids];
  }, [abortingThreads, incognitoStreams]);

  if (threadIds.length === 0) {
    return null;
  }
  return (
    <>
      {threadIds.map((threadId) => (
        <KeeperSubscription
          key={threadId}
          threadId={threadId}
          user={user}
          logger={logger}
        />
      ))}
    </>
  );
}
