import { CompanyTaxRegime, type CompanyTaxRegimeValue } from "../regime/enum";

export const EC_CATEGORIES = ["goods", "services", "triangular"] as const;
export type EcCategory = (typeof EC_CATEGORIES)[number];

export interface EcSalesProfile {
  timeZone: string;
  regimes: Record<EcCategory, readonly (typeof CompanyTaxRegimeValue)[]>;
  filing?: {
    id: "SVDPHv20";
    validFrom: string;
    validTo: string;
    quarterlyGoodsLimitCents: number;
  };
}

const standard = [CompanyTaxRegime.STANDARD];
const slovakRegistrants = [
  CompanyTaxRegime.STANDARD,
  CompanyTaxRegime.SK_REGISTERED_7,
  CompanyTaxRegime.SK_REGISTERED_7A,
];

export const skEcSales: EcSalesProfile = {
  timeZone: "Europe/Bratislava",
  regimes: {
    goods: standard,
    services: slovakRegistrants,
    triangular: slovakRegistrants,
  },
  // SVDPHv20 begins January 2020. A new review is required for subsequent
  // periods, including the § 80 changes effective July 2030 under Act 385/2025.
  filing: {
    id: "SVDPHv20",
    validFrom: "2020-01-01",
    validTo: "2030-06-30",
    quarterlyGoodsLimitCents: 5_000_000,
  },
};

// These profiles provide invoice evidence for § 18a UStG and Art. 21 UStG
// respectively. National reporting-period and submission rules are separate.
export const deEcSales: EcSalesProfile = {
  timeZone: "Europe/Berlin",
  regimes: {
    goods: standard,
    services: standard,
    triangular: standard,
  },
};

export const atEcSales: EcSalesProfile = {
  timeZone: "Europe/Vienna",
  regimes: {
    goods: standard,
    services: [...standard, CompanyTaxRegime.AT_SMALL_BUSINESS],
    triangular: standard,
  },
};

export const genericEcSales: EcSalesProfile = {
  // Generic profiles have no configured tax jurisdiction. This only governs
  // the evidence view. The legal snapshot's calendar dates stay as recorded.
  timeZone: "UTC",
  regimes: { goods: standard, services: standard, triangular: standard },
};
