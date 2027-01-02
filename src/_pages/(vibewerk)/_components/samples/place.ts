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
import { EU_STANDARD_VAT_BPS } from "@/tax/international/shared/country-rules";

import { prices } from "../../offer";

interface SampleAccounts {
  /** Jobs, maintenance, parts. */
  revenue: readonly [string, string, string];
  /** Material, wages, vans, office. */
  costs: readonly [string, string, string, string];
  money: { bank: string; cash: string };
}

/** What the accounts of the samples are called in the chart of each country. */
const ACCOUNTS: Record<ProfileCountry, SampleAccounts> = {
  DE: {
    revenue: ["8400", "8401", "8402"],
    costs: ["3400", "4100", "4530", "4920"],
    money: { bank: "1200", cash: "1000" },
  },
  AT: {
    revenue: ["4000", "4001", "4002"],
    costs: ["5000", "6000", "7010", "7200"],
    money: { bank: "2800", cash: "2700" },
  },
  SK: {
    revenue: ["602", "602.1", "604"],
    costs: ["501", "521", "501.1", "501.2"],
    money: { bank: "221", cash: "211" },
  },
  XX: {
    revenue: ["4100", "4200", "4210"],
    costs: ["5100", "5200", "5400", "5500"],
    money: { bank: "1010", cash: "1000" },
  },
};

/** Where the invented company of the samples sits. */
export interface SamplePlace {
  /** Null where the visitor has not chosen a country. */
  country: Countries | null;
  profile: CountryProfile;
  currency: Currencies;
  /** The VAT of most things there. The United States have none. */
  rate: number;
  accounts: SampleAccounts;
}

function vatRate(
  country: Countries,
  { vatRates }: Pick<CountryProfile, "vatRates">,
): number {
  const standard = EU_STANDARD_VAT_BPS[country];
  return country === "US"
    ? 0
    : standard === undefined
      ? (vatRates.find(({ isDefault }) => isDefault)?.rate ?? 0)
      : standard / 10_000;
}

export function samplePlace(locale: CountryLanguage): SamplePlace {
  const country = getCountryFromLocale(locale);
  const profile = getCountryProfile(country);
  const { currency } = getCountryInfo(country);
  return {
    country: country === "GLOBAL" ? null : country,
    profile,
    rate: vatRate(country, profile),
    // Dollars also stand for countries whose own money the framework lacks.
    currency:
      currency === "USD" && country !== "US" ? prices.currency : currency,
    accounts: ACCOUNTS[profile.country],
  };
}
