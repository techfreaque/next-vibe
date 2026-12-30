/**
 * Tax Obligation Calendar — Pure Deterministic Date & Schedule Engine
 *
 * Works for all countries via `getCountryProfile`:
 * - SK (Slovakia): VAT + Control Statement (25th +1m), EC Sales (25th +1m), Annual Income Tax & Statements (Mar 31), Quarterly Advances (Mar 31 / Jun 30 / Sep 30 / Dec 31)
 * - DE (Germany): UStVA (10th +1m, skipped for § 19 DE_SMALL_BUSINESS), EC Sales (25th +1m), Annual Income Tax & Statements (Jul 31), Quarterly Advances (Mar 10 / Jun 10 / Sep 10 / Dec 10)
 * - AT (Austria): UVA (15th +2m, skipped for AT_SMALL_BUSINESS), EC Sales (end +1m), Annual Income Tax (Apr 30; Jun 30 via FinanzOnline) & Statements (Jun 30), Quarterly Advances (Feb 15 / May 15 / Aug 15 / Nov 15)
 * - XX (Generic fallback for any other country): VAT (20th +1m), EC Sales (25th +1m), Annual Income Tax & Statements (Mar 31), Quarterly Advances (Mar 31 / Jun 30 / Sep 30 / Dec 31)
 */

import { encodeJournalCsv } from "@/chart-of-accounts/reports/journal-export/csv";
import {
  type ReportCsvResult,
  slugifyReportCompany,
} from "@/chart-of-accounts/reports/report-csv";

import {
  type CountryProfile,
  getCountryProfile,
  type ProfileCountry,
} from "../compliance/profiles";
import {
  FilingKind,
  type FilingKindDB,
  FilingStatus,
  type FilingStatusDB,
} from "../filings/enum";
import { CompanyTaxRegime, type CompanyTaxRegimeValue } from "../regime/enum";

export const OBLIGATION_KINDS = [
  "VAT_RETURN",
  "VAT_CONTROL_STATEMENT",
  "EC_SALES_LIST",
  "ANNUAL_INCOME_TAX",
  "FINANCIAL_STATEMENTS",
  "QUARTERLY_TAX_ADVANCE",
] as const;

export type ObligationKind = (typeof OBLIGATION_KINDS)[number];

export const OBLIGATION_STATUSES = [
  "OVERDUE",
  "DUE_SOON",
  "PREPARED",
  "UPCOMING",
  "FILED",
] as const;

export type ObligationStatus = (typeof OBLIGATION_STATUSES)[number];

export const OBLIGATION_TOOL_ALIASES = [
  "tax-vat-return",
  "tax-ec-sales",
  "tax-income-return",
  "coa-statutory-statements",
  "tax-filings",
] as const;

export type ObligationToolAlias = (typeof OBLIGATION_TOOL_ALIASES)[number];

export const DEFAULT_HORIZON_DAYS = 120;
export const MIN_HORIZON_DAYS = 30;
export const MAX_HORIZON_DAYS = 400;
export const LOOKBACK_DAYS = 30;
export const DUE_SOON_THRESHOLD_DAYS = 14;

export interface RecordedFilingInput {
  id: string;
  kind: (typeof FilingKindDB)[number];
  status: (typeof FilingStatusDB)[number];
  periodFrom: string;
  periodTo: string;
  submittedOn: string | null;
  resolvedAt: Date | string | null;
  receiptReference: string | null;
  createdAt: Date | string;
}

export interface TaxCalendarObligation {
  id: string;
  kind: ObligationKind;
  periodLabel: string;
  periodFrom: string;
  periodTo: string;
  statutoryDate: string;
  dueDate: string;
  shiftedFromWeekend: boolean;
  daysUntilDue: number;
  status: ObligationStatus;
  filingId: string | null;
  submittedAt: string | null;
  receiptReference: string | null;
  toolAlias: ObligationToolAlias;
  formCode: string | null;
  ruleNote: string;
}

export interface TaxCalendarSummary {
  total: number;
  overdueCount: number;
  dueSoonCount: number;
  upcomingCount: number;
  preparedCount: number;
  filedCount: number;
}

