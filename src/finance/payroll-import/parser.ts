/**
 * Pure CSV / JSON / manual payroll parser, accounting balance verifier and GL
 * journal preview builder.
 *
 * Client-safe: no server-only, database or Node-only imports, so server
 * repositories and browser widgets share one exact integer-cents engine.
 *
 * Accounting identity enforced on every line AND on the batch totals:
 *   gross === netPayable + incomeTax + employeeSocial + employeeHealth
 *             + otherDeductions
 *   Debits  (gross + employerSocial + employerHealth)
 *   Credits (netPayable + incomeTax + (employeeSocial + employerSocial)
 *             + (employeeHealth + employerHealth) + otherDeductions)
 */
import { z } from "zod";

import {
  hasPayrollCsvFields,
  matchPayrollCsvFields,
  missingPayrollCsvAmounts,
  PAYROLL_CSV_COLUMNS,
  type PayrollCsvField,
} from "./csv-columns";
import {
  ISO_DATE_REGEX,
  PAYROLL_DISCLAIMER_TEXT,
  type PayrollGlLineSide,
  type PayrollImportFormat,
  type PayrollLegKey,
} from "./enum";
import type { PayrollImportT } from "./i18n";

export { PAYROLL_CSV_FIELDS as EXPECTED_CSV_HEADERS } from "./csv-columns";

export const MAX_PAYROLL_LINES = 5000;
/** Per line and per field cap, keeps every batch total inside int4. */
export const MAX_CENTS_SAFE = 2_000_000_000;
/** Upper bound for the manual summary JSON text (about 5,000 lines). */
export const MAX_MANUAL_LINES_TEXT = 2_000_000;
/** Postgres integer upper bound used by the batch total columns. */
export const MAX_TOTAL_CENTS = 2_147_483_647;
export const MAX_EMPLOYEE_REF_LENGTH = 120;

export interface ParsedPayrollLine {
  employeeRef: string;
  costCentreCode: string | null;
  grossCents: number;
  employerSocialCents: number;
  employerHealthCents: number;
  employeeSocialCents: number;
  employeeHealthCents: number;
  incomeTaxCents: number;
  otherDeductionsCents: number;
  netPayableCents: number;
  lineDiscrepancyCents: number;
}

export interface PayrollBatchTotals {
  employeeCount: number;
  totalGrossCents: number;
  totalEmployerSocialCents: number;
  totalEmployerHealthCents: number;
  totalEmployeeSocialCents: number;
  totalEmployeeHealthCents: number;
  totalIncomeTaxCents: number;
  totalOtherDeductionsCents: number;
  totalNetPayableCents: number;
  totalEmployerCostCents: number;
  totalDebitsCents: number;
  totalCreditsCents: number;
  isBalanced: boolean;
  /**
   * Signed batch debit minus credit when the batch itself is off, otherwise
   * the sum of absolute per-line discrepancies (0 only when everything ties).
   */
  discrepancyCents: number;
  unbalancedLineCount: number;
}

export function payrollEmployerCostCents(line: {
  grossCents: number;
  employerSocialCents: number;
  employerHealthCents: number;
}): number {
  return line.grossCents + line.employerSocialCents + line.employerHealthCents;
}

export function payrollPaymentAmounts(
  totals: Pick<
    PayrollBatchTotals,
    | "totalNetPayableCents"
    | "totalIncomeTaxCents"
    | "totalEmployeeSocialCents"
    | "totalEmployerSocialCents"
    | "totalEmployeeHealthCents"
    | "totalEmployerHealthCents"
    | "totalOtherDeductionsCents"
  >,
): Record<
  | "NET_WAGES_PAYABLE"
  | "INCOME_TAX_PAYABLE"
  | "SOCIAL_FUND_PAYABLE"
  | "HEALTH_FUND_PAYABLE"
  | "OTHER_DEDUCTIONS_PAYABLE",
  number
> {
  return {
    NET_WAGES_PAYABLE: totals.totalNetPayableCents,
    INCOME_TAX_PAYABLE: totals.totalIncomeTaxCents,
    SOCIAL_FUND_PAYABLE:
      totals.totalEmployeeSocialCents + totals.totalEmployerSocialCents,
    HEALTH_FUND_PAYABLE:
      totals.totalEmployeeHealthCents + totals.totalEmployerHealthCents,
    OTHER_DEDUCTIONS_PAYABLE: totals.totalOtherDeductionsCents,
  };
}

