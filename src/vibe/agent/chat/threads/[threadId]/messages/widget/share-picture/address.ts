import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { canonicalPageUrl } from "next-vibe/core/i18n/core/metadata";

/**
 * The address a person can add to a picture, if there is one. A public thread
 * has its own; a shared one does not, because its address opens the whole chat
 * to everyone who sees it.
 */
export function pictureAddress({
  locale,
  threadId,
  rootFolderId,
  referralCode,
}: {
  locale: CountryLanguage;
  threadId: string;
  rootFolderId: DefaultFolderId | null;
  referralCode: string | null;
}): string | null {
  if (rootFolderId === DefaultFolderId.PUBLIC) {
    const url = canonicalPageUrl(
      locale,
      `threads/${DefaultFolderId.PUBLIC}/${threadId}`,
    );
    return url.replace(/^https?:\/\//, "");
  }
  return referralCode
    ? `${websiteHost(locale)}/r/${encodeURIComponent(referralCode)}`
    : null;
}

export function websiteHost(locale: CountryLanguage): string {
  return new URL(canonicalPageUrl(locale, "")).host;
}
