/**
 * Monthly recurring revenue: the plans that will be charged again.
 *
 * A plan counts from its start to the moment it was canceled, not to the end
 * of what was paid, and again from the moment the cancellation is taken back.
 * A renewal the provider could not collect keeps it in for the grace period.
 * Plans paid once (crypto, UPI) end unless somebody buys again, so they never
 * count. Gifts have no payment and refunded payments end at the refund.
 */

import "server-only";

import { type SQL, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import {
  collectionUsdSql,
  paidStatusSql,
  paymentKindSql,
  refundReasonIsFraud,
  REPORTABLE_PAYMENT_SQL,
  reportingUserSql,
  whopCheckoutPaidAtSql,
} from "@/payment/analytics/money-sql";
import {
  CheckoutMode,
  DisputeStatus,
  PaymentProvider,
  PaymentStatus,
  RefundStatus,
} from "@/payment/enum";

import {
  BillingInterval,
  CancellationSource,
  CancellationTrigger,
  SubscriptionStatus,
} from "./enum";
import { ONE_TIME_INTERVAL, PAY_ONCE_METADATA_KEY } from "./one-time-plan";
import { PAST_DUE_GRACE_DAYS } from "./past-due-ended";
import { SwitchStatus } from "./provider-switch/enum";
import { SUB_END_SQL, tzSql } from "./series-sql";

export interface RecurringRevenueFilters {
  includeInternal?: boolean;
  provider?: string;
  plan?: string;
  currency?: string;
  packsOnly?: boolean;
}

export type SubscriptionLoss = "left" | "paymentFailed" | "protective";

export interface PaidTerm {
  id: string;
  subscriptionId: string;
  provider: string;
  plan: string;
  currency: string;
  start: number;
  end: number;
  cents: number;
  localMonthly: number;
  coverageEnd: number;
  autoRenews: boolean;
  loss: SubscriptionLoss;
  reason: string;
  cancellations: Cancellation[];
}

/** From the cancellation until the plan was kept or bought again. */
export interface Cancellation {
  at: number;
  until: number | null;
  /** Why the customer canceled. Null when something else ended the plan. */
  reason: string | null;
}

type TermRow = Omit<
  PaidTerm,
  "start" | "end" | "cancellations" | "coverageEnd" | "localMonthly"
> & {
  start: Date | string;
  end: Date | string;
  coverageEnd: Date | string;
  localMonthly: number | string;
  cancellations: { at: string; until: string | null; reason: string | null }[];
};

const GRACE = `${PAST_DUE_GRACE_DAYS} days`;

const planKey = (column: string): SQL =>
  sql`regexp_replace(${sql.raw(column)}, '^app[.]api[.]subscription[.]', '')`;

const grantDate = (key: "startMs" | "endMs"): SQL => sql`
    CASE WHEN pt.metadata->'creditGrantPeriod'->>${key} ~ '^[0-9]{1,14}$'
      THEN to_timestamp((pt.metadata->'creditGrantPeriod'->>${key})::bigint / 1000.0)
    END`;

/**
 * Reconstruct the paid terms from receipts, independent of the subscription's
 * current provider and plan. The subscription row is mutable; a completed
 * switch gives the boundary where the replacement took over the paid term.
 * Amounts are monthly USD cents, rounded once at term level so totals add up.
 */
export function paidSubscriptionTermsSql(
  through: Date,
  includeInternal = false,
): SQL {
  const scheduledEnd = sql`COALESCE(s.cancel_at,
    CASE WHEN s.cancel_at_period_end THEN s.current_period_end END)`;
  // An older Whop transaction can predate the start of coverage by the time spent in checkout.
  const paidAt = sql`COALESCE(${whopCheckoutPaidAtSql(sql`checkout.data`)}, pt.created_at)`;
  return sql`
    WITH members AS (
      SELECT s.id, s.user_id, s.status, s.provider, s.provider_subscription_id, s.plan_id,
        s.billing_interval, s.interval, s.current_period_start, s.current_period_end,
        ${SUB_END_SQL} AS ended, ${scheduledEnd} AS scheduled,
        s.canceled_at, s.cancellation_reason, s.cancellation_trigger, s.cancellation_source, s.grace_period_ends_at
      FROM subscriptions s
      WHERE s.status NOT IN (${SubscriptionStatus.INCOMPLETE}, ${SubscriptionStatus.INCOMPLETE_EXPIRED})
        AND ${reportingUserSql("s.user_id", includeInternal)}
    ), receipts AS (
      SELECT pt.id, m.id AS subscription_id, pt.provider, pt.currency, pt.amount,
        ${paidAt} AT TIME ZONE 'UTC' AS paid_at, m.current_period_start, m.current_period_end, m.status AS member_status,
        pt.provider <> ${PaymentProvider.NOWPAYMENTS}
          AND COALESCE(pt.metadata->>${PAY_ONCE_METADATA_KEY} <> 'true', true)
          AND (pt.provider <> m.provider OR m.interval <> ${ONE_TIME_INTERVAL}) AS auto_renews,
        COALESCE(${planKey("pt.metadata->>'planId'")}, ${planKey("m.plan_id")}) AS plan,
        COALESCE(pt.metadata->>'subscriptionId',
          CASE WHEN pt.provider = ${PaymentProvider.NOWPAYMENTS} THEN pt.provider_session_id END,
          CASE WHEN pt.provider = m.provider THEN m.provider_subscription_id END) AS membership,
        pt.provider = m.provider AND (
          pt.metadata->>'subscriptionId' IS NULL
          OR pt.metadata->>'subscriptionId' = m.provider_subscription_id
        ) AND (pt.provider <> ${PaymentProvider.NOWPAYMENTS}
          OR pt.provider_session_id = m.provider_subscription_id
          OR m.provider_subscription_id IS NULL) AS current_member,
        COALESCE(NULLIF(pt.metadata->>'billingInterval', '') IN (${BillingInterval.YEARLY}, 'app.api.subscription.enums.billing.yearly'),
          ${grantDate("endMs")} - ${grantDate("startMs")} > interval '6 months',
          m.billing_interval IN (${BillingInterval.YEARLY}, 'app.api.subscription.enums.billing.yearly') OR m.interval = 'year'
        ) AS yearly,
        ${grantDate("startMs")} AS grant_start,
        ${grantDate("endMs")} AS grant_end,
        sw.new_period_start AS switch_start,
        sw.new_period_end AS switch_end,
        old_switch.new_period_start AS replaced_at,
        m.ended, m.scheduled, m.canceled_at, m.cancellation_reason, m.cancellation_trigger, m.cancellation_source, m.grace_period_ends_at,
        rev.at AS refund_at, rev.risk AS refund_risk, debit.at AS dispute_at,
        pt.status = ${PaymentStatus.REFUNDED} AND rev.at IS NULL AND NOT EXISTS (
          SELECT 1 FROM payment_refunds r WHERE r.transaction_id = pt.id AND r.status = ${RefundStatus.SUCCEEDED}
        ) AS undated_refund,
        ${collectionUsdSql("pt.amount", "pt.currency", "pt.provider", "pt.created_at")} AS usd
      FROM members m
      JOIN payment_transactions pt ON pt.user_id = m.user_id
      LEFT JOIN payment_webhooks checkout ON pt.provider = ${PaymentProvider.WHOP}
        AND checkout.provider_event_id = 'whop_payment_' || pt.provider_payment_intent_id
        AND checkout.event_type = 'checkout.session.completed'
      LEFT JOIN subscription_provider_switches sw
        ON sw.user_id = m.user_id AND sw.status IN (${SwitchStatus.COMPLETED}, ${SwitchStatus.CANCEL_FAILED})
        AND sw.id::text = pt.metadata->>'switchId'
        AND sw.to_provider = pt.provider
      LEFT JOIN LATERAL (
        SELECT p.new_period_start
        FROM subscription_provider_switches p
        WHERE p.user_id = m.user_id AND p.status IN (${SwitchStatus.COMPLETED}, ${SwitchStatus.CANCEL_FAILED})
          AND p.from_provider = pt.provider
          AND (p.from_subscription_id = pt.metadata->>'subscriptionId'
            OR pt.metadata->>'subscriptionId' IS NULL)
          AND p.completed_at >= ${paidAt} AT TIME ZONE 'UTC'
        ORDER BY p.completed_at LIMIT 1
      ) old_switch ON true
      LEFT JOIN LATERAL (
        SELECT r.at, r.risk
        FROM (
          SELECT r.created_at AT TIME ZONE 'UTC' AS at,
            CASE
              WHEN r.metadata->>'issuerAlert' = 'true' OR r.metadata->>'providerReason' = 'dispute_alert'
                THEN ${CancellationTrigger.ISSUER_ALERT_REFUND}
              WHEN r.metadata->>'source' = 'protective'
                OR r.metadata->>'providerReason' IN ('fraud', 'fraudulent')
                OR ${refundReasonIsFraud("r", sql`pt.provider`)} THEN ${CancellationTrigger.PROTECTIVE_REFUND}
            END AS risk,
            sum(r.amount::numeric) OVER (ORDER BY r.created_at, r.id) AS reversed
          FROM payment_refunds r
          WHERE r.transaction_id = pt.id AND r.currency = pt.currency AND r.status = ${RefundStatus.SUCCEEDED}
        ) r
        WHERE r.reversed >= pt.amount::numeric ORDER BY r.at LIMIT 1
      ) rev ON true
      LEFT JOIN LATERAL (
        SELECT min(events.at) AS at
        FROM (
          SELECT d.updated_at AT TIME ZONE 'UTC' AS at
          FROM payment_disputes d WHERE d.transaction_id = pt.id AND d.status = ${DisputeStatus.LOST}
          UNION ALL
          SELECT e.source_date AT TIME ZONE 'UTC'
          FROM payment_accounting_evidence e WHERE e.provider = pt.provider AND e.source_kind = 'chargeback'
            AND e.payment_intent_id = pt.provider_payment_intent_id
        ) events
        WHERE pt.provider <> ${PaymentProvider.NOWPAYMENTS}
      ) debit ON true
      WHERE ${REPORTABLE_PAYMENT_SQL} AND ${paidStatusSql("pt")}
        AND pt.mode <> ${CheckoutMode.SETUP} AND ${paymentKindSql("pt")} <> 'pack'
        AND pt.amount::numeric > 0
        AND ${paidAt} AT TIME ZONE 'UTC' < ${tzSql(through)}
    ), dated AS (
      SELECT r.*,
        COALESCE(switch_start, grant_start,
          CASE WHEN current_member AND abs(extract(epoch FROM paid_at - current_period_start)) < 86400
            THEN current_period_start END, paid_at) AS starts,
        COALESCE(switch_end, grant_end,
          CASE WHEN current_member AND abs(extract(epoch FROM paid_at - current_period_start)) < 86400
            THEN current_period_end END,
          -- The period has moved on without a payment, so the paid one ended there.
          CASE WHEN current_member AND NOT yearly AND current_period_start > paid_at
            AND current_period_start < paid_at + interval '1 month 1 day' THEN current_period_start END,
          paid_at + CASE WHEN yearly THEN interval '1 year' ELSE interval '1 month' END) AS coverage_end
      FROM receipts r
    ), sequenced AS (
      SELECT d.*,
        lead(starts) OVER (PARTITION BY subscription_id, provider, membership ORDER BY starts, paid_at, id) AS next_term,
        lead(starts) OVER (PARTITION BY subscription_id ORDER BY starts, paid_at, id) AS next_paid,
        CASE WHEN current_member THEN least(ended, scheduled) END AS member_end
      FROM dated d
    ), attempted AS (
      SELECT q.*, EXISTS (
        SELECT 1 FROM payment_transactions failed
        WHERE failed.provider = q.provider AND failed.status = ${PaymentStatus.FAILED}
          AND failed.metadata->>'subscriptionId' = q.membership
          AND failed.created_at >= (q.coverage_end AT TIME ZONE 'UTC') - interval '1 day'
          AND failed.created_at < (q.coverage_end AT TIME ZONE 'UTC') + interval '1 day'
      ) AS renewal_failed
      FROM sequenced q
    ), terms AS (
      SELECT t.*,
        least(
          -- A renewal on its way, paid late or tried in vain keeps the plan for the grace period.
          CASE WHEN auto_renews AND (renewal_failed OR next_paid <= coverage_end + ${GRACE}::interval
              OR (current_member AND member_status = ${SubscriptionStatus.ACTIVE}))
            THEN COALESCE(CASE WHEN current_member AND next_term IS NULL AND grace_period_ends_at > coverage_end THEN grace_period_ends_at END,
              coverage_end + ${GRACE}::interval)
            ELSE coverage_end END,
          member_end, next_term, replaced_at,
          COALESCE(refund_at, CASE WHEN undated_refund THEN COALESCE(member_end, starts) END),
          dispute_at) AS stops
      FROM attempted t
    ), classified AS (
      SELECT t.*,
        CASE
          WHEN current_member AND next_term IS NULL AND replaced_at IS NULL
            AND (stops = member_end OR (stops = refund_at AND ended IS NOT NULL))
            AND cancellation_trigger IS NOT NULL THEN cancellation_trigger
          WHEN stops = refund_at AND refund_risk IS NOT NULL THEN refund_risk
          WHEN stops = dispute_at THEN ${CancellationTrigger.PAYMENT_DISPUTED}
          WHEN current_member AND stops = member_end AND cancellation_reason IS NOT NULL THEN ${CancellationTrigger.CUSTOMER_REQUEST}
          WHEN current_member AND stops = member_end THEN
            CASE WHEN cancellation_source = ${CancellationSource.IN_APP} THEN ${CancellationTrigger.CUSTOMER_REQUEST}
              ELSE 'unspecified' END
          WHEN stops = refund_at OR undated_refund THEN 'refunded'
          WHEN renewal_failed THEN ${CancellationTrigger.PAYMENT_FAILED}
          WHEN current_member AND next_term IS NULL AND replaced_at IS NULL
            AND member_status IN (${SubscriptionStatus.PAST_DUE}, ${SubscriptionStatus.UNPAID})
            THEN ${CancellationTrigger.PAYMENT_FAILED}
          ELSE 'expired' 
        END AS cause
      FROM terms t
      WHERE stops >= starts
    )
    SELECT id::text, subscription_id::text AS "subscriptionId", provider, plan, currency,
      starts AS start, stops AS end, coverage_end AS "coverageEnd", auto_renews AS "autoRenews",
      amount::numeric / CASE WHEN yearly THEN 12 ELSE 1 END AS "localMonthly",
      round(usd * 100 / CASE WHEN yearly THEN 12 ELSE 1 END)::int AS cents,
      CASE
        WHEN cause = ${CancellationTrigger.PAYMENT_FAILED} THEN 'paymentFailed'
        WHEN cause IN (${CancellationTrigger.PROTECTIVE_REFUND}, ${CancellationTrigger.ISSUER_ALERT_REFUND},
          ${CancellationTrigger.PAYMENT_DISPUTED}) THEN 'protective'
        ELSE 'left'
      END AS loss,
      COALESCE(CASE WHEN current_member AND stops = member_end THEN cancellation_reason END, cause) AS reason,
      COALESCE((
        SELECT jsonb_agg(jsonb_build_object('at', w.at, 'until', w.until, 'reason', w.reason))
        FROM (
          SELECT c.canceled_at AS at, c.closed_at AS until,
            COALESCE(CASE WHEN c.closed_at IS NULL THEN cancellation_reason END, ${CancellationTrigger.CUSTOMER_REQUEST}) AS reason
          FROM subscription_cancellations c WHERE c.subscription_id = classified.subscription_id
          UNION ALL
          -- Ended by a refund, a dispute or the provider: nobody asked for it, so there is no row of its own.
          SELECT classified.canceled_at, NULL, NULL
          WHERE current_member AND classified.canceled_at IS NOT NULL AND NOT EXISTS (
            SELECT 1 FROM subscription_cancellations c
            WHERE c.subscription_id = classified.subscription_id AND c.closed_at IS NULL
          )
        ) w WHERE w.at >= starts
      ), '[]'::jsonb) AS cancellations
    FROM classified
    WHERE usd > 0
    ORDER BY starts, id`;
}

export type MovementKind =
  | "new"
  | "reactivated"
  | "expansion"
  | "contraction"
  | "moved"
  | "transferIn"
  | "transferOut"
  | SubscriptionLoss;

export interface Movement {
  at: number;
  kind: MovementKind;
  term: PaidTerm;
  reason: string;
  cents: number;
}

export function isCustomerExit(kind: MovementKind): boolean {
  return kind === "left" || kind === "paymentFailed";
}

export class RecurringRevenue {
  private readonly members = new Map<string, PaidTerm[]>();
  readonly movements: Movement[] = [];

  static async load(
    through: Date,
    filters: RecurringRevenueFilters = {},
  ): Promise<RecurringRevenue> {
    const { rows } = filters.packsOnly
      ? { rows: [] }
      : await db.execute<TermRow>(
          paidSubscriptionTermsSql(through, filters.includeInternal),
        );
    return new RecurringRevenue(
      rows.map((row) => ({
        ...row,
        start: new Date(row.start).getTime(),
        end: new Date(row.end).getTime(),
        coverageEnd: new Date(row.coverageEnd).getTime(),
        localMonthly: Number(row.localMonthly),
        cancellations: row.cancellations.map(({ at, until, reason }) => ({
          at: new Date(at).getTime(),
          until: until === null ? null : new Date(until).getTime(),
          reason,
        })),
      })),
      filters,
    );
  }

  constructor(
    paidTerms: PaidTerm[],
    private readonly filters: RecurringRevenueFilters = {},
  ) {
    for (const term of paidTerms) {
      if (term.cents <= 0) {
        continue;
      }
      const current = this.members.get(term.subscriptionId) ?? [];
      current.push(term);
      this.members.set(term.subscriptionId, current);
    }
    for (const terms of this.members.values()) {
      const times = [
        ...new Set(
          terms.flatMap((term) => [
            term.start,
            term.end,
            ...term.cancellations.flatMap(({ at, until }) =>
              until === null ? [at] : [at, until],
            ),
          ]),
        ),
      ].toSorted((a, b) => a - b);
      let before: PaidTerm | undefined;
      let seen = false;
      let previous: PaidTerm | undefined;
      for (const at of times) {
        const running = this.select(terms, at, false);
        const current =
          running?.autoRenews && !canceledAt(running, at, false)
            ? running
            : undefined;
        const after = current && this.matches(current) ? current : undefined;
        if (before && after) {
          if (before.provider !== after.provider) {
            this.movements.push({
              at,
              kind: "moved",
              term: after,
              reason: after.reason,
              cents: 0,
            });
          }
          if (before.cents !== after.cents) {
            this.movements.push({
              at,
              kind: after.cents > before.cents ? "expansion" : "contraction",
              term: after,
              reason: after.reason,
              cents: Math.abs(after.cents - before.cents),
            });
          }
        } else if (after) {
          this.movements.push({
            at,
            kind: previous ? "transferIn" : seen ? "reactivated" : "new",
            term: after,
            reason: after.reason,
            cents: after.cents,
          });
          seen = true;
        } else if (before) {
          const asked = canceledAt(before, at, false)?.reason;
          this.movements.push({
            at,
            kind: current ? "transferOut" : asked ? "left" : before.loss,
            term: before,
            reason: asked ?? before.reason,
            cents: before.cents,
          });
        }
        if (!before && !after) {
          const reversed = terms.find(
            (term) =>
              term.start === at &&
              term.end === at &&
              term.loss === "protective" &&
              term.autoRenews &&
              this.matches(term),
          );
          if (reversed) {
            this.movements.push({
              at,
              kind: seen ? "reactivated" : "new",
              term: reversed,
              reason: reversed.reason,
              cents: reversed.cents,
            });
            this.movements.push({
              at,
              kind: "protective",
              term: reversed,
              reason: reversed.reason,
              cents: reversed.cents,
            });
            seen = true;
          }
        }
        before = after;
        previous = current;
      }
    }
  }

  private select(
    terms: PaidTerm[],
    at: number,
    before: boolean,
  ): PaidTerm | undefined {
    let selected: PaidTerm | undefined;
    for (const term of terms) {
      if (
        (before
          ? term.start >= at || term.end < at
          : term.start > at || term.end <= at) ||
        (selected &&
          (term.start < selected.start ||
            (term.start === selected.start && term.id < selected.id)))
      ) {
        continue;
      }
      selected = term;
    }
    return selected;
  }

  private matches(term: PaidTerm): boolean {
    const { provider, plan, currency } = this.filters;
    return (
      (!provider || term.provider === provider) &&
      (!plan || term.plan === plan) &&
      (!currency || term.currency === currency)
    );
  }

  /** Every paid plan at this moment, by whether it will be charged again. */
  running(at: Date): {
    renewing: PaidTerm[];
    ending: PaidTerm[];
    paidOnce: PaidTerm[];
  } {
    const plans: ReturnType<RecurringRevenue["running"]> = {
      renewing: [],
      ending: [],
      paidOnce: [],
    };
    for (const terms of this.members.values()) {
      const term = this.select(terms, at.getTime(), true);
      if (!term || !this.matches(term)) {
        continue;
      }
      if (!term.autoRenews) {
        plans.paidOnce.push(term);
      } else if (canceledAt(term, at.getTime(), true)) {
        plans.ending.push(term);
      } else {
        plans.renewing.push(term);
      }
    }
    return plans;
  }

  /** The plans that make up the recurring revenue at this moment. */
  snapshot(at: Date): PaidTerm[] {
    return this.running(at).renewing;
  }

  churn(
    start: Date,
    end: Date,
  ): {
    base: number;
    left: number;
  } {
    const movements = this.window(start, end);
    const protective = new Set(
      movements
        .filter(({ kind }) => kind === "protective")
        .map(({ term }) => term.subscriptionId),
    );
    const paid = new Set(
      [
        ...this.snapshot(start).map(({ subscriptionId }) => subscriptionId),
        ...movements.flatMap(({ kind, term }) =>
          kind === "new" || kind === "reactivated" || kind === "transferIn"
            ? [term.subscriptionId]
            : [],
        ),
      ].filter((id) => !protective.has(id)),
    );
    const left = new Set(
      movements.flatMap(({ kind, term }) =>
        isCustomerExit(kind) && paid.has(term.subscriptionId)
          ? [term.subscriptionId]
          : [],
      ),
    );
    return {
      base: paid.size,
      left: left.size,
    };
  }

  retention(end: Date): {
    cohorts: { week: string; joined: number; retained: number | null }[];
    renewals: { days: number; due: number; scheduled: number }[];
  } {
    const asOf = end.getTime();
    const day = 86_400_000;
    // The first renewal falls on day 30 or 31. By then it is paid or not.
    const reviewAfter = 32 * day;
    const cohorts = new Map<
      string,
      { week: string; joined: number; retained: number | null }
    >();
    const running = this.running(end);
    const canceled = new Set(running.ending.map(({ id }) => id));
    const current = new Map(
      [...running.renewing, ...running.ending].map((term) => [
        term.subscriptionId,
        term,
      ]),
    );
    const due: number[] = [];
    const ending: number[] = [];
    for (const { term, at, kind } of this.movements) {
      if (kind !== "new" || at >= asOf) {
        continue;
      }
      const terms = this.members.get(term.subscriptionId) ?? [];
      const active = current.get(term.subscriptionId);
      if (active && active.id === term.id && term.coverageEnd >= asOf) {
        const days = (term.coverageEnd - asOf) / day;
        due.push(days);
        if (canceled.has(active.id)) {
          ending.push(days);
        }
      }
      if (at < asOf - 120 * day) {
        continue;
      }
      const anniversary = at + reviewAfter;
      if (
        terms.some(
          (paid) =>
            paid.loss === "protective" &&
            paid.end <= Math.min(anniversary, asOf),
        )
      ) {
        continue;
      }
      const date = new Date(at);
      const start = Date.UTC(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate() - ((date.getUTCDay() + 6) % 7),
      );
      const week = new Date(start).toISOString().slice(0, 10);
      let cohort = cohorts.get(week);
      if (!cohort) {
        cohort = { week, joined: 0, retained: 0 };
        cohorts.set(week, cohort);
      }
      cohort.joined += 1;
      if (anniversary >= asOf || cohort.retained === null) {
        cohort.retained = null;
      } else {
        const retained = this.select(terms, anniversary, false);
        if (
          retained &&
          this.matches(retained) &&
          retained.coverageEnd > anniversary &&
          !canceledAt(retained, anniversary, false)
        ) {
          cohort.retained += 1;
        }
      }
    }
    return {
      cohorts: [...cohorts.values()].toSorted((a, b) =>
        b.week.localeCompare(a.week),
      ),
      renewals: [7, 30].map((days) => ({
        days,
        due: due.filter((until) => until <= days).length,
        scheduled: ending.filter((until) => until <= days).length,
      })),
    };
  }

  window(start: Date, end: Date): Movement[] {
    return this.movements.filter(
      ({ at }) => at >= start.getTime() && at < end.getTime(),
    );
  }
}

export function recurringTotal(terms: readonly { cents: number }[]): number {
  return terms.reduce((sum, term) => sum + term.cents, 0);
}

/** The cancellation in force at this moment, seen just before or just after it. */
function canceledAt(
  term: PaidTerm,
  at: number,
  before: boolean,
): Cancellation | undefined {
  return term.cancellations.find((canceled) =>
    before
      ? canceled.at < at && (canceled.until === null || canceled.until >= at)
      : canceled.at <= at && (canceled.until === null || canceled.until > at),
  );
}

/** A plan whose paid time is over while the renewal is still being tried. */
export function renewalLate(term: PaidTerm, at: Date): boolean {
  return term.coverageEnd < at.getTime();
}
