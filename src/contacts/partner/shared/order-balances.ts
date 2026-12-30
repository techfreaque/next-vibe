import "server-only";

import { and, eq, inArray, ne, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import { salesOrderInvoices, salesOrderLines, salesOrders } from "@/sales/db";
import { SalesOrderInvoiceKind } from "@/sales/enum";
import {
  OPEN_ORDER_STATUSES,
  quantityStillToBill,
  salesLineAmounts,
} from "@/sales/order/shared/orders";

interface PartnerOrderBalance {
  amounts: { currency: string; amount: number }[];
  orderIds: string[];
}

export async function readPartnerOrderBalances(
  companyIds: readonly string[],
  partnerIds: readonly string[],
): Promise<Map<string, PartnerOrderBalance>> {
  if (companyIds.length === 0 || partnerIds.length === 0) {
    return new Map();
  }
  const balances = new Map<
    string,
    { byCurrency: Map<string, number>; orderIds: string[] }
  >();
  const orderScope = and(
    inArray(salesOrders.companyId, companyIds),
    inArray(salesOrders.partnerId, partnerIds),
    inArray(salesOrders.status, OPEN_ORDER_STATUSES),
  );
  const [pendingLines, downPayments] = await Promise.all([
    db
      .select({
        orderId: salesOrders.id,
        partnerId: salesOrders.partnerId,
        currency: salesOrders.currency,
        line: salesOrderLines,
      })
      .from(salesOrders)
      .innerJoin(salesOrderLines, eq(salesOrderLines.orderId, salesOrders.id))
      .where(
        and(
          orderScope,
          sql`${salesOrderLines.quantity} > ${salesOrderLines.quantityInvoiced} + ${salesOrderLines.quantityReturned}`,
        ),
      ),
    db
      .select({
        orderId: salesOrders.id,
        gross: sql<number>`sum(${paymentInvoices.amount})`.mapWith(Number),
      })
      .from(salesOrders)
      .innerJoin(
        salesOrderInvoices,
        eq(salesOrderInvoices.orderId, salesOrders.id),
      )
      .innerJoin(
        paymentInvoices,
        eq(paymentInvoices.id, salesOrderInvoices.invoiceId),
      )
      .where(
        and(
          orderScope,
          eq(salesOrderInvoices.kind, SalesOrderInvoiceKind.DOWN_PAYMENT),
          ne(paymentInvoices.status, InvoiceStatus.VOID),
        ),
      )
      .groupBy(salesOrders.id),
  ]);
  const ordersToBill = new Map<
    string,
    { partnerId: string; currency: string; amount: number }
  >();
  for (const { orderId, partnerId, currency, line } of pendingLines) {
    if (!partnerId) {
      continue;
    }
    const amounts = salesLineAmounts(
      { ...line, quantity: quantityStillToBill(line) },
      currency,
    );
    if (amounts) {
      const current = ordersToBill.get(orderId);
      ordersToBill.set(orderId, {
        partnerId,
        currency,
        amount: (current?.amount ?? 0) + amounts.lineTotal + amounts.taxAmount,
      });
    }
  }
  const advanceByOrder = new Map(
    downPayments.map(({ orderId, gross }) => [orderId, gross]),
  );
  for (const [orderId, { partnerId, currency, amount }] of ordersToBill) {
    const remaining = Math.max(0, amount - (advanceByOrder.get(orderId) ?? 0));
    if (remaining > 0) {
      const current = balances.get(partnerId) ?? {
        byCurrency: new Map<string, number>(),
        orderIds: new Array<string>(),
      };
      current.byCurrency.set(
        currency,
        (current.byCurrency.get(currency) ?? 0) + remaining,
      );
      current.orderIds.push(orderId);
      balances.set(partnerId, current);
    }
  }
  return new Map(
    Array.from(balances, ([partnerId, { byCurrency, orderIds }]) => [
      partnerId,
      {
        amounts: Array.from(byCurrency, ([currency, amount]) => ({
          currency,
          amount,
        })),
        orderIds,
      },
    ]),
  );
}
