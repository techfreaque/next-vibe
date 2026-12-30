import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";

const formatters = new Map<
  ReturnType<typeof getLanguageFromLocale>,
  Intl.DateTimeFormat
>();

/** "4 May 2026" / "4. Mai 2026" / "4 maja 2026" - UTC so SSR and client agree. */
export function formatPublicationDate(
  isoDate: string,
  locale: CountryLanguage,
): string {
  const language = getLanguageFromLocale(locale);
  let formatter = formatters.get(language);
  if (formatter === undefined) {
    formatter = new Intl.DateTimeFormat(language, {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    });
    formatters.set(language, formatter);
  }
  return formatter.format(new Date(`${isoDate}T00:00:00Z`));
}