export interface TaxCalendarComputation {
  country: ProfileCountry;
  taxRegime: typeof CompanyTaxRegimeValue;
  asOfDate: string;
  horizonDays: number;
  windowFrom: string;
  windowTo: string;
  summary: TaxCalendarSummary;
  obligations: TaxCalendarObligation[];
}

interface ParsedIsoDate {
  year: number;
  month: number;
  day: number;
}

export function parseIsoDate(iso: string): ParsedIsoDate {
  const [yStr, mStr, dStr] = iso.slice(0, 10).split("-");
  return {
    year: Number(yStr),
    month: Number(mStr),
    day: Number(dStr),
  };
}

export function formatIsoDate(
  year: number,
  month: number,
  day: number,
): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function lastDayOfMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function addUtcDays(iso: string, deltaDays: number): string {
  const { year, month, day } = parseIsoDate(iso);
  const dt = new Date(Date.UTC(year, month - 1, day + deltaDays));
  return formatIsoDate(
    dt.getUTCFullYear(),
    dt.getUTCMonth() + 1,
    dt.getUTCDate(),
  );
}

export function diffUtcDays(fromIso: string, toIso: string): number {
  const from = parseIsoDate(fromIso);
  const to = parseIsoDate(toIso);
  const fromMs = Date.UTC(from.year, from.month - 1, from.day);
  const toMs = Date.UTC(to.year, to.month - 1, to.day);
  return Math.round((toMs - fromMs) / 86_400_000);
}

export function addMonthsToYearMonth(
  year: number,
  month: number,
  deltaMonths: number,
): { year: number; month: number } {
  const total = year * 12 + (month - 1) + deltaMonths;
  return {
    year: Math.floor(total / 12),
    month: (total % 12) + 1,
  };
}

/** Shifts Saturday (+2d) and Sunday (+1d) deadlines to the following Monday (UTC). */
export function shiftWeekendToMonday(isoDate: string): {
  statutoryDate: string;
  dueDate: string;
  shiftedFromWeekend: boolean;
} {
  const { year, month, day } = parseIsoDate(isoDate);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  if (weekday === 6) {
    return {
      statutoryDate: isoDate,
      dueDate: addUtcDays(isoDate, 2),
      shiftedFromWeekend: true,
    };
  }
  if (weekday === 0) {
    return {
      statutoryDate: isoDate,
      dueDate: addUtcDays(isoDate, 1),
      shiftedFromWeekend: true,
    };
  }
  return {
    statutoryDate: isoDate,
    dueDate: isoDate,
    shiftedFromWeekend: false,
  };
}

interface ObligationCandidate {
  kind: ObligationKind;
  filingKind: (typeof FilingKindDB)[number] | null;
  periodLabel: string;
  periodFrom: string;
  periodTo: string;
  statutoryDate: string;
  toolAlias: ObligationToolAlias;
  formCode: string | null;
  ruleNote: string;
}

function vatDueDateForMonth(
  country: ProfileCountry,
  year: number,
  month: number,
): { statutoryDate: string; formCode: string; ruleNote: string } {
  if (country === "SK") {
    const next = addMonthsToYearMonth(year, month, 1);
    return {
      statutoryDate: formatIsoDate(next.year, next.month, 25),
      formCode: "DPHv25",
      ruleNote: "SK § 78 (25th following month)",
    };
  }
  if (country === "DE") {
    const next = addMonthsToYearMonth(year, month, 1);
    return {
      statutoryDate: formatIsoDate(next.year, next.month, 10),
      formCode: "UStVA",
      ruleNote: "DE § 18 UStG (10th following month)",
    };
  }
  if (country === "AT") {
    const plus2 = addMonthsToYearMonth(year, month, 2);
    return {
      statutoryDate: formatIsoDate(plus2.year, plus2.month, 15),
      formCode: "UVA U30",
      ruleNote: "AT § 21 UStG (15th of 2nd following month)",
    };
  }
  const next = addMonthsToYearMonth(year, month, 1);
  return {
    statutoryDate: formatIsoDate(next.year, next.month, 20),
    formCode: "VAT",
    ruleNote: "Standard statutory rule (20th following month)",
  };
}

