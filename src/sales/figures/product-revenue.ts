import "server-only";

import {
  and,
  asc,
  desc,
  eq,
  gte,
  inArray,
  isNotNull,
  lt,
  or,
  sql,
} from "drizzle-orm";
import { unionAll } from "drizzle-orm/pg-core";
import { db } from "next-vibe/database";
import {
  coveredDays,
  moneyColumns,
  numberColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";

import { journalEntries } from "@/chart-of-accounts/db";
import {
  JournalSourceType,
  ledgerEntryStatuses,
} from "@/chart-of-accounts/enum";
import { paymentInvoiceLines, paymentInvoices } from "@/payment/db";
import { posOrderItems, posOrders, posRefundLines, posRefunds } from "@/pos/db";
import { catalogProducts } from "@/products/db";

import type { SalesFiguresResponseOutput } from "./definition";
import type { SalesFiguresT } from "./i18n";

interface ProductRevenueScope {
  companyId: string;
  range: { from: Date; to: Date };
  t: SalesFiguresT;
}

// oxlint-disable-next-line typescript/explicit-function-return-type -- Drizzle infers the shared subquery column types
export function productSalesLines(
  companyId: string,
  range: ProductRevenueScope["range"],
) {
  const postedInRange = and(
    eq(journalEntries.companyId, companyId),
    inArray(journalEntries.status, ledgerEntryStatuses),
    gte(journalEntries.date, range.from),
    lt(journalEntries.date, range.to),
  );
  const invoiceNet = sql`${paymentInvoiceLines.lineTotal} - ${paymentInvoiceLines.taxAmount}`;
  const invoices = db
    .select({
      productId: sql<string | null>`${paymentInvoiceLines.productId}`.as(
        "sale_product_id",
      ),
      currency: sql<string>`${paymentInvoices.currency}`.as("sale_currency"),
      amount: sql`case when ${journalEntries.reversalOfId} is null
        then (${invoiceNet}) else -(${invoiceNet}) end`.as("amount"),
      credit: sql<boolean>`(${paymentInvoices.amount} < 0)`.as("credit"),
      documentId: sql<string>`${journalEntries.id}`.as("sales_document"),
      orderId: sql<string | null>`null::uuid`.as("sales_origin"),
      costSource: sql<string | null>`null::text`.as("stock_source"),
      quantity: sql`case
        when ${paymentInvoices.metadata} ->> 'correctedLineId' is not null then 0
        else ${paymentInvoiceLines.quantity} *
          case when ${paymentInvoices.amount} < 0 then -1 else 1 end *
          case when ${journalEntries.reversalOfId} is null then 1 else -1 end
        end`.as("sale_units"),
    })
    .from(journalEntries)
    .innerJoin(
      paymentInvoices,
      and(
        eq(paymentInvoices.id, journalEntries.sourceId),
        eq(paymentInvoices.companyId, companyId),
        or(
          eq(paymentInvoices.journalEntryId, journalEntries.id),
          eq(paymentInvoices.journalEntryId, journalEntries.reversalOfId),
        ),
      ),
    )
    .innerJoin(
      paymentInvoiceLines,
      eq(paymentInvoiceLines.invoiceId, paymentInvoices.id),
    )
    .where(
      and(
        postedInRange,
        eq(journalEntries.sourceType, JournalSourceType.AR_INVOICE),
      ),
    );

  // An invoice sharing a POS posting is a second document for the same sale.
  const tillSales = db
    .select({
      productId: sql<string | null>`${posOrderItems.productId}`,
      currency: sql<string>`${posOrders.currency}`,
      amount: sql`${posOrderItems.lineTotal} - ${posOrderItems.taxAmount}`,
      credit: sql<boolean>`false`,
      documentId: sql<string>`${posOrders.id}`,
      orderId: sql<string | null>`${posOrders.id}`,
      costSource: sql<string | null>`'POS_ORDER'::text`,
      quantity: sql`${posOrderItems.quantity}`,
    })
    .from(journalEntries)
    .innerJoin(
      posOrders,
      and(
        eq(posOrders.id, journalEntries.sourceId),
        eq(posOrders.journalEntryId, journalEntries.id),
      ),
    )
    .innerJoin(posOrderItems, eq(posOrderItems.orderId, posOrders.id))
    .where(
      and(
        postedInRange,
        eq(journalEntries.sourceType, JournalSourceType.POS_ORDER),
      ),
    );
  const tillRefunds = db
    .select({
      productId: sql<string | null>`${posOrderItems.productId}`,
      currency: sql<string>`${posRefunds.currency}`,
      amount: sql`${posRefundLines.taxAmount} - ${posRefundLines.lineTotal}`,
      credit: sql<boolean>`true`,
      documentId: sql<string>`${posRefunds.id}`,
      orderId: sql<string | null>`${posRefunds.orderId}`,
      costSource: sql<string | null>`'POS_REFUND'::text`,
      quantity: sql`-${posRefundLines.quantity}`,
    })
    .from(journalEntries)
    .innerJoin(
      posRefunds,
      and(
        eq(posRefunds.orderId, journalEntries.sourceId),
        eq(posRefunds.journalEntryId, journalEntries.id),
      ),
    )
    .innerJoin(posRefundLines, eq(posRefundLines.refundId, posRefunds.id))
    .innerJoin(
      posOrderItems,
      and(
        eq(posOrderItems.id, posRefundLines.orderItemId),
        eq(posOrderItems.orderId, posRefunds.orderId),
      ),
    )
    .where(
      and(
        postedInRange,
        eq(journalEntries.sourceType, JournalSourceType.POS_ORDER),
      ),
    );

  return unionAll(invoices, tillSales, tillRefunds).as("product_sales_lines");
}

export async function readProductRevenue({
  companyId,
  range,
  t,
}: ProductRevenueScope): Promise<SalesFiguresResponseOutput["productRevenue"]> {
  const lines = productSalesLines(companyId, range);
  const totals = db
    .select({
      id: catalogProducts.id,
      name: catalogProducts.name,
      currency: lines.currency,
      amount: sql<string>`sum(${lines.amount})`.as("total_sales"),
    })
    .from(lines)
    .leftJoin(
      catalogProducts,
      and(
        eq(catalogProducts.id, lines.productId),
        eq(catalogProducts.companyId, companyId),
      ),
    )
    .where(or(isNotNull(catalogProducts.id), lines.credit))
    .groupBy(catalogProducts.id, catalogProducts.name, lines.currency)
    .as("product_sales_totals");

  const ranked = db
    .select({
      id: totals.id,
      name: totals.name,
      currency: totals.currency,
      amount: totals.amount,
      rank: sql`row_number() over (
        partition by ${totals.currency}
        order by ${totals.id} is null, ${totals.amount} desc, ${totals.name}, ${totals.id}
      )`
        .mapWith(Number)
        .as("product_rank"),
      total: sql`count(*) over ()`.mapWith(Number).as("row_count"),
    })
    .from(totals)
    .as("product_sales_ranked");

  const rows = await db
    .select()
    .from(ranked)
    .orderBy(
      desc(sql`${ranked.id} is null`),
      asc(ranked.rank),
      asc(ranked.currency),
    )
    .limit(1000);
  rows.sort((a, b) => a.currency.localeCompare(b.currency) || a.rank - b.rank);
  return {
    kind: "records",
    range: coveredDays(range),
    note: t("get.figures.productRevenue.description"),
    columns: [
      textColumn("product", t("get.figures.productRevenue.product")),
      numberColumn("rank", t("get.figures.productRevenue.rank")),
      ...moneyColumns("amount", t("get.figures.productRevenue.label")),
    ],
    filteredTotal: rows[0]?.total ?? 0,
    nextCursor: null,
    rows: rows.map(({ id, name, currency, amount, rank }) => ({
      key: `${currency}:${id ?? "unallocated"}`,
      cells: {
        product: name ?? t("get.figures.productRevenue.unallocated"),
        rank: id ? rank : null,
        currency,
        amount,
      },
      ...(id
        ? {
            link: {
              tool: "catalog-product-get",
              urlPathParams: { productId: id },
            },
          }
        : {}),
    })),
  };
}