export function payrollTotalDue(
  totals: Parameters<typeof payrollPaymentAmounts>[0],
): number {
  return Object.values(payrollPaymentAmounts(totals)).reduce(
    (sum, amount) => sum + amount,
    0,
  );
}

/** CSV rows combine the name and original personnel reference for storage. */
export function payrollPersonLabel(employeeRef: string): string {
  return /^(.+) \([^()]+\)$/u.exec(employeeRef)?.[1] ?? employeeRef;
}

export const PAYROLL_PERSON_PREFIX = "person:";

export function payrollPeople(
  lines: readonly Pick<
    ParsedPayrollLine,
    | "employeeRef"
    | "grossCents"
    | "employerSocialCents"
    | "employerHealthCents"
    | "netPayableCents"
  >[],
): {
  employeeRef: string;
  employerCostCents: number;
  netPayableCents: number;
}[] {
  const people = new Map<
    string,
    { employeeRef: string; employerCostCents: number; netPayableCents: number }
  >();
  for (const line of lines) {
    const previous = people.get(line.employeeRef);
    people.set(line.employeeRef, {
      employeeRef: line.employeeRef,
      employerCostCents:
        (previous?.employerCostCents ?? 0) + payrollEmployerCostCents(line),
      netPayableCents: (previous?.netPayableCents ?? 0) + line.netPayableCents,
    });
  }
  return [...people.values()];
}

export interface ParsedPayrollResult {
  lines: ParsedPayrollLine[];
  totals: PayrollBatchTotals;
}

export type ParsePayrollFailureCode =
  | "EMPTY_PAYLOAD"
  | "INVALID_HEADER"
  | "INVALID_JSON"
  | "INVALID_ROW_COLUMN_COUNT"
  | "INVALID_EMPLOYEE_REF"
  | "INVALID_AMOUNT"
  | "NO_LINES"
  | "TOO_MANY_LINES"
  | "TOTAL_TOO_LARGE";

export type ParsePayrollOutcome =
  | { ok: true; data: ParsedPayrollResult }
  | {
      ok: false;
      code: ParsePayrollFailureCode;
      lineNumber?: number;
    };

export interface ManualPayrollLineInput {
  employeeRef: string;
  costCentreCode?: string | null | undefined;
  grossCents: number;
  employerSocialCents: number;
  employerHealthCents: number;
  employeeSocialCents: number;
  employeeHealthCents: number;
  incomeTaxCents: number;
  otherDeductionsCents: number;
  netPayableCents: number;
}

export interface PayrollMappingAccounts {
  grossWageExpenseAccountId: string;
  employerSocialExpenseAccountId: string;
  employerHealthExpenseAccountId: string;
  netWagesPayableAccountId: string;
  incomeTaxPayableAccountId: string;
  socialFundPayableAccountId: string;
  healthFundPayableAccountId: string;
  otherDeductionsPayableAccountId: string | null;
}

export interface PayrollGlLeg {
  legKey: PayrollLegKey;
  side: PayrollGlLineSide;
  accountId: string;
  amountCents: number;
}

export interface PayrollGlPreview {
  isBalanced: boolean;
  discrepancyCents: number;
  totalDebitsCents: number;
  totalCreditsCents: number;
  /** Other deductions exist in the batch but no payable account is mapped. */
  missingOtherDeductionsAccount: boolean;
  legs: PayrollGlLeg[];
  disclaimer: string;
}

export function centsToMajor(cents: number): number {
  return Math.round(cents) / 100;
}

/** Plain decimal string of integer cents (no locale, no float drift). */
export function formatCentsDecimal(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(Math.trunc(cents));
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, "0");
  return `${sign}${whole}.${frac}`;
}

/**
 * Parse a strict YYYY-MM-DD calendar date into UTC midnight, rejecting
 * impossible dates such as 2026-02-30.
 */
