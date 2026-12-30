import "server-only";

import { and, count, eq, exists, inArray, type SQL, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { paymentBills } from "@/payment/db";
import { BillStatus } from "@/payment/enum";

import { supplierEvidenceRecords } from "./db";

export function supplierPaymentReceipt(): SQL<boolean> {
  const funding = db
    .select({ id: supplierEvidenceRecords.id })
    .from(supplierEvidenceRecords)
    .where(
      and(
        eq(supplierEvidenceRecords.billId, paymentBills.id),
        eq(supplierEvidenceRecords.companyId, paymentBills.companyId),
        eq(supplierEvidenceRecords.kind, "fundBill"),
      ),
    );
  return sql<boolean>`(${exists(funding)} or (${paymentBills.metadata}->>'sourcePaidAt') is not null)`;
}

export function awaitingSupplierBankPayment(): SQL<boolean> {
  const unsettled = inArray(paymentBills.status, [
    BillStatus.DRAFT,
    BillStatus.RECEIVED,
    BillStatus.APPROVED,
  ]);
  return sql<boolean>`(${unsettled} and ${supplierPaymentReceipt()})`;
}

export interface SupplierBankGap {
  companyId: string;
  supplierKey: string;
  supplier: string;
  receiptCount: number;
  oldest: string;
}

export async function readSupplierBankGaps(
  now: Date,
  companyIds?: readonly string[],
): Promise<SupplierBankGap[]> {
  const cutoff = new Date(now);
  cutoff.setUTCDate(cutoff.getUTCDate() - 5);
  const supplierKey = sql<string>`coalesce(${paymentBills.vendorId}::text, lower(trim(${paymentBills.supplierName})))`;
  return await db
    .select({
      companyId: paymentBills.companyId,
      supplierKey,
      supplier: sql<string>`max(${paymentBills.supplierName})`,
      receiptCount: count(),
      oldest: sql<string>`min(${paymentBills.billDate})::date::text`,
    })
    .from(paymentBills)
    .where(
      and(
        companyIds ? inArray(paymentBills.companyId, companyIds) : undefined,
        awaitingSupplierBankPayment(),
      ),
    )
    .groupBy(paymentBills.companyId, supplierKey)
    .having(
      sql`min(${paymentBills.billDate})::date < ${cutoff.toISOString().slice(0, 10)}::date`,
    )
    .orderBy(sql`min(${paymentBills.billDate})`, supplierKey);
}
