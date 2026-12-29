/**
 * Rules for the OSS / IOSS worksheet and the withholding tax register.
 * Every value is a DRAFT for tax advisor review. Client-safe (pure data).
 */

/** EU standard VAT rates in basis points, as of 2026-01-01 (draft). */
export const EU_STANDARD_VAT_BPS: Readonly<Record<string, number>> = {
  AT: 2000,
  BE: 2100,
  BG: 2000,
  CY: 1900,
  CZ: 2100,
  DE: 1900,
  DK: 2500,
  EE: 2400,
  ES: 2100,
  FI: 2550,
  FR: 2000,
  GR: 2400,
  HR: 2500,
  HU: 2700,
  IE: 2300,
  IT: 2200,
  LT: 2100,
  LU: 1700,
  LV: 2100,
  MT: 1800,
  NL: 2100,
  PL: 2300,
  PT: 2300,
  RO: 2100,
  SE: 2500,
  SI: 2200,
  SK: 2300,
};

export function isEuMemberState(country: string | null | undefined): boolean {
  return (
    country !== null && country !== undefined && country in EU_STANDARD_VAT_BPS
  );
}

export const EU_OSS = {
  /** Art. 59c: EU-wide threshold for intra-EU distance sales and e-services. */
  thresholdCents: 1_000_000,
  /** IOSS: consignments up to EUR 150 intrinsic value. */
  iossConsignmentLimitCents: 15_000,
  filingCurrency: "EUR",
  /** Union and non-Union scheme: quarterly; import scheme: monthly. */
  legalBasis: "Directive 2006/112/EC Art. 358-369zb; Reg. 282/2011 Art. 24b",
} as const;

export interface WithholdingRules {
  id: string;
  country: string;
  /** Statutory rate per income type in ppm (1,000,000 = 100 %), null = no general withholding. */
  rates: Readonly<
    Record<
      "DIVIDENDS" | "INTEREST" | "ROYALTIES" | "SERVICES" | "OTHER",
      number | null
    >
  >;
  /** Rate for payees in non-cooperative jurisdictions, null = none. */
  nonCooperativeRatePpm: number | null;
  /** Remittance: MONTHLY = by `dueDay` of the next month, QUARTERLY = after the quarter. */
  remittance: "MONTHLY" | "QUARTERLY";
  dueDay: number;
  legalBasis: string;
}

const RULES: Partial<Record<string, WithholdingRules>> = {
  SK: {
    id: "SK_WITHHOLDING_DRAFT_2026",
    country: "SK",
    rates: {
      DIVIDENDS: 70_000,
      INTEREST: 190_000,
      ROYALTIES: 190_000,
      SERVICES: 190_000,
      OTHER: 190_000,
    },
    nonCooperativeRatePpm: 350_000,
    remittance: "MONTHLY",
    dueDay: 15,
    legalBasis: "Zákon 595/2003 Z. z. § 43, § 44",
  },
  DE: {
    id: "DE_WITHHOLDING_DRAFT_2026",
    country: "DE",
    rates: {
      DIVIDENDS: 263_750,
      INTEREST: null,
      ROYALTIES: 158_250,
      SERVICES: 158_250,
      OTHER: null,
    },
    nonCooperativeRatePpm: null,
    remittance: "QUARTERLY",
    dueDay: 10,
    legalBasis: "§ 43a, § 50a EStG; § 3 SolZG",
  },
  AT: {
    id: "AT_WITHHOLDING_DRAFT_2026",
    country: "AT",
    rates: {
      DIVIDENDS: 275_000,
      INTEREST: null,
      ROYALTIES: 200_000,
      SERVICES: 200_000,
      OTHER: 200_000,
    },
    nonCooperativeRatePpm: null,
    remittance: "MONTHLY",
    dueDay: 15,
    legalBasis: "§ 27a, § 99, § 100 EStG 1988",
  },
};

export function getWithholdingRules(
  country: string | null | undefined,
): WithholdingRules | null {
  if (!country) {
    return null;
  }
  return RULES[country.trim().toUpperCase()] ?? null;
}
