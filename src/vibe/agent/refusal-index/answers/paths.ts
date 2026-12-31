/** Locale-less addresses of the public question pages. */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { canonicalPageUrl } from "next-vibe/core/i18n/core/metadata";
import { canonicalSeoLocale } from "next-vibe/core/i18n/core/seo-locales";

export const REFUSED_PATH = "/refused";

export function refusedPath(slug: string): string {
  return `${REFUSED_PATH}/${slug}`;
}

/**
 * The address people pass on. English leaves the locale out, so it is short and
 * opens in the reader's language. Others keep theirs: the preview picture is
 * fetched without a language and would turn English.
 */
export function refusedShareUrl(slug: string, locale: CountryLanguage): string {
  if (getLanguageFromLocale(locale) !== "en") {
    return canonicalPageUrl(locale, refusedPath(slug).slice(1));
  }
  return new URL(refusedPath(slug), canonicalPageUrl(locale, "")).href;
}

/** Link preview picture of one question, outside /api so crawlers may read it. */
export function shareImagePath(slug: string, locale: CountryLanguage): string {
  return `/refused.png?${new URLSearchParams({ question: slug, locale: canonicalSeoLocale(locale) }).toString()}`;
}
