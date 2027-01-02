import {
  type Countries,
  type CountryLanguage,
  type Currencies,
  getCountryInfo,
} from "next-vibe/core/i18n/core/config";
import {
  getCountryFromLocale,
  getLanguageFromLocale,
} from "next-vibe/core/i18n/core/language-utils";

import {
  type CountryProfile,
  getCountryProfile,
  type ProfileCountry,
} from "@/tax/compliance/profiles";
import { EU_STANDARD_VAT_BPS } from "@/tax/international/shared/country-rules";

import { prices } from "../../offer";
import type { Customer, Supplier } from "./ledger";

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

/** Where the customers of the German company live. */
const BAVARIA = "BY";

/** The place as the holidays of a country want it. */
export function workplaceOf({ country }: Pick<SamplePlace, "country">): {
  country: Countries | null;
  region: string | null;
} {
  return { country, region: country === "DE" ? BAVARIA : null };
}

/** Everybody with an address and a phone. */
export type Contact = Customer | Supplier | "leasing" | "netz";

interface PhoneBook {
  country: string;
  /** The code of the town each contact is in, see `cities` in i18n. */
  towns: Record<Contact, string>;
  /** The code of the small town that is a company itself. */
  ownTown: string;
  /** A number behind this code that nobody has. */
  nobody: (code: string, index: number) => string;
}

function counted(index: number, digits: number): string {
  return String(index + 1).padStart(digits, "0");
}

/** No number begins with a zero behind the code of a town. */
function zeros(digits: number): PhoneBook["nobody"] {
  return (code, index) => {
    const rest = counted(index + 100, digits - code.length);
    return `${code} ${rest.slice(0, -4)} ${rest.slice(-4)}`;
  };
}

/** Numbers the German authority keeps free for films, by the code of a city. */
const GERMAN_FILMS: Readonly<Record<string, string>> = {
  40: "66969",
  69: "90009",
  89: "99998",
  221: "4710",
};
/** And those of the French one, by the region of the country. */
const FRENCH_FILMS: Readonly<Record<string, string>> = {
  2: "61 91",
  5: "36 49",
};

