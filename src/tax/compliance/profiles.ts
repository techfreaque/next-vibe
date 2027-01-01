/**
 * Country compliance profiles.
 *
 * One profile per supported country, picked by the company's country.
 * Profiles hold legal data (rates with effective dates, regimes, invoice
 * rules, statutory outputs). Unknown countries use the generic profile, so
 * the ERP keeps working anywhere; Germany and Austria keep their existing
 * behaviour and only gain the shared invoice checks.
 *
 * Tooling, not tax advice: the data mirrors the cited laws as researched in
 * scratchpad/erp/SLOVAK-COMPLIANCE.md and must be reviewed when laws change.
 */

import {
  atEcSales,
  deEcSales,
  type EcSalesProfile,
  genericEcSales,
  skEcSales,
} from "../ec-sales/profile";
import { CompanyTaxRegime, type CompanyTaxRegimeValue } from "../regime/enum";
import { VatTreatment, type VatTreatmentValue } from "./enum";

export const PROFILE_COUNTRIES = ["AT", "DE", "SK", "XX"] as const;
export type ProfileCountry = (typeof PROFILE_COUNTRIES)[number];

/** Charts a country offers beside the one named after it. */
export const DATEV_CHARTS = ["DE_SKR03", "DE_SKR04"] as const;
/** Every built-in chart of accounts: the keys in coa_templates.country. */
export const CHART_TEMPLATES = [...PROFILE_COUNTRIES, ...DATEV_CHARTS] as const;
export type ChartTemplate = (typeof CHART_TEMPLATES)[number];

export type VatRateKind = "standard" | "reduced" | "zero";

export interface ProfileVatRate {
  /** Stable tax rate code seeded per company (tax_rates.code). */
  code: string;
  /** Rate name as printed on documents in the jurisdiction language. */
  name: string;
  rate: number;
  kind: VatRateKind;
  /** First day the rate applies (inclusive, ISO date), null = always. */
  validFrom: string | null;
  /** Last day the rate applies (inclusive, ISO date), null = open ended. */
  validTo: string | null;
  isDefault: boolean;
}

/** The most a business may pay or take in cash for one deal. */
export interface ProfileCashLimit {
  /** Stored with every voucher it was checked for, so it never changes. */
  id: string;
  /** In whole euros: every limit of a supported country is set in euros. */
  amountEur: number;
  /** Inclusive days it applies on, null = open ended. */
  validFrom: string;
  validTo: string | null;
}

interface ProfileVatXmlVersion {
  id: "KVDPHv25";
  /** Inclusive period dates. Omit the end while the version is current. */
  validFrom: string;
  validTo?: string;
}

