import "server-only";

import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { getBillPaymentsSubquery } from "@/finance/document-balance";
import { loadPayingRuns } from "@/payment/bill/payment-batch/check-payments";
import type { PayingRunOut } from "@/payment/bill/payment-batch/problems";
import { overdueBill, owedBill } from "@/payment/bill/shared/overdue";
import { paymentBills } from "@/payment/db";
import type { BillStatusDBType } from "@/payment/enum";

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
        owedBill(),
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

/** The supplier's bills, unpaid ones first, each with the run that pays it. */
export async function readPartnerBills(
  companyId: string,
  vendorId: string,
): Promise<
  {
    id: string;
    number: string | null;
    currency: string;
    amount: number;
    openAmount: number;
    overdue: boolean;
    status: BillStatusDBType;
    dueDate: Date | null;
    billDate: Date;
    paymentRun: PayingRunOut | undefined;
  }[]
> {
  const payments = getBillPaymentsSubquery(db, companyId);
  const openAmount = sql<number>`case when ${owedBill()} then greatest(0, ${paymentBills.total} - coalesce(${payments.paid}, 0)) else 0 end`;
  const rows = await db
    .select({
      id: paymentBills.id,
      number: paymentBills.billNumber,
      currency: paymentBills.currency,
      amount: paymentBills.total,
      openAmount: openAmount.mapWith(Number),
      overdue: sql<boolean>`coalesce(${overdueBill(
        new Date().toISOString().slice(0, 10),
      )}, false)`.mapWith(Boolean),
      status: paymentBills.status,
      dueDate: paymentBills.dueDate,
      billDate: paymentBills.billDate,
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
        eq(paymentBills.companyId, companyId),
        eq(paymentBills.vendorId, vendorId),
      ),
    )
    .orderBy(sql`(${openAmount}) > 0 desc`, desc(paymentBills.billDate))
    .limit(20);
  const runs = await loadPayingRuns(
    [companyId],
    rows.map(({ id }) => id),
  );
  return rows.map((row) => ({ ...row, paymentRun: runs.get(row.id) }));
}
