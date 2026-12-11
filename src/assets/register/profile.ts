/**
 * Country defaults for the low-value asset threshold.
 *
 * Each entry is a DRAFT for accountant review: the amount is the tax-law
 * limit up to which a tangible asset may be expensed at once (or, for SK,
 * below which it is not a depreciable tangible asset). A company can always
 * set its own accounting threshold; countries without an entry get no
 * default and must set one. Client-safe (pure data).
 */

export interface LowValueProfile {
  country: string;
  /** Decimal string in `currency`, net of recoverable VAT. */
  threshold: string;
  currency: string;
  validFrom: string;
  legalBasis: string;
}

const PROFILES: readonly LowValueProfile[] = [
  {
    country: "SK",
    threshold: "1700",
    currency: "EUR",
    validFrom: "2020-01-01",
    legalBasis: "SK Act 595/2003 Coll. (income tax) § 22 (2)",
  },
  {
    country: "CZ",
    threshold: "80000",
    currency: "CZK",
    validFrom: "2021-01-01",
    legalBasis: "CZ Act 586/1992 Coll. (income tax) § 26 (2)",
  },
  {
    country: "DE",
    threshold: "800",
    currency: "EUR",
    validFrom: "2018-01-01",
    legalBasis: "DE EStG § 6 (2)",
  },
  {
    country: "AT",
    threshold: "1000",
    currency: "EUR",
    validFrom: "2023-01-01",
    legalBasis: "AT EStG 1988 § 13",
  },
  {
    country: "PL",
    threshold: "10000",
    currency: "PLN",
    validFrom: "2018-01-01",
    legalBasis: "PL CIT Act art. 16d (1)",
  },
];

export function getLowValueProfile(
  country: string | null,
): LowValueProfile | null {
  if (!country) {
    return null;
  }
  const code = country.trim().toUpperCase();
  return PROFILES.find((profile) => profile.country === code) ?? null;
}