export interface CountryProfile {
  country: ProfileCountry;
  /** Charts a new company can choose from, the first one is the default. */
  charts: readonly [ChartTemplate, ...ChartTemplate[]];
  /** Format in which the tax office wants the books for an audit, if the ERP writes it. */
  auditData?: "GDPDU";
  /** Charts only companies of earlier versions have. */
  earlierCharts?: readonly ChartTemplate[];
  vatRates: readonly ProfileVatRate[];
  /** Regimes a company of this country may elect. */
  regimes: readonly (typeof CompanyTaxRegimeValue)[];
  /** Regimes that hold a VAT id and must print it. */
  vatIdRegimes: readonly (typeof CompanyTaxRegimeValue)[];
  invoice: {
    requireIssuerAddress: boolean;
    requireIssuerRegistration: boolean;
    requireIssuerTaxId: boolean;
    /** Days after the supply date by which the invoice must be issued. */
    issueDeadlineDays: number | null;
    /** Reject line rates that are not legal on the supply date. */
    enforceRates: boolean;
    /** Treatments allowed per regime (STANDARD = VAT payer). */
    treatments: Partial<
      Record<
        typeof CompanyTaxRegimeValue,
        readonly (typeof VatTreatmentValue)[]
      >
    >;
    /** Legal note printed on the document per treatment, jurisdiction language. */
    notes: Partial<Record<typeof VatTreatmentValue, string>>;
  };
  identifiers: "SK" | "generic";
  vatRegistration: {
    /** Domestic turnover threshold for mandatory VAT registration. */
    threshold: number | null;
    /** Turnover above which registration applies from that supply. */
    immediateThreshold: number | null;
  };
  /** Online fiscal receipt system for cash and card sales, if any. */
  fiscalReceipts: "EKASA" | null;
  /** Empty: no general limit is known for the country. */
  cashLimits: readonly ProfileCashLimit[];
  /**
   * From this day a company above both yearly amounts must use an electronic
   * till with a certified security device. A cash book alone is not enough.
   */
  tillDuty?: { from: string; turnoverEur: number; cashSalesEur: number };
  eInvoicing: {
    /** Day domestic B2B structured e-invoices become mandatory, if enacted. */
    mandatoryFrom: string | null;
    formats: readonly ("peppol" | "xrechnung" | "sk-efaktura")[];
  };
  /**
   * A sales invoice settled for less (early-payment discount, short payment,
   * write-off) lowers the taxable amount: the VAT share of the residual is
   * taken back from output VAT in the settlement period.
   */
  settlementVatCorrection: boolean;
  /**
   * The period in which a buyer gives deducted VAT back when a bill is settled
   * for less: the one of the payment, or the one in which the supplier's
   * corrected invoice arrives. Without that document: this many days after
   * the payment.
   */
  inputVatCorrectionPeriod:
    | { kind: "payment" }
    | { kind: "document"; daysWithoutDocument: number };
  /** Account for early-payment discounts from suppliers, in a chart without posting rules. */
  discountReceivedAccount: string;
  /** Statutory VAT return layout prepared by the ERP for this country. */
  vatReturn: "SK_DPH" | "DE_USTVA" | "AT_UVA" | "GENERIC";
  /** XML filing versions with an approved local schema and matching exporter. */
  vatFilingXmlVersions: readonly ProfileVatXmlVersion[];
  /**
   * The portal of the tax office takes the VAT return as a file, for the
   * running year and this many years before it.
   */
  vatPortalUploadYears?: number;
  /** Recapitulative statement evidence and filing support. */
  ecSales: EcSalesProfile;
  /** Statutory financial statement layout prepared by the ERP. */
  statements: "SK_MUJ" | "DE_HGB" | "AT_UGB" | "IFRS";
  /**
   * Services bought from businesses seated abroad where the buyer owes the
   * VAT (reverse charge), also for costs paid straight from the bank.
   */
  reverseChargePurchases: {
    /** The buyer owes VAT on standard-rated services from foreign suppliers. */
    foreignServices: boolean;
    /** Small-business regimes owe it too, without input tax deduction. */
    smallBusinessOwes: boolean;
    /**
     * How foreign-currency amounts convert: the published monthly average
     * of the month the tax arises, or the reference rate of the day.
     */
    fxRate: "monthlyAverage" | "daily";
  };
}

const ALL_TREATMENTS = [
  VatTreatment.DOMESTIC,
  VatTreatment.REVERSE_CHARGE_DOMESTIC,
  VatTreatment.EU_SERVICES_REVERSE_CHARGE,
  VatTreatment.EU_GOODS_EXEMPT,
  VatTreatment.EU_TRIANGULAR,
  VatTreatment.EXPORT_EXEMPT,
  VatTreatment.SERVICES_OUTSIDE_EU,
  VatTreatment.EU_OSS,
  VatTreatment.EXEMPT,
] as const;

/** Regulation (EU) 2024/1624 Art. 80, where no lower national limit exists. */
const EU_CASH_LIMIT: ProfileCashLimit = {
  id: "EU_2024_1624_ART_80",
  amountEur: 10_000,
  validFrom: "2027-07-10",
  validTo: null,
};

