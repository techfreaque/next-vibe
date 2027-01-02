import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { type CountryFacts, countryFacts } from "../_components/country-facts";
import { type Field, KNOW } from "../_components/fields";
import { site } from "../site";
import { scopedTranslation } from "./i18n";

type Know = (typeof KNOW)[number];

type KnowKey =
  | `items.${Field}.know.${Know}`
  | `country.DE.trade.${Know}`
  | "country.DE.townHall.first"
  | "country.DE.office.missing"
  | "country.AT.trade.second"
  | "country.SK.trade.second";

/** Where a country has its own rules, its own text. */
function knowKey({ rules }: CountryFacts, field: Field, fact: Know): KnowKey {
  if (rules === "DE" && field === "trade") {
    return `country.DE.trade.${fact}`;
  }
  if (rules === "DE" && field === "townHall" && fact === "first") {
    return "country.DE.townHall.first";
  }
  if (rules === "DE" && field === "office" && fact === "missing") {
    return "country.DE.office.missing";
  }
  if (
    (rules === "AT" || rules === "SK") &&
    field === "trade" &&
    fact === "second"
  ) {
    return `country.${rules}.trade.second`;
  }
  return `items.${field}.know.${fact}`;
}

/** What only this trade has to know, in the country of the address. */
export function knowTexts(
  locale: CountryLanguage,
  field: Field,
): { title: string; text: string }[] {
  const { t } = scopedTranslation.scopedT(locale);
  const facts = countryFacts(locale);
  return KNOW.map((fact) => {
    const key = knowKey(facts, field, fact);
    return {
      title: t(`${key}.title`),
      text: t(`${key}.text`, { name: site.name, from: facts.eInvoicesFrom }),
    };
  });
}
