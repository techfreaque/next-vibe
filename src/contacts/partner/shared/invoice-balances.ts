import "server-only";

import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { getInvoiceOpenBalanceParts } from "@/finance/document-balance";
import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";

export async function readPartnerInvoiceBalances(
  companyIds: readonly string[],
  partnerIds: readonly string[],
): Promise<Map<string, { currency: string; amount: number }[]>> {
  const balances = new Map<string, { currency: string; amount: number }[]>();
  if (companyIds.length === 0 || partnerIds.length === 0) {
    return balances;
  }
  const { openAmount, payments, credits, paymentJoin, creditJoin } =
    getInvoiceOpenBalanceParts(
      db,
      companyIds.length === 1 ? companyIds[0] : undefined,
    );
  const rows = await db
    .select({
      partnerId: paymentInvoices.partnerId,
      currency: paymentInvoices.currency,
      amount: sql<number>`sum(${openAmount})`.mapWith(Number),
    })
    .from(paymentInvoices)
    .leftJoin(payments, paymentJoin)
    .leftJoin(credits, creditJoin)
    .where(
      and(
        inArray(paymentInvoices.companyId, companyIds),
        inArray(paymentInvoices.partnerId, partnerIds),
        eq(paymentInvoices.status, InvoiceStatus.OPEN),
        sql`${openAmount} > 0`,
      ),
    )
    .groupBy(paymentInvoices.partnerId, paymentInvoices.currency);
  for (const { partnerId, currency, amount } of rows) {
    if (partnerId) {
      const current = balances.get(partnerId);
      if (current) {
        current.push({ currency, amount });
      } else {
        balances.set(partnerId, [{ currency, amount }]);
      }
    }
  }
  return balances;
}
