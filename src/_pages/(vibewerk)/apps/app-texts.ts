import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import {
  APP_FACTS,
  type AppKey,
  type Screen,
  THINGS,
} from "../_components/app-facts";
import { countryFacts, screenIn } from "../_components/country-facts";
import { scopedTranslation } from "./i18n";

interface AppTexts {
  question: string;
  answer: string;
  things: { title: string; text: string; screen: Screen }[];
}

/** What the page of an app says in the country of the address. */
export function appTexts(locale: CountryLanguage, key: AppKey): AppTexts {
  const { t } = scopedTranslation.scopedT(locale);
  const facts = countryFacts(locale);
  const { books, vat } = facts.duties;
  const texts: AppTexts = {
    question: t(`items.${key}.question`),
    answer: t(`items.${key}.answer`),
    things: THINGS.map((thing, index) => ({
      title: t(`items.${key}.things.${thing}.title`),
      text: t(`items.${key}.things.${thing}.text`),
      screen: screenIn(facts, APP_FACTS[key].screens[index]),
    })),
  };
  if (key === "accounting" && books === "DE_HGB") {
    texts.things[2] = {
      ...texts.things[2],
      title: t("country.accounting.DE_HGB.title"),
      text: t("country.accounting.DE_HGB.text"),
    };
  }
  if (key === "tax" && vat !== "GENERIC") {
    texts.answer = t(`country.tax.${vat}.answer`);
    texts.things[0] = {
      ...texts.things[0],
      title: t(`country.tax.${vat}.title`),
      text: t(`country.tax.${vat}.text`),
    };
  }
  return texts;
}
