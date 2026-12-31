/**
 * Which editions of the question pages search engines may list. A question
 * exists in some languages only; the other editions would be the English page
 * with a translated frame, so they stay out of the index.
 */

import type { Metadata } from "next";
import type { QuestionSummary } from "next-vibe/agent/refusal-index/answers/definition";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  canonicalPageUrl,
  NOINDEX_FOLLOW_ROBOTS,
} from "next-vibe/core/i18n/core/metadata";
import {
  canonicalSeoLocale,
  SEO_DEFAULT_LOCALE,
  SEO_LOCALES,
} from "next-vibe/core/i18n/core/seo-locales";

type WithLanguages = Pick<QuestionSummary, "languages">;

/** One edition per language: regional English pages are the same text. */
export function refusedSeoLocales(
  questions: readonly WithLanguages[],
): CountryLanguage[] {
  const languages = new Set(questions.flatMap((entry) => entry.languages));
  return SEO_LOCALES.filter((locale) => {
    const language = getLanguageFromLocale(locale);
    return (
      languages.has(language) &&
      (language !== "en" || locale === SEO_DEFAULT_LOCALE)
    );
  });
}

/** Overrides for `metadataGenerator` on an edition that is not listed itself. */
export function refusedEditionMetadata(
  locale: CountryLanguage,
  path: string,
  seoLocales: readonly CountryLanguage[],
): Partial<Metadata> {
  if (seoLocales.includes(canonicalSeoLocale(locale))) {
    return {};
  }
  if (getLanguageFromLocale(locale) !== "en") {
    return { robots: NOINDEX_FOLLOW_ROBOTS };
  }
  const canonical = canonicalPageUrl(SEO_DEFAULT_LOCALE, path);
  return { alternates: { canonical }, openGraph: { url: canonical } };
}
