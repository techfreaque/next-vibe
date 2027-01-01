/**
 * Shared server-side domain logic for AP payment batches:
 * - Bill open balance calculation (read-only: payment_bills minus AP payments,
 *   bank-split allocations and supplier credit notes)
 * - Sequential company-scoped batch numbering under company lock
 * - Metadata bank-detail extraction (strict Zod parsing, no casts)
 * - Structured CSV & JSON export builders for non-EUR / non-SEPA or audit exports
 */

import "server-only";

import { and, eq, inArray, type SQL, sql } from "drizzle-orm";
import type { db } from "next-vibe/database";
import { z } from "zod";

import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { companies } from "@/companies/db";
import { contactPartners } from "@/contacts/db";
import { getBillPaymentsSubquery } from "@/finance/document-balance";
import { supplierPaymentReceipt } from "@/finance/supplier-evidence/awaiting-bank";
import { companyPaymentSettings, paymentBills } from "@/payment/db";
import type { BillStatusDBType } from "@/payment/enum";

import {
  type PaymentBatch,
  paymentBatches,
  type PaymentBatchItem,
  paymentBatchItems,
} from "./db";
import {
  amountToCents,
  formatCentsDecimal,
  normalizeBic,
  normalizeIban,
  sha256Hex,
} from "./sepa-pain001";

const billBankMetadataSchema = z
  .object({
    creditorIban: z.string().optional(),
    supplierIban: z.string().optional(),
    iban: z.string().optional(),
    creditorBic: z.string().optional(),
    supplierBic: z.string().optional(),
    bic: z.string().optional(),
    remittanceInfo: z.string().optional(),
  })
  .loose();

export interface ExtractedBillBankDetails {
  iban: string | null;
  bic: string | null;
  remittanceInfo: string | null;
}

/** Extract optional creditor bank details from a bill's metadata JSON safely via Zod. */
export function extractBillBankDetails(
  metadata: (typeof paymentBills.$inferSelect)["metadata"],
): ExtractedBillBankDetails {
  const parsed = billBankMetadataSchema.safeParse(metadata);
  if (!parsed.success) {
    return { iban: null, bic: null, remittanceInfo: null };
  }
  const rawIban =
    parsed.data.creditorIban ??
    parsed.data.supplierIban ??
    parsed.data.iban ??
    "";
  const iban = rawIban.trim().length > 0 ? normalizeIban(rawIban) : null;
  const bic = normalizeBic(
    parsed.data.creditorBic ?? parsed.data.supplierBic ?? parsed.data.bic,
  );
  const rawRemit = parsed.data.remittanceInfo?.trim() ?? "";
  return {
    iban,
    bic,
    remittanceInfo: rawRemit.length > 0 ? rawRemit : null,
  };
}

type ContactBank = Pick<ExtractedBillBankDetails, "iban" | "bic">;

/** The account printed on the bill wins; without one the supplier's contact answers. */
export function withContactBank(
  bill: ExtractedBillBankDetails,
  contact: ContactBank | undefined,
): ExtractedBillBankDetails {
  return bill.iban || !contact?.iban
    ? bill
    : { ...bill, iban: contact.iban, bic: contact.bic };
}

async function loadContactBankDetails(
  tx: LedgerTransaction,
  companyId: string,
  vendorIds: readonly string[],
): Promise<Map<string, ContactBank>> {
  if (vendorIds.length === 0) {
    return new Map();
  }
  const contacts = await tx
    .select({
      id: contactPartners.id,
      iban: contactPartners.iban,
      bic: contactPartners.bic,
    })
    .from(contactPartners)
    .where(
      and(
        eq(contactPartners.companyId, companyId),
        inArray(contactPartners.id, [...new Set(vendorIds)]),
      ),
    );
  return new Map(
    contacts.map(({ id, iban, bic }) => [
      id,
      {
        iban: iban?.trim() ? normalizeIban(iban) : null,
        bic: normalizeBic(bic),
      },
    ]),
  );
}

export interface CompanyDebtorBank {
  companyName: string;
  debtorName: string;
  debtorIban: string | null;
  debtorBic: string | null;
}

/** Resolve company name and optional default debtor bank settings. */
export async function resolveCompanyDebtorBank(
  tx: LedgerTransaction,
  companyId: string,
): Promise<CompanyDebtorBank | null> {
  const [company] = await tx
    .select({ name: companies.name })
    .from(companies)
    .where(eq(companies.id, companyId))
    .limit(1);

  if (!company) {
    return null;
  }

  const [settings] = await tx
    .select({
      bankAccountHolder: companyPaymentSettings.bankAccountHolder,
      bankIban: companyPaymentSettings.bankIban,
      bankBic: companyPaymentSettings.bankBic,
    })
    .from(companyPaymentSettings)
    .where(eq(companyPaymentSettings.companyId, companyId))
    .limit(1);

  const holder = settings?.bankAccountHolder?.trim() || company.name;
  const rawIban = settings?.bankIban?.trim() ?? "";
  return {
    companyName: company.name,
    debtorName: holder,
    debtorIban: rawIban.length > 0 ? normalizeIban(rawIban) : null,
    debtorBic: normalizeBic(settings?.bankBic),
  };
}

