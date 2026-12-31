/**
 * The wording of a question in the reader's language. Models are always asked
 * in English; translations exist for some languages only.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";

export interface QuestionTexts {
  questionEn: string;
  questionDe: string | null;
  questionPl: string | null;
  questionFr: string | null;
  questionIt: string | null;
  questionEs: string | null;
  questionSk: string | null;
  questionHi: string | null;
}

type Language = ReturnType<typeof getLanguageFromLocale>;

/** Null when the question has no wording in this language. */
export function translatedQuestion(
  texts: QuestionTexts,
  language: Language,
): string | null {
  const byLanguage: Partial<Record<Language, string | null>> = {
    en: texts.questionEn,
    de: texts.questionDe,
    pl: texts.questionPl,
    fr: texts.questionFr,
    it: texts.questionIt,
    es: texts.questionEs,
    sk: texts.questionSk,
    hi: texts.questionHi,
  };
  return byLanguage[language] ?? null;
}

export function questionText(
  texts: QuestionTexts,
  locale: CountryLanguage,
): string {
  return (
    translatedQuestion(texts, getLanguageFromLocale(locale)) ?? texts.questionEn
  );
}