export function parseIsoCalendarDate(iso: string): Date | null {
  if (!ISO_DATE_REGEX.test(iso)) {
    return null;
  }
  const [yearStr, monthStr, dayStr] = iso.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    year < 2000 ||
    year > 2100
  ) {
    return null;
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

/**
 * Convert a non-negative decimal major-unit amount into exact integer cents.
 * Rejects negatives, NaN, Infinity and more than 2 fractional digits (numbers
 * that are not exactly representable in cents are rejected, never rounded).
 */
export function parseMajorToCents(raw: string | number): number | null {
  let str: string;
  if (typeof raw === "number") {
    if (!Number.isFinite(raw) || raw < 0) {
      return null;
    }
    const scaled = raw * 100;
    if (Math.abs(scaled - Math.round(scaled)) > 1e-6) {
      return null;
    }
    str = raw.toFixed(2);
  } else {
    str = raw.trim();
  }
  if (str.length === 0) {
    return null;
  }
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(str);
  if (!match) {
    return null;
  }
  const whole = Number(match[1]);
  const frac = Number((match[2] ?? "").padEnd(2, "0"));
  const cents = whole * 100 + frac;
  if (!Number.isSafeInteger(cents) || cents < 0 || cents > MAX_CENTS_SAFE) {
    return null;
  }
  return cents;
}

/**
 * Per-line identity discrepancy:
 *   gross - (net + incomeTax + employeeSocial + employeeHealth + other)
 * Equivalent to debits minus credits of the line's journal contribution,
 * because the employer contributions appear on both sides.
 */
export function computeLineDiscrepancyCents(line: {
  grossCents: number;
  employeeSocialCents: number;
  employeeHealthCents: number;
  incomeTaxCents: number;
  otherDeductionsCents: number;
  netPayableCents: number;
}): number {
  return (
    line.grossCents -
    (line.netPayableCents +
      line.incomeTaxCents +
      line.employeeSocialCents +
      line.employeeHealthCents +
      line.otherDeductionsCents)
  );
}

/** Aggregate lines into exact integer totals and verify balancing. */
export function summarizePayrollLines(
  lines: readonly ParsedPayrollLine[],
): PayrollBatchTotals {
  let totalGrossCents = 0;
  let totalEmployerSocialCents = 0;
  let totalEmployerHealthCents = 0;
  let totalEmployeeSocialCents = 0;
  let totalEmployeeHealthCents = 0;
  let totalIncomeTaxCents = 0;
  let totalOtherDeductionsCents = 0;
  let totalNetPayableCents = 0;
  let unbalancedLineCount = 0;
  let absLineDiscrepancySum = 0;

  for (const line of lines) {
    totalGrossCents += line.grossCents;
    totalEmployerSocialCents += line.employerSocialCents;
    totalEmployerHealthCents += line.employerHealthCents;
    totalEmployeeSocialCents += line.employeeSocialCents;
    totalEmployeeHealthCents += line.employeeHealthCents;
    totalIncomeTaxCents += line.incomeTaxCents;
    totalOtherDeductionsCents += line.otherDeductionsCents;
    totalNetPayableCents += line.netPayableCents;
    if (line.lineDiscrepancyCents !== 0) {
      unbalancedLineCount += 1;
      absLineDiscrepancySum += Math.abs(line.lineDiscrepancyCents);
    }
  }

  const totalEmployerCostCents = payrollEmployerCostCents({
    grossCents: totalGrossCents,
    employerSocialCents: totalEmployerSocialCents,
    employerHealthCents: totalEmployerHealthCents,
  });
  const totalDebitsCents = totalEmployerCostCents;
  const totalCreditsCents =
    totalNetPayableCents +
    totalIncomeTaxCents +
    (totalEmployeeSocialCents + totalEmployerSocialCents) +
    (totalEmployeeHealthCents + totalEmployerHealthCents) +
    totalOtherDeductionsCents;

  const netBatchDiscrepancy = totalDebitsCents - totalCreditsCents;
  const discrepancyCents =
    netBatchDiscrepancy !== 0 ? netBatchDiscrepancy : absLineDiscrepancySum;

  return {
    employeeCount: lines.length,
    totalGrossCents,
    totalEmployerSocialCents,
    totalEmployerHealthCents,
    totalEmployeeSocialCents,
    totalEmployeeHealthCents,
    totalIncomeTaxCents,
    totalOtherDeductionsCents,
    totalNetPayableCents,
    totalEmployerCostCents,
    totalDebitsCents,
    totalCreditsCents,
    isBalanced:
      lines.length >= 1 &&
      totalDebitsCents > 0 &&
      netBatchDiscrepancy === 0 &&
      unbalancedLineCount === 0,
    discrepancyCents,
    unbalancedLineCount,
  };
}

function finalizeLines(lines: ParsedPayrollLine[]): ParsePayrollOutcome {
  const totals = summarizePayrollLines(lines);
  const columnTotals = [
    totals.totalGrossCents,
    totals.totalEmployerSocialCents,
    totals.totalEmployerHealthCents,
    totals.totalEmployeeSocialCents,
    totals.totalEmployeeHealthCents,
    totals.totalIncomeTaxCents,
    totals.totalOtherDeductionsCents,
    totals.totalNetPayableCents,
  ];
  if (columnTotals.some((total) => total > MAX_TOTAL_CENTS)) {
    return { ok: false, code: "TOTAL_TOO_LARGE" };
  }
  return { ok: true, data: { lines, totals } };
}

function splitCsvRow(line: string, separator: string): string[] | null {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      if (current.length > 0) {
        return null;
      }
      inQuotes = true;
    } else if (ch === separator) {
      fields.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }

  if (inQuotes) {
    return null;
  }
  fields.push(current.trim());
  return fields;
}

