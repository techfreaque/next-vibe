/**
 * Everything that bills a customer again and again: the company's own
 * schedules and, for the platform's admins, the subscriptions.
 */

import "server-only";

import { and, eq, ilike, or, sql } from "drizzle-orm";
import { unionAll } from "drizzle-orm/pg-core";
import { db } from "next-vibe/database";

import { recurringInvoiceSchedules } from "@/payment/db";
import type { PaymentProviderValue } from "@/payment/enum";
import { subscriptionBillingRows } from "@/subscription/admin/list/billing";
import type { SubscriptionPlanValue } from "@/subscription/enum";

import {
  type RecurringFrequency,
  type RecurringListStatusValue,
  RecurringStatus,
} from "../enum";

type RowSource = "own" | typeof PaymentProviderValue;

const own = recurringInvoiceSchedules;

export const ownScheduleStatus = sql<RecurringListStatusValue>`case
  when ${own.endDate} < ${own.nextRunDate} then ${RecurringStatus.ENDED}
  when ${own.isEnabled} then ${RecurringStatus.ACTIVE}
  else ${RecurringStatus.PAUSED} end`;

// oxlint-disable-next-line typescript/explicit-function-return-type -- drizzle subquery
export function recurringBillingRows({
  companyId,
  includeSubscriptions,
  search,
  now,
}: {
  companyId: string;
  includeSubscriptions: boolean;
  search?: string;
  now: Date;
}) {
  const pattern = search
    ? `%${search.replace(/[\\%_]/g, String.raw`\$&`)}%`
    : undefined;
  const ownRows = db
    .select({
      id: own.id,
      customerName: sql<string>`${own.customerName}`.as("customerName"),
      planId: sql<typeof SubscriptionPlanValue | null>`null::text`.as(
        "planId",
      ),
      ownTitle: sql<string | null>`${own.title}`.as("ownTitle"),
      frequency: sql<RecurringFrequency>`${own.frequency}`.as("frequency"),
      nextRunDate: sql<
        string | null
      >`case when (${ownScheduleStatus}) = ${RecurringStatus.ACTIVE}
      then ${own.nextRunDate}::text end`.as("nextRunDate"),
      endDate: sql<string | null>`${own.endDate}::text`.as("endDate"),
      currency: sql<string | null>`${own.currency}`.as("currency"),
      total: sql<number | null>`(
      select coalesce(sum(net + floor(net * rate + 0.5)), 0) / 100
      from (
        select floor((line->>'quantity')::numeric * (line->>'unitPrice')::numeric * 100 + 0.5) as net,
          (line->>'taxRate')::numeric as rate
        from jsonb_array_elements(${own.lineTemplates}) as line
      ) line_totals
    )`
        .mapWith(Number)
        .as("total"),
      status: ownScheduleStatus.as("status"),
      source: sql<RowSource>`'own'::text`.as("source"),
      userId: sql<string | null>`null::uuid`.as("userId"),
      invoiceId: sql<string | null>`${own.lastInvoiceId}`.as("invoiceId"),
    })
    .from(own)
    .where(
      and(
        eq(own.companyId, companyId),
        pattern
          ? or(ilike(own.title, pattern), ilike(own.customerName, pattern))
          : undefined,
      ),
    );

  return (
    includeSubscriptions
      ? unionAll(
          ownRows,
          subscriptionBillingRows(db, companyId, now, {
            search,
            amountBasis: "buyer",
          }),
        )
      : ownRows
  ).as("recurring_billing");
}

export interface RecurringTotals {
  running: number;
  dueSoon: number;
  overdue: number;
  /** What one month brings, per currency. Quarters and years are spread. */
  monthly: { currency: string; amount: number }[];
}

export async function recurringTotals(
  rows: ReturnType<typeof recurringBillingRows>,
  now: Date,
): Promise<RecurringTotals> {
  const today = now.toISOString().slice(0, 10);
  const running = sql`${rows.status} = ${RecurringStatus.ACTIVE}`;
  const dueSoon = sql`${running} and ${rows.nextRunDate}::date between
    ${today}::date and ${today}::date + 7`;
  const monthly = sql`${rows.total} / case ${rows.frequency}
    when 'YEARLY' then 12 when 'QUARTERLY' then 3 else 1 end`;
  const byCurrency = await db
    .select({
      currency: rows.currency,
      running: sql`count(*) filter (where ${running})`.mapWith(Number),
      dueSoon: sql`count(*) filter (where ${dueSoon})`.mapWith(Number),
      overdue:
        sql`count(*) filter (where ${rows.status} = ${RecurringStatus.OVERDUE})`.mapWith(
          Number,
        ),
      monthly: sql<
        number | null
      >`round(sum(${monthly}) filter (where ${running}), 2)`.mapWith(
        Number,
      ),
    })
    .from(rows)
    .groupBy(rows.currency)
    .orderBy(rows.currency);
  return {
    running: byCurrency.reduce((sum, group) => sum + group.running, 0),
    dueSoon: byCurrency.reduce((sum, group) => sum + group.dueSoon, 0),
    overdue: byCurrency.reduce((sum, group) => sum + group.overdue, 0),
    monthly: byCurrency.flatMap(({ currency, monthly: amount }) =>
      currency !== null && amount !== null ? [{ currency, amount }] : [],
    ),
  };
}
