/**
 * Pure OSS / IOSS aggregation and withholding math. No I/O.
 */

import {
  EU_STANDARD_VAT_BPS,
  isEuMemberState,
  type WithholdingRules,
} from "./country-rules";

export type OssSchemeKey = "UNION" | "NON_UNION" | "IMPORT";
export type OssExclusionKey =
  | "DOMESTIC"
  | "B2B"
  | "OUTSIDE_SCHEME"
  | "NOT_TAXED"
  | "NO_COUNTRY";

export interface OssDocumentLine {
  /** Fraction, 0.21 = 21 %. */
  taxRate: number;
  taxAmount: number;
  /** Gross line total as stored on the document. */
  lineTotal: number;
}

export interface OssDocument {
  id: string;
  currency: string;
  /** Customer country of the (original) invoice snapshot. */
  customerCountry: string | null;
  customerVatId: string | null;
  /** The document charged VAT. */
  vatCharged: boolean;
  /** Issued as a sale with the seller's own VAT, so its rates do not count. */
  homeVat?: boolean;
  /** Supply day of the (original) invoice, YYYY-MM-DD. */
  supplyDate: string;
  /** Credit notes: the supply day of the corrected invoice. */
  correctsSupplyDate: string | null;
  /** Import scheme: goods shipped from outside the EU. */
  importedGoods: boolean;
  lines: readonly OssDocumentLine[];
}

export interface OssRow {
  currency: string;
  country: string;
  rateBps: number;
  standardRateBps: number | null;
  documentCount: number;
  netCents: number;
  vatCents: number;
}

export interface OssCorrectionRow extends OssRow {
  /** The earlier period the correction belongs to, e.g. 2026-Q1. */
  period: string;
}

export interface OssAggregate {
  rows: OssRow[];
  corrections: OssCorrectionRow[];
  excluded: Record<OssExclusionKey, number>;
}

export interface OssPeriod {
  key: string;
  from: string;
  through: string;
}

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** "2026-Q3" (Union / non-Union) or "2026-10" (import scheme). */
export function parseOssPeriod(
  value: string,
  monthly: boolean,
): OssPeriod | null {
  if (!monthly) {
    const quarter = /^([12]\d{3})-Q([1-4])$/u.exec(value);
    if (!quarter) {
      return null;
    }
    const year = Number(quarter[1]);
    const start = (Number(quarter[2]) - 1) * 3;
    return {
      key: value,
      from: isoDay(new Date(Date.UTC(year, start, 1))),
      through: isoDay(new Date(Date.UTC(year, start + 3, 0))),
    };
  }
  const month = /^([12]\d{3})-(0[1-9]|1[0-2])$/u.exec(value);
  if (!month) {
    return null;
  }
  const year = Number(month[1]);
  const index = Number(month[2]) - 1;
  return {
    key: value,
    from: isoDay(new Date(Date.UTC(year, index, 1))),
    through: isoDay(new Date(Date.UTC(year, index + 1, 0))),
  };
}

export function periodKeyOf(day: string, monthly: boolean): string {
  const year = day.slice(0, 4);
  const month = Number(day.slice(5, 7));
  return monthly
    ? `${year}-${day.slice(5, 7)}`
    : `${year}-Q${Math.floor((month - 1) / 3) + 1}`;
}

export function classifyOssDocument(
  doc: OssDocument,
  scheme: OssSchemeKey,
  domesticCountry: string,
): OssExclusionKey | null {
  const country = doc.customerCountry?.trim().toUpperCase() ?? "";
  if (!country) {
    return "NO_COUNTRY";
  }
  if (country === domesticCountry) {
    return "DOMESTIC";
  }
  if (!isEuMemberState(country)) {
    return "OUTSIDE_SCHEME";
  }
  if (doc.customerVatId && doc.customerVatId.trim().length > 0) {
    return "B2B";
  }
  if ((scheme === "IMPORT") !== doc.importedGoods) {
    return "OUTSIDE_SCHEME";
  }
  if (!doc.vatCharged) {
    return "NOT_TAXED";
  }
  return null;
}

function divRound(units: bigint, divisor: bigint): number {
  const negative = units < BigInt(0);
  const abs = negative ? -units : units;
  const rounded = (abs + divisor / BigInt(2)) / divisor;
  return Number(negative ? -rounded : rounded);
}

/**
 * Groups B2C supplies to other member states by currency, country and rate.
 * Credit notes for invoices of an earlier period become corrections of that
 * period; credit notes inside the period net against its rows.
 */
