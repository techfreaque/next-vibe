/**
 * The language a ticket is answered in is the language its author writes in,
 * not the language of the page the form was opened on. T-226: Flow writes
 * German on English pages, so every system mail on his tickets (reward
 * lines, notifications) went out as en-GLOBAL.
 *
 * Stopword scoring over the languages the app ships. Short or mixed text
 * returns null and the page locale stays.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { canonicalSeoLocale } from "next-vibe/core/i18n/core/seo-locales";

const STOPWORDS: Readonly<Record<string, readonly string[]>> = {
  de: "der die das und ist nicht ich du es ein eine einen mit für auf den dem zu von sie wir ihr wie was bei auch noch nur aber oder wenn dass kann mir mich dir dich habe hat sind war wird sich im am".split(
    " ",
  ),
  en: "the and is are not i you it a an with for on to of we they how what at also still only but or if that can me my your have has was will be this in as do does".split(
    " ",
  ),
  pl: "i w nie na to jest się z do że jak ale czy po co tak mi mnie ty jestem są był będzie dla od tego bardzo proszę dzięki mam".split(
    " ",
  ),
  es: "el la los las y es no yo tú un una con para en de que se por mi como pero si lo le al del está son hola gracias tengo puedo".split(
    " ",
  ),
  fr: "le la les et est ne pas je tu il un une avec pour sur de que se par mon comme mais si au du ce sont bonjour merci j'ai peux vous nous".split(
    " ",
  ),
  it: "il lo la gli le e è non io tu un una con per su di che si da mio come ma se al del sono ciao grazie ho posso questo".split(
    " ",
  ),
  sk: "a v nie na to je sa z do že ako ale či po čo tak mi ja ty som sú bol bude pre od tohto veľmi prosím ďakujem mám".split(
    " ",
  ),
  pt: "o a os as e é não eu tu um uma com para em de que se por meu como mas se ao do são olá obrigado tenho posso isto".split(
    " ",
  ),
};

const FALLBACK_LOCALE: Readonly<Record<string, CountryLanguage>> = {
  de: "de-DE",
  en: "en-GLOBAL",
  pl: "pl-PL",
  es: "es-ES",
  fr: "fr-FR",
  it: "it-IT",
  sk: "sk-SK",
  pt: "pt-PT",
  hi: "hi-IN",
};

/** Words that belong to several languages score for none of them. */
const WORD_LANGUAGES = new Map<string, number>();
for (const list of Object.values(STOPWORDS)) {
  for (const word of new Set(list)) {
    WORD_LANGUAGES.set(word, (WORD_LANGUAGES.get(word) ?? 0) + 1);
  }
}
/** Words that belong to several languages score for none of them. */
const SHARED = new Set(
  [...WORD_LANGUAGES].filter(([, count]) => count > 1).map(([word]) => word),
);

const MIN_WORDS = 8;
const MIN_HITS = 3;

/** The language code the text is written in, or null when unsure. */
export function detectMessageLanguage(text: string): string | null {
  if (/[ऀ-ॿ]{3}/.test(text)) {
    return "hi";
  }
  const words = text.toLowerCase().match(/[\p{L}']+/gu) ?? [];
  if (words.length < MIN_WORDS) {
    return null;
  }
  const scores = Object.entries(STOPWORDS)
    .map(([language, list]) => {
      const set = new Set(list.filter((word) => !SHARED.has(word)));
      return {
        language,
        score: words.filter((word) => set.has(word)).length,
      };
    })
    .toSorted((a, b) => b.score - a.score);
  const [best, second] = scores;
  if (!best || best.score < MIN_HITS) {
    return null;
  }
  return second && best.score < second.score * 1.5 ? null : best.language;
}

/**
 * The locale a new ticket is stored with: the page locale, unless the
 * message is clearly written in another language.
 */
export function ticketLocaleForMessage(
  pageLocale: CountryLanguage,
  message: string,
): CountryLanguage {
  const detected = detectMessageLanguage(message);
  if (detected === null || pageLocale.startsWith(`${detected}-`)) {
    return pageLocale;
  }
  const fallback = FALLBACK_LOCALE[detected];
  return fallback ? canonicalSeoLocale(fallback) : pageLocale;
}
