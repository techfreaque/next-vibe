import { describe, expect, test } from "bun:test";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { PROFILE_COUNTRIES, type ProfileCountry } from "@/tax/compliance/profiles";

import { appTexts } from "../apps/app-texts";
import { scopedTranslation } from "../i18n";
import { knowTexts } from "../industries/know";
import { countryFacts } from "./country-facts";
import { samplePlace } from "./samples/place";
import { sampleVatReturn } from "./samples/vat-return";

/** What exists for German books only. */
const GERMAN = /DATEV|ELSTER|GoBD|XRechnung|SKR0|§ 13b|DATANORM/;

const AT_HOME: Record<ProfileCountry, CountryLanguage> = {
  DE: "de-DE",
  AT: "de-AT",
  SK: "sk-SK",
  XX: "fr-FR",
};

const ABROAD: readonly CountryLanguage[] = [
  "de-AT",
  "en-GB",
  "en-GLOBAL",
  "en-US",
  "fr-FR",
  "pl-PL",
  "sk-SK",
];

function said(locale: CountryLanguage): string {
  const { t } = scopedTranslation.scopedT(locale);
  const { duties } = countryFacts(locale);
  return [
    t(`duties.items.eInvoice.${duties.eInvoice}.text`),
    t(`duties.items.books.${duties.books}.title`),
    t(`duties.items.books.${duties.books}.text`),
    t(`duties.items.vat.${duties.vat}.text`),
    t(`duties.items.audit.${duties.audit}.title`),
    JSON.stringify(appTexts(locale, "accounting")),
    JSON.stringify(appTexts(locale, "tax")),
    JSON.stringify(knowTexts(locale, "trade")),
    JSON.stringify(knowTexts(locale, "townHall")),
    JSON.stringify(knowTexts(locale, "office")),
  ].join("\n");
}

describe("what the site says about a country", () => {
  test("German books are promised in Germany only", () => {
    expect(said("de-DE")).toMatch(GERMAN);
    expect(said("en-DE")).toMatch(GERMAN);
    for (const locale of ABROAD) {
      expect(said(locale)).not.toMatch(GERMAN);
    }
  });

  test("the rules are the ones of the country in the address", () => {
    for (const rules of PROFILE_COUNTRIES) {
      expect(countryFacts(AT_HOME[rules]).rules).toBe(rules);
    }
  });

  test("the sample return is the form of the country", () => {
    for (const locale of Object.values(AT_HOME)) {
      const { lines, headline } = sampleVatReturn(
        locale,
        samplePlace(locale),
        { companyId: "sample", companyName: "Sample" },
        { from: "2026-11-01", to: "2026-11-30" },
        { sales: 10_000, purchases: 4000 },
      );
      expect(lines.length).toBeGreaterThan(0);
      expect(headline?.netDue).toBeGreaterThan(0);
    }
  });
});