export function aggregateOss(
  docs: readonly OssDocument[],
  scheme: OssSchemeKey,
  domesticCountry: string,
  period: OssPeriod,
): OssAggregate {
  const monthly = scheme === "IMPORT";
  const excluded: Record<OssExclusionKey, number> = {
    DOMESTIC: 0,
    B2B: 0,
    OUTSIDE_SCHEME: 0,
    NOT_TAXED: 0,
    NO_COUNTRY: 0,
  };
  const groups = new Map<
    string,
    {
      period: string | null;
      currency: string;
      country: string;
      rateBps: number;
      docs: Set<string>;
      netUnits: bigint;
      vatUnits: bigint;
    }
  >();
  const domestic = domesticCountry.trim().toUpperCase();
  for (const doc of docs) {
    const reason = classifyOssDocument(doc, scheme, domestic);
    if (reason) {
      excluded[reason] += 1;
      continue;
    }
    const homeRateBps = doc.homeVat ? EU_STANDARD_VAT_BPS[domestic] : undefined;
    const taxed = doc.lines.filter(
      (line) =>
        line.taxRate > 0 && Math.round(line.taxRate * 10_000) !== homeRateBps,
    );
    if (taxed.length === 0) {
      excluded.NOT_TAXED += 1;
      continue;
    }
    const country = (doc.customerCountry ?? "").trim().toUpperCase();
    const correctionPeriod =
      doc.correctsSupplyDate !== null && doc.correctsSupplyDate < period.from
        ? periodKeyOf(doc.correctsSupplyDate, monthly)
        : null;
    for (const line of taxed) {
      const rateBps = Math.round(line.taxRate * 10_000);
      const key = JSON.stringify([
        correctionPeriod,
        doc.currency,
        country,
        rateBps,
      ]);
      const vatUnits = BigInt(Math.round(line.taxAmount * 10_000));
      const netUnits = BigInt(Math.round(line.lineTotal * 10_000)) - vatUnits;
      const group = groups.get(key) ?? {
        period: correctionPeriod,
        currency: doc.currency,
        country,
        rateBps,
        docs: new Set<string>(),
        netUnits: BigInt(0),
        vatUnits: BigInt(0),
      };
      group.docs.add(doc.id);
      group.netUnits += netUnits;
      group.vatUnits += vatUnits;
      groups.set(key, group);
    }
  }
  const rows: OssRow[] = [];
  const corrections: OssCorrectionRow[] = [];
  for (const group of groups.values()) {
    const row: OssRow = {
      currency: group.currency,
      country: group.country,
      rateBps: group.rateBps,
      standardRateBps: EU_STANDARD_VAT_BPS[group.country] ?? null,
      documentCount: group.docs.size,
      netCents: divRound(group.netUnits, BigInt(100)),
      vatCents: divRound(group.vatUnits, BigInt(100)),
    };
    if (group.period === null) {
      rows.push(row);
    } else {
      corrections.push({ ...row, period: group.period });
    }
  }
  const order = (a: OssRow, b: OssRow): number =>
    a.currency.localeCompare(b.currency) ||
    a.country.localeCompare(b.country) ||
    b.rateBps - a.rateBps;
  rows.sort(order);
  corrections.sort((a, b) => a.period.localeCompare(b.period) || order(a, b));
  return { rows, corrections, excluded };
}

function centsText(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}

/** One line per member state, rate and (for corrections) period. */
export function buildOssCsv(
  rows: readonly OssRow[],
  corrections: readonly OssCorrectionRow[],
): string {
  const header =
    "type,period_corrected,currency,member_state,vat_rate_percent,documents,taxable_amount,vat_amount";
  const line = (type: string, period: string, row: OssRow): string =>
    [
      type,
      period,
      row.currency,
      row.country,
      (row.rateBps / 100).toFixed(2),
      String(row.documentCount),
      centsText(row.netCents),
      centsText(row.vatCents),
    ].join(",");
  return [
    header,
    ...rows.map((row) => line("SUPPLY", "", row)),
    ...corrections.map((row) => line("CORRECTION", row.period, row)),
  ].join("\n");
}

// ---------------------------------------------------------------------------
// Withholding
// ---------------------------------------------------------------------------

export type IncomeTypeKey = keyof WithholdingRules["rates"];

export interface WithholdingInput {
  incomeType: IncomeTypeKey;
  grossCents: number;
  /** Lower treaty rate, needs a residence certificate. */
  treatyRatePpm: number | null;
  /** Directive or domestic exemption, needs a certificate or decision. */
  exempt: boolean;
  nonCooperative: boolean;
  /** Rate entered by hand when the country has no statutory rate. */
  manualRatePpm: number | null;
}

export type WithholdingCalculation =
  | {
      ok: true;
      basis: "STATUTORY" | "TREATY" | "EXEMPT" | "MANUAL";
      statutoryRatePpm: number | null;
      appliedRatePpm: number;
      withheldCents: number;
      netCents: number;
    }
  | { ok: false; reason: "NO_RATE" | "TREATY_ABOVE_STATUTORY" };

export function calculateWithholding(
  rules: WithholdingRules | null,
  input: WithholdingInput,
): WithholdingCalculation {
  const statutory =
    rules === null
      ? null
      : input.nonCooperative && rules.nonCooperativeRatePpm !== null
        ? rules.nonCooperativeRatePpm
        : rules.rates[input.incomeType];
  let basis: "STATUTORY" | "TREATY" | "EXEMPT" | "MANUAL";
  let applied: number;
  if (input.exempt) {
    basis = "EXEMPT";
    applied = 0;
  } else if (input.treatyRatePpm !== null) {
    if (statutory !== null && input.treatyRatePpm > statutory) {
      return { ok: false, reason: "TREATY_ABOVE_STATUTORY" };
    }
    basis = "TREATY";
    applied = input.treatyRatePpm;
  } else if (statutory !== null) {
    basis = "STATUTORY";
    applied = statutory;
  } else if (input.manualRatePpm !== null) {
    basis = "MANUAL";
    applied = input.manualRatePpm;
  } else {
    return { ok: false, reason: "NO_RATE" };
  }
  const withheldCents = Math.round((input.grossCents * applied) / 1_000_000);
  return {
    ok: true,
    basis,
    statutoryRatePpm: statutory,
    appliedRatePpm: applied,
    withheldCents,
    netCents: input.grossCents - withheldCents,
  };
}

/** Remittance due date for a payment day under the country rules. */
export function withholdingDueDate(
  rules: WithholdingRules,
  paymentDate: string,
): string {
  const year = Number(paymentDate.slice(0, 4));
  const month = Number(paymentDate.slice(5, 7));
  const dueMonth =
    rules.remittance === "MONTHLY" ? month + 1 : Math.ceil(month / 3) * 3 + 1;
  return isoDay(new Date(Date.UTC(year, dueMonth - 1, rules.dueDay)));
}
