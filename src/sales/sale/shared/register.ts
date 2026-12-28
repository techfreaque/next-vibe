/**
 * Sales register: one read over every place a sale is recorded, so the Sales
 * app, its dashboard and reports never copy a sale into a second table.
 *
 * - payment_invoices: website payments (Stripe, Whop, NOWPayments, booked by
 *   the payment accounting), manual invoices and sales-order invoices. A
 *   negative amount is a credit note (refund).
 * - payment_accounting_postings without an invoice: a booked provider sale or
 *   refund whose document has not been created yet (never both: a posting
 *   linked to an invoice, or whose evidence an invoice carries, is skipped).
 * - pos_orders (completed) and pos_refunds: the shop counter.
 *
 * The channel is a field of the row, never a separate model.
 */

import "server-only";

import {
  and,
  eq,
  gte,
  ilike,
  inArray,
  isNotNull,
  lt,
  or,
  type SQL,
  sql,
  type SQLWrapper,
} from "drizzle-orm";
import { alias, unionAll } from "drizzle-orm/pg-core";
import type { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";

import { contactPartners } from "@/contacts/db";
import {
  paymentAccountingEvidence,
  paymentAccountingPostings,
} from "@/payment/accounting/db";
import { paymentInvoices, paymentTransactions } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import { posOrders, posRefunds, posSessions, posTerminals } from "@/pos/db";
import { PosOrderStatus } from "@/pos/enum";

import { SaleKind, SalesChannel } from "../enum";
import type { SaleSource } from "./sources";

type Reader = Pick<typeof db, "select">;

export interface SalesRegisterFilter {
  companyId: string;
  /** Inclusive first day, YYYY-MM-DD. */
  from?: string;
  /** Exclusive end day, YYYY-MM-DD. */
  until?: string;
  channel?: string;
  kind?: string;
  search?: string;
}

/** Invoice statuses that record a sale (drafts and voids never do). */
const SALE_INVOICE_STATUSES = [
  InvoiceStatus.OPEN,
  InvoiceStatus.PAID,
  InvoiceStatus.UNCOLLECTIBLE,
];

const userName = (table: {
  privateName: SQLWrapper;
  publicName: SQLWrapper;
}): SQL<string | null> =>
  sql<
    string | null
  >`coalesce(nullif(btrim(${table.privateName}), ''), nullif(btrim(${table.publicName}), ''))`;

/** Union subquery of every sale and refund of one company. */
// oxlint-disable-next-line typescript/explicit-function-return-type -- drizzle infers the union row shape; spelling it out duplicates 12 column types
export function salesRegister(reader: Reader, filter: SalesRegisterFilter) {
  const { companyId } = filter;
  const invoiceUser = alias(users, "sale_invoice_user");
  const invoiceProvider = reader
    .select({
      invoiceId: paymentAccountingPostings.invoiceId,
      provider: sql<string>`min(${paymentAccountingPostings.provider})`.as(
        "sale_provider",
      ),
    })
    .from(paymentAccountingPostings)
    .where(
      and(
        eq(paymentAccountingPostings.companyId, companyId),
        isNotNull(paymentAccountingPostings.invoiceId),
      ),
    )
    .groupBy(paymentAccountingPostings.invoiceId)
    .as("sale_invoice_provider");
  // A provider sale document carries its accounting evidence; the posting
  // links the invoice too. Either names the payment provider.
  const invoiceEvidence = alias(
    paymentAccountingEvidence,
    "sale_invoice_evidence",
  );
  const invoiceProviderKey = sql<
    string | null
  >`coalesce(${invoiceProvider.provider}, ${invoiceEvidence.provider})`;
  const invoiceCustomerId = sql<string | null>`case
    when ${paymentInvoices.userId} is not null then ${paymentInvoices.userId}::text
    when jsonb_typeof(${paymentInvoices.metadata}->'customerId') = 'string'
    then ${paymentInvoices.metadata}->>'customerId'
  end`;
  const invoices = reader
    .select({
      id: sql<string>`${paymentInvoices.id}::text`.as("sale_id"),
      source: sql<SaleSource>`'invoice'`.as("sale_source"),
      day: sql<string>`${paymentInvoices.invoiceDate}::text`.as("sale_day"),
      number: sql<string>`coalesce(${paymentInvoices.invoiceNumber}, '')`.as(
        "sale_number",
      ),
      customerName: sql<string | null>`coalesce(
        nullif(btrim(${contactPartners.name}), ''),
        ${userName(invoiceUser)},
        case when jsonb_typeof(${paymentInvoices.metadata}->'customerName') = 'string'
        then nullif(btrim(${paymentInvoices.metadata}->>'customerName'), '') end
      )`.as("sale_customer"),
      customerUserId: sql<string | null>`${invoiceCustomerId}`.as(
        "sale_customer_user",
      ),
      channel: sql<string>`case
        when ${invoiceProviderKey} is not null then ${SalesChannel.WEBSITE}
        else ${SalesChannel.INVOICE} end`.as("sale_channel"),
      provider: sql<string | null>`${invoiceProviderKey}`.as(
        "sale_provider_key",
      ),
      kind: sql<string>`case when ${paymentInvoices.amount} < 0
        then ${SaleKind.REFUND} else ${SaleKind.SALE} end`.as("sale_kind"),
      currency: sql<string>`${paymentInvoices.currency}`.as("sale_currency"),
      total: sql<string>`${paymentInvoices.amount}::numeric(14,2)::text`.as(
        "sale_total",
      ),
      status: sql<string | null>`${paymentInvoices.status}`.as("sale_status"),
    })
    .from(paymentInvoices)
    .leftJoin(
      invoiceProvider,
      eq(invoiceProvider.invoiceId, paymentInvoices.id),
    )
    .leftJoin(
      invoiceEvidence,
      sql`${invoiceEvidence.id}::text = ${paymentInvoices.metadata}->>'accountingEvidenceId'`,
    )
    .leftJoin(
      contactPartners,
      and(
        eq(contactPartners.id, paymentInvoices.partnerId),
        eq(contactPartners.companyId, paymentInvoices.companyId),
      ),
    )
    .leftJoin(invoiceUser, sql`${invoiceUser.id}::text = ${invoiceCustomerId}`)
    .where(
      and(
        eq(paymentInvoices.companyId, companyId),
        inArray(paymentInvoices.status, SALE_INVOICE_STATUSES),
        isNotNull(paymentInvoices.invoiceNumber),
      ),
    );

  const paymentUser = alias(users, "sale_payment_user");
  const payments = reader
    .select({
      id: sql<string>`${paymentAccountingPostings.id}::text`.as("sale_id"),
      source: sql<SaleSource>`'payment'`.as("sale_source"),
      day: sql<string>`${paymentAccountingPostings.sourceDate}::date::text`.as(
        "sale_day",
      ),
      number: sql<string>`${paymentAccountingPostings.externalId}`.as(
        "sale_number",
      ),
      customerName: sql<string | null>`${userName(paymentUser)}`.as(
        "sale_customer",
      ),
      customerUserId: sql<
        string | null
      >`${paymentTransactions.userId}::text`.as("sale_customer_user"),
      channel: sql<string>`${SalesChannel.WEBSITE}`.as("sale_channel"),
      provider: sql<string | null>`${paymentAccountingPostings.provider}`.as(
        "sale_provider_key",
      ),
      kind: sql<string>`case when ${paymentAccountingPostings.sourceKind} = 'sale'
        then ${SaleKind.SALE} else ${SaleKind.REFUND} end`.as("sale_kind"),
      currency: sql<string>`${paymentAccountingPostings.currency}`.as(
        "sale_currency",
      ),
      total:
        sql<string>`(case when ${paymentAccountingPostings.sourceKind} = 'sale' then 1 else -1 end
        * ${paymentAccountingPostings.grossMinor} / 100.0)::numeric(14,2)::text`.as(
          "sale_total",
        ),
      status: sql<string | null>`null`.as("sale_status"),
    })
    .from(paymentAccountingPostings)
    .leftJoin(
      paymentTransactions,
      eq(paymentTransactions.id, paymentAccountingPostings.transactionId),
    )
    .leftJoin(paymentUser, eq(paymentUser.id, paymentTransactions.userId))
    .leftJoin(
      paymentAccountingEvidence,
      and(
        eq(
          paymentAccountingEvidence.provider,
          paymentAccountingPostings.provider,
        ),
        eq(
          paymentAccountingEvidence.merchantId,
          paymentAccountingPostings.merchantId,
        ),
        eq(
          paymentAccountingEvidence.sourceKind,
          paymentAccountingPostings.sourceKind,
        ),
        eq(
          paymentAccountingEvidence.externalId,
          paymentAccountingPostings.externalId,
        ),
      ),
    )
    .where(
      and(
        eq(paymentAccountingPostings.companyId, companyId),
        inArray(paymentAccountingPostings.sourceKind, ["sale", "refund"]),
        sql`${paymentAccountingPostings.invoiceId} is null`,
        sql`not exists (
          select 1 from ${paymentInvoices}
          where ${paymentInvoices.companyId} = ${companyId}
            and ${paymentInvoices.metadata}->>'accountingEvidenceId' = ${paymentAccountingEvidence.id}::text
        )`,
      ),
    );

  const posUser = alias(users, "sale_pos_user");
  const posScope = and(
    eq(posTerminals.companyId, companyId),
    eq(posSessions.terminalId, posTerminals.id),
  );
  const posSales = reader
    .select({
      id: sql<string>`${posOrders.id}::text`.as("sale_id"),
      source: sql<SaleSource>`'posOrder'`.as("sale_source"),
      day: sql<string>`${posOrders.createdAt}::date::text`.as("sale_day"),
      number: sql<string>`${posOrders.orderNumber}`.as("sale_number"),
      customerName: sql<string | null>`${userName(posUser)}`.as(
        "sale_customer",
      ),
      customerUserId: sql<string | null>`${posOrders.customerId}::text`.as(
        "sale_customer_user",
      ),
      channel: sql<string>`${SalesChannel.POS}`.as("sale_channel"),
      provider: sql<string | null>`null`.as("sale_provider_key"),
      kind: sql<string>`${SaleKind.SALE}`.as("sale_kind"),
      currency: sql<string>`${posOrders.currency}`.as("sale_currency"),
      total: sql<string>`${posOrders.total}::numeric(14,2)::text`.as(
        "sale_total",
      ),
      status: sql<string | null>`${posOrders.status}`.as("sale_status"),
    })
    .from(posOrders)
    .innerJoin(posSessions, eq(posSessions.id, posOrders.sessionId))
    .innerJoin(posTerminals, posScope)
    .leftJoin(posUser, eq(posUser.id, posOrders.customerId))
    .where(eq(posOrders.status, PosOrderStatus.COMPLETED));

  const refundOrder = alias(posOrders, "sale_pos_refund_order");
  const refundUser = alias(users, "sale_pos_refund_user");
  const posReturns = reader
    .select({
      id: sql<string>`${posRefunds.id}::text`.as("sale_id"),
      source: sql<SaleSource>`'posRefund'`.as("sale_source"),
      day: sql<string>`${posRefunds.createdAt}::date::text`.as("sale_day"),
      number: sql<string>`${posRefunds.refundNumber}`.as("sale_number"),
      customerName: sql<string | null>`${userName(refundUser)}`.as(
        "sale_customer",
      ),
      customerUserId: sql<string | null>`${refundOrder.customerId}::text`.as(
        "sale_customer_user",
      ),
      channel: sql<string>`${SalesChannel.POS}`.as("sale_channel"),
      provider: sql<string | null>`null`.as("sale_provider_key"),
      kind: sql<string>`${SaleKind.REFUND}`.as("sale_kind"),
      currency: sql<string>`${posRefunds.currency}`.as("sale_currency"),
      total: sql<string>`(-${posRefunds.total})::numeric(14,2)::text`.as(
        "sale_total",
      ),
      status: sql<string | null>`null`.as("sale_status"),
    })
    .from(posRefunds)
    .innerJoin(refundOrder, eq(refundOrder.id, posRefunds.orderId))
    .innerJoin(posSessions, eq(posSessions.id, refundOrder.sessionId))
    .innerJoin(posTerminals, posScope)
    .leftJoin(refundUser, eq(refundUser.id, refundOrder.customerId));

  return unionAll(invoices, payments, posSales, posReturns).as(
    "sales_register",
  );
}

export type SalesRegister = ReturnType<typeof salesRegister>;

/** Row filter over the register (period, channel, kind, search). */
export function salesRegisterWhere(
  rows: SalesRegister,
  filter: SalesRegisterFilter,
): SQL | undefined {
  const pattern = filter.search
    ? `%${filter.search.replaceAll(/[\\%_]/g, "\\$&")}%`
    : undefined;
  return and(
    filter.from ? gte(rows.day, filter.from) : undefined,
    filter.until ? lt(rows.day, filter.until) : undefined,
    filter.channel ? eq(rows.channel, filter.channel) : undefined,
    filter.kind ? eq(rows.kind, filter.kind) : undefined,
    pattern
      ? or(ilike(rows.number, pattern), ilike(rows.customerName, pattern))
      : undefined,
  );
}

export interface SalesMonth {
  month: string;
  currency: string;
  count: number;
  /** Sales minus refunds, 2 decimals. */
  total: number;
}

/** Net sales per month and currency in [from, until). */
export async function salesByMonth(
  reader: Reader,
  filter: SalesRegisterFilter,
): Promise<SalesMonth[]> {
  const rows = salesRegister(reader, filter);
  const month = sql<string>`substring(${rows.day} from 1 for 7)`;
  const result = await reader
    .select({
      month: month.as("sale_month"),
      currency: rows.currency,
      count:
        sql<number>`count(*) filter (where ${rows.kind} = ${SaleKind.SALE})`.mapWith(
          Number,
        ),
      total: sql<number>`coalesce(sum(${rows.total}::numeric), 0)`.mapWith(
        Number,
      ),
    })
    .from(rows)
    .where(salesRegisterWhere(rows, filter))
    .groupBy(month, rows.currency)
    .orderBy(month, rows.currency);
  return result.map((row) => ({
    ...row,
    total: Math.round(row.total * 100) / 100,
  }));
}
