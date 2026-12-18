/**
 * Copy helpers for story, blog and use-case pages that interpolate live
 * catalog models into sentences. A model drops out of the catalog when it is
 * offline, retired or its provider key is missing on the instance (Atlas has
 * no UncensoredLM key). Without these helpers its name renders as "" and its
 * context window as 0: "built for fiction: , GLM", "memory: 0 tokens".
 *
 * - `modelNameList` joins only the live models of a list.
 * - `modelListFact` is that list as a placeholder value.
 * - `modelFact` fills one placeholder from a model, or marks it unavailable.
 * - `modelSentences` cuts every sentence holding an unavailable mark, so a
 *   paragraph keeps its other sentences in every locale without split keys.
 * - `modelCopy` wraps a scoped `t` so every text it returns runs through
 *   `modelSentences`; story components render nothing for an empty string.
 *
 * Server-safe and pure, so loaders, metadata and components can all use it.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  toTranslatedKey,
  type TranslatedKeyType,
} from "next-vibe/core/i18n/core/scoped-translation";
import type { TParams } from "next-vibe/core/i18n/core/static-types";

/** A model lookup result: null or undefined when the model is unavailable. */
export type MaybeModel<T> = T | null | undefined;

/**
 * Placeholder value for an unavailable model's fact. Invisible on its own;
 * `modelSentences` removes every sentence that contains it.
 */
export const UNAVAILABLE_MODEL = "⁣";

/** Live models in their given order; unavailable entries drop out. */
export function liveModels<T>(models: readonly MaybeModel<T>[]): T[] {
  return models.flatMap((model) =>
    model === null || model === undefined ? [] : [model],
  );
}

/**
 * Joins the names of the live models into one locale list.
 * - "and": "A, B and C" (a closed list)
 * - "or": "A, B or C"
 * - "open": "A, B, C" (a list the sentence continues, e.g. "... and more")
 * Unavailable models and duplicate names drop out; "" when none is live.
 */
export function modelNameList(
  models: readonly MaybeModel<{ readonly name: string }>[],
  locale: CountryLanguage,
  kind: "and" | "or" | "open" = "and",
): string {
  const names = [
    ...new Set(
      liveModels(models)
        .map((model) => model.name)
        .filter((name) => name.length > 0),
    ),
  ];
  if (kind === "open") {
    return names.join(", ");
  }
  return new Intl.ListFormat(toIntlLocale(locale), {
    type: kind === "or" ? "disjunction" : "conjunction",
  }).format(names);
}

/**
 * `modelNameList` as one interpolation value: `UNAVAILABLE_MODEL` when no
 * model of the list is live, so `modelSentences` cuts the sentence.
 */
export function modelListFact(
  models: readonly MaybeModel<{ readonly name: string }>[],
  locale: CountryLanguage,
  kind: "and" | "or" | "open" = "and",
): string {
  const list = modelNameList(models, locale, kind);
  return list.length > 0 ? list : UNAVAILABLE_MODEL;
}

/**
 * One interpolation value taken from a model, or `UNAVAILABLE_MODEL` when the
 * model is unavailable. Pass the translated text through `modelSentences`.
 */
export function modelFact<T>(
  model: MaybeModel<T>,
  fact: (model: T) => string | number,
): string | number {
  return model === null || model === undefined
    ? UNAVAILABLE_MODEL
    : fact(model);
}

/**
 * Abbreviations that end in a period mid-sentence in our locales ("ok. 300
 * stron", "1 Mio. Tokens", "z. B.", "e.g."). A period after one of them
 * never ends a sentence.
 */
const ABBREVIATIONS: ReadonlySet<string> = new Set([
  "a",
  "approx",
  "aprox",
  "b",
  "bzw",
  "ca",
  "cca",
  "d",
  "dr",
  "e",
  "ecc",
  "env",
  "etc",
  "evtl",
  "ex",
  "g",
  "ggf",
  "h",
  "i",
  "inkl",
  "itd",
  "mio",
  "mil",
  "mld",
  "mln",
  "mr",
  "mrd",
  "mrs",
  "napr",
  "np",
  "nr",
  "ok",
  "pág",
  "pr",
  "resp",
  "sr",
  "st",
  "tj",
  "tzn",
  "tzv",
  "u",
  "usw",
  "vs",
  "z",
  "zzgl",
]);

/**
 * A run of sentence-ending punctuation, closing quotes, then plain
 * whitespace. A no-break space (\u00A0) after the period glues the next
 * sentence to this one: copy writes ".\u00A0The result is ..." when a
 * sentence only makes sense after the one naming the model, so both drop
 * together.
 */
const SENTENCE_END = /[.!?。।]+["'”’»)]*[ \t\n\r]+/gu;
const TRAILING_WORD = /(\p{L}+)$/u;
const LEADING_LOWERCASE = /^\p{Ll}/u;

/** Splits text into sentences, each keeping its trailing whitespace. */
function splitSentences(text: string): string[] {
  const sentences: string[] = [];
  let start = 0;
  for (const match of text.matchAll(SENTENCE_END)) {
    const end = match.index + match[0].length;
    const before = text.slice(start, match.index);
    const word = TRAILING_WORD.exec(before)?.[1]?.toLowerCase();
    const isAbbreviation =
      match[0].startsWith(".") && word !== undefined && ABBREVIATIONS.has(word);
    if (isAbbreviation || LEADING_LOWERCASE.test(text.slice(end))) {
      continue;
    }
    sentences.push(text.slice(start, end));
    start = end;
  }
  if (start < text.length) {
    sentences.push(text.slice(start));
  }
  return sentences;
}

/**
 * Removes every sentence that names an unavailable model (holds
 * `UNAVAILABLE_MODEL`). The other sentences stay as written. Returns "" when
 * no sentence is left, so the caller can skip the whole paragraph.
 */
export function modelSentences(text: string): string {
  if (!text.includes(UNAVAILABLE_MODEL)) {
    return text;
  }
  return splitSentences(text)
    .filter((sentence) => !sentence.includes(UNAVAILABLE_MODEL))
    .join("")
    .trim();
}

/**
 * Wraps a scoped translation so every text drops the sentences that name an
 * unavailable model. A text left empty renders nothing in ArticleP,
 * ArticleH3, ArticleList, Callout and CardLink.
 *
 * `const { t } = modelCopy(scopedTranslation.scopedT(locale));`
 */
export function modelCopy<K extends string>(scoped: {
  t: (key: K, params?: TParams) => TranslatedKeyType;
}): { t: (key: K, params?: TParams) => TranslatedKeyType } {
  return {
    t: (key, params) => toTranslatedKey(modelSentences(scoped.t(key, params))),
  };
}