/** Standard filing deadline for a month or quarter ending on this day. */
export function vatPeriodDeadline(
  country: ProfileCountry,
  periodTo: string,
): string {
  const { year, month } = parseIsoDate(periodTo);
  const { statutoryDate } = vatDueDateForMonth(country, year, month);
  return shiftWeekendToMonday(statutoryDate).dueDate;
}

function ecSalesDueDateForMonth(
  country: ProfileCountry,
  year: number,
  month: number,
): { statutoryDate: string; formCode: string; ruleNote: string } {
  const next = addMonthsToYearMonth(year, month, 1);
  if (country === "SK") {
    return {
      statutoryDate: formatIsoDate(next.year, next.month, 25),
      formCode: "SVDPHv20",
      ruleNote: "SK § 80 (25th following month)",
    };
  }
  if (country === "DE") {
    return {
      statutoryDate: formatIsoDate(next.year, next.month, 25),
      formCode: "ZM",
      ruleNote: "DE § 18a UStG (25th following month)",
    };
  }
  if (country === "AT") {
    const lastDay = lastDayOfMonth(next.year, next.month);
    return {
      statutoryDate: formatIsoDate(next.year, next.month, lastDay),
      formCode: "ZM U13",
      ruleNote: "AT Art. 21 UStG (end of following month)",
    };
  }
  return {
    statutoryDate: formatIsoDate(next.year, next.month, 25),
    formCode: "ECSL",
    ruleNote: "EU recap rule (25th following month)",
  };
}

function isEcSalesApplicable(
  profile: CountryProfile,
  regime: typeof CompanyTaxRegimeValue,
): boolean {
  return (
    profile.ecSales.regimes.goods.includes(regime) ||
    profile.ecSales.regimes.services.includes(regime) ||
    profile.ecSales.regimes.triangular.includes(regime)
  );
}

function quarterlyAdvanceDates(
  country: ProfileCountry,
  year: number,
): readonly {
  quarter: 1 | 2 | 3 | 4;
  statutoryDate: string;
  ruleNote: string;
}[] {
  if (country === "DE") {
    return [
      {
        quarter: 1,
        statutoryDate: formatIsoDate(year, 3, 10),
        ruleNote: "DE § 37 EStG / § 31 KStG (10th Mar/Jun/Sep/Dec)",
      },
      {
        quarter: 2,
        statutoryDate: formatIsoDate(year, 6, 10),
        ruleNote: "DE § 37 EStG / § 31 KStG (10th Mar/Jun/Sep/Dec)",
      },
      {
        quarter: 3,
        statutoryDate: formatIsoDate(year, 9, 10),
        ruleNote: "DE § 37 EStG / § 31 KStG (10th Mar/Jun/Sep/Dec)",
      },
      {
        quarter: 4,
        statutoryDate: formatIsoDate(year, 12, 10),
        ruleNote: "DE § 37 EStG / § 31 KStG (10th Mar/Jun/Sep/Dec)",
      },
    ];
  }
  if (country === "AT") {
    return [
      {
        quarter: 1,
        statutoryDate: formatIsoDate(year, 2, 15),
        ruleNote: "AT § 45 EStG (15th Feb/May/Aug/Nov)",
      },
      {
        quarter: 2,
        statutoryDate: formatIsoDate(year, 5, 15),
        ruleNote: "AT § 45 EStG (15th Feb/May/Aug/Nov)",
      },
      {
        quarter: 3,
        statutoryDate: formatIsoDate(year, 8, 15),
        ruleNote: "AT § 45 EStG (15th Feb/May/Aug/Nov)",
      },
      {
        quarter: 4,
        statutoryDate: formatIsoDate(year, 11, 15),
        ruleNote: "AT § 45 EStG (15th Feb/May/Aug/Nov)",
      },
    ];
  }
  const note =
    country === "SK"
      ? "SK § 34 / § 42 ZDP (quarter-end advances)"
      : "Standard quarterly tax advance marker";
  return [
    { quarter: 1, statutoryDate: formatIsoDate(year, 3, 31), ruleNote: note },
    { quarter: 2, statutoryDate: formatIsoDate(year, 6, 30), ruleNote: note },
    { quarter: 3, statutoryDate: formatIsoDate(year, 9, 30), ruleNote: note },
    { quarter: 4, statutoryDate: formatIsoDate(year, 12, 31), ruleNote: note },
  ];
}

