/**
 * Revenue Report repository.
 *
 * Collections use payment transactions, succeeded refunds and verified processor
 * debits on their respective event dates. Subscription snapshots use the
 * payment attached to each subscription at the same cutoff as the MRR bridge.
 */

import "server-only";

import { type SQL, sql } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import type { BreakdownRow, Kpi } from "next-vibe/unified-ui/analytics/schema";
import {
  type AnalyticsWindow,
  fillBuckets,
  resolveAnalyticsWindow,
  serializeWindow,
  toDayKey,
  utcDay,
} from "next-vibe/unified-ui/analytics/window";
import { bucketSql } from "next-vibe/unified-ui/analytics/window-sql";
import type { QueryResultRow } from "pg";

import { BillingInterval, SubscriptionStatus } from "@/subscription/enum";
import { SUB_END_SQL } from "@/subscription/series-sql";

import {
  CheckoutMode,
  DisputeStatus,
  PaymentProvider,
  PaymentStatus,
  RefundStatus,
} from "../../enum";
import {
  collectedAmountSql,
  collectionUsdSql,
  paymentKindSql,
  REPORTABLE_PAYMENT_SQL,
  reportingPaymentUserSql,
  reportingUserSql,
  utcTs,
} from "../money-sql";
import {
  recentPaymentSchema,
  type RevenueReportRequestOutput,
  type RevenueReportResponseOutput,
} from "./definition";
import { RevenueKind } from "./enum";
import type { RevenueReportT } from "./i18n";

type NumLike = string | number | null;

const RECENT_LIMIT = 25;
const BREAKDOWN_LIMIT = 25;

function num(value: NumLike | undefined): number {
  return value === null || value === undefined ? 0 : Number(value);
}