const SK_PROFILE: CountryProfile = {
  country: "SK",
  charts: ["SK"],
  vatRates: [
    // Zákon 222/2004 § 27, rates since 1 January 2025 (zákon 278/2024).
    {
      code: "SK_VAT_23",
      name: "DPH 23 %",
      rate: 0.23,
      kind: "standard",
      validFrom: "2025-01-01",
      validTo: null,
      isDefault: true,
    },
    {
      code: "SK_VAT_19",
      name: "DPH 19 %",
      rate: 0.19,
      kind: "reduced",
      validFrom: "2025-01-01",
      validTo: null,
      isDefault: false,
    },
    {
      code: "SK_VAT_5",
      name: "DPH 5 %",
      rate: 0.05,
      kind: "reduced",
      validFrom: null,
      validTo: null,
      isDefault: false,
    },
    // Rates before 2025, kept for corrections of older supplies.
    {
      code: "SK_VAT_20",
      name: "DPH 20 %",
      rate: 0.2,
      kind: "standard",
      validFrom: null,
      validTo: "2024-12-31",
      isDefault: false,
    },
    {
      code: "SK_VAT_10",
      name: "DPH 10 %",
      rate: 0.1,
      kind: "reduced",
      validFrom: null,
      validTo: "2024-12-31",
      isDefault: false,
    },
    {
      code: "SK_VAT_0",
      name: "Bez DPH (oslobodené, prenesenie)",
      rate: 0,
      kind: "zero",
      validFrom: null,
      validTo: null,
      isDefault: false,
    },
  ],
  regimes: [
    CompanyTaxRegime.STANDARD,
    CompanyTaxRegime.SK_NON_PAYER,
    CompanyTaxRegime.SK_REGISTERED_7,
    CompanyTaxRegime.SK_REGISTERED_7A,
  ],
  vatIdRegimes: [
    CompanyTaxRegime.STANDARD,
    CompanyTaxRegime.SK_REGISTERED_7,
    CompanyTaxRegime.SK_REGISTERED_7A,
  ],
  invoice: {
    requireIssuerAddress: true,
    requireIssuerRegistration: true,
    requireIssuerTaxId: true,
    // § 73 zákona o DPH: within 15 days after the supply.
    issueDeadlineDays: 15,
    enforceRates: true,
    treatments: {
      [CompanyTaxRegime.STANDARD]: ALL_TREATMENTS,
      [CompanyTaxRegime.SK_NON_PAYER]: [VatTreatment.DOMESTIC],
      [CompanyTaxRegime.SK_REGISTERED_7]: [
        VatTreatment.DOMESTIC,
        VatTreatment.EU_SERVICES_REVERSE_CHARGE,
        VatTreatment.EU_TRIANGULAR,
      ],
      // § 7a: services to EU taxable persons are invoiced without VAT,
      // the customer accounts for it (reverse charge).
      [CompanyTaxRegime.SK_REGISTERED_7A]: [
        VatTreatment.DOMESTIC,
        VatTreatment.EU_SERVICES_REVERSE_CHARGE,
        VatTreatment.EU_TRIANGULAR,
      ],
    },
    notes: {
      [VatTreatment.REVERSE_CHARGE_DOMESTIC]:
        "Prenesenie daňovej povinnosti (§ 69 ods. 12 zákona č. 222/2004 Z. z.)",
      [VatTreatment.EU_SERVICES_REVERSE_CHARGE]:
        "Prenesenie daňovej povinnosti",
      [VatTreatment.EU_GOODS_EXEMPT]:
        "Oslobodenie od dane podľa § 43 zákona č. 222/2004 Z. z.",
      [VatTreatment.EU_TRIANGULAR]: "Prenesenie daňovej povinnosti",
      [VatTreatment.EXPORT_EXEMPT]:
        "Oslobodenie od dane podľa § 47 zákona č. 222/2004 Z. z.",
      [VatTreatment.SERVICES_OUTSIDE_EU]:
        "Miesto dodania služby je mimo Slovenska",
      [VatTreatment.EXEMPT]:
        "Oslobodené od dane podľa zákona č. 222/2004 Z. z.",
    },
  },
  identifiers: "SK",
  vatRegistration: { threshold: 50_000, immediateThreshold: 62_500 },
  fiscalReceipts: "EKASA",
  // Zákon 394/2012 § 4. The 5 000 € of 2026 stay when the EU limit starts:
  // a country may keep a lower one.
  cashLimits: [
    {
      id: "SK_394_2012_COMPANY",
      amountEur: 5000,
      validFrom: "2013-01-01",
      validTo: "2023-06-30",
    },
    {
      id: "SK_394_2012_2023_COMPANY",
      amountEur: 15_000,
      validFrom: "2023-07-01",
      validTo: "2025-12-31",
    },
    {
      id: "SK_394_2012_2026_COMPANY",
      amountEur: 5000,
      validFrom: "2026-01-01",
      validTo: null,
    },
  ],
  eInvoicing: { mandatoryFrom: "2027-01-01", formats: ["sk-efaktura"] },
  // § 25 ods. 1 ZDPH: lower consideration corrects the tax base.
  settlementVatCorrection: true,
  // § 53 ods. 2 písm. a) ZDPH: "dostal doklad o oprave základu dane" or
  // "uplynulo 30 dní odo dňa, keď nastala skutočnosť podľa § 25 ods. 1".
  inputVatCorrectionPeriod: { kind: "document", daysWithoutDocument: 30 },
  // Ostatné finančné výnosy (rámcová účtová osnova, 23054/2002-92).
  discountReceivedAccount: "668",
  vatReturn: "SK_DPH",
  // Finančná správa: first applies to January 2025 and Q1 2025.
  // https://www.financnasprava.sk/sk/pre-media/novinky/archiv-noviniek/detail-novinky/_info-formular-akt
  vatFilingXmlVersions: [{ id: "KVDPHv25", validFrom: "2025-01-01" }],
  ecSales: skEcSales,
  statements: "SK_MUJ",
  // Zákon 222/2004 § 69 ods. 3: the buyer owes the tax on services from
  // foreign persons, also when not VAT registered (§ 7a registration).
  reverseChargePurchases: {
    foreignServices: true,
    smallBusinessOwes: true,
    fxRate: "daily",
  },
};