function quarterBounds(
  year: number,
  quarter: 1 | 2 | 3 | 4,
): { periodFrom: string; periodTo: string } {
  const startMonth = (quarter - 1) * 3 + 1;
  const endMonth = startMonth + 2;
  return {
    periodFrom: formatIsoDate(year, startMonth, 1),
    periodTo: formatIsoDate(year, endMonth, lastDayOfMonth(year, endMonth)),
  };
}

function annualDeadlinesForFiscalYear(
  country: ProfileCountry,
  fiscalYear: number,
): readonly ObligationCandidate[] {
  const nextYear = fiscalYear + 1;
  const periodFrom = formatIsoDate(fiscalYear, 1, 1);
  const periodTo = formatIsoDate(fiscalYear, 12, 31);
  const periodLabel = String(fiscalYear);

  if (country === "SK") {
    return [
      {
        kind: "ANNUAL_INCOME_TAX",
        filingKind: null,
        periodLabel,
        periodFrom,
        periodTo,
        statutoryDate: formatIsoDate(nextYear, 3, 31),
        toolAlias: "tax-income-return",
        formCode: "DPPO / DPFO",
        ruleNote: "SK § 49 ZDP (March 31 following year)",
      },
      {
        kind: "FINANCIAL_STATEMENTS",
        filingKind: FilingKind.STATEMENTS,
        periodLabel,
        periodFrom,
        periodTo,
        statutoryDate: formatIsoDate(nextYear, 3, 31),
        toolAlias: "coa-statutory-statements",
        formCode: "Úč MÚJ",
        ruleNote: "SK RÚZ statutory statements (March 31 following year)",
      },
    ];
  }
  if (country === "DE") {
    return [
      {
        kind: "ANNUAL_INCOME_TAX",
        filingKind: null,
        periodLabel,
        periodFrom,
        periodTo,
        statutoryDate: formatIsoDate(nextYear, 7, 31),
        toolAlias: "tax-income-return",
        formCode: "ESt / KSt",
        ruleNote: "DE § 149 AO (July 31 following year)",
      },
      {
        kind: "FINANCIAL_STATEMENTS",
        filingKind: FilingKind.STATEMENTS,
        periodLabel,
        periodFrom,
        periodTo,
        statutoryDate: formatIsoDate(nextYear, 7, 31),
        toolAlias: "coa-statutory-statements",
        formCode: "DE_HGB",
        ruleNote:
          "DE HGB / E-Bilanz annual statements (July 31 following year)",
      },
    ];
  }
  if (country === "AT") {
    return [
      {
        kind: "ANNUAL_INCOME_TAX",
        filingKind: null,
        periodLabel,
        periodFrom,
        periodTo,
        statutoryDate: formatIsoDate(nextYear, 4, 30),
        toolAlias: "tax-income-return",
        formCode: "E1 / K1",
        ruleNote: "AT § 134 BAO (Apr 30 paper / Jun 30 FinanzOnline)",
      },
      {
        kind: "FINANCIAL_STATEMENTS",
        filingKind: FilingKind.STATEMENTS,
        periodLabel,
        periodFrom,
        periodTo,
        statutoryDate: formatIsoDate(nextYear, 6, 30),
        toolAlias: "coa-statutory-statements",
        formCode: "AT_UGB",
        ruleNote: "AT UGB / FinanzOnline annual statements (June 30)",
      },
    ];
  }
  return [
    {
      kind: "ANNUAL_INCOME_TAX",
      filingKind: null,
      periodLabel,
      periodFrom,
      periodTo,
      statutoryDate: formatIsoDate(nextYear, 3, 31),
      toolAlias: "tax-income-return",
      formCode: "INCOME_TAX",
      ruleNote: "Standard annual income tax return (March 31 following year)",
    },
    {
      kind: "FINANCIAL_STATEMENTS",
      filingKind: FilingKind.STATEMENTS,
      periodLabel,
      periodFrom,
      periodTo,
      statutoryDate: formatIsoDate(nextYear, 3, 31),
      toolAlias: "coa-statutory-statements",
      formCode: "IFRS",
      ruleNote:
        "Standard annual financial statements (March 31 following year)",
    },
  ];
}