function round(value: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function kpi(value: number, previous: number | null): Kpi {
  return {
    value: round(value),
    previous: previous === null ? null : round(previous),
  };
}

/** SQL kind label stored per payment row. */
const KIND_SQL: Record<string, string> = {
  [RevenueKind.PACK]: "pack",
  [RevenueKind.NEW_SUBSCRIPTION]: "newSubscription",
  [RevenueKind.RENEWAL]: "renewal",
};

const KIND_FROM_SQL: Record<
  string,
  RevenueReportResponseOutput["recentPayments"][number]["kind"]
> = {
  pack: RevenueKind.PACK,
  newSubscription: RevenueKind.NEW_SUBSCRIPTION,
  renewal: RevenueKind.RENEWAL,
};

export interface RevenueFilters {
  kind: RevenueReportRequestOutput["kind"];
  provider?: RevenueReportRequestOutput["provider"];
  currency?: RevenueReportRequestOutput["currency"];
  plan?: RevenueReportRequestOutput["plan"];
  includeInternal: boolean;
}

function internalUserFilter(column: string, includeInternal: boolean): SQL {
  return sql`AND ${reportingUserSql(column, includeInternal)}`;
}

/**
 * `WITH pa AS (...)`: every non-setup payment (any date) with kind, plan,
 * approx. USD amount and the payment filters applied.
 */
function paymentsCte(filters: RevenueFilters): SQL {
  const kindSql = KIND_SQL[filters.kind];
  return sql`
    WITH pa AS (
      SELECT * FROM (
        SELECT
          pt.id, pt.user_id,
          COALESCE(pt.user_id::text, 'deleted:' || pt.deleted_user_ref) AS payer_key,
          COALESCE(cash.amount, pt.amount::numeric) AS amount, pt.currency,
          pt.status, pt.provider, pt.mode, pt.created_at AS at,
          pt.provider_payment_intent_id AS intent,
          pt.provider_session_id AS checkout_id, pt.provider_invoice_id AS invoice_id,
          ${collectionUsdSql("COALESCE(cash.amount, pt.amount)", "pt.currency", "pt.provider", "pt.created_at")} AS usd,
          ${paymentKindSql("pt")} AS kind,
          COALESCE(NULLIF(pt.metadata->>'planId', ''), s.plan_id) AS plan,
          NULLIF(pt.metadata->>'productId', '') AS product,
          s.id AS sub_id,
          cash.amount > 0 AS paid
        FROM payment_transactions pt
        CROSS JOIN LATERAL (SELECT ${collectedAmountSql("pt")} AS amount) cash
        LEFT JOIN subscriptions s
          ON s.provider = pt.provider AND s.provider_subscription_id = pt.metadata->>'subscriptionId'
        WHERE ${REPORTABLE_PAYMENT_SQL} AND pt.mode <> ${CheckoutMode.SETUP}
          AND ${reportingPaymentUserSql(filters.includeInternal)}
          ${filters.provider ? sql`AND pt.provider = ${filters.provider}` : sql``}
          ${filters.currency ? sql`AND pt.currency = ${filters.currency}` : sql``}
      ) x
      WHERE TRUE
        ${kindSql ? sql`AND x.kind = ${kindSql}` : sql``}
        ${filters.plan ? sql`AND x.plan = ${filters.plan}` : sql``}
    )`;
}

/** Subscription rows matching the subscription-level filters. */
function subsFilter(filters: RevenueFilters): SQL {
  return sql`s.status NOT IN (${SubscriptionStatus.INCOMPLETE}, ${SubscriptionStatus.INCOMPLETE_EXPIRED})
    ${internalUserFilter("s.user_id", filters.includeInternal)}
    ${filters.provider ? sql`AND s.provider = ${filters.provider}` : sql``}
    ${filters.plan ? sql`AND s.plan_id = ${filters.plan}` : sql``}`;
}

/** When a subscription stopped counting (null = still running). */
const SUB_END = SUB_END_SQL;

function tz(date: Date): SQL {
  return sql`${date.toISOString()}::timestamptz`;
}

interface PaymentTotals {
  paying: number;
  renewals: number;
  firstPayments: number;
  packs: number;
  failed: number;
  disputes: number;
}

const refundCategory = sql`CASE
  WHEN pa.provider = ${PaymentProvider.NOWPAYMENTS} THEN 'customer'
  WHEN r.metadata->>'providerReason' = 'dispute_alert'
    OR (pa.provider = ${PaymentProvider.WHOP} AND r.metadata->>'issuerAlert' = 'true')
    THEN 'alert'
  WHEN r.metadata->>'source' = 'protective'
    OR r.metadata->>'issuerAlert' = 'true'
    OR r.metadata->>'providerReason' IN ('fraud', 'fraudulent')
    OR r.reason IN ('fraud', 'fraudulent')
    THEN 'protective'
  ELSE 'customer'
END`;

const processorMetrics = {
  gross: "gross",
  refunds: "refunds",
  alertRefunds: "alert_refunds",
  protectiveRefunds: "protective_refunds",
  customerCount: "customer_count",
  alertCount: "alert_count",
  protectiveCount: "protective_count",
  processingFees: "processing_fees",
  refundFees: "refund_fees",
  protectiveFees: "protective_fees",
  disputeFees: "dispute_fees",
  chargebacks: "chargebacks",
  chargebackCount: "chargeback_count",
  paymentCount: "payment_count",
} satisfies Record<string, string>;

type ProcessorMetric = keyof typeof processorMetrics;

type ProcessorCosts = Record<ProcessorMetric, number> & {
  provider: string;
  bucket: string | null;
};

function processorCostTotal(rows: ProcessorCosts[]): ProcessorCosts {
  const total: ProcessorCosts = {
    provider: "",
    bucket: null,
    gross: 0,
    refunds: 0,
    alertRefunds: 0,
    protectiveRefunds: 0,
    customerCount: 0,
    alertCount: 0,
    protectiveCount: 0,
    processingFees: 0,
    refundFees: 0,
    protectiveFees: 0,
    disputeFees: 0,
    chargebacks: 0,
    chargebackCount: 0,
    paymentCount: 0,
  };
  for (const row of rows) {
    for (const key of processorMetricKeys) {
      total[key] += row[key];
    }
  }
  return total;
}

const processorMetricKeys = Object.keys(processorMetrics).filter(
  (key): key is ProcessorMetric => Object.hasOwn(processorMetrics, key),
);

function afterProcessorCosts(row: ProcessorCosts): number {
  return (
    row.gross -
    row.refunds -
    row.processingFees -
    row.refundFees -
    row.disputeFees -
    row.chargebacks
  );
}

function disputeCosts(row: ProcessorCosts): number {
  return row.disputeFees + row.alertRefunds + row.chargebacks;
}

function toProcessorCost(
  row: ProcessorCosts,
): NonNullable<RevenueReportResponseOutput["processorCosts"]>[number] {
  return {
    provider: row.provider,
    grossUsd: round(row.gross),
    processingFeesUsd: round(row.processingFees),
    refundFeesUsd: round(row.refundFees),
    disputeFeesUsd: round(row.disputeFees),
    alertRefundsUsd: round(row.alertRefunds),
    alertRefundCount: row.alertCount,
    protectiveRefundsUsd: round(row.protectiveRefunds),
    protectiveRefundCount: row.protectiveCount,
    protectiveFeesUsd: round(row.protectiveFees),
    customerRefundCount: row.customerCount,
    chargebacksUsd: round(row.chargebacks),
    chargebackCount: row.chargebackCount,
    otherRefundsUsd: round(
      row.refunds - row.alertRefunds - row.protectiveRefunds,
    ),
    afterFeesUsd: round(afterProcessorCosts(row)),
  };
}

function evidenceUsd(column: "fee_minor" | "gross_minor"): SQL {
  return collectionUsdSql(
    `(e.${column}::numeric / 100)`,
    "e.currency",
    "e.provider",
    "e.source_date",
  );
}

const refundUsd = collectionUsdSql(
  "r.amount",
  "r.currency",
  "pa.provider",
  "r.created_at",
);

/** Dated cash movements shared by the period, charts, Today and the drilldown. */
function collectionEvents(
  filters: RevenueFilters,
  start: Date,
  end: Date,
): SQL {
  const from = utcTs(start);
  const to = utcTs(end);
  return sql`${paymentsCte(filters)},
    refunds AS (
      SELECT r.id, r.transaction_id, r.created_at AS at, r.amount, r.currency,
        pa.provider, pa.intent, ${refundUsd} AS usd,
        ${refundCategory} AS category
      FROM payment_refunds r JOIN pa ON pa.id = r.transaction_id
      WHERE r.status = ${RefundStatus.SUCCEEDED}
        AND r.created_at >= ${from} AND r.created_at < ${to}
    ), fee_evidence AS (
      SELECT e.id, p.id AS transaction_id, e.provider, e.source_date AS at, e.currency,
        CASE
          WHEN e.source_kind = 'refund' THEN 'refund_fee'
          WHEN e.source_kind = 'chargeback' THEN 'chargeback'
          WHEN e.provider = ${PaymentProvider.WHOP} AND e.gross_minor = e.fee_minor THEN 'dispute_fee'
          ELSE 'processing_fee'
        END AS category,
        (CASE WHEN e.source_kind = 'chargeback' THEN e.gross_minor ELSE e.fee_minor END)::numeric / 100 AS amount,
        CASE WHEN e.source_kind = 'chargeback' THEN ${evidenceUsd("gross_minor")}
          ELSE ${evidenceUsd("fee_minor")} END AS usd
      FROM payment_accounting_evidence e
      JOIN LATERAL (
        SELECT pa.id FROM pa WHERE pa.provider = e.provider AND (
          pa.intent = e.payment_intent_id OR pa.checkout_id = e.checkout_id OR pa.invoice_id = e.invoice_reference
        )
        ORDER BY (pa.intent = e.payment_intent_id) DESC NULLS LAST, pa.paid DESC, pa.at, pa.id LIMIT 1
      ) p ON true
      WHERE e.source_date >= ${from} AND e.source_date < ${to}
        AND e.provider <> ${PaymentProvider.NOWPAYMENTS}
        AND (e.source_kind IN ('fee', 'chargeback') OR (e.source_kind = 'refund' AND e.fee_minor IS NOT NULL))
    ), events AS (
      SELECT id, id AS transaction_id, provider, at, amount, currency, usd, 'gross' AS category
      FROM pa WHERE paid AND at >= ${from} AND at < ${to}
      UNION ALL
      SELECT id, transaction_id, provider, at, amount, currency, usd, category FROM refunds
      UNION ALL
      SELECT id, transaction_id, provider, at, amount, currency, usd, category FROM fee_evidence
      UNION ALL
      SELECT d.id, d.transaction_id, pa.provider, d.updated_at, d.amount, d.currency,
        ${collectionUsdSql("d.amount", "d.currency", "pa.provider", "d.updated_at")}, 'chargeback'
      FROM payment_disputes d JOIN pa ON pa.id = d.transaction_id
      WHERE d.status = ${DisputeStatus.LOST}
        AND pa.provider <> ${PaymentProvider.NOWPAYMENTS}
        AND d.reason IS DISTINCT FROM 'dispute_alert'
        AND d.updated_at >= ${from} AND d.updated_at < ${to}
        AND NOT EXISTS (
          SELECT 1 FROM payment_accounting_evidence e WHERE e.provider = pa.provider
            AND e.source_kind = 'chargeback' AND e.external_id = d.provider_dispute_id
        )
    )`;
}

/**
 * The most recent charge of the subscription at the cutoff. Rank before
 * applying refunds so a reversed renewal cannot revive an older payment.
 */
function subscriptionCharge(cutoff: SQL, filters: RevenueFilters): SQL {
  const at = sql`(${cutoff} AT TIME ZONE 'UTC')`;
  const termStart = sql`CASE WHEN pt.metadata #>> '{creditGrantPeriod,startMs}' ~ '^[0-9]{1,14}$'
    THEN to_timestamp((pt.metadata #>> '{creditGrantPeriod,startMs}')::bigint / 1000.0) AT TIME ZONE 'UTC'
  END`;
  const termEnd = sql`CASE WHEN pt.metadata #>> '{creditGrantPeriod,endMs}' ~ '^[0-9]{1,14}$'
    THEN to_timestamp((pt.metadata #>> '{creditGrantPeriod,endMs}')::bigint / 1000.0) AT TIME ZONE 'UTC'
  END`;
  const yearly = sql`COALESCE(
    (${termEnd}) - (${termStart}) > interval '6 months',
    s.billing_interval = ${BillingInterval.YEARLY} OR s.interval = 'year'
  )`;
  // The latest charge can only establish paid coverage for its own term.
  const coverageEnd = sql`COALESCE(
    ${termEnd},
    CASE WHEN abs(extract(epoch from (pt.created_at - (s.current_period_start AT TIME ZONE 'UTC')))) < 86400
      THEN s.current_period_end AT TIME ZONE 'UTC'
    END,
    pt.created_at + CASE WHEN ${yearly} THEN interval '1 year' ELSE interval '1 month' END
  )`;
  return sql`(
    SELECT
      CASE WHEN ${coverageEnd} < ${at}
        OR (${filters.currency ?? null}::text IS NOT NULL AND pt.currency <> ${filters.currency ?? null})
        OR COALESCE((
          SELECT sum(r.amount::numeric) FROM payment_refunds r
          WHERE r.transaction_id = pt.id AND r.currency = pt.currency
            AND r.status = ${RefundStatus.SUCCEEDED} AND r.created_at < ${at}
        ), 0) >= pt.amount::numeric
      OR (pt.status = ${PaymentStatus.REFUNDED} AND NOT EXISTS (
        SELECT 1 FROM payment_refunds r WHERE r.transaction_id = pt.id AND r.status = ${RefundStatus.SUCCEEDED}
      )) OR (pt.provider <> ${PaymentProvider.NOWPAYMENTS} AND (EXISTS (
        SELECT 1 FROM payment_disputes d
        WHERE d.transaction_id = pt.id AND d.status = ${DisputeStatus.LOST} AND d.updated_at < ${at}
      ) OR EXISTS (
        SELECT 1 FROM payment_accounting_evidence e WHERE e.provider = pt.provider
          AND e.payment_intent_id = pt.provider_payment_intent_id
          AND e.source_kind = 'chargeback' AND e.source_date < ${at}
      ))) THEN 0
      ELSE ${collectionUsdSql("pt.amount", "pt.currency", "pt.provider", "pt.created_at")}
        / CASE WHEN ${yearly} THEN 12 ELSE 1 END
      END AS mrr
    FROM payment_transactions pt
    WHERE pt.user_id = s.user_id AND pt.provider = s.provider AND ${REPORTABLE_PAYMENT_SQL}
      AND pt.status IN (${PaymentStatus.SUCCEEDED}, ${PaymentStatus.REFUNDED})
      AND ${filters.kind !== RevenueKind.PACK}
      AND pt.created_at < ${at}
      AND (pt.metadata->>'subscriptionId' = s.provider_subscription_id OR (
        pt.provider = ${PaymentProvider.NOWPAYMENTS} AND pt.provider_session_id = s.provider_subscription_id
      ) OR (
        -- Checkout activation stores one subscription per user. Preserve the
        -- preceding Whop term up to the point where its replacement started.
        pt.provider = ${PaymentProvider.WHOP}
        AND pt.metadata->>'subscriptionId' IS NOT NULL
        AND ${paymentKindSql("pt")} <> 'pack'
        AND (${termStart}) < ${at} AND (${termEnd}) >= ${at}
        AND ${at} <= s.current_period_start AT TIME ZONE 'UTC'
      ) OR (
        pt.metadata->>'subscriptionId' IS NULL
        AND ${paymentKindSql("pt")} <> 'pack'
        AND regexp_replace(pt.metadata->>'planId', '^app[.]api[.]subscription[.]', '') =
          regexp_replace(s.plan_id, '^app[.]api[.]subscription[.]', '')
        AND LEAST(
          abs(extract(epoch from (pt.created_at - (s.current_period_start AT TIME ZONE 'UTC')))),
          abs(extract(epoch from (pt.created_at - (s.created_at AT TIME ZONE 'UTC'))))
        ) < 86400
      ))
    ORDER BY pt.created_at DESC, pt.id DESC
    LIMIT 1
  )`;
}

function activeSubscription(cutoff: SQL): SQL {
  return sql`s.created_at < ${cutoff}
    AND (LEAST(${SUB_END}, s.cancel_at,
      CASE WHEN s.cancel_at_period_end THEN s.current_period_end END) IS NULL
      OR LEAST(${SUB_END}, s.cancel_at,
        CASE WHEN s.cancel_at_period_end THEN s.current_period_end END) >= ${cutoff})`;
}

interface SubTotals {
  active: number;
  created: number;
  churned: number;
}

export class RevenueReportRepository {
  static async getReport(
    data: RevenueReportRequestOutput,
    logger: EndpointLogger,
    t: RevenueReportT,
  ): Promise<ResponseType<RevenueReportResponseOutput>> {
    try {
      const now = new Date();
      const win = resolveAnalyticsWindow(
        data,
        now,
        data.range === AnalyticsRange.ALL_TIME
          ? await RevenueReportRepository.dataFloor(data.includeInternal)
          : null,
      );
      const filters = {
        kind: data.kind,
        provider: data.provider,
        currency: data.currency,
        plan: data.plan,
        includeInternal: data.includeInternal,
      };
      const [report, evidenceResult] = await Promise.all([
        RevenueReportRepository.build(win, filters, now),
        data.evidence &&
          RevenueReportRepository.readEvidence(
            win,
            filters,
            data.evidence,
            now,
          ),
      ]);
      return success({ ...report, evidenceResult });
    } catch (error) {
      logger.error("Failed to build revenue report", parseError(error));
      return fail({
        message: t("get.errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Earliest payment or subscription (bounds all-time windows). */
  static async dataFloor(includeInternal: boolean): Promise<Date | null> {
    const result = await db.execute<QueryResultRow & { first: string | null }>(
      sql`SELECT to_char(LEAST(
            (SELECT min(created_at) FROM payment_transactions pt WHERE ${REPORTABLE_PAYMENT_SQL} AND ${reportingPaymentUserSql(includeInternal)}),
            (SELECT min(created_at AT TIME ZONE 'UTC') FROM subscriptions s WHERE ${reportingUserSql("s.user_id", includeInternal)})
          ), 'YYYY-MM-DD') AS first`,
    );
    const first = result.rows[0]?.first;
    return first ? new Date(`${first}T00:00:00.000Z`) : null;
  }

  /** Lightweight landing projection using the same payment and refund filters as the detailed report. */
  static async headline(
    win: AnalyticsWindow,
    includeRefunds = false,
  ): Promise<{
    revenueUsd: Kpi;
    payingCustomers: Kpi;
    refundsUsd?: Kpi;
    netRevenueUsd?: Kpi;
    payingCustomersTrend: number[];
    revenueTrend: number[];
  }> {
    const filters = { kind: RevenueKind.ALL, includeInternal: false };
    const from = utcTs(win.from);
    const first = utcTs(win.previousFrom ?? win.from);
    const to = utcTs(win.to);
    const [rows, costs, previousCosts] = await Promise.all([
      db.execute<
        QueryResultRow & {
          current: boolean;
          total: boolean;
          byCustomerBucket: boolean;
          bucket: string | null;
          revenue: NumLike;
          payers: NumLike;
        }
      >(sql`${paymentsCte(filters)}, paid_window AS (
        SELECT at >= ${from} AS current, ${bucketSql(sql.raw("at"), win.bucket)} AS bucket,
          kind, provider, usd, payer_key FROM pa
        WHERE paid AND at >= ${first} AND at < ${to}
      )
      SELECT current, grouping(bucket) = 1 AS total, grouping(kind) = 1 AS "byCustomerBucket", bucket,
        sum(usd) AS revenue, count(DISTINCT payer_key) AS payers
      FROM paid_window
      GROUP BY GROUPING SETS ((current), (current, bucket), (current, bucket, kind, provider))`),
      includeRefunds
        ? RevenueReportRepository.processorCosts(filters, win.from, win.to)
        : [],
      includeRefunds && win.previousFrom && win.previousTo
        ? RevenueReportRepository.processorCosts(
            filters,
            win.previousFrom,
            win.previousTo,
          )
        : null,
    ]);
    const currentCosts = processorCostTotal(costs);
    const priorCosts = previousCosts && processorCostTotal(previousCosts);
    const current = rows.rows.find((row) => row.total && row.current);
    const previous = rows.rows.find((row) => row.total && !row.current);
    const trend = rows.rows.flatMap((row) =>
      row.current && row.bucket && !row.byCustomerBucket
        ? [{ bucket: row.bucket, value: num(row.revenue) }]
        : [],
    );
    return {
      revenueUsd: kpi(
        num(current?.revenue),
        win.previousFrom ? num(previous?.revenue) : null,
      ),
      payingCustomers: kpi(
        num(current?.payers),
        win.previousFrom ? num(previous?.payers) : null,
      ),
      ...(includeRefunds
        ? {
            refundsUsd: kpi(currentCosts.refunds, priorCosts?.refunds ?? null),
            netRevenueUsd: kpi(
              afterProcessorCosts(currentCosts),
              priorCosts ? afterProcessorCosts(priorCosts) : null,
            ),
          }
        : {}),
      payingCustomersTrend: fillBuckets(
        win.buckets,
        rows.rows.flatMap((row) =>
          row.current && row.bucket && row.byCustomerBucket
            ? [{ bucket: row.bucket, value: num(row.payers) }]
            : [],
        ),
      ),
      revenueTrend: fillBuckets(win.buckets, trend).map((value) =>
        round(value),
      ),
    };
  }

  private static async readEvidence(
    win: AnalyticsWindow,
    filters: RevenueFilters,
    evidence: NonNullable<RevenueReportRequestOutput["evidence"]>,
    now: Date,
  ): Promise<RevenueReportResponseOutput["evidenceResult"]> {
    const { metric, page = 1 } = evidence;
    const end = win.to < now ? win.to : now;
    const pageSize = 25;
    const {
      rows: [result],
    } = await db.execute<
      QueryResultRow & {
        page: number;
        total: number;
        rows: NonNullable<
          RevenueReportResponseOutput["evidenceResult"]
        >["rows"];
      }
    >(sql`${collectionEvents(filters, win.from, end)}, evidence_rows AS (
      SELECT id, transaction_id, provider, at, currency, category,
        CASE WHEN ${metric === "net"} AND category <> 'gross' THEN -amount ELSE amount END AS amount,
        CASE WHEN ${metric === "net"} AND category <> 'gross' THEN -usd ELSE usd END AS usd
      FROM events
      WHERE ${metric === "net"} OR (${metric === "gross"} AND category = 'gross')
        OR (${metric === "refunds"} AND category IN ('alert', 'protective', 'customer'))
        OR (${metric === "fees"} AND category IN ('processing_fee', 'refund_fee', 'dispute_fee'))
        OR (${metric === "alerts"} AND category = 'alert')
    ), counts AS (
      SELECT count(*)::int AS total,
        LEAST(${page}, GREATEST(1, (count(*)::int - 1) / ${pageSize} + 1))::int AS page
      FROM evidence_rows
    )
    SELECT total, page, coalesce((
      SELECT jsonb_agg(to_jsonb(evidence_page)) FROM (
        SELECT id, transaction_id AS "transactionId", provider, category,
          to_char(at, 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS at, amount, currency, usd
        FROM evidence_rows
        ORDER BY at DESC, id
        LIMIT ${pageSize} OFFSET (SELECT (page - 1) * ${pageSize} FROM counts)
      ) evidence_page
    ), '[]'::jsonb) AS rows FROM counts`);
    return result
      ? { ...result, pageSize }
      : { page: 1, total: 0, rows: [], pageSize };
  }

  static async paymentTotals(
    filters: RevenueFilters,
    start: Date,
    end: Date,
  ): Promise<PaymentTotals> {
    const cte = paymentsCte(filters);
    const result = await db.execute<
      QueryResultRow & {
        paying: NumLike;
        renewals: NumLike;
        first: NumLike;
        packs: NumLike;
        failed: NumLike;
        disputes: NumLike;
      }
    >(sql`${cte}
      SELECT
        (SELECT count(DISTINCT payer_key) FROM pa WHERE paid AND at >= ${utcTs(start)} AND at < ${utcTs(end)}) AS paying,
        (SELECT count(*) FROM pa WHERE paid AND kind = 'renewal' AND at >= ${utcTs(start)} AND at < ${utcTs(end)}) AS renewals,
        (SELECT count(*) FROM pa WHERE paid AND kind = 'newSubscription' AND at >= ${utcTs(start)} AND at < ${utcTs(end)}) AS first,
        (SELECT count(*) FROM pa WHERE paid AND kind = 'pack' AND at >= ${utcTs(start)} AND at < ${utcTs(end)}) AS packs,
        (SELECT count(*) FROM pa WHERE status = ${PaymentStatus.FAILED} AND at >= ${utcTs(start)} AND at < ${utcTs(end)}) AS failed,
        (SELECT count(*) FROM payment_disputes d JOIN pa ON pa.id = d.transaction_id
          WHERE pa.provider <> ${PaymentProvider.NOWPAYMENTS}
            AND d.status IN (${DisputeStatus.NEEDS_RESPONSE}, ${DisputeStatus.UNDER_REVIEW}) AND d.created_at >= ${utcTs(start)} AND d.created_at < ${utcTs(end)}) AS disputes`);
    const row = result.rows[0];
    return {
      paying: num(row?.paying),
      renewals: num(row?.renewals),
      firstPayments: num(row?.first),
      packs: num(row?.packs),
      failed: num(row?.failed),
      disputes: num(row?.disputes),
    };
  }

  /** Cash movements by provider, with optional time buckets for the chart. */
  static async processorCosts(
    filters: RevenueFilters,
    start: Date,
    end: Date,
    granularity?: AnalyticsWindow["bucket"],
  ): Promise<ProcessorCosts[]> {
    const bucket = granularity
      ? bucketSql(sql.raw("at"), granularity)
      : sql`NULL::text`;
    const result = await db.execute<
      QueryResultRow & {
        provider: string;
        bucket: string | null;
      } & Record<(typeof processorMetrics)[ProcessorMetric], NumLike>
    >(sql`
      ${collectionEvents(filters, start, end)}, movement AS (
        SELECT provider, at, category, usd, 0::numeric AS retained_fees FROM events
        UNION ALL
        SELECT r.provider, r.at, 'protective_fees', 0,
          sum(${evidenceUsd("fee_minor")})
        FROM refunds r
        JOIN payment_accounting_evidence e ON e.provider = r.provider AND e.payment_intent_id = r.intent
          AND e.source_kind = 'fee' AND e.source_date <= r.at
          AND (e.provider <> ${PaymentProvider.WHOP} OR e.gross_minor <> e.fee_minor)
        WHERE r.category = 'protective'
          AND NOT EXISTS (
            SELECT 1 FROM payment_refunds earlier
            WHERE earlier.transaction_id = r.transaction_id AND earlier.status = ${RefundStatus.SUCCEEDED}
              AND (earlier.created_at, earlier.id) < (r.at, r.id)
              AND (earlier.metadata->>'source' = 'protective' OR earlier.metadata->>'issuerAlert' = 'true'
                OR earlier.metadata->>'providerReason' IN ('fraud','fraudulent')
                OR earlier.reason IN ('fraud','fraudulent'))
          )
        GROUP BY r.id, r.provider, r.at
      )
      SELECT provider, ${bucket} AS bucket,
        sum(usd) FILTER (WHERE category = 'gross') AS gross,
        sum(usd) FILTER (WHERE category IN ('alert', 'protective', 'customer')) AS refunds,
        sum(usd) FILTER (WHERE category = 'alert') AS alert_refunds,
        sum(usd) FILTER (WHERE category = 'protective') AS protective_refunds,
        count(*) FILTER (WHERE category = 'customer') AS customer_count,
        count(*) FILTER (WHERE category = 'alert') AS alert_count,
        count(*) FILTER (WHERE category = 'protective') AS protective_count,
        sum(usd) FILTER (WHERE category = 'processing_fee') AS processing_fees,
        sum(usd) FILTER (WHERE category = 'refund_fee') AS refund_fees,
        sum(retained_fees) AS protective_fees,
        sum(usd) FILTER (WHERE category = 'dispute_fee') AS dispute_fees,
        sum(usd) FILTER (WHERE category = 'chargeback') AS chargebacks,
        count(*) FILTER (WHERE category = 'chargeback') AS chargeback_count,
        count(*) FILTER (WHERE category = 'gross') AS payment_count
      FROM movement GROUP BY provider, 2 ORDER BY sum(usd) FILTER (WHERE category = 'gross') DESC NULLS LAST`);
    return result.rows.map((row) => {
      const costs = processorCostTotal([]);
      costs.provider = row.provider;
      costs.bucket = row.bucket;
      for (const key of processorMetricKeys) {
        costs[key] = num(row[processorMetrics[key]]);
      }
      return costs;
    });
  }

  /** Active count at `at`, created/churned inside [start, at). */
  static async subscriptionTotals(
    filters: RevenueFilters,
    start: Date,
    at: Date,
  ): Promise<SubTotals> {
    const result = await db.execute<
      QueryResultRow & {
        active: NumLike;
        created: NumLike;
        churned: NumLike;
      }
    >(sql`
      SELECT
        count(*) FILTER (WHERE current_lp.mrr > 0) AS active,
        count(*) FILTER (WHERE s.created_at >= ${tz(start)} AND s.created_at < ${tz(at)}) AS created,
        count(*) FILTER (WHERE ${SUB_END} >= ${tz(start)} AND ${SUB_END} < ${tz(at)}) AS churned
      FROM subscriptions s
      LEFT JOIN LATERAL ${subscriptionCharge(tz(at), filters)} current_lp ON ${activeSubscription(tz(at))}
      WHERE ${subsFilter(filters)}`);
    const row = result.rows[0];
    return {
      active: num(row?.active),
      created: num(row?.created),
      churned: num(row?.churned),
    };
  }

  /** MRR movement bridge, cancellation reasons by lost MRR, and grace-period subscriptions. */
  static async subscriptionMovement(
    filters: RevenueFilters,
    start: Date,
    at: Date,
  ): Promise<{
    mrrBridge: NonNullable<RevenueReportResponseOutput["mrrBridge"]>;
    cancellationReasons: NonNullable<
      RevenueReportResponseOutput["cancellationReasons"]
    >;
    graceSubscriptions: number;
  }> {
    const [bridgeResult, reasonsResult, graceResult] = await Promise.all([
      db.execute<
        QueryResultRow & {
          openingMrr: NumLike;
          closingMrr: NumLike;
          newMrr: NumLike;
          newCount: NumLike;
          churnedMrr: NumLike;
          churnedCount: NumLike;
          expansionMrr: NumLike;
          expansionCount: NumLike;
          contractionMrr: NumLike;
          contractionCount: NumLike;
        }
      >(sql`
        WITH sub_states AS (
          SELECT
            s.id,
            (${activeSubscription(tz(start))} AND open_lp.mrr > 0) IS TRUE AS was_active,
            (${activeSubscription(tz(at))} AND close_lp.mrr > 0) IS TRUE AS is_active,
            COALESCE(open_lp.mrr, 0) AS open_mrr,
            COALESCE(close_lp.mrr, 0) AS close_mrr
          FROM subscriptions s
          LEFT JOIN LATERAL ${subscriptionCharge(tz(start), filters)} open_lp ON ${activeSubscription(tz(start))}
          LEFT JOIN LATERAL ${subscriptionCharge(tz(at), filters)} close_lp ON ${activeSubscription(tz(at))}
          WHERE ${subsFilter(filters)}
            AND (
              (${activeSubscription(tz(start))})
              OR (${activeSubscription(tz(at))})
            )
        )
        SELECT
          coalesce(sum(open_mrr) FILTER (WHERE was_active), 0) AS "openingMrr",
          coalesce(sum(close_mrr) FILTER (WHERE is_active), 0) AS "closingMrr",
          coalesce(sum(close_mrr) FILTER (WHERE NOT was_active AND is_active), 0) AS "newMrr",
          count(*) FILTER (WHERE NOT was_active AND is_active)::int AS "newCount",
          coalesce(sum(open_mrr) FILTER (WHERE was_active AND NOT is_active), 0) AS "churnedMrr",
          count(*) FILTER (WHERE was_active AND NOT is_active)::int AS "churnedCount",
          coalesce(sum(close_mrr - open_mrr) FILTER (WHERE was_active AND is_active AND close_mrr > open_mrr), 0) AS "expansionMrr",
          count(*) FILTER (WHERE was_active AND is_active AND close_mrr > open_mrr)::int AS "expansionCount",
          coalesce(sum(open_mrr - close_mrr) FILTER (WHERE was_active AND is_active AND open_mrr > close_mrr), 0) AS "contractionMrr",
          count(*) FILTER (WHERE was_active AND is_active AND open_mrr > close_mrr)::int AS "contractionCount"
        FROM sub_states`),
      db.execute<
        QueryResultRow & {
          reason: string;
          count: NumLike;
          lostMrr: NumLike;
        }
      >(sql`
        SELECT
          coalesce(nullif(btrim(s.cancellation_reason), ''), 'unspecified') AS reason,
          count(*)::int AS count,
          coalesce(sum(lp.mrr), 0) AS "lostMrr"
        FROM subscriptions s
        LEFT JOIN LATERAL ${subscriptionCharge(SUB_END, filters)} lp ON true
        WHERE ${subsFilter(filters)}
          AND ${SUB_END} >= ${tz(start)} AND ${SUB_END} < ${tz(at)}
        GROUP BY 1
        ORDER BY 3 DESC, 2 DESC, 1 ASC
        LIMIT 10`),
      db.execute<QueryResultRow & { count: NumLike }>(sql`
        SELECT count(*)::int AS count
        FROM subscriptions s
        WHERE ${subsFilter(filters)}
          AND s.payment_failed_at IS NOT NULL
          AND s.grace_period_ends_at IS NOT NULL
          AND s.grace_period_ends_at > now()
          AND (${SUB_END} IS NULL OR ${SUB_END} >= now())`),
    ]);

    const row = bridgeResult.rows[0];
    return {
      mrrBridge: {
        openingMrrUsd: round(num(row?.openingMrr)),
        newMrrUsd: round(num(row?.newMrr)),
        expansionMrrUsd: round(num(row?.expansionMrr)),
        contractionMrrUsd: round(num(row?.contractionMrr)),
        churnedMrrUsd: round(num(row?.churnedMrr)),
        closingMrrUsd: round(num(row?.closingMrr)),
        newCount: num(row?.newCount),
        expansionCount: num(row?.expansionCount),
        contractionCount: num(row?.contractionCount),
        churnedCount: num(row?.churnedCount),
      },
      cancellationReasons: reasonsResult.rows.map((r) => ({
        reason: r.reason,
        count: num(r.count),
        lostMrrUsd: round(num(r.lostMrr)),
      })),
      graceSubscriptions: num(graceResult.rows[0]?.count),
    };
  }

  /** Today so far (UTC) pace, separate from complete-day comparison windows. */
  static async todayPace(
    filters: RevenueFilters,
    now: Date = new Date(),
  ): Promise<NonNullable<RevenueReportResponseOutput["todayPace"]>> {
    const start = utcDay(now);
    const providers = await RevenueReportRepository.processorCosts(
      filters,
      start,
      now,
    );
    const total = processorCostTotal(providers);
    return {
      day: toDayKey(start),
      asOfUtc: now.toISOString().slice(11, 16),
      grossUsd: round(total.gross),
      refundsUsd: round(total.refunds),
      netUsd: round(afterProcessorCosts(total)),
      paymentCount: total.paymentCount,
      processorTotal: toProcessorCost(total),
      processorCosts: providers.map(toProcessorCost),
    };
  }

  /** Active subscriptions and MRR at the end of every bucket (capped at now). */
  static async subscriptionTrend(
    win: AnalyticsWindow,
    filters: RevenueFilters,
    now = new Date(),
  ): Promise<{ active: number[]; mrr: number[]; churn30: number[] }> {
    if (win.buckets.length === 0) {
      return { active: [], mrr: [], churn30: [] };
    }
    const ends = win.buckets.map((bucket, index) => {
      const next = win.buckets[index + 1];
      const end = next ? new Date(`${next}T00:00:00.000Z`) : win.to;
      return sql`(${bucket}::text, ${new Date(Math.min(end.getTime(), now.getTime())).toISOString()}::timestamptz)`;
    });
    const result = await db.execute<
      QueryResultRow & {
        bucket: string;
        active: NumLike;
        mrr: NumLike;
        churned30: NumLike;
        active30: NumLike;
      }
    >(sql`
      SELECT v.bucket,
        count(s.id) FILTER (WHERE lp.mrr > 0) AS active,
        count(s.id) FILTER (WHERE ${SUB_END} >= v.e - interval '30 days' AND ${SUB_END} < v.e) AS churned30,
        count(s.id) FILTER (WHERE s.created_at < v.e - interval '30 days'
          AND (${SUB_END} IS NULL OR ${SUB_END} >= v.e - interval '30 days')) AS active30,
        sum(lp.mrr) FILTER (WHERE ${activeSubscription(sql`v.e`)}) AS mrr
      FROM (VALUES ${sql.join(ends, sql`, `)}) AS v(bucket, e)
      LEFT JOIN subscriptions s
        ON ${subsFilter(filters)}
        AND s.created_at < v.e
        AND (${SUB_END} IS NULL OR ${SUB_END} >= v.e - interval '30 days')
      LEFT JOIN LATERAL ${subscriptionCharge(sql`v.e`, filters)} lp ON ${activeSubscription(sql`v.e`)}
      GROUP BY v.bucket`);
    const rows = result.rows;
    return {
      active: fillBuckets(
        win.buckets,
        rows.map((r) => ({ bucket: r.bucket, value: num(r.active) })),
      ),
      mrr: fillBuckets(
        win.buckets,
        rows.map((r) => ({ bucket: r.bucket, value: round(num(r.mrr)) })),
      ),
      churn30: fillBuckets(
        win.buckets,
        rows.map((r) => ({
          bucket: r.bucket,
          value:
            num(r.active30) > 0
              ? round(num(r.churned30) / num(r.active30), 4)
              : 0,
        })),
      ),
    };
  }

  static async build(
    win: AnalyticsWindow,
    filters: RevenueFilters,
    now = new Date(),
  ): Promise<RevenueReportResponseOutput> {
    const cte = paymentsCte(filters);
    const from = utcTs(win.from);
    const bucket = bucketSql(sql.raw("at"), win.bucket);
    const subBucketCreated = bucketSql(sql.raw("s.created_at"), win.bucket);
    const subBucketEnded = bucketSql(SUB_END, win.bucket);
    const cutoff = new Date(Math.min(win.to.getTime(), now.getTime()));
    const to = utcTs(cutoff);
    const prevFrom = win.previousFrom;
    const prevTo = win.previousTo;

    type BreakdownSqlRow = QueryResultRow & {
      key: string | null;
      usd: NumLike;
      amount: NumLike;
      payments: NumLike;
      customers: NumLike;
      failed: NumLike;
      refunds: NumLike;
    };
    const breakdown = (dimension: string): SQL => sql`${cte},
      d AS (SELECT pa.*, ${sql.raw(dimension)} AS dim FROM pa)
      SELECT d.dim AS key,
        sum(d.usd) FILTER (WHERE d.paid AND d.at >= ${from} AND d.at < ${to}) AS usd,
        sum(d.amount) FILTER (WHERE d.paid AND d.at >= ${from} AND d.at < ${to}) AS amount,
        count(*) FILTER (WHERE d.paid AND d.at >= ${from} AND d.at < ${to}) AS payments,
        count(DISTINCT d.payer_key) FILTER (WHERE d.paid AND d.at >= ${from} AND d.at < ${to}) AS customers,
        count(*) FILTER (WHERE d.status = ${PaymentStatus.FAILED} AND d.at >= ${from} AND d.at < ${to}) AS failed,
        sum(r.refund) AS refunds
      FROM d
      LEFT JOIN LATERAL (
        SELECT sum(${collectionUsdSql("pr.amount", "pr.currency", "d.provider", "pr.created_at")}) AS refund
        FROM payment_refunds pr
        WHERE pr.transaction_id = d.id
          AND pr.status = ${RefundStatus.SUCCEEDED}
          AND pr.created_at >= ${from} AND pr.created_at < ${to}
      ) r ON true
      WHERE (d.at >= ${from} AND d.at < ${to}) OR r.refund IS NOT NULL
      GROUP BY d.dim
      ORDER BY 2 DESC NULLS LAST
      LIMIT ${BREAKDOWN_LIMIT}`;

    const [
      current,
      previous,
      subsNow,
      subsPrev,
      movement,
      todayPace,
      series,
      subSeries,
      byPlan,
      byCurrency,
      byProcessor,
      recent,
      trend,
      costs,
      prevCosts,
      priorMrr,
    ] = await Promise.all([
      RevenueReportRepository.paymentTotals(filters, win.from, cutoff),
      prevFrom && prevTo
        ? RevenueReportRepository.paymentTotals(filters, prevFrom, prevTo)
        : Promise.resolve(null),
      RevenueReportRepository.subscriptionTotals(filters, win.from, cutoff),
      prevFrom && prevTo
        ? RevenueReportRepository.subscriptionTotals(filters, prevFrom, prevTo)
        : Promise.resolve(null),
      RevenueReportRepository.subscriptionMovement(filters, win.from, cutoff),
      RevenueReportRepository.todayPace(filters, now),
      db.execute<
        QueryResultRow & {
          bucket: string;
          kind: string;
          provider: string;
          usd: NumLike;
        }
      >(sql`${cte}
        SELECT ${bucket} AS bucket, kind, provider, sum(usd) AS usd
        FROM pa WHERE paid AND at >= ${from} AND at < ${to}
        GROUP BY 1, 2, 3`),
      db.execute<
        QueryResultRow & { bucket: string; created: NumLike; churned: NumLike }
      >(sql`
        SELECT bucket, sum(created) AS created, sum(churned) AS churned FROM (
          SELECT ${subBucketCreated} AS bucket, 1 AS created, 0 AS churned
          FROM subscriptions s
          WHERE ${subsFilter(filters)} AND s.created_at >= ${tz(win.from)} AND s.created_at < ${tz(win.to)}
          UNION ALL
          SELECT ${subBucketEnded}, 0, 1
          FROM subscriptions s
          WHERE ${subsFilter(filters)} AND ${SUB_END} >= ${tz(win.from)} AND ${SUB_END} < ${tz(win.to)}
        ) x GROUP BY 1`),
      db.execute<BreakdownSqlRow>(breakdown("COALESCE(plan, product, kind)")),
      db.execute<BreakdownSqlRow>(breakdown("currency")),
      db.execute<BreakdownSqlRow>(breakdown("provider")),
      db.execute<
        QueryResultRow & {
          id: string;
          user_id: string | null;
          email: string | null;
          amount: NumLike;
          currency: string;
          usd: NumLike;
          status: string;
          provider: string;
          mode: string;
          kind: string;
          plan: string | null;
          sub_id: string | null;
          at: string;
        }
      >(sql`${cte}
        SELECT pa.id::text AS id, pa.user_id::text AS user_id, u.email,
          pa.amount, pa.currency, pa.usd, pa.status, pa.provider, pa.mode,
          pa.kind, COALESCE(pa.plan, pa.product) AS plan, pa.sub_id::text AS sub_id,
          to_char(pa.at, 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS at
        FROM pa LEFT JOIN users u ON u.id = pa.user_id
        WHERE pa.at >= ${from} AND pa.at < ${to}
        ORDER BY pa.at DESC
        LIMIT ${RECENT_LIMIT}`),
      RevenueReportRepository.subscriptionTrend(win, filters, now),
      RevenueReportRepository.processorCosts(
        filters,
        win.from,
        cutoff,
        win.bucket,
      ),
      prevFrom && prevTo
        ? RevenueReportRepository.processorCosts(filters, prevFrom, prevTo)
        : Promise.resolve(null),
      prevTo && prevTo.getTime() !== win.from.getTime()
        ? RevenueReportRepository.subscriptionMovement(
            filters,
            prevFrom ?? prevTo,
            prevTo,
          )
        : null,
    ]);
    const providerCosts = (rows: ProcessorCosts[]): ProcessorCosts[] =>
      [...new Set(rows.map((row) => row.provider))].map((provider) => ({
        ...processorCostTotal(rows.filter((row) => row.provider === provider)),
        provider,
      }));
    const costTotal = processorCostTotal(costs);
    const prevCostTotal = prevCosts ? processorCostTotal(prevCosts) : null;

    const seriesFor = (column: "kind" | "provider", key: string): number[] =>
      fillBuckets(
        win.buckets,
        series.rows
          .filter((r) => r[column] === key)
          .map((r) => ({ bucket: r.bucket, value: num(r.usd) })),
      );

    const collectionSeries = (
      getAmount: (row: ProcessorCosts) => number,
    ): number[] =>
      fillBuckets(
        win.buckets,
        costs.flatMap((row) =>
          row.bucket ? [{ bucket: row.bucket, value: getAmount(row) }] : [],
        ),
      );

    const toBreakdown = (
      rows: BreakdownSqlRow[],
      withAmount: boolean,
    ): BreakdownRow[] =>
      rows.map((r) => ({
        key: r.key,
        metrics: {
          revenueUsd: round(num(r.usd)),
          ...(withAmount ? { amount: round(num(r.amount)) } : {}),
          payments: num(r.payments),
          customers: num(r.customers),
          failed: num(r.failed),
          refundsUsd: round(num(r.refunds)),
        },
      }));

    const recentPayments = recent.rows.flatMap((r) => {
      const parsed = recentPaymentSchema.safeParse({
        id: r.id,
        userId: r.user_id,
        email: r.email,
        amount: round(num(r.amount)),
        currency: r.currency,
        usd: round(num(r.usd)),
        status: r.status,
        provider: r.provider,
        mode: r.mode,
        kind: KIND_FROM_SQL[r.kind] ?? RevenueKind.PACK,
        plan: r.plan,
        subscriptionId: r.sub_id,
        createdAt: r.at,
      });
      return parsed.success ? [parsed.data] : [];
    });

    const providers = filters.provider
      ? [filters.provider]
      : [
          ...new Set<string>([
            PaymentProvider.STRIPE,
            PaymentProvider.NOWPAYMENTS,
            PaymentProvider.WHOP,
            ...series.rows.map((r) => r.provider),
          ]),
        ];

    return {
      window: serializeWindow(win),
      appliedFilters: {
        kind: filters.kind,
        provider: filters.provider ?? null,
        currency: filters.currency ?? null,
        plan: filters.plan ?? null,
        includeInternal: filters.includeInternal,
      },
      kpis: {
        grossRevenueUsd: kpi(costTotal.gross, prevCostTotal?.gross ?? null),
        netRevenueUsd: kpi(
          afterProcessorCosts(costTotal),
          prevCostTotal ? afterProcessorCosts(prevCostTotal) : null,
        ),
        refundsUsd: kpi(costTotal.refunds, prevCostTotal?.refunds ?? null),
        mrrUsd: kpi(
          movement.mrrBridge.closingMrrUsd,
          prevTo
            ? (priorMrr?.mrrBridge.closingMrrUsd ??
                movement.mrrBridge.openingMrrUsd)
            : null,
        ),
        payingCustomers: kpi(current.paying, previous?.paying ?? null),
        activeSubscriptions: kpi(subsNow.active, subsPrev?.active ?? null),
        newSubscriptions: kpi(subsNow.created, subsPrev?.created ?? null),
        churnedSubscriptions: kpi(subsNow.churned, subsPrev?.churned ?? null),
        renewals: kpi(current.renewals, previous?.renewals ?? null),
        firstPayments: kpi(
          current.firstPayments,
          previous?.firstPayments ?? null,
        ),
        packPurchases: kpi(current.packs, previous?.packs ?? null),
        disputes: kpi(current.disputes, previous?.disputes ?? null),
        failedPayments: kpi(current.failed, previous?.failed ?? null),
        processingFeesUsd: kpi(
          costTotal.processingFees,
          prevCostTotal?.processingFees ?? null,
        ),
        disputeCostsUsd: kpi(
          disputeCosts(costTotal),
          prevCostTotal ? disputeCosts(prevCostTotal) : null,
        ),
        afterFeesUsd: kpi(
          afterProcessorCosts(costTotal),
          prevCostTotal ? afterProcessorCosts(prevCostTotal) : null,
        ),
      },
      processorCosts: providerCosts(costs).map(toProcessorCost),
      processorTotal: toProcessorCost(costTotal),
      previousProcessorTotal: prevCostTotal
        ? toProcessorCost(prevCostTotal)
        : undefined,
      previousProcessorCosts: prevCosts
        ? providerCosts(prevCosts).map(toProcessorCost)
        : undefined,
      collectionsTrend: {
        buckets: win.buckets,
        series: [
          {
            key: "grossRevenueUsd",
            values: collectionSeries((row) => row.gross),
          },
          {
            key: "refundsUsd",
            values: collectionSeries((row) => row.refunds),
          },
          {
            key: "netRevenueUsd",
            values: collectionSeries(afterProcessorCosts),
          },
        ],
      },
      revenueByKind: {
        buckets: win.buckets,
        series: (KIND_SQL[filters.kind]
          ? [KIND_SQL[filters.kind] ?? ""]
          : ["pack", "newSubscription", "renewal"]
        ).map((key) => ({
          key,
          values: seriesFor("kind", key),
        })),
      },
      revenueByProcessor: {
        buckets: win.buckets,
        series: providers.map((key) => ({
          key,
          values: seriesFor("provider", key),
        })),
      },
      subscriptionFlow: {
        buckets: win.buckets,
        series: [
          {
            key: "new",
            values: fillBuckets(
              win.buckets,
              subSeries.rows.map((r) => ({
                bucket: r.bucket,
                value: num(r.created),
              })),
            ),
          },
          {
            key: "churned",
            values: fillBuckets(
              win.buckets,
              subSeries.rows.map((r) => ({
                bucket: r.bucket,
                value: num(r.churned),
              })),
            ),
          },
        ],
      },
      mrrTrend: {
        buckets: win.buckets,
        series: [
          { key: "mrrUsd", values: trend.mrr },
          { key: "activeSubscriptions", values: trend.active },
          { key: "churnRate", values: trend.churn30 },
        ],
      },
      byPlan: toBreakdown(byPlan.rows, false),
      byCurrency: toBreakdown(byCurrency.rows, true),
      byProcessor: toBreakdown(byProcessor.rows, false),
      recentPayments,
      fxRates: byCurrency.rows.flatMap(({ key, amount, usd }) =>
        key && key !== "USD" && num(amount) > 0 && usd !== null
          ? [{ currency: key, usdRate: round(num(usd) / num(amount), 4) }]
          : [],
      ),
      todayPace,
      mrrBridge: movement.mrrBridge,
      cancellationReasons: movement.cancellationReasons,
      graceSubscriptions: movement.graceSubscriptions,
    };
  }
}
