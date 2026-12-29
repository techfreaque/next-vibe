/**
 * Website customer funnel for the company that sells the platform, read from
 * the real sources (payment_transactions, the sales register) instead of
 * copying every checkout into crm_opportunities. Hand-made deals stay in the
 * CRM pipeline; this is what the website did on its own in a period.
 */

import "server-only";

import { and, gte, inArray, lt, sql } from "drizzle-orm";
import type { db } from "next-vibe/database";

import { platformSellerCompanyIds } from "@/contacts/partner/shared/platform-users";
import { paymentTransactions } from "@/payment/db";
import { PaymentStatus } from "@/payment/enum";
import { SalesChannel } from "@/sales/sale/enum";
import { salesByMonth } from "@/sales/sale/shared/register";

type Reader = Pick<typeof db, "select" | "selectDistinct">;

export interface PlatformFunnel {
  /** Accounts that opened at least one checkout in the period. */
  checkoutsStarted: number;
  /** Accounts whose first ever payment falls in the period. */
  newCustomers: number;
  /** Accounts with a checkout in the period that are still waiting. */
  openCheckouts: number;
  /** Accounts whose checkouts in the period expired or failed, never paid. */
  abandonedCheckouts: number;
  /** Net website sales of the period per currency. */
  websiteRevenue: { currency: string; amount: number }[];
}

const PAID = [PaymentStatus.SUCCEEDED, PaymentStatus.REFUNDED];
const WAITING = [PaymentStatus.PENDING, PaymentStatus.PROCESSING];
const GAVE_UP = [
  PaymentStatus.EXPIRED,
  PaymentStatus.FAILED,
  PaymentStatus.CANCELED,
];

/**
 * Funnel of [from, until) (YYYY-MM-DD, until exclusive); null when the
 * company does not sell the platform.
 */
export async function platformFunnel(
  reader: Reader,
  companyId: string,
  from: string,
  until: string,
): Promise<PlatformFunnel | null> {
  const [seller] = await platformSellerCompanyIds(reader, [companyId]);
  if (!seller) {
    return null;
  }
  const start = new Date(`${from}T00:00:00.000Z`);
  const end = new Date(`${until}T00:00:00.000Z`);
  const everPaid = sql`exists (
    select 1 from ${paymentTransactions} paid
    where paid.user_id = ${paymentTransactions.userId}
      and paid.status in (${sql.join(
        PAID.map((status) => sql`${status}`),
        sql`, `,
      )})
  )`;
  const [counts] = await reader
    .select({
      started:
        sql<number>`count(distinct ${paymentTransactions.userId})`.mapWith(
          Number,
        ),
      open: sql<number>`count(distinct ${paymentTransactions.userId}) filter (
        where ${inArray(paymentTransactions.status, WAITING)} and not ${everPaid}
      )`.mapWith(Number),
      abandoned:
        sql<number>`count(distinct ${paymentTransactions.userId}) filter (
        where ${inArray(paymentTransactions.status, GAVE_UP)} and not ${everPaid}
      )`.mapWith(Number),
    })
    .from(paymentTransactions)
    .where(
      and(
        sql`${paymentTransactions.userId} is not null`,
        gte(paymentTransactions.createdAt, start),
        lt(paymentTransactions.createdAt, end),
      ),
    );
  const [first] = await reader
    .select({
      value: sql<number>`count(*)`.mapWith(Number),
    })
    .from(
      reader
        .select({
          userId: paymentTransactions.userId,
          firstPaid: sql<Date>`min(${paymentTransactions.createdAt})`.as(
            "first_paid",
          ),
        })
        .from(paymentTransactions)
        .where(
          and(
            sql`${paymentTransactions.userId} is not null`,
            inArray(paymentTransactions.status, PAID),
          ),
        )
        .groupBy(paymentTransactions.userId)
        .as("first_payments"),
    )
    .where(
      sql`first_paid >= ${start.toISOString()}::timestamp and first_paid < ${end.toISOString()}::timestamp`,
    );
  const months = await salesByMonth(reader, {
    companyId,
    from,
    until,
    channel: SalesChannel.WEBSITE,
  });
  const revenue = new Map<string, number>();
  for (const row of months) {
    revenue.set(
      row.currency,
      Math.round(((revenue.get(row.currency) ?? 0) + row.total) * 100) / 100,
    );
  }
  return {
    checkoutsStarted: counts?.started ?? 0,
    newCustomers: first?.value ?? 0,
    openCheckouts: counts?.open ?? 0,
    abandonedCheckouts: counts?.abandoned ?? 0,
    websiteRevenue: [...revenue.entries()]
      .toSorted(([left], [right]) => left.localeCompare(right))
      .map(([currency, amount]) => ({ currency, amount })),
  };
}
