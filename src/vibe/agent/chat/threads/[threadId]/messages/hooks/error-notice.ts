"use client";

/**
 * Server error notices that never become a chat message.
 *
 * The `error` event merges its ERROR message into the thread cache, and a
 * merge only patches messages the cache already holds. A notice the server
 * never stores (a voice that cannot speak the reply's language, a failed
 * history compaction) has a fresh id, so the merge dropped it and the person
 * saw nothing (Flow 12-08: "Bella does not support de. Choose a voice that
 * speaks this language." reached the browser and vanished). Such a notice
 * goes to the error toast instead. An error for a stored message is already
 * shown by the merge and gets no toast.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { EndpointLogger } from "next-vibe/logger/types";
import { toast } from "next-vibe/ui/hooks/use-toast";

import { scopedTranslation as aiStreamScopedTranslation } from "../../../../../ai-stream/stream/i18n";
import { isDefaultFolderId } from "../../../../config";
import { getCachedMessages } from "./update-messages";

/** The notice names a message this thread view does not hold. */
export function isNoticeOutsideChat(
  cachedIds: ReadonlySet<string>,
  notice: { id?: string; content?: string | null } | undefined,
): notice is { id: string; content: string } {
  return (
    !!notice?.id &&
    typeof notice.content === "string" &&
    notice.content.length > 0 &&
    !cachedIds.has(notice.id)
  );
}

export function showErrorNoticeOutsideChat({
  threadId,
  rootFolderId,
  notice,
  locale,
  logger,
}: {
  threadId: string;
  rootFolderId: string;
  notice: { id?: string; content?: string | null } | undefined;
  locale: CountryLanguage;
  logger: EndpointLogger;
}): boolean {
  if (!threadId || !isDefaultFolderId(rootFolderId)) {
    return false;
  }
  const cachedIds = new Set(
    getCachedMessages(threadId, rootFolderId, logger).map(
      (message) => message.id,
    ),
  );
  if (!isNoticeOutsideChat(cachedIds, notice)) {
    return false;
  }
  const { t } = aiStreamScopedTranslation.scopedT(locale);
  toast({
    title: t("error.title"),
    description: notice.content,
    variant: "destructive",
  });
  return true;
}
