import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

export function attachmentPath(
  locale: CountryLanguage,
  attachmentId: string,
): string {
  return `/${locale}/documents/attachment/${encodeURIComponent(attachmentId)}`;
}