export interface BillOpenSnapshot {
  id: string;
  companyId: string;
  supplierName: string;
  vendorId: string | null;
  billNumber: string | null;
  currency: string;
  status: BillStatusDBType;
  /** A receipt says the supplier already has the money. */
  hasReceipt: boolean;
  totalCents: number;
  paidCents: number;
  openCents: number;
  paidAt: Date | null;
  bankDetails: ExtractedBillBankDetails;
}

/**
 * Load bills and compute their exact current open remaining amount in minor units (cents).
 * Mirrors PayablesAgingRepository by subtracting posted, unreversed AP_PAYMENT DEBIT lines on AP accounts.
 */
export async function loadBillOpenSnapshots(
  tx: LedgerTransaction,
  companyId: string,
  billIds: readonly string[],
): Promise<Map<string, BillOpenSnapshot>> {
  const uniqueIds = [...new Set(billIds)];
  if (uniqueIds.length === 0) {
    return new Map();
  }

  const billRows = await tx
    .select({
      id: paymentBills.id,
      companyId: paymentBills.companyId,
      supplierName: paymentBills.supplierName,
      vendorId: paymentBills.vendorId,
      billNumber: paymentBills.billNumber,
      currency: paymentBills.currency,
      status: paymentBills.status,
      total: paymentBills.total,
      paidAt: paymentBills.paidAt,
      metadata: paymentBills.metadata,
      hasReceipt: supplierPaymentReceipt(),
    })
    .from(paymentBills)
    .where(
      and(
        eq(paymentBills.companyId, companyId),
        inArray(paymentBills.id, uniqueIds),
      ),
    )
    .for("share");

  const contactBank = await loadContactBankDetails(
    tx,
    companyId,
    billRows.flatMap(({ vendorId }) => (vendorId ? [vendorId] : [])),
  );

  // Everything that already settled the bill: AP payments, bank-split
  // allocations and supplier credit notes (same source as the bill list).
  const payments = getBillPaymentsSubquery(tx, companyId);
  const paidRows = await tx
    .select({
      billId: payments.billId,
      currency: payments.currency,
      paid: sql<string>`coalesce(${payments.paid}, 0)::text`,
    })
    .from(payments)
    .where(inArray(payments.billId, uniqueIds));

  const paidByBillCurrency = new Map<string, number>();
  for (const row of paidRows) {
    if (row.billId) {
      paidByBillCurrency.set(
        `${row.billId}:${row.currency.toUpperCase()}`,
        amountToCents(row.paid),
      );
    }
  }

  const result = new Map<string, BillOpenSnapshot>();
  for (const bill of billRows) {
    const totalCents = amountToCents(bill.total);
    const paidCents =
      paidByBillCurrency.get(`${bill.id}:${bill.currency.toUpperCase()}`) ?? 0;
    const openCents =
      bill.paidAt !== null ? 0 : Math.max(0, totalCents - paidCents);
    result.set(bill.id, {
      id: bill.id,
      companyId: bill.companyId,
      supplierName: bill.supplierName,
      vendorId: bill.vendorId,
      billNumber: bill.billNumber,
      currency: bill.currency,
      status: bill.status,
      hasReceipt: bill.hasReceipt,
      totalCents,
      paidCents,
      openCents,
      paidAt: bill.paidAt,
      bankDetails: withContactBank(
        extractBillBankDetails(bill.metadata),
        bill.vendorId ? contactBank.get(bill.vendorId) : undefined,
      ),
    });
  }

  return result;
}

/**
 * An exported run whose bills are all settled by the amount the run pays.
 * Derived from the books and never stored, so the two cannot disagree.
 */
export function isPaidRun(
  client: Pick<typeof db, "select">,
  companyIds: readonly string[],
): SQL {
  const payments = getBillPaymentsSubquery(client, companyIds);
  const paidRuns = client
    .select({ id: paymentBatchItems.batchId })
    .from(paymentBatchItems)
    .innerJoin(paymentBatches, eq(paymentBatches.id, paymentBatchItems.batchId))
    .innerJoin(paymentBills, eq(paymentBills.id, paymentBatchItems.billId))
    .leftJoin(
      payments,
      and(
        sql`${payments.billId}::text = ${paymentBills.id}::text`,
        sql`upper(${payments.currency}) = upper(${paymentBills.currency})`,
      ),
    )
    .where(
      and(
        inArray(paymentBatches.companyId, [...companyIds]),
        eq(paymentBatches.status, "EXPORTED"),
      ),
    )
    .groupBy(paymentBatchItems.batchId)
    .having(
      sql`bool_and(${paymentBills.paidAt} is not null or round(${paymentBills.total} - coalesce(${payments.paid}, 0), 2) <= ${paymentBatchItems.billOpenAmountAtPrep} - ${paymentBatchItems.amount})`,
    );
  return inArray(paymentBatches.id, paidRuns);
}