function toTimestampMs(value: Date | string): number {
  return value instanceof Date ? value.getTime() : Date.parse(value);
}

function toSubmittedIso(filing: RecordedFilingInput): string | null {
  if (filing.submittedOn) {
    return filing.submittedOn.slice(0, 10);
  }
  if (filing.resolvedAt) {
    return filing.resolvedAt instanceof Date
      ? filing.resolvedAt.toISOString().slice(0, 10)
      : filing.resolvedAt.slice(0, 10);
  }
  return null;
}

function filingStatusRank(status: (typeof FilingStatusDB)[number]): number {
  if (status === FilingStatus.CONFIRMED) {
    return 3;
  }
  if (status === FilingStatus.DOWNLOADED) {
    return 2;
  }
  return 1;
}

function matchRecordedFiling(
  candidate: ObligationCandidate,
  filings: readonly RecordedFilingInput[],
): RecordedFilingInput | null {
  if (!candidate.filingKind) {
    return null;
  }
  const matching = filings.filter(
    (f) =>
      f.kind === candidate.filingKind &&
      f.periodFrom.slice(0, 10) <= candidate.periodTo &&
      f.periodTo.slice(0, 10) >= candidate.periodFrom,
  );
  if (matching.length === 0) {
    return null;
  }
  return (
    matching.toSorted(
      (a, b) =>
        filingStatusRank(b.status) - filingStatusRank(a.status) ||
        toTimestampMs(b.createdAt) - toTimestampMs(a.createdAt),
    )[0] ?? null
  );
}

/**
 * Computes the next VAT return due date on or after `asOfDate` for cash flow forecasting.
 * Returns `null` when the company's active regime is VAT-exempt unless `ignoreRegimeExemption` is true.
 */
export function getNextVatDueDate(params: {
  country: string | null | undefined;
  regime: typeof CompanyTaxRegimeValue;
  asOfDate: string;
  ignoreRegimeExemption?: boolean;
}): string | null {
  const profile = getCountryProfile(params.country);
  if (
    !params.ignoreRegimeExemption &&
    params.regime !== CompanyTaxRegime.STANDARD
  ) {
    return null;
  }
  const { year, month } = parseIsoDate(params.asOfDate);
  const start = addMonthsToYearMonth(year, month, -3);
  for (let offset = 0; offset < 18; offset++) {
    const ym = addMonthsToYearMonth(start.year, start.month, offset);
    const dueDate = vatPeriodDeadline(
      profile.country,
      formatIsoDate(ym.year, ym.month, 1),
    );
    if (dueDate >= params.asOfDate) {
      return dueDate;
    }
  }
  return null;
}

/**
 * Pure deterministic tax obligation calendar builder.
 * Generates obligations inside `[asOfDate - 30d, asOfDate + horizonDays]`
 * and reconciles live status against recorded `statutory_filings`.
 */
