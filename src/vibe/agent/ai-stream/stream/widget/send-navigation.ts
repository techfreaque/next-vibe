import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import {
  type SendMessageResult,
  shouldWarnOnThreadRollback,
} from "../hooks/send-message";

interface SendNavigation {
  activeThreadId: string | null;
  currentRootFolderId: string;
  currentSubFolderId: string | null;
  isEmbedded?: boolean;
}

/** A late send may roll back only the composer that adopted its provisional thread. */
export function ownsSendNavigation(
  current: SendNavigation,
  original: SendNavigation,
  provisionalThreadId: string | null,
): boolean {
  return (
    current.activeThreadId ===
      (provisionalThreadId ?? original.activeThreadId) &&
    current.currentRootFolderId === original.currentRootFolderId &&
    current.currentSubFolderId === original.currentSubFolderId
  );
}

/** Publish a thread URL after the server has committed its first send. */
/**
 * Reverting navigation back to the pre-send composer is the designed recovery
 * whenever `startStream` already logged the failure under `requestId` and the
 * user stayed on the provisional thread. Keep warning when the user switched
 * threads or when no canonical stream failure was logged.
 */
export function shouldWarnOnNavigationRevert(
  ownsThread: boolean,
  failure: SendMessageResult["failure"],
): boolean {
  // A logged 402 credit refusal shows its sign-up / top-up card in the
  // composer whichever thread is active, and the draft is restored: the
  // thread switch loses nothing (prod BvcS7pszCgoLq9Dr 2026-12-14).
  if (
    failure?.stage === "server-rejection" &&
    failure.requestId &&
    failure.errorCode === 402
  ) {
    return false;
  }
  return !ownsThread || shouldWarnOnThreadRollback(failure);
}

export function getCommittedThreadUrl(
  locale: CountryLanguage,
  current: SendNavigation,
  result: Pick<SendMessageResult, "success" | "createdThreadId">,
): string | null {
  const { createdThreadId } = result;
  if (
    current.isEmbedded ||
    !result.success ||
    !createdThreadId ||
    current.activeThreadId !== createdThreadId
  ) {
    return null;
  }
  const folderPath = current.currentSubFolderId
    ? `${current.currentRootFolderId}/${current.currentSubFolderId}`
    : current.currentRootFolderId;
  return `/${locale}/threads/${folderPath}/${createdThreadId}`;
}