const DE_PROFILE: CountryProfile = {
  country: "DE",
  charts: DATEV_CHARTS,
  earlierCharts: ["DE"],
  auditData: "GDPDU",
  vatRates: [
    {
      code: "DE_VAT_19",
      name: "MwSt 19%",
      rate: 0.19,
      kind: "standard",
      validFrom: null,
      validTo: null,
      isDefault: true,
    },
    {
      code: "DE_VAT_7",
      name: "MwSt 7%",
      rate: 0.07,
      kind: "reduced",
      validFrom: null,
      validTo: null,
      isDefault: false,
    },
    {
      code: "DE_VAT_0",
      name: "Steuerfrei",
      rate: 0,
      kind: "zero",
      validFrom: null,
      validTo: null,
      isDefault: false,
    },
  ],
  regimes: [CompanyTaxRegime.STANDARD, CompanyTaxRegime.DE_SMALL_BUSINESS],
  vatIdRegimes: [CompanyTaxRegime.STANDARD],
  invoice: {
    requireIssuerAddress: false,
    requireIssuerRegistration: false,
    requireIssuerTaxId: false,
    issueDeadlineDays: null,
    enforceRates: false,
    treatments: {
      [CompanyTaxRegime.STANDARD]: ALL_TREATMENTS,
      [CompanyTaxRegime.DE_SMALL_BUSINESS]: [VatTreatment.DOMESTIC],
    },
    notes: {
      [VatTreatment.REVERSE_CHARGE_DOMESTIC]:
        "Steuerschuldnerschaft des Leistungsempfängers",
      [VatTreatment.EU_SERVICES_REVERSE_CHARGE]:
        "Steuerschuldnerschaft des Leistungsempfängers",
      [VatTreatment.EU_GOODS_EXEMPT]:
        "Steuerfreie innergemeinschaftliche Lieferung (§ 4 Nr. 1b UStG)",
      [VatTreatment.EU_TRIANGULAR]:
        "Innergemeinschaftliches Dreiecksgeschäft. Steuerschuldnerschaft des Leistungsempfängers.",
      [VatTreatment.EXPORT_EXEMPT]:
        "Steuerfreie Ausfuhrlieferung (§ 4 Nr. 1a UStG)",
      [VatTreatment.SERVICES_OUTSIDE_EU]: "Nicht im Inland steuerbare Leistung",
      [VatTreatment.EXEMPT]: "Steuerfreie Leistung",
    },
  },
  identifiers: "generic",
  vatRegistration: { threshold: null, immediateThreshold: null },
  fiscalReceipts: null,
  cashLimits: [EU_CASH_LIMIT],
  // § 146b AO with Art. 101a EGAO, BGBl. 2026 I Nr. 412.
  tillDuty: { from: "2028-01-01", turnoverEur: 100_000, cashSalesEur: 12_000 },
  eInvoicing: {
    mandatoryFrom: null,
    formats: ["peppol", "xrechnung"],
  },
  // § 17 Abs. 1 and 2 UStG.
  settlementVatCorrection: true,
  // § 17 Abs. 1 S. 8 UStG: the period in which the taxable amount changed.
  inputVatCorrectionPeriod: { kind: "payment" },
  // DATEV SKR03: Erhaltene Skonti.
  discountReceivedAccount: "3730",
  vatReturn: "DE_USTVA",
  // Year-specific UStVA upload schemas are in the ERiC documentation.
  // https://www.elster.de/eportal/helpGlobal?themaGlobal=ustva_upload
  vatFilingXmlVersions: [],
  vatPortalUploadYears: 3,
  ecSales: deEcSales,
  statements: "DE_HGB",
  // § 13b Abs. 1, 2 Nr. 1 and 5 UStG; UStAE 13b.1 Abs. 1: § 19 companies owe
  // it without deduction. § 16 Abs. 6 UStG: BMF monthly average rates.
  reverseChargePurchases: {
    foreignServices: true,
    smallBusinessOwes: true,
    fxRate: "monthlyAverage",
  },
};