export function inspectPayrollCsv(raw: string):
  | {
      headers: string[];
      separator: string;
      body: string;
      fields: (PayrollCsvField | undefined)[];
    }
  | undefined {
  const cleaned = raw.replace(/^\uFEFF/, "").replace(/^(?:[ \t]*\r?\n)+/, "");
  const end = cleaned.indexOf("\n");
  const header = end === -1 ? cleaned : cleaned.slice(0, end);
  const detected = [",", ";", "\t"]
    .map((separator) => ({
      separator,
      headers: splitCsvRow(header.replace(/\r$/, ""), separator),
    }))
    .toSorted(
      (left, right) =>
        (right.headers?.length ?? 0) - (left.headers?.length ?? 0),
    )[0];
  if (!detected?.headers || detected.headers.length < 2) {
    return undefined;
  }
  return {
    ...detected,
    headers: detected.headers,
    body: end === -1 ? "" : cleaned.slice(end + 1),
    fields: matchPayrollCsvFields(detected.headers),
  };
}

export function applyPayrollCsvMapping(
  csv: NonNullable<ReturnType<typeof inspectPayrollCsv>>,
  fields: readonly (PayrollCsvField | undefined)[],
): string {
  const absentAmounts = missingPayrollCsvAmounts(fields);
  const header = [...fields.map((field) => field ?? ""), ...absentAmounts].join(
    csv.separator,
  );
  const zeros = absentAmounts.map(() => `${csv.separator}0`).join("");
  const body = csv.body
    .split(/\r?\n/)
    .map((line) => (line.trim() ? line + zeros : line))
    .join("\n");
  return `${header}\n${body}`;
}

function buildLine(input: {
  employeeRef: string;
  costCentreCode: string | null;
  grossCents: number;
  employerSocialCents: number;
  employerHealthCents: number;
  employeeSocialCents: number;
  employeeHealthCents: number;
  incomeTaxCents: number;
  otherDeductionsCents: number;
  netPayableCents: number;
}): ParsedPayrollLine {
  return {
    ...input,
    lineDiscrepancyCents: computeLineDiscrepancyCents(input),
  };
}

/**
 * Parse the versioned standard CSV payroll file (CSV_STANDARD):
 * employeeRef,costCentreCode,gross,employerSocial,employerHealth,
 * employeeSocial,employeeHealth,incomeTax,otherDeductions,netPayable
 * Amounts are major-unit decimals with at most two fraction digits.
 */
