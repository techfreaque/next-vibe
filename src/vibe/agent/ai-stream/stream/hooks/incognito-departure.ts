/**
 * What a page tells the server when its person leaves an incognito answer.
 *
 * `pagehide` is the goodbye: the tab closes, the page navigates away or
 * reloads. Nothing else is one: a dropped line, a locked phone and a switched
 * tab fire no `pagehide`. The server waits for a page to show the chat again
 * before it stops (realtime/server/incognito-departure). Deleting the chat is a
 * Stop at once.
 */

import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { addWindowListener } from "next-vibe/ui/lib/dom";
import { executeMutation } from "next-vibe/unified-ui/hooks/mutation-executor";
import { apiClient } from "next-vibe/unified-ui/hooks/store";

import { ThreadStreamingState } from "../../../chat/enum";
import { useChatStore } from "../../../chat/hooks/store";
import messagesDefinition from "../../../chat/threads/[threadId]/messages/definition";
import cancelDefinition from "../../cancel/definition";
import { useAIStreamStore } from "./store";

interface DeparturePage {
  user: JwtPayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
  /** The incognito chat on screen, which a reload may have opened mid answer. */
  openThreadId: () => string | null;
}

function cancel(
  page: DeparturePage,
  threadId: string,
  pageLeft: boolean,
): void {
  // If the send is not confirmed yet, its message id lets the server find it.
  const messageId =
    useAIStreamStore.getState().unconfirmedSends.get(threadId)?.messageId ??
    undefined;
  void executeMutation({
    endpoint: cancelDefinition.POST,
    logger: page.logger,
    user: page.user,
    locale: page.locale,
    requestData: { threadId, messageId, pageLeft },
    pathParams: undefined,
  });
}

/** The incognito chats this page knows to be answering. */
function answering(page: DeparturePage): Set<string> {
  const { incognitoStreams, isAborting } = useAIStreamStore.getState();
  const ids = new Set(incognitoStreams);
  const open = page.openThreadId();
  if (open) {
    const read = apiClient.getEndpointData(
      messagesDefinition.GET,
      page.logger,
      {
        urlPathParams: { threadId: open },
        requestData: { rootFolderId: DefaultFolderId.INCOGNITO },
      },
    );
    if (
      read?.success &&
      read.data.streamingState === ThreadStreamingState.STREAMING
    ) {
      ids.add(open);
    }
  }
  // A Stop in flight sends its own last copy.
  return new Set([...ids].filter((threadId) => !isAborting(threadId)));
}

let current: DeparturePage | null = null;
let isWatching = false;

/**
 * Listens for as long as the document lives: the chat can be off screen, and
 * its answer still runs, when the tab closes.
 */
export function watchIncognitoDeparture(page: DeparturePage): void {
  current = page;
  if (isWatching) {
    return;
  }
  isWatching = true;
  addWindowListener("pagehide", () => {
    if (current) {
      for (const threadId of answering(current)) {
        cancel(current, threadId, true);
      }
    }
  });
  useChatStore.subscribe((state, before) => {
    if (!current || state.deletedThreadIds === before.deletedThreadIds) {
      return;
    }
    const running = answering(current);
    for (const threadId of state.deletedThreadIds) {
      if (!before.deletedThreadIds.has(threadId) && running.has(threadId)) {
        cancel(current, threadId, false);
      }
    }
  });
}
