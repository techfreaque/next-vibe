import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";

export function formatTaxRateLocation(
  country: string | null,
  region: string | null,
  locale: string,
  anyCountry: string,
): string | undefined {
  const name =
    country === "XX"
      ? anyCountry
      : country && /^[A-Z]{2}$/u.test(country)
        ? new Intl.DisplayNames(stableIntlLocale(locale), {
            type: "region",
          }).of(country)
        : country;
  return [name, region].filter(Boolean).join(", ") || undefined;
}