export function parsePayrollCsv(rawCsv: string): ParsePayrollOutcome {
  if (!rawCsv.trim()) {
    return { ok: false, code: "EMPTY_PAYLOAD" };
  }

  const csv = inspectPayrollCsv(rawCsv);
  if (!csv || !hasPayrollCsvFields(csv.fields)) {
    return { ok: false, code: "INVALID_HEADER", lineNumber: 1 };
  }

  const dataRows = csv.body
    .split(/\r?\n/)
    .map((row, index) => ({ row, lineNumber: index + 2 }))
    .filter(({ row }) => row.trim());
  if (dataRows.length === 0) {
    return { ok: false, code: "NO_LINES" };
  }
  if (dataRows.length > MAX_PAYROLL_LINES) {
    return { ok: false, code: "TOO_MANY_LINES" };
  }

  const parsedLines: ParsedPayrollLine[] = [];

  for (const { row, lineNumber } of dataRows) {
    const cells = splitCsvRow(row, csv.separator);
    if (!cells || cells.length !== csv.headers.length) {
      return { ok: false, code: "INVALID_ROW_COLUMN_COUNT", lineNumber };
    }

    const value = (field: PayrollCsvField): string =>
      cells[csv.fields.indexOf(field)] ?? "";
    const amount = (field: PayrollCsvField): number | null =>
      parseMajorToCents(value(field).replace(",", "."));

    const ref = value("employeeRef");
    const name = value("employeeName");
    const employeeRef =
      name && ref && name !== ref ? `${name} (${ref})` : name || ref;
    if (
      !employeeRef ||
      ref.length > MAX_EMPLOYEE_REF_LENGTH ||
      name.length > MAX_EMPLOYEE_REF_LENGTH
    ) {
      return { ok: false, code: "INVALID_EMPLOYEE_REF", lineNumber };
    }
    const costCentreCode = value("costCentreCode") || null;

    const grossCents = amount("gross");
    const employerSocialCents = amount("employerSocial");
    const employerHealthCents = amount("employerHealth");
    const employeeSocialCents = amount("employeeSocial");
    const employeeHealthCents = amount("employeeHealth");
    const incomeTaxCents = amount("incomeTax");
    const otherDeductionsCents = amount("otherDeductions");
    const netPayableCents = amount("netPayable");

    if (
      grossCents === null ||
      employerSocialCents === null ||
      employerHealthCents === null ||
      employeeSocialCents === null ||
      employeeHealthCents === null ||
      incomeTaxCents === null ||
      otherDeductionsCents === null ||
      netPayableCents === null
    ) {
      return { ok: false, code: "INVALID_AMOUNT", lineNumber };
    }

    parsedLines.push(
      buildLine({
        employeeRef,
        costCentreCode,
        grossCents,
        employerSocialCents,
        employerHealthCents,
        employeeSocialCents,
        employeeHealthCents,
        incomeTaxCents,
        otherDeductionsCents,
        netPayableCents,
      }),
    );
  }

  return finalizeLines(parsedLines);
}

const jsonAmountSchema = z.union([z.number(), z.string()]);
const jsonCentsSchema = z.number().int().nonnegative().max(MAX_CENTS_SAFE);

const jsonPayrollLineSchema = z.object({
  employeeRef: z.string().trim().min(1).max(MAX_EMPLOYEE_REF_LENGTH),
  costCentreCode: z.string().trim().max(80).nullable().optional(),
  gross: jsonAmountSchema.optional(),
  employerSocial: jsonAmountSchema.optional(),
  employerHealth: jsonAmountSchema.optional(),
  employeeSocial: jsonAmountSchema.optional(),
  employeeHealth: jsonAmountSchema.optional(),
  incomeTax: jsonAmountSchema.optional(),
  otherDeductions: jsonAmountSchema.optional(),
  netPayable: jsonAmountSchema.optional(),
  grossCents: jsonCentsSchema.optional(),
  employerSocialCents: jsonCentsSchema.optional(),
  employerHealthCents: jsonCentsSchema.optional(),
  employeeSocialCents: jsonCentsSchema.optional(),
  employeeHealthCents: jsonCentsSchema.optional(),
  incomeTaxCents: jsonCentsSchema.optional(),
  otherDeductionsCents: jsonCentsSchema.optional(),
  netPayableCents: jsonCentsSchema.optional(),
});

const jsonPayrollPayloadSchema = z.union([
  z.array(jsonPayrollLineSchema),
  z.object({
    version: z
      .union([z.literal("1"), z.literal(1), z.literal("v1")])
      .optional(),
    lines: z.array(jsonPayrollLineSchema),
  }),
]);

function resolveJsonCents(
  centsField: number | undefined,
  majorField: string | number | undefined,
): number | null {
  if (centsField !== undefined) {
    return centsField;
  }
  if (majorField !== undefined) {
    return parseMajorToCents(majorField);
  }
  return null;
}

/**
 * Parse a JSON_V1 payload: `{ "version": "1", "lines": [...] }` or a bare
 * array. Each line takes either major-unit fields (`gross`, `netPayable`, ...)
 * or integer `*Cents` fields. Every amount field must be present.
 */
