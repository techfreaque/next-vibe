/**
 * VAT of a sale of electronic services by the customer's place and status.
 * Pure: callers load the customer, the regime and the EU consumer turnover.
 *
 * Place of supply: Directive 2006/112/EC Art. 44 (businesses), 58 (consumers)
 * and 59c (EUR 10,000 threshold); in Germany § 3a Abs. 2 and 5 UStG.
 */

import {
  EU_OSS,
  EU_STANDARD_VAT_BPS,
  isEuMemberState,
} from "../international/shared/country-rules";
import { VatTreatment, type VatTreatmentValue } from "./enum";
import { checkEuVatId, vatIdCountry } from "./identifiers";
import { type CountryProfile, vatRatesOn } from "./profiles";

/** Why a sale got its VAT treatment; stored with the document. */
export const SALE_VAT_BASES = [
  "home",
  "euConsumerBelowThreshold",
  "euConsumerOss",
  "euBusiness",
  "outsideEu",
  "countryUnknown",
] as const;
export type SaleVatBasis = (typeof SALE_VAT_BASES)[number];

export interface SaleVatDecision {
  treatment: typeof VatTreatmentValue;
  /** Fraction, 0.19 = 19 %. */
  rate: number;
  /** Country whose VAT applies; null when it is not known. */
  taxCountry: string | null;
  basis: SaleVatBasis;
}

export interface EuConsumerTurnover {
  /** Net sales of electronic services to consumers in other EU countries. */
  previousYearCents: number;
  currentYearCents: number;
}

/** Monaco belongs to the French VAT territory (Directive Art. 7). */
function vatTerritory(country: string | null | undefined): string | null {
  const code = country?.trim().toUpperCase() ?? "";
  if (!/^[A-Z]{2}$/u.test(code)) {
    return null;
  }
  return code === "MC" ? "FR" : code;
}

/** The VAT inside a price the customer already paid. */
export function vatInsideGross(grossMinor: number, rate: number): number {
  return Math.round((grossMinor * rate) / (1 + rate));
}

/** Null when the seller's country has no VAT rules here. */
export function decideSaleVat(input: {
  profile: CountryProfile;
  /** Rate of this product at home; the standard rate when absent. */
  homeRate?: number;
  customerCountry: string | null | undefined;
  customerVatId: string | null | undefined;
  /** Supply day, YYYY-MM-DD. */
  day: string;
  /** What the customer pays, in the currency of the threshold. */
  grossEurCents: number;
  turnover: EuConsumerTurnover;
}): SaleVatDecision | null {
  const home = input.profile.country;
  const standard = vatRatesOn(
    input.profile,
    new Date(`${input.day}T00:00:00.000Z`),
  ).find((rate) => rate.kind === "standard");
  if (!isEuMemberState(home) || !standard) {
    return null;
  }
  const homeRate = input.homeRate ?? standard.rate;
  const domestic = (basis: SaleVatBasis): SaleVatDecision => ({
    treatment: VatTreatment.DOMESTIC,
    rate: homeRate,
    taxCountry: home,
    basis,
  });
  const businessCountry =
    checkEuVatId(input.customerVatId) === "ok"
      ? vatTerritory(vatIdCountry(input.customerVatId))
      : null;
  const country = businessCountry ?? vatTerritory(input.customerCountry);
  if (!country) {
    // Without a country the sale is taxed at home until it is known.
    return domestic("countryUnknown");
  }
  if (country === home) {
    return domestic("home");
  }
  if (!isEuMemberState(country)) {
    return {
      treatment: VatTreatment.SERVICES_OUTSIDE_EU,
      rate: 0,
      taxCountry: country,
      basis: "outsideEu",
    };
  }
  if (businessCountry) {
    return {
      treatment: VatTreatment.EU_SERVICES_REVERSE_CHARGE,
      rate: 0,
      taxCountry: country,
      basis: "euBusiness",
    };
  }
  // The sale that crosses the threshold is the first one taxed abroad.
  const net =
    input.grossEurCents - vatInsideGross(input.grossEurCents, homeRate);
  const abroad =
    input.turnover.previousYearCents > EU_OSS.thresholdCents ||
    input.turnover.currentYearCents + net > EU_OSS.thresholdCents;
  return abroad
    ? {
        treatment: VatTreatment.EU_OSS,
        rate: EU_STANDARD_VAT_BPS[country] / 10_000,
        taxCountry: country,
        basis: "euConsumerOss",
      }
    : domestic("euConsumerBelowThreshold");
}
