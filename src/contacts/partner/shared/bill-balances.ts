import "server-only";

import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { getBillPaymentsSubquery } from "@/finance/document-balance";
import { payableBill } from "@/payment/bill/shared/overdue";
import { paymentBills } from "@/payment/db";

/** What the company still has to pay each supplier, per currency. */
export async function readPartnerBillBalances(
  companyIds: readonly string[],
  vendorIds: readonly string[],
): Promise<Map<string, { currency: string; amount: number }[]>> {
  if (companyIds.length === 0 || vendorIds.length === 0) {
    return new Map();
  }
  const payments = getBillPaymentsSubquery(db, companyIds);
  const open = sql`${paymentBills.total} - coalesce(${payments.paid}, 0)`;
  const rows = await db
    .select({
      vendorId: paymentBills.vendorId,
      currency: paymentBills.currency,
      amount: sql<number>`sum(${open})`.mapWith(Number),
    })
    .from(paymentBills)
    .leftJoin(
      payments,
      and(
        eq(payments.billId, paymentBills.id),
        eq(payments.currency, paymentBills.currency),
      ),
    )
    .where(
      and(
        inArray(paymentBills.companyId, companyIds),
        inArray(paymentBills.vendorId, vendorIds),
        payableBill(),
        sql`${open} > 0`,
      ),
    )
    .groupBy(paymentBills.vendorId, paymentBills.currency);
  return Map.groupBy(
    rows.flatMap(({ vendorId, currency, amount }) =>
      vendorId ? [{ vendorId, currency, amount }] : [],
    ),
    ({ vendorId }) => vendorId,
  );
}