export function parsePayrollJson(rawJson: string): ParsePayrollOutcome {
  const trimmed = rawJson.trim();
  if (trimmed.length === 0) {
    return { ok: false, code: "EMPTY_PAYLOAD" };
  }

  let validated: ReturnType<typeof jsonPayrollPayloadSchema.safeParse>;
  try {
    validated = jsonPayrollPayloadSchema.safeParse(JSON.parse(trimmed));
  } catch {
    return { ok: false, code: "INVALID_JSON" };
  }

  if (!validated.success) {
    return { ok: false, code: "INVALID_JSON" };
  }

  const rawLines = Array.isArray(validated.data)
    ? validated.data
    : validated.data.lines;

  if (rawLines.length === 0) {
    return { ok: false, code: "NO_LINES" };
  }
  if (rawLines.length > MAX_PAYROLL_LINES) {
    return { ok: false, code: "TOO_MANY_LINES" };
  }

  const parsedLines: ParsedPayrollLine[] = [];

  for (let idx = 0; idx < rawLines.length; idx += 1) {
    const row = rawLines[idx];
    if (!row) {
      return { ok: false, code: "INVALID_JSON" };
    }
    const lineNumber = idx + 1;

    const grossCents = resolveJsonCents(row.grossCents, row.gross);
    const employerSocialCents = resolveJsonCents(
      row.employerSocialCents,
      row.employerSocial,
    );
    const employerHealthCents = resolveJsonCents(
      row.employerHealthCents,
      row.employerHealth,
    );
    const employeeSocialCents = resolveJsonCents(
      row.employeeSocialCents,
      row.employeeSocial,
    );
    const employeeHealthCents = resolveJsonCents(
      row.employeeHealthCents,
      row.employeeHealth,
    );
    const incomeTaxCents = resolveJsonCents(row.incomeTaxCents, row.incomeTax);
    const otherDeductionsCents = resolveJsonCents(
      row.otherDeductionsCents,
      row.otherDeductions,
    );
    const netPayableCents = resolveJsonCents(
      row.netPayableCents,
      row.netPayable,
    );

    if (
      grossCents === null ||
      employerSocialCents === null ||
      employerHealthCents === null ||
      employeeSocialCents === null ||
      employeeHealthCents === null ||
      incomeTaxCents === null ||
      otherDeductionsCents === null ||
      netPayableCents === null
    ) {
      return { ok: false, code: "INVALID_AMOUNT", lineNumber };
    }

    parsedLines.push(
      buildLine({
        employeeRef: row.employeeRef,
        costCentreCode: row.costCentreCode?.trim() || null,
        grossCents,
        employerSocialCents,
        employerHealthCents,
        employeeSocialCents,
        employeeHealthCents,
        incomeTaxCents,
        otherDeductionsCents,
        netPayableCents,
      }),
    );
  }

  return finalizeLines(parsedLines);
}

/** Validate and summarize structured manual summary lines (integer cents). */
export function parseManualPayrollLines(
  manualLines: readonly ManualPayrollLineInput[],
): ParsePayrollOutcome {
  if (manualLines.length === 0) {
    return { ok: false, code: "NO_LINES" };
  }
  if (manualLines.length > MAX_PAYROLL_LINES) {
    return { ok: false, code: "TOO_MANY_LINES" };
  }

  const parsedLines: ParsedPayrollLine[] = [];

  for (let idx = 0; idx < manualLines.length; idx += 1) {
    const row = manualLines[idx];
    if (!row) {
      return { ok: false, code: "NO_LINES" };
    }
    const lineNumber = idx + 1;
    const employeeRef = row.employeeRef.trim();
    if (
      employeeRef.length === 0 ||
      employeeRef.length > MAX_EMPLOYEE_REF_LENGTH
    ) {
      return { ok: false, code: "INVALID_EMPLOYEE_REF", lineNumber };
    }

    const amounts = [
      row.grossCents,
      row.employerSocialCents,
      row.employerHealthCents,
      row.employeeSocialCents,
      row.employeeHealthCents,
      row.incomeTaxCents,
      row.otherDeductionsCents,
      row.netPayableCents,
    ];
    if (
      amounts.some(
        (value) =>
          !Number.isSafeInteger(value) || value < 0 || value > MAX_CENTS_SAFE,
      )
    ) {
      return { ok: false, code: "INVALID_AMOUNT", lineNumber };
    }

    parsedLines.push(
      buildLine({
        employeeRef,
        costCentreCode: row.costCentreCode?.trim() || null,
        grossCents: row.grossCents,
        employerSocialCents: row.employerSocialCents,
        employerHealthCents: row.employerHealthCents,
        employeeSocialCents: row.employeeSocialCents,
        employeeHealthCents: row.employeeHealthCents,
        incomeTaxCents: row.incomeTaxCents,
        otherDeductionsCents: row.otherDeductionsCents,
        netPayableCents: row.netPayableCents,
      }),
    );
  }

  return finalizeLines(parsedLines);
}