/** The towns of the samples follow the language, except in two countries. */
const PHONES = {
  de: {
    country: "+49",
    towns: {
      lindner: "89",
      sommer: "89",
      berger: "89",
      huber: "89",
      vogel: "89",
      maier: "89",
      krone: "89",
      stein: "89",
      bauer: "89",
      school: "89",
      kabel: "40",
      licht: "221",
      kraemer: "89",
      leasing: "69",
      netz: "89",
    },
    ownTown: "89",
    nobody: (code, index) =>
      `${code} ${GERMAN_FILMS[code] ?? ""} ${counted(index, 3)}`,
  },
  AT: {
    country: "+43",
    towns: {
      lindner: "732",
      sommer: "7242",
      berger: "7252",
      huber: "6542",
      vogel: "732",
      maier: "7272",
      krone: "7612",
      stein: "732",
      bauer: "7223",
      school: "7242",
      kabel: "1",
      licht: "316",
      kraemer: "662",
      leasing: "1",
      netz: "2742",
    },
    ownTown: "732",
    nobody: (code, index) => `${code} 000 ${counted(index, 3)}`,
  },
  US: {
    country: "+1",
    towns: {
      lindner: "614",
      sommer: "937",
      berger: "937",
      huber: "410",
      vogel: "614",
      maier: "740",
      krone: "740",
      stein: "614",
      bauer: "740",
      school: "937",
      kabel: "216",
      licht: "312",
      kraemer: "412",
      leasing: "313",
      netz: "513",
    },
    ownTown: "614",
    nobody: (code, index) => `${code} 555 01${counted(index, 2)}`,
  },
  // 1632 is the code of no town, the British authority keeps it for films.
  en: {
    country: "+44",
    towns: {
      lindner: "1632",
      sommer: "1632",
      berger: "1632",
      huber: "1632",
      vogel: "1632",
      maier: "1632",
      krone: "1632",
      stein: "1632",
      bauer: "1632",
      school: "1632",
      kabel: "1632",
      licht: "1632",
      kraemer: "1632",
      leasing: "1632",
      netz: "1632",
    },
    ownTown: "1632",
    nobody: (code, index) => `${code} 960${counted(index, 3)}`,
  },
  es: {
    country: "+34",
    towns: {
      lindner: "91",
      sommer: "91",
      berger: "91",
      huber: "91",
      vogel: "91",
      maier: "91",
      krone: "91",
      stein: "91",
      bauer: "925",
      school: "91",
      kabel: "94",
      licht: "976",
      kraemer: "96",
      leasing: "91",
      netz: "925",
    },
    ownTown: "91",
    nobody: zeros(9),
  },
  fr: {
    country: "+33",
    towns: {
      lindner: "2",
      sommer: "2",
      berger: "2",
      huber: "2",
      vogel: "2",
      maier: "2",
      krone: "2",
      stein: "2",
      bauer: "2",
      school: "2",
      kabel: "2",
      licht: "2",
      kraemer: "2",
      leasing: "2",
      netz: "5",
    },
    ownTown: "2",
    nobody: (code, index) =>
      `${code} ${FRENCH_FILMS[code] ?? ""} 00 ${counted(index, 2)}`,
  },
  it: {
    country: "+39",
    towns: {
      lindner: "059",
      sommer: "059",
      berger: "0536",
      huber: "0536",
      vogel: "059",
      maier: "059",
      krone: "0536",
      stein: "059",
      bauer: "059",
      school: "059",
      kabel: "02",
      licht: "051",
      kraemer: "045",
      leasing: "030",
      netz: "0521",
    },
    ownTown: "059",
    nobody: zeros(10),
  },
  pl: {
    country: "+48",
    towns: {
      lindner: "65",
      sommer: "61",
      berger: "14",
      huber: "59",
      vogel: "65",
      maier: "59",
      krone: "62",
      stein: "65",
      bauer: "14",
      school: "65",
      kabel: "58",
      licht: "42",
      kraemer: "58",
      leasing: "61",
      netz: "71",
    },
    ownTown: "65",
    nobody: zeros(9),
  },
  sk: {
    country: "+421",
    towns: {
      lindner: "32",
      sommer: "34",
      berger: "33",
      huber: "44",
      vogel: "32",
      maier: "52",
      krone: "33",
      stein: "32",
      bauer: "33",
      school: "32",
      kabel: "41",
      licht: "37",
      kraemer: "41",
      leasing: "2",
      netz: "55",
    },
    ownTown: "32",
    nobody: zeros(9),
  },
  pt: {
    country: "+55",
    towns: {
      lindner: "19",
      sommer: "11",
      berger: "19",
      huber: "11",
      vogel: "19",
      maier: "11",
      krone: "19",
      stein: "11",
      bauer: "19",
      school: "19",
      kabel: "41",
      licht: "31",
      kraemer: "11",
      leasing: "13",
      netz: "15",
    },
    ownTown: "19",
    nobody: zeros(10),
  },
  hi: {
    country: "+91",
    towns: {
      lindner: "731",
      sommer: "7272",
      berger: "734",
      huber: "7324",
      vogel: "731",
      maier: "7324",
      krone: "7292",
      stein: "7562",
      bauer: "734",
      school: "731",
      kabel: "22",
      licht: "79",
      kraemer: "20",
      leasing: "11",
      netz: "755",
    },
    ownTown: "731",
    nobody: zeros(10),
  },
  id: {
    country: "+62",
    towns: {
      lindner: "274",
      sommer: "272",
      berger: "274",
      huber: "274",
      vogel: "274",
      maier: "274",
      krone: "293",
      stein: "274",
      bauer: "274",
      school: "274",
      kabel: "31",
      licht: "24",
      kraemer: "22",
      leasing: "21",
      netz: "274",
    },
    ownTown: "274",
    nobody: zeros(10),
  },
} as const satisfies Record<string, PhoneBook>;

function isPhoneBook(key: string): key is keyof typeof PHONES {
  return Object.hasOwn(PHONES, key);
}

/** A number nobody has, with the code of the town the contact is in. */
export function samplePhone(
  locale: CountryLanguage,
  contact: Contact,
  index: number,
  /** The contact lives in the small town that is the company. */
  isLocal = false,
): string {
  const country = getCountryFromLocale(locale);
  const language = getLanguageFromLocale(locale);
  const book: PhoneBook = PHONES[[country, language].find(isPhoneBook) ?? "en"];
  const code = isLocal ? book.ownTown : book.towns[contact];
  return `${book.country} ${book.nobody(code, index)}`;
}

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
