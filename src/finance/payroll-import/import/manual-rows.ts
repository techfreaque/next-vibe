import { parseMajorToCents } from "../parser";

export const MANUAL_AMOUNTS = [
  "gross",
  "incomeTax",
  "employeeSocial",
  "employeeHealth",
  "otherDeductions",
  "netPayable",
  "employerSocial",
  "employerHealth",
] as const;

type ManualAmount = (typeof MANUAL_AMOUNTS)[number];

export type ManualRow = {
  id: number;
  employeeRef: string;
  costCentreCode: string;
} & Partial<Record<ManualAmount, number>>;

const cents = (value: number | undefined): number =>
  value === undefined || Number.isNaN(value)
    ? 0
    : (parseMajorToCents(value) ?? 0);

/** What is left of gross once tax, employee insurance and deductions are off. */
export function manualNet(row: ManualRow): number | undefined {
  return row.gross === undefined
    ? undefined
    : (cents(row.gross) -
        cents(row.incomeTax) -
        cents(row.employeeSocial) -
        cents(row.employeeHealth) -
        cents(row.otherDeductions)) /
        100;
}

/** The typed rows as the text the import reads; untouched rows stay out. */
export function manualRowsText(rows: readonly ManualRow[]): string {
  const filled = rows.filter(
    (row) =>
      row.employeeRef.trim() ||
      MANUAL_AMOUNTS.some((key) => row[key] !== undefined),
  );
  return filled.length === 0
    ? ""
    : JSON.stringify(
        filled.map((row) => ({
          employeeRef: row.employeeRef.trim(),
          costCentreCode: row.costCentreCode.trim() || null,
          grossCents: cents(row.gross),
          employerSocialCents: cents(row.employerSocial),
          employerHealthCents: cents(row.employerHealth),
          employeeSocialCents: cents(row.employeeSocial),
          employeeHealthCents: cents(row.employeeHealth),
          incomeTaxCents: cents(row.incomeTax),
          otherDeductionsCents: cents(row.otherDeductions),
          netPayableCents: cents(row.netPayable ?? manualNet(row)),
        })),
      );
}