const manualLineTextSchema = z.array(
  z.object({
    employeeRef: z.string(),
    costCentreCode: z.string().nullable().optional(),
    grossCents: z.number(),
    employerSocialCents: z.number(),
    employerHealthCents: z.number(),
    employeeSocialCents: z.number(),
    employeeHealthCents: z.number(),
    incomeTaxCents: z.number(),
    otherDeductionsCents: z.number(),
    netPayableCents: z.number(),
  }),
);

/** Manual summary lines arrive as a JSON array text (integer cents). */
export function parseManualPayrollText(text: string): ParsePayrollOutcome {
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    return { ok: false, code: "NO_LINES" };
  }
  let lines: ReturnType<typeof manualLineTextSchema.safeParse>;
  try {
    lines = manualLineTextSchema.safeParse(JSON.parse(trimmed));
  } catch {
    return { ok: false, code: "INVALID_JSON" };
  }
  if (!lines.success) {
    return { ok: false, code: "INVALID_JSON" };
  }
  return parseManualPayrollLines(lines.data);
}

/** Entry point for CSV_STANDARD, JSON_V1 and MANUAL_SUMMARY inputs. */
export function parsePayrollImportPayload(input: {
  sourceFormat: PayrollImportFormat;
  rawPayload?: string | null | undefined;
  manualLines?: string | null | undefined;
}): ParsePayrollOutcome {
  switch (input.sourceFormat) {
    case "CSV_STANDARD":
      return parsePayrollCsv(input.rawPayload ?? "");
    case "JSON_V1":
      return parsePayrollJson(input.rawPayload ?? "");
    default:
      return parseManualPayrollText(input.manualLines ?? "");
  }
}

/**
 * Canonical text of parsed lines used as the SHA-256 source for
 * MANUAL_SUMMARY payloads (CSV and JSON hash their raw bytes).
 */
export function canonicalizePayrollLines(
  lines: readonly ParsedPayrollLine[],
): string {
  return JSON.stringify(
    lines.map((line) => [
      line.employeeRef,
      line.costCentreCode,
      line.grossCents,
      line.employerSocialCents,
      line.employerHealthCents,
      line.employeeSocialCents,
      line.employeeHealthCents,
      line.incomeTaxCents,
      line.otherDeductionsCents,
      line.netPayableCents,
    ]),
  );
}

/**
 * Build the balanced multi-leg GL journal legs for a payroll batch from the
 * company's configured account mapping. Statutory fund payables carry both
 * the employee withholding and the employer contribution, so every leg is a
 * pure sum of the batch totals and the entry balances to the cent.
 */
export function buildPayrollGlPreview(input: {
  totals: PayrollBatchTotals;
  mapping: PayrollMappingAccounts;
}): PayrollGlPreview {
  const { totals, mapping } = input;

  const payments = payrollPaymentAmounts(totals);

  const missingOtherDeductionsAccount =
    totals.totalOtherDeductionsCents > 0 &&
    mapping.otherDeductionsPayableAccountId === null;

  const candidates: Array<{
    legKey: PayrollLegKey;
    side: PayrollGlLineSide;
    accountId: string | null;
    amountCents: number;
  }> = [
    {
      legKey: "GROSS_WAGE_EXPENSE",
      side: "DEBIT",
      accountId: mapping.grossWageExpenseAccountId,
      amountCents: totals.totalGrossCents,
    },
    {
      legKey: "EMPLOYER_SOCIAL_EXPENSE",
      side: "DEBIT",
      accountId: mapping.employerSocialExpenseAccountId,
      amountCents: totals.totalEmployerSocialCents,
    },
    {
      legKey: "EMPLOYER_HEALTH_EXPENSE",
      side: "DEBIT",
      accountId: mapping.employerHealthExpenseAccountId,
      amountCents: totals.totalEmployerHealthCents,
    },
    {
      legKey: "NET_WAGES_PAYABLE",
      side: "CREDIT",
      accountId: mapping.netWagesPayableAccountId,
      amountCents: payments.NET_WAGES_PAYABLE,
    },
    {
      legKey: "INCOME_TAX_PAYABLE",
      side: "CREDIT",
      accountId: mapping.incomeTaxPayableAccountId,
      amountCents: payments.INCOME_TAX_PAYABLE,
    },
    {
      legKey: "SOCIAL_FUND_PAYABLE",
      side: "CREDIT",
      accountId: mapping.socialFundPayableAccountId,
      amountCents: payments.SOCIAL_FUND_PAYABLE,
    },
    {
      legKey: "HEALTH_FUND_PAYABLE",
      side: "CREDIT",
      accountId: mapping.healthFundPayableAccountId,
      amountCents: payments.HEALTH_FUND_PAYABLE,
    },
    {
      legKey: "OTHER_DEDUCTIONS_PAYABLE",
      side: "CREDIT",
      accountId: mapping.otherDeductionsPayableAccountId,
      amountCents: payments.OTHER_DEDUCTIONS_PAYABLE,
    },
  ];

  const legs: PayrollGlLeg[] = [];
  for (const candidate of candidates) {
    if (candidate.amountCents > 0 && candidate.accountId !== null) {
      legs.push({
        legKey: candidate.legKey,
        side: candidate.side,
        accountId: candidate.accountId,
        amountCents: candidate.amountCents,
      });
    }
  }

  let totalDebitsCents = 0;
  let totalCreditsCents = 0;
  for (const leg of legs) {
    if (leg.side === "DEBIT") {
      totalDebitsCents += leg.amountCents;
    } else {
      totalCreditsCents += leg.amountCents;
    }
  }

  return {
    isBalanced:
      totals.isBalanced &&
      legs.length >= 2 &&
      totalDebitsCents === totalCreditsCents &&
      !missingOtherDeductionsAccount,
    discrepancyCents: totals.discrepancyCents,
    totalDebitsCents,
    totalCreditsCents,
    missingOtherDeductionsAccount,
    legs,
    disclaimer: PAYROLL_DISCLAIMER_TEXT,
  };
}

