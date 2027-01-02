/** The language of a public document (llms.txt, the feeds): `?locale=` or the default. */

import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";

import { sitemapLocales } from "@/seo/sitemap/build-sitemap";

/** Locale a bare address is written in: the generic English site. */
export function defaultLlmsLocale(): CountryLanguage {
  return (
    sitemapLocales().find((locale) => locale.endsWith("-GLOBAL")) ??
    defaultLocale
  );
}

/**
 * `?locale=de-DE` picks another site locale, `?locale=fr` (bare language,
 * any casing) the site locale of that language; anything else is ignored.
 */
export function resolveLlmsLocale(requested: string | null): CountryLanguage {
  const wanted = (requested ?? "").trim().replaceAll("_", "-").toLowerCase();
  if (!wanted) {
    return defaultLlmsLocale();
  }
  const locales = sitemapLocales();
  const exact = locales.find((locale) => locale.toLowerCase() === wanted);
  if (exact) {
    return exact;
  }
  const language = wanted.split("-")[0];
  const sameLanguage = locales.filter(
    (locale) => locale.split("-")[0] === language,
  );
  return (
    sameLanguage.find((locale) => locale.endsWith("-GLOBAL")) ??
    sameLanguage[0] ??
    defaultLlmsLocale()
  );
}