/** Allocate the next company-scoped annual payment batch number (PAY-YYYY-NNNN) under lockLedgerCompany. */
export async function nextPaymentBatchNumber(
  tx: LedgerTransaction,
  companyId: string,
  now: Date,
): Promise<string> {
  const prefix = `PAY-${now.getUTCFullYear()}-`;
  const [result] = await tx
    .select({
      sequence: sql<string>`coalesce(max(substring(${paymentBatches.batchNumber} from '[0-9]+$')::bigint), 0)`,
    })
    .from(paymentBatches)
    .where(
      and(
        eq(paymentBatches.companyId, companyId),
        sql`${paymentBatches.batchNumber} ~ ${`^${prefix}[0-9]{1,15}$`}`,
      ),
    );

  const nextSeq = (BigInt(result?.sequence ?? "0") + BigInt(1))
    .toString()
    .padStart(4, "0");
  return `${prefix}${nextSeq}`;
}

/** What the run still has to pay on a bill; 0 once the books settle its part. */
export function unpaidRunCents(
  item: Pick<PaymentBatchItem, "amount" | "billOpenAmountAtPrep">,
  openCents: number,
): number {
  const amount = amountToCents(item.amount);
  const left = openCents - (amountToCents(item.billOpenAmountAtPrep) - amount);
  return Math.max(0, Math.min(amount, openCents, left));
}

/** Validate YYYY-MM-DD calendar date strictly. */
export function isValidIsoCalendarDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return false;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function escapeCsvCell(raw: string): string {
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export interface StructuredExportOutput {
  content: string;
  sha256: string;
  fileName: string;
  mimeType: string;
}

/** Build an auditable CSV payment instruction summary (for any currency, incl. non-EUR/non-SEPA). */
export function buildPaymentBatchCsvExport(
  batch: PaymentBatch,
  items: readonly PaymentBatchItem[],
): StructuredExportOutput {
  const header = [
    "batch_number",
    "requested_execution_date",
    "debtor_name",
    "debtor_iban",
    "debtor_bic",
    "end_to_end_id",
    "bill_id",
    "bill_number",
    "supplier_name",
    "creditor_iban",
    "creditor_bic",
    "currency",
    "amount",
    "remittance_info",
  ];
  const rows = items.map((item) =>
    [
      batch.batchNumber,
      batch.requestedExecutionDate,
      batch.debtorName,
      batch.debtorIban,
      batch.debtorBic ?? "",
      item.endToEndId,
      item.billId,
      item.billNumber,
      item.supplierName,
      item.creditorIban,
      item.creditorBic ?? "",
      item.currency,
      formatCentsDecimal(amountToCents(item.amount)),
      item.remittanceInfo,
    ]
      .map(escapeCsvCell)
      .join(","),
  );
  const content = `${[header.join(","), ...rows].join("\n")}\n`;
  return {
    content,
    sha256: sha256Hex(content),
    fileName: `${batch.batchNumber.toLowerCase()}-payment-summary.csv`,
    mimeType: "text/csv;charset=utf-8",
  };
}

/** Build an auditable JSON payment instruction summary (for any currency, incl. non-EUR/non-SEPA). */
export function buildPaymentBatchJsonExport(
  batch: PaymentBatch,
  items: readonly PaymentBatchItem[],
  disclaimer: string,
): StructuredExportOutput {
  const payload = {
    schema: "next-vibe.payment-batch.v1",
    disclaimer,
    batch: {
      id: batch.id,
      batchNumber: batch.batchNumber,
      companyId: batch.companyId,
      status: batch.status,
      currency: batch.currency,
      requestedExecutionDate: batch.requestedExecutionDate,
      debtorName: batch.debtorName,
      debtorIban: batch.debtorIban,
      debtorBic: batch.debtorBic,
      itemCount: items.length,
      controlSum: formatCentsDecimal(
        items.reduce((sum, item) => sum + amountToCents(item.amount), 0),
      ),
      preparedByUserId: batch.preparedByUserId,
      approvedByUserId: batch.approvedByUserId,
      approvedAt: batch.approvedAt ? batch.approvedAt.toISOString() : null,
      revision: batch.revision,
    },
    items: items.map((item) => ({
      id: item.id,
      billId: item.billId,
      billNumber: item.billNumber,
      supplierName: item.supplierName,
      creditorIban: item.creditorIban,
      creditorBic: item.creditorBic,
      endToEndId: item.endToEndId,
      remittanceInfo: item.remittanceInfo,
      currency: item.currency,
      amount: formatCentsDecimal(amountToCents(item.amount)),
      billOpenAmountAtPrep: formatCentsDecimal(
        amountToCents(item.billOpenAmountAtPrep),
      ),
    })),
  };
  const content = `${JSON.stringify(payload, null, 2)}\n`;
  return {
    content,
    sha256: sha256Hex(content),
    fileName: `${batch.batchNumber.toLowerCase()}-payment-summary.json`,
    mimeType: "application/json;charset=utf-8",
  };
}
