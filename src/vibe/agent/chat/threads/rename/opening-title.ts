/**
 * The title a chat is created with: the opening words of its first message.
 * The model gives it a better one through rename-thread, but that call is the
 * model's choice; a chat must be recognisable in the list without it.
 * Used by the browser (optimistic row, incognito) and the server alike, so
 * both show the same title.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { scopedTranslation as chatScopedTranslation } from "../../i18n";

/** Longest opening title, in characters. */
export const OPENING_TITLE_MAX_CHARS = 60;

/** A cut at a space keeps at least this much, else the word itself is cut. */
const MIN_CHARS_BEFORE_SPACE = 20;

export function openingTitle(
  text: string | null | undefined,
  locale: CountryLanguage,
): string {
  const line = (text ?? "")
    .split(/[\r\n]+/)
    .find((candidate) => /[\p{L}\p{N}]/u.test(candidate));
  if (line === undefined) {
    // Only files, a recording without words, or symbols
    return chatScopedTranslation.scopedT(locale).t("common.newChat");
  }
  // Use native replacement to avoid browser shims that misread literal Markdown as regex.
  const words = line
    .replace(/\*\*/gu, "")
    .replace(/^(?:[\s#>*`]+|[-+]\s+)+/u, "")
    .replace(/\s+/gu, " ")
    .trim();
  if (words.length <= OPENING_TITLE_MAX_CHARS) {
    return words;
  }
  const cut = words
    .slice(0, OPENING_TITLE_MAX_CHARS - 1)
    // Half an emoji at the cut
    .replace(/[\uD800-\uDBFF]$/, "");
  const lastSpace = cut.lastIndexOf(" ");
  const kept =
    lastSpace >= MIN_CHARS_BEFORE_SPACE ? cut.slice(0, lastSpace) : cut;
  return `${kept}…`;
}