/**
 * Translate transaction-currency legs to the company functional currency.
 * Each leg is rounded to the cent; the residual rounding difference is booked
 * on the largest credit leg so the functional entry balances exactly.
 * Returns null when no credit leg exists or the rate is not a positive number.
 */
export function translateLegsToFunctionalCents(
  legs: readonly PayrollGlLeg[],
  exchangeRate: number,
): number[] | null {
  if (!Number.isFinite(exchangeRate) || exchangeRate <= 0) {
    return null;
  }
  const functional = legs.map((leg) =>
    Math.round(leg.amountCents * exchangeRate),
  );
  let debits = 0;
  let credits = 0;
  let largestCreditIndex = -1;
  for (const [index, leg] of legs.entries()) {
    const value = functional[index] ?? 0;
    if (leg.side === "DEBIT") {
      debits += value;
    } else {
      credits += value;
      if (
        largestCreditIndex === -1 ||
        value > (functional[largestCreditIndex] ?? 0)
      ) {
        largestCreditIndex = index;
      }
    }
  }
  if (largestCreditIndex === -1) {
    return null;
  }
  functional[largestCreditIndex] =
    (functional[largestCreditIndex] ?? 0) + (debits - credits);
  return functional.every((value) => value > 0) ? functional : null;
}

/** Synthetic sample (no real employee data) for quick onboarding. */
export const SAMPLE_SYNTHETIC_PAYROLL_CSV = [
  PAYROLL_CSV_COLUMNS.join(","),
  "EMP-001,CC-ENG,3000.00,756.00,300.00,282.00,120.00,418.00,0.00,2180.00,Anna Berger",
  "EMP-002,CC-OPS,2500.00,630.00,250.00,235.00,100.00,315.00,50.00,1800.00,Robin Klein",
].join("\n");

export function translateParseFailure(
  t: PayrollImportT,
  code: ParsePayrollFailureCode,
  lineNumber: number | undefined,
): ReturnType<PayrollImportT> {
  const line = lineNumber ?? 0;
  switch (code) {
    case "EMPTY_PAYLOAD":
      return t("errors.parse.emptyPayload");
    case "INVALID_HEADER":
      return t("errors.parse.invalidHeader");
    case "INVALID_JSON":
      return t("errors.parse.invalidJson");
    case "INVALID_ROW_COLUMN_COUNT":
      return t("errors.parse.invalidRowColumnCount", { line });
    case "INVALID_EMPLOYEE_REF":
      return t("errors.parse.invalidEmployeeRef", { line });
    case "INVALID_AMOUNT":
      return t("errors.parse.invalidAmount", { line });
    case "NO_LINES":
      return t("errors.parse.noLines");
    case "TOO_MANY_LINES":
      return t("errors.parse.tooManyLines");
    default:
      return t("errors.parse.totalTooLarge");
  }
}