export function computeTaxCalendar(params: {
  country: string | null | undefined;
  taxRegime: typeof CompanyTaxRegimeValue;
  asOfDate: string;
  horizonDays: number;
  filings: readonly RecordedFilingInput[];
}): TaxCalendarComputation {
  const profile = getCountryProfile(params.country);
  const country = profile.country;
  const windowFrom = addUtcDays(params.asOfDate, -LOOKBACK_DAYS);
  const windowTo = addUtcDays(params.asOfDate, params.horizonDays);

  const candidates: ObligationCandidate[] = [];

  // 1. Monthly VAT return, SK control statement, and EC sales list
  const fromParts = parseIsoDate(windowFrom);
  const toParts = parseIsoDate(windowTo);
  const scanStart = addMonthsToYearMonth(fromParts.year, fromParts.month, -3);
  const totalMonthsToScan =
    (toParts.year - scanStart.year) * 12 +
    (toParts.month - scanStart.month) +
    1;

  const hasPeriodicVatReturn = params.taxRegime === CompanyTaxRegime.STANDARD;
  const hasEcSales = isEcSalesApplicable(profile, params.taxRegime);

  for (let i = 0; i < totalMonthsToScan; i++) {
    const ym = addMonthsToYearMonth(scanStart.year, scanStart.month, i);
    const periodLabel = `${String(ym.year).padStart(4, "0")}-${String(ym.month).padStart(2, "0")}`;
    const periodFrom = formatIsoDate(ym.year, ym.month, 1);
    const periodTo = formatIsoDate(
      ym.year,
      ym.month,
      lastDayOfMonth(ym.year, ym.month),
    );

    if (hasPeriodicVatReturn) {
      const vatRule = vatDueDateForMonth(country, ym.year, ym.month);
      candidates.push({
        kind: "VAT_RETURN",
        filingKind: FilingKind.VAT,
        periodLabel,
        periodFrom,
        periodTo,
        statutoryDate: vatRule.statutoryDate,
        toolAlias: "tax-vat-return",
        formCode: vatRule.formCode,
        ruleNote: vatRule.ruleNote,
      });

      if (country === "SK") {
        candidates.push({
          kind: "VAT_CONTROL_STATEMENT",
          filingKind: FilingKind.CONTROL,
          periodLabel,
          periodFrom,
          periodTo,
          statutoryDate: vatRule.statutoryDate,
          toolAlias: "tax-vat-return",
          formCode: "KVDPHv25",
          ruleNote: "SK § 78a (25th following month)",
        });
      }
    }

    if (hasEcSales) {
      const ecRule = ecSalesDueDateForMonth(country, ym.year, ym.month);
      candidates.push({
        kind: "EC_SALES_LIST",
        filingKind: null,
        periodLabel,
        periodFrom,
        periodTo,
        statutoryDate: ecRule.statutoryDate,
        toolAlias: "tax-ec-sales",
        formCode: ecRule.formCode,
        ruleNote: ecRule.ruleNote,
      });
    }
  }

  // 2. Annual income tax return & statutory financial statements
  for (
    let fiscalYear = fromParts.year - 2;
    fiscalYear <= toParts.year;
    fiscalYear++
  ) {
    candidates.push(...annualDeadlinesForFiscalYear(country, fiscalYear));
  }

  // 3. Quarterly tax advance markers
  for (let year = fromParts.year - 1; year <= toParts.year + 1; year++) {
    for (const qItem of quarterlyAdvanceDates(country, year)) {
      const bounds = quarterBounds(year, qItem.quarter);
      candidates.push({
        kind: "QUARTERLY_TAX_ADVANCE",
        filingKind: null,
        periodLabel: `${year}-Q${qItem.quarter}`,
        periodFrom: bounds.periodFrom,
        periodTo: bounds.periodTo,
        statutoryDate: qItem.statutoryDate,
        toolAlias: "tax-filings",
        formCode: null,
        ruleNote: qItem.ruleNote,
      });
    }
  }

  // Filter to [windowFrom, windowTo] after weekend shift & reconcile filing status
  const obligations: TaxCalendarObligation[] = [];
  for (const candidate of candidates) {
    const shifted = shiftWeekendToMonday(candidate.statutoryDate);
    if (shifted.dueDate < windowFrom || shifted.dueDate > windowTo) {
      continue;
    }
    const daysUntilDue = diffUtcDays(params.asOfDate, shifted.dueDate);
    const matched = matchRecordedFiling(candidate, params.filings);

    let status: ObligationStatus;
    if (matched?.status === FilingStatus.CONFIRMED) {
      status = "FILED";
    } else if (matched) {
      status = "PREPARED";
    } else if (shifted.dueDate < params.asOfDate) {
      status = "OVERDUE";
    } else if (daysUntilDue <= DUE_SOON_THRESHOLD_DAYS) {
      status = "DUE_SOON";
    } else {
      status = "UPCOMING";
    }

    obligations.push({
      id: `${candidate.kind}:${candidate.periodLabel}`,
      kind: candidate.kind,
      periodLabel: candidate.periodLabel,
      periodFrom: candidate.periodFrom,
      periodTo: candidate.periodTo,
      statutoryDate: shifted.statutoryDate,
      dueDate: shifted.dueDate,
      shiftedFromWeekend: shifted.shiftedFromWeekend,
      daysUntilDue,
      status,
      filingId: matched?.id ?? null,
      submittedAt:
        matched?.status === FilingStatus.CONFIRMED
          ? toSubmittedIso(matched)
          : null,
      receiptReference:
        matched?.status === FilingStatus.CONFIRMED
          ? matched.receiptReference
          : null,
      toolAlias: candidate.toolAlias,
      formCode: candidate.formCode,
      ruleNote: candidate.ruleNote,
    });
  }

  const kindOrder: Record<ObligationKind, number> = {
    VAT_RETURN: 1,
    VAT_CONTROL_STATEMENT: 2,
    EC_SALES_LIST: 3,
    QUARTERLY_TAX_ADVANCE: 4,
    ANNUAL_INCOME_TAX: 5,
    FINANCIAL_STATEMENTS: 6,
  };

  obligations.sort(
    (a, b) =>
      a.dueDate.localeCompare(b.dueDate) ||
      kindOrder[a.kind] - kindOrder[b.kind] ||
      a.periodLabel.localeCompare(b.periodLabel),
  );

  const summary: TaxCalendarSummary = {
    total: obligations.length,
    overdueCount: obligations.filter((o) => o.status === "OVERDUE").length,
    dueSoonCount: obligations.filter((o) => o.status === "DUE_SOON").length,
    upcomingCount: obligations.filter((o) => o.status === "UPCOMING").length,
    preparedCount: obligations.filter((o) => o.status === "PREPARED").length,
    filedCount: obligations.filter((o) => o.status === "FILED").length,
  };

  return {
    country,
    taxRegime: params.taxRegime,
    asOfDate: params.asOfDate,
    horizonDays: params.horizonDays,
    windowFrom,
    windowTo,
    summary,
    obligations,
  };
}

