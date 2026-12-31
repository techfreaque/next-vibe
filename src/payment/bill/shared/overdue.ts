import "server-only";

import { and, inArray, type SQL, sql } from "drizzle-orm";

import { supplierPaymentReceipt } from "@/finance/supplier-evidence/awaiting-bank";
import { paymentBills } from "@/payment/db";
import { BillStatus } from "@/payment/enum";

/** Still to be paid: received or approved, and no receipt says it is paid. */
export function payableBill(): SQL | undefined {
  return and(
    inArray(paymentBills.status, [BillStatus.RECEIVED, BillStatus.APPROVED]),
    sql`not ${supplierPaymentReceipt()}`,
  );
}

/**
 * The one meaning of overdue: a payable bill past the due date it carries.
 * A payment run or a hold does not change that: the money has not left yet.
 */
export function overdueBill(today: string): SQL<boolean> {
  return sql<boolean>`(${payableBill()} and coalesce(${paymentBills.dueDate} < ${today}::date, false))`;
}
