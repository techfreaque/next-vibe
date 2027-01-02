import {
  type Countries,
  type CountryLanguage,
  type Currencies,
  getCountryInfo,
} from "next-vibe/core/i18n/core/config";
import { getCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";

import {
  type CountryProfile,
  getCountryProfile,
  type ProfileCountry,
} from "@/tax/compliance/profiles";

import { prices } from "../../offer";

interface SampleAccounts {
  /** Jobs, maintenance, parts. */
  revenue: readonly [string, string, string];
  /** Material, wages, vans, office. */
  costs: readonly [string, string, string, string];
}

/** What the accounts of the samples are called in the chart of each country. */
const ACCOUNTS: Record<ProfileCountry, SampleAccounts> = {
  DE: {
    revenue: ["8400", "8401", "8402"],
    costs: ["3400", "4100", "4530", "4930"],
  },
  AT: {
    revenue: ["4000", "4001", "4002"],
    costs: ["5000", "6000", "7010", "7200"],
  },
  SK: {
    revenue: ["602", "602.1", "604"],
    costs: ["501", "521", "501.1", "501.2"],
  },
  XX: {
    revenue: ["4100", "4200", "4210"],
    costs: ["5100", "5200", "5400", "5500"],
  },
};

/** Where the invented company of the samples sits. */
export interface SamplePlace {
  /** Null where the visitor has not chosen a country. */
  country: Countries | null;
  profile: CountryProfile;
  currency: Currencies;
  accounts: SampleAccounts;
}

export function samplePlace(locale: CountryLanguage): SamplePlace {
  const country = getCountryFromLocale(locale);
  const profile = getCountryProfile(country);
  const { currency } = getCountryInfo(country);
  return {
    country: country === "GLOBAL" ? null : country,
    profile,
    // Dollars also stand for countries whose own money the framework lacks.
    currency:
      currency === "USD" && country !== "US" ? prices.currency : currency,
    accounts: ACCOUNTS[profile.country],
  };
}
