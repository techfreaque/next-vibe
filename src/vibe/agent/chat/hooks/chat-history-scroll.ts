import { DOM_IDS } from "next-vibe/agent/chat/threads/[threadId]/messages/widget/layout";
import {
  getDocumentBody,
  getElementById,
  querySelector,
} from "next-vibe/ui/lib/dom";

interface ChatScrollLocation {
  threadId: string | null;
  messageId: string | null;
}

function scrollKey(location: ChatScrollLocation): string {
  return `${location.threadId ?? ""}/${location.messageId ?? ""}`;
}

export function createChatHistoryScroll(): {
  restore: (location: ChatScrollLocation, returning: boolean) => void;
  cancel: () => void;
} {
  const positions = new Map<string, number>();
  let current: ChatScrollLocation | null = null;
  let pending: (() => void) | null = null;

  const cancel = (): void => {
    pending?.();
    pending = null;
  };

  return {
    cancel,
    restore: (location, returning): void => {
      const key = scrollKey(location);
      if (current && scrollKey(current) === key) {
        return;
      }
      const previousContainer = getElementById(DOM_IDS.MESSAGES_CONTAINER);
      const replaceContainer =
        current !== null && current.threadId !== location.threadId;
      if (current?.threadId && previousContainer && !pending) {
        positions.set(scrollKey(current), previousContainer.scrollTop);
      }
      cancel();
      current = location;
      const position = returning ? positions.get(key) : undefined;
      const body = getDocumentBody();
      if (!body || (position === undefined && !location.messageId)) {
        return;
      }

      let frame = 0;
      const restore = (): void => {
        frame = 0;
        const container = getElementById(DOM_IDS.MESSAGES_CONTAINER);
        if (
          !container ||
          (replaceContainer && container === previousContainer)
        ) {
          return;
        }
        const anchor = location.messageId
          ? querySelector(
              `#${DOM_IDS.MESSAGES_CONTAINER} [data-chat-message-ids~="${CSS.escape(location.messageId)}"]`,
            )
          : null;
        if (position === undefined && !anchor) {
          return;
        }
        if (position !== undefined) {
          // Wait for messages to render before applying an inner scroll offset.
          if (
            container.scrollHeight - container.clientHeight < position &&
            !anchor
          ) {
            return;
          }
          container.scrollTop = position;
        } else {
          anchor?.scrollIntoView({ block: "nearest" });
        }
        cancel();
      };
      const schedule = (): void => {
        if (!frame) {
          frame = requestAnimationFrame(restore);
        }
      };
      const observer = new MutationObserver(schedule);
      observer.observe(body, { childList: true, subtree: true });
      pending = (): void => {
        observer.disconnect();
        cancelAnimationFrame(frame);
      };
      schedule();
    },
  };
}
