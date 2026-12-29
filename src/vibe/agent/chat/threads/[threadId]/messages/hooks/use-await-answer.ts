"use client";

import type { DefaultFolderId } from "next-vibe/core/execution-context";
import type { EndpointLogger } from "next-vibe/logger/types";
import { awaitChannelEvents } from "next-vibe/realtime/client/client";
import {
  buildUserWsChannel,
  buildWsChannel,
} from "next-vibe/realtime/core/channel";
import { useEffect } from "react";

import { ThreadStreamingState } from "../../../../enum";
import { messagesUseResourceChannel } from "../constants";
import definition from "../definition";

/**
 * While an answer runs, its next event is due: the realtime client then asks
 * as soon as the hub misses one heartbeat instead of waiting for the deadline.
 */
export function useAwaitAnswer(
  threadId: string | null,
  rootFolderId: DefaultFolderId,
  ownerId: string | undefined,
  streamingState: ThreadStreamingState | undefined,
  logger: EndpointLogger,
): void {
  const running =
    streamingState !== undefined &&
    streamingState !== ThreadStreamingState.IDLE;
  useEffect((): (() => void) | undefined => {
    if (!running || !threadId) {
      return undefined;
    }
    const params = { threadId };
    const scope = { rootFolderId };
    if (messagesUseResourceChannel(rootFolderId)) {
      return awaitChannelEvents(
        buildWsChannel(definition.GET, params, scope, logger),
      );
    }
    return ownerId
      ? awaitChannelEvents(
          buildUserWsChannel(definition.GET, ownerId, params, scope, logger),
        )
      : undefined;
  }, [logger, ownerId, rootFolderId, running, threadId]);
}