const AT_PROFILE: CountryProfile = {
  country: "AT",
  charts: ["AT"],
  vatRates: [
    {
      code: "AT_VAT_20",
      name: "MwSt 20%",
      rate: 0.2,
      kind: "standard",
      validFrom: null,
      validTo: null,
      isDefault: true,
    },
    {
      code: "AT_VAT_10",
      name: "MwSt 10%",
      rate: 0.1,
      kind: "reduced",
      validFrom: null,
      validTo: null,
      isDefault: false,
    },
    {
      code: "AT_VAT_13",
      name: "MwSt 13%",
      rate: 0.13,
      kind: "reduced",
      validFrom: null,
      validTo: null,
      isDefault: false,
    },
    {
      code: "AT_VAT_0",
      name: "Steuerfrei",
      rate: 0,
      kind: "zero",
      validFrom: null,
      validTo: null,
      isDefault: false,
    },
  ],
  regimes: [CompanyTaxRegime.STANDARD, CompanyTaxRegime.AT_SMALL_BUSINESS],
  vatIdRegimes: [CompanyTaxRegime.STANDARD],
  invoice: {
    requireIssuerAddress: false,
    requireIssuerRegistration: false,
    requireIssuerTaxId: false,
    issueDeadlineDays: null,
    enforceRates: false,
    treatments: {
      [CompanyTaxRegime.STANDARD]: ALL_TREATMENTS,
      [CompanyTaxRegime.AT_SMALL_BUSINESS]: [
        VatTreatment.DOMESTIC,
        VatTreatment.EU_SERVICES_REVERSE_CHARGE,
      ],
    },
    notes: {
      [VatTreatment.REVERSE_CHARGE_DOMESTIC]:
        "Übergang der Steuerschuld auf den Leistungsempfänger",
      [VatTreatment.EU_SERVICES_REVERSE_CHARGE]:
        "Übergang der Steuerschuld auf den Leistungsempfänger",
      [VatTreatment.EU_GOODS_EXEMPT]:
        "Steuerfreie innergemeinschaftliche Lieferung (Art. 6 Abs. 1 UStG 1994)",
      [VatTreatment.EU_TRIANGULAR]:
        "Innergemeinschaftliches Dreiecksgeschäft. Steuerschuldnerschaft des Leistungsempfängers.",
      [VatTreatment.EXPORT_EXEMPT]:
        "Steuerfreie Ausfuhrlieferung (§ 6 Abs. 1 Z 1 UStG 1994)",
      [VatTreatment.SERVICES_OUTSIDE_EU]: "Nicht im Inland steuerbare Leistung",
      [VatTreatment.EXEMPT]: "Steuerfreie Leistung",
    },
  },
  identifiers: "generic",
  vatRegistration: { threshold: null, immediateThreshold: null },
  fiscalReceipts: null,
  cashLimits: [EU_CASH_LIMIT],
  eInvoicing: { mandatoryFrom: null, formats: ["peppol"] },
  // § 16 Abs. 1 and 3 UStG.
  settlementVatCorrection: true,
  // § 16 Abs. 1 UStG: the period in which the consideration changed.
  inputVatCorrectionPeriod: { kind: "payment" },
  // Einheitskontenrahmen: Skontoerträge auf Materialaufwand.
  discountReceivedAccount: "5880",
  vatReturn: "AT_UVA",
  // FinanzOnline publishes U30 schemas by filing period.
  // https://www.bmf.gv.at/services/finanzonline/informationen-fuer-softwarehersteller/softwarehersteller-erklarungen-und-antraege.html
  vatFilingXmlVersions: [],
  ecSales: atEcSales,
  statements: "AT_UGB",
  // § 19 Abs. 1 UStG 1994: the recipient owes the tax, small businesses
  // included (§ 6 Abs. 1 Z 27 exempts only their own supplies).
  reverseChargePurchases: {
    foreignServices: true,
    smallBusinessOwes: true,
    fxRate: "monthlyAverage",
  },
};

