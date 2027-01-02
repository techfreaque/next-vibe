import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { formatDate } from "next-vibe/core/i18n/core/localization-utils";

import { getTravelProfile } from "@/expenses/travel/shared/country-rules";
import { holidayCoverage } from "@/hr/shared/country-rules";
import {
  type CountryProfile,
  getCountryProfile,
  PROFILE_COUNTRIES,
  type ProfileCountry,
} from "@/tax/compliance/profiles";

import type { Screen } from "./app-facts";

/** Countries the apps have tax rules of their own for. */
export const OWN_RULES: readonly Exclude<ProfileCountry, "XX">[] =
  PROFILE_COUNTRIES.filter((code) => code !== "XX");

/** They take invoices on a platform of the state, which the apps do not reach. */
const OWN_PLATFORM = ["PL", "IT"] as const;

export interface CountryFacts {
  /** No country chosen: the page speaks about what works everywhere. */
  everywhere: boolean;
  /** XX: no rules of its own. */
  rules: ProfileCountry;
  /** The day domestic e-invoices become mandatory, where the law names one. */
  eInvoicesFrom: string;
  /** The text of each duty. */
  duties: {
    eInvoice: ProfileCountry | (typeof OWN_PLATFORM)[number] | "GLOBAL";
    books: CountryProfile["statements"] | "GLOBAL";
    vat: CountryProfile["vatReturn"];
    audit: NonNullable<CountryProfile["auditData"]> | "NONE";
    people: "RATES" | "NO_RATES";
    move: ProfileCountry;
  };
  holidays: "KNOWN" | "NONE";
}

/**
 * What the apps do for the country in the address, read from the rules they
 * follow themselves. The texts carry these values as keys: a new country rule
 * does not compile until every language says what it means.
 */
export function countryFacts(locale: CountryLanguage): CountryFacts {
  const country = getCountryFromLocale(locale);
  const profile = getCountryProfile(country);
  const everywhere = country === "GLOBAL";
  return {
    everywhere,
    rules: profile.country,
    eInvoicesFrom: profile.eInvoicing.mandatoryFrom
      ? formatDate(
          new Date(`${profile.eInvoicing.mandatoryFrom}T12:00`),
          locale,
        )
      : "",
    duties: {
      eInvoice: everywhere
        ? "GLOBAL"
        : (OWN_PLATFORM.find((code) => code === country) ?? profile.country),
      books: everywhere ? "GLOBAL" : profile.statements,
      vat: profile.vatReturn,
      audit: profile.auditData ?? "NONE",
      people: getTravelProfile(country) ? "RATES" : "NO_RATES",
      move: profile.country,
    },
    holidays:
      holidayCoverage({ country, region: null }) === "MISSING"
        ? "NONE"
        : "KNOWN",
  };
}

/** The handover in the format of DATEV is a screen for German books only. */
export function screenIn(facts: CountryFacts, screen: Screen): Screen {
  return screen === "taxAdviser" && facts.duties.books !== "DE_HGB"
    ? "documents"
    : screen;
}
