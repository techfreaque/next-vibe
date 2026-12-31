import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

export type ExportFormat = "json" | "markdown";

/** The address of an export endpoint that answers with the file itself. */
export function exportFileUrl(
  path: readonly string[],
  format: ExportFormat,
  locale: CountryLanguage,
): string {
  return `/api/${locale}/${path.join("/")}?download=${format}`;
}

/**
 * An export as an agent gets it: each format with the link to its file, and
 * its text only while a model can read it in one piece. The result is stored
 * in the chat and sent to the page, and a whole chat of 13 MB held the server
 * for 0.7 s there (YEAKgr1tEwV6VKQZ).
 */
export function linkLongExport<T extends { json: string; markdown: string }>(
  exported: T,
  path: readonly string[],
  locale: CountryLanguage,
  maxChars: number,
): T & { jsonUrl: string; markdownUrl: string } {
  const readable = (text: string): string =>
    text.length > maxChars ? "" : text;
  return {
    ...exported,
    json: readable(exported.json),
    jsonUrl: exportFileUrl(path, "json", locale),
    markdown: readable(exported.markdown),
    markdownUrl: exportFileUrl(path, "markdown", locale),
  };
}