export function buildTaxCalendarCsv(params: {
  companyName?: string | null;
  country: string;
  asOfDate: string;
  headers: {
    company: string;
    country: string;
    obligation: string;
    period: string;
    dueDate: string;
    statutoryDate: string;
    status: string;
    daysUntilDue: string;
    formCode: string;
    rule: string;
  };
  kindLabels: Record<ObligationKind, string>;
  statusLabels: Record<ObligationStatus, string>;
  obligations: readonly TaxCalendarObligation[];
}): ReportCsvResult | null {
  const company = params.companyName ?? "";
  const rows = params.obligations.map((item) => [
    { value: company },
    { value: params.country },
    { value: params.kindLabels[item.kind] },
    { value: item.periodLabel },
    { value: item.dueDate },
    { value: item.statutoryDate },
    { value: params.statusLabels[item.status] },
    { value: String(item.daysUntilDue), numeric: true },
    { value: item.formCode ?? "" },
    { value: item.ruleNote },
  ]);
  const content = encodeJournalCsv(
    [
      params.headers.company,
      params.headers.country,
      params.headers.obligation,
      params.headers.period,
      params.headers.dueDate,
      params.headers.statutoryDate,
      params.headers.status,
      params.headers.daysUntilDue,
      params.headers.formCode,
      params.headers.rule,
    ],
    rows,
  );
  if (!content) {
    return null;
  }
  return {
    filename: `tax-calendar-${slugifyReportCompany(params.companyName)}-${params.country.toLowerCase()}-${params.asOfDate}.csv`,
    content,
  };
}