const GENERIC_PROFILE: CountryProfile = {
  country: "XX",
  charts: ["XX"],
  vatRates: [
    {
      code: "VAT_20",
      name: "VAT 20%",
      rate: 0.2,
      kind: "standard",
      validFrom: null,
      validTo: null,
      isDefault: true,
    },
    {
      code: "VAT_10",
      name: "VAT 10%",
      rate: 0.1,
      kind: "reduced",
      validFrom: null,
      validTo: null,
      isDefault: false,
    },
    {
      code: "VAT_0",
      name: "Tax Exempt",
      rate: 0,
      kind: "zero",
      validFrom: null,
      validTo: null,
      isDefault: false,
    },
  ],
  regimes: [CompanyTaxRegime.STANDARD],
  vatIdRegimes: [CompanyTaxRegime.STANDARD],
  invoice: {
    requireIssuerAddress: false,
    requireIssuerRegistration: false,
    requireIssuerTaxId: false,
    issueDeadlineDays: null,
    enforceRates: false,
    treatments: { [CompanyTaxRegime.STANDARD]: ALL_TREATMENTS },
    notes: {
      [VatTreatment.REVERSE_CHARGE_DOMESTIC]: "Reverse charge",
      [VatTreatment.EU_SERVICES_REVERSE_CHARGE]: "Reverse charge",
      [VatTreatment.EU_GOODS_EXEMPT]: "Exempt intra-community supply",
      [VatTreatment.EU_TRIANGULAR]: "Triangular transaction. Reverse charge.",
      [VatTreatment.EXPORT_EXEMPT]: "Exempt export supply",
      [VatTreatment.SERVICES_OUTSIDE_EU]:
        "Service taxed outside the seller's country",
      [VatTreatment.EXEMPT]: "VAT exempt supply",
    },
  },
  identifiers: "generic",
  vatRegistration: { threshold: null, immediateThreshold: null },
  fiscalReceipts: null,
  cashLimits: [],
  eInvoicing: { mandatoryFrom: null, formats: ["peppol"] },
  // Art. 90 VAT Directive: a price reduction after supply lowers the base.
  settlementVatCorrection: true,
  inputVatCorrectionPeriod: { kind: "payment" },
  // Cost of purchase, IFRIC agenda decision November 2004 on IAS 2.
  discountReceivedAccount: "5110",
  vatReturn: "GENERIC",
  vatFilingXmlVersions: [],
  ecSales: genericEcSales,
  statements: "IFRS",
  reverseChargePurchases: {
    foreignServices: false,
    smallBusinessOwes: false,
    fxRate: "daily",
  },
};

const PROFILES: Record<ProfileCountry, CountryProfile> = {
  AT: AT_PROFILE,
  DE: DE_PROFILE,
  SK: SK_PROFILE,
  XX: GENERIC_PROFILE,
};

/** Every country's account for discounts received. */
export const DISCOUNT_RECEIVED_ACCOUNTS: readonly string[] = Object.values(
  PROFILES,
).map((profile) => profile.discountReceivedAccount);

/** Normalizes a stored company country to a profile country. */
export function profileCountry(
  country: string | null | undefined,
): ProfileCountry {
  const normalized = country?.trim().toUpperCase();
  return PROFILE_COUNTRIES.find((code) => code === normalized) ?? "XX";
}

export function getCountryProfile(
  country: string | null | undefined,
): CountryProfile {
  return PROFILES[profileCountry(country)];
}

/** Every chart a company of the country may have, offered or from before. */
export function countryCharts(
  profile: CountryProfile,
): readonly [ChartTemplate, ...ChartTemplate[]] {
  return [...profile.charts, ...(profile.earlierCharts ?? [])];
}

/** The cash limit of a day (ISO date), undefined when none applies. */
export function cashLimitOn<
  TLimit extends Pick<ProfileCashLimit, "validFrom" | "validTo">,
>(limits: readonly TLimit[], day: string): TLimit | undefined {
  return limits.find(
    ({ validFrom, validTo }) =>
      day >= validFrom && (validTo === null || day <= validTo),
  );
}

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Rates of a profile that apply on a given day. */
export function vatRatesOn(
  profile: CountryProfile,
  day: Date,
): readonly ProfileVatRate[] {
  const iso = isoDay(day);
  return profile.vatRates.filter(
    (rate) =>
      (rate.validFrom === null || rate.validFrom <= iso) &&
      (rate.validTo === null || rate.validTo >= iso),
  );
}

/** True when a line rate (fraction, 0.23 = 23 %) is legal on that day. */
export function isVatRateValidOn(
  profile: CountryProfile,
  rate: number,
  day: Date,
): boolean {
  return vatRatesOn(profile, day).some(
    (candidate) => Math.abs(candidate.rate - rate) < 0.000_05,
  );
}
