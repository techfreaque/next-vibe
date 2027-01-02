import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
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

/** The sample texts in the words of one company. The trade has the plain ones. */
export function companyTexts(field: Field, locale: CountryLanguage): SamplesT {
  const { t } = scopedTranslation.scopedT(locale);
  return (key, params) => {
    const own = `companies.${field}.${key}`;
    return t(isSamplesKey(own) ? own : key, params);
  };
}
