/**
 * Customer invoice number ranges (Nummernkreise)
 *
 * Every range is unique per company, ascending and without gaps. A company
 * may keep several ranges; each one is listed here so the procedure
 * documentation (GoBD Verfahrensdokumentation, "Nummernkreise") can point to
 * this file:
 *
 * - Regular range `INV-<n>` (credit notes `CN-<n>` share the counter
 *   `payment_invoices.invoice_sequence_number`): documents issued when the
 *   sale happens (live payment capture, manual invoices, orders, estimates).
 * - Late-issue range `INV-N-<yyyy>-<nnnn>`: invoices for payments that were
 *   received earlier but invoiced later, issued by the historical accounting
 *   recovery (scripts/erp-accounting-backfill.ts). `<yyyy>` is the calendar
 *   year of issue, the counter restarts per year and is padded to four
 *   digits. Within one recovery run the invoices are numbered in payment
 *   date order. These documents carry the real issue date (the day they are
 *   created) and the payment day as the supply date (Leistungsdatum, § 14
 *   Abs. 4 Nr. 6 UStG) in their legal snapshot; they are never backdated and
 *   leave `invoice_sequence_number` empty, so the regular counter never
 *   jumps.
 *
 * Numbers already issued in either range are never changed or reused.
 */

import "server-only";

import { and, eq, like, max } from "drizzle-orm";

import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { paymentInvoices } from "@/payment/db";

export const InvoiceNumberRange = {
  REGULAR: "regular",
  LATE: "late",
} as const;
export type InvoiceNumberRangeValue =
  (typeof InvoiceNumberRange)[keyof typeof InvoiceNumberRange];

const LATE_PREFIX = "INV-N-";
const LATE_DIGITS = 4;

/** The caller holds the company row lock until the new document is inserted. */
export async function nextCompanyInvoiceSequence(
  tx: LedgerTransaction,
  companyId: string,
): Promise<number> {
  const [{ value }] = await tx
    .select({ value: max(paymentInvoices.invoiceSequenceNumber) })
    .from(paymentInvoices)
    .where(eq(paymentInvoices.companyId, companyId));
  return (value ?? 0) + 1;
}

/** `INV-N-2026-0001` for the first late-issued invoice of 2026 */
export function lateInvoiceNumber(issueYear: number, sequence: number): string {
  return `${LATE_PREFIX}${issueYear}-${String(sequence).padStart(LATE_DIGITS, "0")}`;
}

/** Sequence of a late-range number of that year, null for anything else */
export function parseLateInvoiceSequence(
  invoiceNumber: string,
  issueYear: number,
): number | null {
  const prefix = `${LATE_PREFIX}${issueYear}-`;
  if (!invoiceNumber.startsWith(prefix)) {
    return null;
  }
  const digits = invoiceNumber.slice(prefix.length);
  return /^\d+$/u.test(digits) ? Number(digits) : null;
}

/**
 * Next number of the late-issue range for the issue year.
 * The caller holds the company row lock until the new document is inserted.
 */
export async function nextLateInvoiceNumber(
  tx: LedgerTransaction,
  companyId: string,
  issueDate: Date,
): Promise<string> {
  const year = issueDate.getUTCFullYear();
  const issued = await tx
    .select({ invoiceNumber: paymentInvoices.invoiceNumber })
    .from(paymentInvoices)
    .where(
      and(
        eq(paymentInvoices.companyId, companyId),
        like(paymentInvoices.invoiceNumber, `${LATE_PREFIX}${year}-%`),
      ),
    );
  const last = issued.reduce(
    (highest, row) =>
      Math.max(
        highest,
        row.invoiceNumber
          ? (parseLateInvoiceSequence(row.invoiceNumber, year) ?? 0)
          : 0,
      ),
    0,
  );
  return lateInvoiceNumber(year, last + 1);
}
