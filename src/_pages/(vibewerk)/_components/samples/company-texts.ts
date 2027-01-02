import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { navigateTranslationObject } from "next-vibe/core/i18n/core/shared-translation-utils";

import type { Field } from "../fields";
import { type SamplesT, scopedTranslation } from "./i18n";
import { translations } from "./i18n/en";

type SamplesKey = (typeof scopedTranslation)["ScopedTranslationKey"];

function isSamplesKey(key: string): key is SamplesKey {
  return (
    typeof navigateTranslationObject(translations, key.split(".")) === "string"
  );
}

/**
 * The sample texts in the words of one company. Its own word comes first, then
 * the one of the visitor's country, then the plain one.
 */
export function companyTexts(field: Field, locale: CountryLanguage): SamplesT {
  const { t } = scopedTranslation.scopedT(locale);
  const country = getCountryFromLocale(locale);
  return (key, params) =>
    t(
      [`companies.${field}.${key}`, `countries.${country}.${key}`].find(
        isSamplesKey,
      ) ?? key,
      params,
    );
}
