/**
 * Customer invoice number range (Nummernkreis)
 *
 * One range per company, unique and without gaps, documented here so the
 * procedure documentation (GoBD Verfahrensdokumentation, "Nummernkreise")
 * can point to this file:
 *
 * - `INV-<n>` invoices and `CN-<n>` credit notes share the counter
 *   `payment_invoices.invoice_sequence_number`.
 * - The invoice date (`payment_invoices.invoice_date`) of a sale recorded
 *   from a provider payment (Stripe pack, NOWPayments, Whop) is the payment
 *   day in the company's time zone, also when the payment is recorded later;
 *   a refund's credit note is dated on the refund day. Manual invoices are
 *   dated on the day they are issued.
 * - Stripe subscription payments carry Stripe's own invoice number (Stripe
 *   issued that invoice); they take no number of ours.
 * - 2026-12-11: the never-delivered records of 2025-12..2026-12 were
 *   renumbered once so numbers follow invoice dates (runner mode
 *   `--redate-invoices`, scripts/erp-accounting-backfill.ts; the old -> new
 *   mapping is printed by that run and kept with the pre-run backup).
 *
 * Numbers of delivered documents are never changed or reused.
 */

import "server-only";

import { eq, max } from "drizzle-orm";

import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { paymentInvoices } from "@/payment/db";

/** A caller allocating the number keeps the company row locked through document insertion. */
export async function nextCompanyInvoiceSequence(
  tx: Pick<LedgerTransaction, "select">,
  companyId: string,
): Promise<number> {
  const [{ value }] = await tx
    .select({ value: max(paymentInvoices.invoiceSequenceNumber) })
    .from(paymentInvoices)
    .where(eq(paymentInvoices.companyId, companyId));
  return (value ?? 0) + 1;
}
