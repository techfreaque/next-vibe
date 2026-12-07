/**
 * Shared server-side domain logic for AP payment batches:
 * - Bill open balance calculation (read-only against payment_bills & GL AP_PAYMENT lines)
 * - Sequential company-scoped batch numbering under company lock
 * - Metadata bank-detail extraction (strict Zod parsing, no casts)
 * - Structured CSV & JSON export builders for non-EUR / non-SEPA or audit exports
 */

import "server-only";

import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { z } from "zod";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { companies } from "@/companies/db";
import { companyPaymentSettings, paymentBills } from "@/payment/db";
import type { BillStatusDBType } from "@/payment/enum";

import { type PaymentBatch, paymentBatches, type PaymentBatchItem } from "./db";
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
  billNumber: string | null;
  currency: string;
  status: BillStatusDBType;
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
      billNumber: paymentBills.billNumber,
      currency: paymentBills.currency,
      status: paymentBills.status,
      total: paymentBills.total,
      paidAt: paymentBills.paidAt,
      metadata: paymentBills.metadata,
    })
    .from(paymentBills)
    .where(
      and(
        eq(paymentBills.companyId, companyId),
        inArray(paymentBills.id, uniqueIds),
      ),
    )
    .for("share");

  const paidRows = await tx
    .select({
      billId: journalEntries.sourceId,
      currency: journalEntryLines.currency,
      paid: sql<string>`coalesce(sum(${journalEntryLines.amount}), 0)::text`,
    })
    .from(journalEntries)
    .innerJoin(
      journalEntryLines,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(
      and(
        eq(journalEntries.companyId, companyId),
        eq(journalEntries.sourceType, JournalSourceType.AP_PAYMENT),
        eq(journalEntries.status, JournalEntryStatus.POSTED),
        isNull(journalEntries.reversalOfId),
        isNull(journalEntries.reversedById),
        eq(accountNodes.companyId, companyId),
        eq(accountNodes.subtype, AccountSubtype.ACCOUNTS_PAYABLE),
        eq(journalEntryLines.type, LineType.DEBIT),
        inArray(journalEntries.sourceId, uniqueIds),
      ),
    )
    .groupBy(journalEntries.sourceId, journalEntryLines.currency);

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
      billNumber: bill.billNumber,
      currency: bill.currency,
      status: bill.status,
      totalCents,
      paidCents,
      openCents,
      paidAt: bill.paidAt,
      bankDetails: extractBillBankDetails(bill.metadata),
    });
  }

  return result;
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
