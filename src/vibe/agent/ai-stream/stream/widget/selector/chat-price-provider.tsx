"use client";

import { notifyManager } from "@tanstack/react-query";
import {
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { queryClient, useApiStore } from "next-vibe/unified-ui/hooks/store";
import type { JSX, ReactNode } from "react";
import { useCallback, useMemo, useRef, useSyncExternalStore } from "react";

import { useKnownProviderAvailability } from "../../../../availability/env-availability-store";
import { NEW_MESSAGE_ID, ThreadStreamingState } from "../../../../chat/enum";
import { useChatBootContext } from "../../../../chat/hooks/context";
import { useChatNavigationStore } from "../../../../chat/hooks/use-chat-navigation-store";
import messagesDefinition, {
  type MessageListResponseOutput,
} from "../../../../chat/threads/[threadId]/messages/definition";
import type { ChargedTurn } from "../../../../models/pricing/chat-price";
import {
  ChatPriceContext,
  ChatPriceRoute,
} from "../../../../models/widget/model-credit-display";
import {
  type ChatModelOption,
  getChatModelForUser,
  isChatModelId,
  routeLacksImageInput,
} from "../../../models";
import { rowsHoldPicture } from "../../../repository/setup/rows-hold-picture";
import { useChatInputStore } from "../../hooks/input-store";

type Messages = MessageListResponseOutput["messages"];

/** The end of the shown chat: the chosen branch, else its newest message. */
function shownLeafId(
  messages: Messages,
  chosen: string | null,
): string | undefined {
  if (chosen && messages.some(({ id }) => id === chosen)) {
    return chosen;
  }
  let newest = messages[0];
  for (const message of messages) {
    if (newest && message.createdAt >= newest.createdAt) {
      newest = message;
    }
  }
  return newest?.id;
}

/** The messages up to `leafId`, oldest first. Older pages can be missing. */
function shownBranch(messages: Messages, leafId: string): Messages {
  const byId = new Map(messages.map((message) => [message.id, message]));
  const branch: Messages = [];
  let message = byId.get(leafId);
  while (message) {
    byId.delete(message.id);
    branch.push(message);
    message = message.parentId ? byId.get(message.parentId) : undefined;
  }
  return branch.toReversed();
}

/** Expected prompt of the next message; undefined while nothing is measured. */
function estimateBranchInput(branch: Messages): number | undefined {
  const encoder = new TextEncoder();
  let addedTokens = 0;
  for (const message of branch.toReversed()) {
    // Bytes also approximate denser non-Latin text better than JS code units.
    addedTokens += Math.ceil(encoder.encode(message.content ?? "").length / 4);
    // The last measured prompt already included its ancestors. This also
    // anchors the estimate when older pages are absent from the client cache.
    const measured = message.metadata?.turnTiming?.promptEstimate?.tokens;
    if (measured !== undefined && measured > 0) {
      return measured + addedTokens;
    }
  }
  return undefined;
}

/** What each finished turn of the branch used and cost, oldest first. */
export function chargedTurns(
  branch: Messages,
  routeOf: (
    modelId: string,
    holdsPicture: boolean,
  ) => ChatModelOption | undefined,
): ChargedTurn[] {
  const turns = new Map<string, ChargedTurn>();
  for (const [index, { id, sequenceId, model, metadata }] of branch.entries()) {
    if (!metadata?.creditCost || !model) {
      continue;
    }
    const key = sequenceId ?? id;
    const turn = turns.get(key) ?? {
      credits: 0,
      uncachedInputTokens: 0,
      cachedInputTokens: 0,
      outputTokens: 0,
      promptTokens: metadata.turnTiming?.promptEstimate?.tokens,
      route: routeOf(model, rowsHoldPicture(branch.slice(0, index))),
    };
    turn.credits += metadata.creditCost;
    turn.uncachedInputTokens += metadata.promptTokens ?? 0;
    turn.cachedInputTokens += metadata.cachedInputTokens ?? 0;
    turn.outputTokens += metadata.completionTokens ?? 0;
    turns.set(key, turn);
  }
  return [...turns.values()];
}

function subscribeToMessages(onChange: () => void): () => void {
  // Not in the middle of another component's render.
  return queryClient
    .getQueryCache()
    .subscribe(notifyManager.batchCalls(onChange));
}

/**
 * Prices inside are the ones of the next message in the open chat: its last
 * charges, its length and the route that will answer. Not enabled (a selector
 * for another message) they are the ones of a first message.
 */
export function ChatPriceProvider({
  enabled,
  children,
}: {
  enabled: boolean;
  children: ReactNode;
}): JSX.Element {
  const logger = useWidgetLogger();
  const threadId = useChatNavigationStore((state) => state.activeThreadId);
  const leafMessageId = useChatNavigationStore((state) => state.leafMessageId);
  const rootFolderId = useChatNavigationStore(
    (state) => state.currentRootFolderId,
  );
  const { initialMessagesData, initialThreadId } = useChatBootContext();
  // Controlled selectors can act on a different message, so only the composer
  // uses the current branch to estimate a price.
  const composerThread = enabled ? threadId : null;
  const bootMessages =
    composerThread && composerThread === initialThreadId
      ? initialMessagesData?.messages
      : undefined;
  // The price is for the next message. Counting a running answer again for
  // every piece of its text would keep the page busy for nothing.
  const counted = useRef<{
    branch: string;
    messages: MessageListResponseOutput["messages"];
  } | null>(null);
  const messages = useSyncExternalStore(
    subscribeToMessages,
    () => {
      if (!composerThread || composerThread === NEW_MESSAGE_ID) {
        return undefined;
      }
      const cached = useApiStore
        .getState()
        .getEndpointData(messagesDefinition.GET, logger, {
          urlPathParams: { threadId: composerThread },
          requestData: { rootFolderId },
        });
      if (!cached?.success) {
        return bootMessages;
      }
      const branch = `${composerThread}:${leafMessageId}`;
      if (
        counted.current?.branch !== branch ||
        cached.data.streamingState !== ThreadStreamingState.STREAMING
      ) {
        counted.current = { branch, messages: cached.data.messages };
      }
      return counted.current.messages;
    },
    () => bootMessages,
  );
  const user = useWidgetUser();
  const availability = useKnownProviderAvailability();
  const { basis, holdsPicture } = useMemo(() => {
    const leafId = messages && shownLeafId(messages, leafMessageId);
    if (!messages || !leafId) {
      return {
        basis: { turns: [], promptTokens: undefined },
        holdsPicture: false,
      };
    }
    const branch = shownBranch(messages, leafId);
    return {
      basis: {
        turns: chargedTurns(branch, (modelId, holdsPictureThen) =>
          user && availability && isChatModelId(modelId)
            ? getChatModelForUser(
                modelId,
                user,
                availability,
                holdsPictureThen ? routeLacksImageInput : undefined,
              )
            : undefined,
        ),
        promptTokens: estimateBranchInput(branch),
      },
      holdsPicture: rowsHoldPicture(branch),
    };
  }, [messages, leafMessageId, user, availability]);
  const attachesPicture = useChatInputStore((state) =>
    state.attachments.some((file) => file.type.startsWith("image/")),
  );
  const needsPictureRoute = enabled && (attachesPicture || holdsPicture);
  const priceRoute = useCallback(
    (modelId: string): ChatModelOption | undefined =>
      user && availability && isChatModelId(modelId)
        ? getChatModelForUser(
            modelId,
            user,
            availability,
            needsPictureRoute ? routeLacksImageInput : undefined,
          )
        : undefined,
    [user, availability, needsPictureRoute],
  );
  return (
    <ChatPriceRoute.Provider value={priceRoute}>
      <ChatPriceContext.Provider value={basis}>
        {children}
      </ChatPriceContext.Provider>
    </ChatPriceRoute.Provider>
  );
}
