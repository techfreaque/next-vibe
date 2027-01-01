"use client";

import type { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { supportsPictures } from "next-vibe/ui/components/picture-frame";
import { type JSX, lazy, type ReactNode, Suspense, useEffect } from "react";

import type { ChatMessage } from "../../../../../db";
import type { CollapseStateStore } from "../../hooks/use-collapse-state";
import { scopedTranslation } from "./i18n";
import { useSharePictureStore } from "./store";

const SharePictureDialog = lazy(() =>
  import("./dialog").then((module) => ({ default: module.SharePictureDialog })),
);

/** "Share as picture" for one answer or, without one, for the open thread. */
export function SharePictureAction({
  threadId,
  messageId,
  locale,
  children,
}: {
  threadId: string;
  messageId: string | null;
  locale: CountryLanguage;
  /** The control in the look of the place it stands in. */
  children: (control: { label: string; open: () => void }) => ReactNode;
}): ReactNode {
  const open = useSharePictureStore((state) => state.open);
  if (!supportsPictures) {
    return null;
  }
  const { t } = scopedTranslation.scopedT(locale);
  return children({
    label: t("title"),
    open: () => open({ threadId, messageId }),
  });
}

export interface SharedChat {
  threadId: string;
  rootFolderId: DefaultFolderId;
  locale: CountryLanguage;
  /** Every loaded message, and the branch of them that is shown. */
  messages: ChatMessage[];
  path: ChatMessage[];
  isRunning: boolean;
  /** What is open and what is folded in the chat. */
  collapseState: CollapseStateStore | null;
  /** Loads messages before or after the loaded ones; null when none are left. */
  loadOlder: (() => void) | null;
  loadNewer: (() => void) | null;
  isLoadingOlder: boolean;
  isLoadingNewer: boolean;
}

/** The dialog of both, once in every list of messages. */
export function SharePicture(chat: SharedChat): JSX.Element | null {
  const { threadId } = chat;
  const request = useSharePictureStore((state) => state.request);
  const close = useSharePictureStore((state) => state.close);
  // A chat that is left takes its dialog along, never the one of another list.
  useEffect(() => (): void => close(threadId), [threadId, close]);
  return request?.threadId === threadId ? (
    <Suspense>
      <SharePictureDialog
        {...chat}
        messageId={request.messageId}
        onClose={() => close(threadId)}
      />
    </Suspense>
  ) : null;
}
