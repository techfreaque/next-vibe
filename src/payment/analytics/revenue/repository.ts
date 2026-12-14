/**
 * Revenue Report repository.
 *
 * Definitions (the widget hints repeat them):
 * - Paid payment: payment_transactions with status SUCCEEDED or REFUNDED (a
 *   refunded payment was collected first; the refund is subtracted in net).
 * - Kind: metadata.type (credit_pack / subscription / subscription_renewal),
 *   checkout mode as fallback (paymentKindSql in money-sql.ts).
 * - Gross = paid amounts; net = gross minus succeeded refunds dated in the win.
 * - All money is approx. USD at static FX rates (money-sql.ts).
 * - Processor costs come from the verified accounting evidence
 *   (payment_accounting_evidence, captured from signed provider events and
 *   corroborated against the provider ledger), matched to the filtered
 *   payments by provider payment id and dated on the provider posting day:
 *   processing fees = sale-time fee lines; dispute fees = issuer alert and
 *   dispute fee lines charged after the sale (their own ledger lines, stored
 *   with gross = fee, see whopPostSaleFeeEvidence); chargebacks = lost
 *   disputes; alert refunds = refunds the provider made on an issuer alert
 *   (Whop dispute protection). After fees = gross - refunds - fees - chargebacks.
 * - Active subscription at T: created before T, not incomplete, and not ended
 *   (ended_at, or canceled_at for canceled rows) before T.
 * - MRR at T: active subscriptions priced by the user's latest paid
 *   subscription payment before T, yearly plans divided by 12.
 * - Churned: subscriptions that ended inside the win.
 * - Subscription KPIs follow the provider/plan filters only (kind and currency
 *   describe payments, not subscriptions).
 * - Admin (internal) accounts are excluded unless includeInternal is set.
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
  PaymentProvider,
  PaymentStatus,
  RefundStatus,
} from "../../enum";
import {
  paymentKindSql,
  REPORTABLE_PAYMENT_SQL,
  reportingUserSql,
  REVENUE_FX_RATES,
  usdSql,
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
          pt.id, pt.user_id, pt.amount::numeric AS amount, pt.currency,
          pt.status, pt.provider, pt.mode, pt.created_at AS at,
          pt.provider_payment_intent_id AS intent,
          ${usdSql("pt.amount", "pt.currency")} AS usd,
          ${paymentKindSql("pt")} AS kind,
          COALESCE(NULLIF(pt.metadata->>'planId', ''), s.plan_id) AS plan,
          NULLIF(pt.metadata->>'productId', '') AS product,
          s.id AS sub_id,
          pt.status IN (${PaymentStatus.SUCCEEDED}, ${PaymentStatus.REFUNDED}) AS paid
        FROM payment_transactions pt
        LEFT JOIN subscriptions s
          ON s.provider_subscription_id = pt.metadata->>'subscriptionId'
        WHERE ${REPORTABLE_PAYMENT_SQL} AND pt.mode <> ${CheckoutMode.SETUP}
          ${internalUserFilter("pt.user_id", filters.includeInternal)}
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
  gross: number;
  paying: number;
  renewals: number;
  firstPayments: number;
  packs: number;
  failed: number;
  refunds: number;
  disputes: number;
}

function net(p: PaymentTotals): number {
  return p.gross - p.refunds;
}

/** Refunds the provider issued on a card issuer's alert (dispute protection). */
const ALERT_REFUND_SQL = sql.raw(
  `(r.metadata->>'issuerAlert' = 'true' OR r.metadata->>'providerReason' = 'dispute_alert')`,
);

export interface ProcessorCosts {
  provider: string;
  gross: number;
  refunds: number;
  alertRefunds: number;
  processingFees: number;
  disputeFees: number;
  chargebacks: number;
}

export function processorCostTotal(rows: ProcessorCosts[]): ProcessorCosts {
  return rows.reduce<ProcessorCosts>(
    (sum, row) => ({
      provider: sum.provider,
      gross: sum.gross + row.gross,
      refunds: sum.refunds + row.refunds,
      alertRefunds: sum.alertRefunds + row.alertRefunds,
      processingFees: sum.processingFees + row.processingFees,
      disputeFees: sum.disputeFees + row.disputeFees,
      chargebacks: sum.chargebacks + row.chargebacks,
    }),
    {
      provider: "",
      gross: 0,
      refunds: 0,
      alertRefunds: 0,
      processingFees: 0,
      disputeFees: 0,
      chargebacks: 0,
    },
  );
}

/** Gross minus refunds, processor fees, dispute fees and lost chargebacks. */
export function afterProcessorCosts(row: ProcessorCosts): number {
  return (
    row.gross -
    row.refunds -
    row.processingFees -
    row.disputeFees -
    row.chargebacks
  );
}

/** Dispute and alert fees, alert refunds and lost chargebacks. */
function disputeCosts(row: ProcessorCosts): number {
  return row.disputeFees + row.alertRefunds + row.chargebacks;
}

/** Fee or chargeback evidence (minor units) of the filtered payments as approx. USD. */
function evidenceUsd(column: "fee_minor" | "gross_minor"): SQL {
  return usdSql(`(e.${column}::numeric / 100)`, "e.currency");
}

interface SubTotals {
  active: number;
  mrr: number;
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
      const win = resolveAnalyticsWindow(
        data,
        new Date(),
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
        RevenueReportRepository.build(win, filters),
        data.evidence &&
          RevenueReportRepository.readEvidence(win, filters, data.evidence),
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
            (SELECT min(created_at) FROM payment_transactions pt WHERE ${REPORTABLE_PAYMENT_SQL} AND ${reportingUserSql("pt.user_id", includeInternal)}),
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
    const cte = paymentsCte({ kind: RevenueKind.ALL, includeInternal: false });
    const from = utcTs(win.from);
    const first = utcTs(win.previousFrom ?? win.from);
    const to = utcTs(win.to);
    const rows = await db.execute<
      QueryResultRow & {
        current: boolean;
        total: boolean;
        refunds: NumLike;
        byCustomerBucket: boolean;
        bucket: string | null;
        revenue: NumLike;
        payers: NumLike;
      }
    >(sql`${cte}, paid_window AS (
      SELECT at >= ${from} AS current, ${bucketSql(sql.raw("at"), win.bucket)} AS bucket,
        kind, provider, usd, user_id FROM pa
      WHERE paid AND at >= ${first} AND at < ${to}
    ), grouped AS (
    SELECT current, grouping(bucket) = 1 AS total, grouping(kind) = 1 AS "byCustomerBucket", bucket,
      sum(usd) AS revenue, count(DISTINCT user_id) AS payers
    FROM paid_window
    GROUP BY GROUPING SETS ((current), (current, bucket), (current, bucket, kind, provider)))
    ${
      includeRefunds
        ? sql`, refunded AS (
      SELECT r.created_at >= ${from} AS current, sum(${usdSql("r.amount", "r.currency")}) AS refunds
      FROM payment_refunds r JOIN pa ON pa.id=r.transaction_id
      WHERE r.status=${RefundStatus.SUCCEEDED} AND r.created_at>=${first} AND r.created_at<${to}
      GROUP BY 1)
      SELECT grouped.*, null::numeric AS refunds FROM grouped WHERE NOT total
      UNION ALL
      SELECT current, true AS total, true AS "byCustomerBucket", null AS bucket,
        grouped.revenue, grouped.payers, refunded.refunds
      FROM (SELECT * FROM grouped WHERE total) grouped FULL JOIN refunded USING (current)`
        : sql`SELECT grouped.*, null::numeric AS refunds FROM grouped`
    }`);
    const current = rows.rows.find((row) => row.total && row.current);
    const previous = rows.rows.find((row) => row.total && !row.current);
    // The full report rounds the processor/kind buckets before combining them.
    const trend = rows.rows.flatMap((row) =>
      row.current && row.bucket && !row.byCustomerBucket
        ? [{ bucket: row.bucket, value: round(num(row.revenue)) }]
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
            refundsUsd: kpi(
              num(current?.refunds),
              win.previousFrom ? num(previous?.refunds) : null,
            ),
            netRevenueUsd: kpi(
              num(current?.revenue) - num(current?.refunds),
              win.previousFrom
                ? num(previous?.revenue) - num(previous?.refunds)
                : null,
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
  ): Promise<RevenueReportResponseOutput["evidenceResult"]> {
    const { metric, page = 1 } = evidence;
    const pageSize = 25;
    const from = utcTs(win.from);
    const to = utcTs(win.to);
    const refundSign = metric === "net" ? -1 : 1;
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
    >(sql`${paymentsCte(filters)}, evidence_rows AS (
      SELECT id, id AS transaction_id, provider, at, amount, currency, usd
      FROM pa WHERE ${metric !== "refunds"} AND paid AND at >= ${from} AND at < ${to}
      UNION ALL
      SELECT r.id, r.transaction_id, pa.provider, r.created_at, ${refundSign} * r.amount::numeric, r.currency,
        ${refundSign} * ${usdSql("r.amount", "r.currency")}
      FROM payment_refunds r JOIN pa ON pa.id = r.transaction_id
      WHERE ${metric !== "gross"} AND r.status = ${RefundStatus.SUCCEEDED}
        AND r.created_at >= ${from} AND r.created_at < ${to}
    ), counts AS (
      SELECT count(*)::int AS total,
        LEAST(${page}, GREATEST(1, (count(*)::int - 1) / ${pageSize} + 1))::int AS page
      FROM evidence_rows
    )
    SELECT total, page, coalesce((
      SELECT jsonb_agg(to_jsonb(evidence_page)) FROM (
        SELECT id, transaction_id AS "transactionId", provider,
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
        gross: NumLike;
        paying: NumLike;
        renewals: NumLike;
        first: NumLike;
        packs: NumLike;
        failed: NumLike;
        refunds: NumLike;
        disputes: NumLike;
      }
    >(sql`${cte}
      SELECT
        (SELECT sum(usd) FROM pa WHERE paid AND at >= ${utcTs(start)} AND at < ${utcTs(end)}) AS gross,
        (SELECT count(DISTINCT user_id) FROM pa WHERE paid AND at >= ${utcTs(start)} AND at < ${utcTs(end)}) AS paying,
        (SELECT count(*) FROM pa WHERE paid AND kind = 'renewal' AND at >= ${utcTs(start)} AND at < ${utcTs(end)}) AS renewals,
        (SELECT count(*) FROM pa WHERE paid AND kind = 'newSubscription' AND at >= ${utcTs(start)} AND at < ${utcTs(end)}) AS first,
        (SELECT count(*) FROM pa WHERE paid AND kind = 'pack' AND at >= ${utcTs(start)} AND at < ${utcTs(end)}) AS packs,
        (SELECT count(*) FROM pa WHERE status = ${PaymentStatus.FAILED} AND at >= ${utcTs(start)} AND at < ${utcTs(end)}) AS failed,
        (SELECT sum(${usdSql("r.amount", "r.currency")}) FROM payment_refunds r JOIN pa ON pa.id = r.transaction_id
          WHERE r.status = ${RefundStatus.SUCCEEDED} AND r.created_at >= ${utcTs(start)} AND r.created_at < ${utcTs(end)}) AS refunds,
        (SELECT count(*) FROM payment_disputes d JOIN pa ON pa.id = d.transaction_id
          WHERE d.created_at >= ${utcTs(start)} AND d.created_at < ${utcTs(end)}) AS disputes`);
    const row = result.rows[0];
    return {
      gross: num(row?.gross),
      paying: num(row?.paying),
      renewals: num(row?.renewals),
      firstPayments: num(row?.first),
      packs: num(row?.packs),
      failed: num(row?.failed),
      refunds: num(row?.refunds),
      disputes: num(row?.disputes),
    };
  }

  /**
   * Per processor: gross, refunds (alert refunds split out), processing fees,
   * dispute and alert fees and lost chargebacks dated inside [start, end).
   */
  static async processorCosts(
    filters: RevenueFilters,
    start: Date,
    end: Date,
  ): Promise<ProcessorCosts[]> {
    const cte = paymentsCte(filters);
    const from = utcTs(start);
    const to = utcTs(end);
    const result = await db.execute<
      QueryResultRow & {
        provider: string;
        gross: NumLike;
        refunds: NumLike;
        alert_refunds: NumLike;
        processing_fees: NumLike;
        dispute_fees: NumLike;
        chargebacks: NumLike;
      }
    >(sql`${cte},
      ev AS (
        SELECT e.provider, e.source_kind, e.gross_minor, e.fee_minor,
          ${evidenceUsd("fee_minor")} AS fee_usd,
          ${evidenceUsd("gross_minor")} AS gross_usd
        FROM payment_accounting_evidence e
        WHERE e.source_kind IN ('fee', 'chargeback')
          AND e.source_date >= ${from} AND e.source_date < ${to}
          AND EXISTS (SELECT 1 FROM pa WHERE pa.provider = e.provider AND pa.intent = e.payment_intent_id)
      ),
      x AS (
        SELECT provider, usd AS gross, 0 AS refunds, 0 AS alert_refunds, 0 AS processing_fees, 0 AS dispute_fees, 0 AS chargebacks
        FROM pa WHERE paid AND at >= ${from} AND at < ${to}
        UNION ALL
        SELECT pa.provider, 0, ${usdSql("r.amount", "r.currency")},
          CASE WHEN ${ALERT_REFUND_SQL} THEN ${usdSql("r.amount", "r.currency")} ELSE 0 END, 0, 0, 0
        FROM payment_refunds r JOIN pa ON pa.id = r.transaction_id
        WHERE r.status = ${RefundStatus.SUCCEEDED} AND r.created_at >= ${from} AND r.created_at < ${to}
        UNION ALL
        SELECT provider, 0, 0, 0,
          CASE WHEN source_kind = 'fee' AND gross_minor <> fee_minor THEN fee_usd ELSE 0 END,
          CASE WHEN source_kind = 'fee' AND gross_minor = fee_minor THEN fee_usd ELSE 0 END,
          CASE WHEN source_kind = 'chargeback' THEN gross_usd ELSE 0 END
        FROM ev
      )
      SELECT provider, sum(gross) AS gross, sum(refunds) AS refunds,
        sum(alert_refunds) AS alert_refunds, sum(processing_fees) AS processing_fees,
        sum(dispute_fees) AS dispute_fees, sum(chargebacks) AS chargebacks
      FROM x GROUP BY provider ORDER BY sum(gross) DESC`);
    return result.rows.map((row) => ({
      provider: row.provider,
      gross: num(row.gross),
      refunds: num(row.refunds),
      alertRefunds: num(row.alert_refunds),
      processingFees: num(row.processing_fees),
      disputeFees: num(row.dispute_fees),
      chargebacks: num(row.chargebacks),
    }));
  }

  /** Active count and MRR at `at`, created/churned inside [start, at). */
  static async subscriptionTotals(
    filters: RevenueFilters,
    start: Date,
    at: Date,
  ): Promise<SubTotals> {
    const result = await db.execute<
      QueryResultRow & {
        active: NumLike;
        mrr: NumLike;
        created: NumLike;
        churned: NumLike;
      }
    >(sql`
      SELECT
        count(*) FILTER (WHERE s.created_at < ${tz(at)} AND (${SUB_END} IS NULL OR ${SUB_END} >= ${tz(at)})) AS active,
        sum(CASE WHEN s.billing_interval = ${BillingInterval.YEARLY} OR s.interval = 'year' THEN lp.usd / 12 ELSE lp.usd END)
          FILTER (WHERE s.created_at < ${tz(at)} AND (${SUB_END} IS NULL OR ${SUB_END} >= ${tz(at)})) AS mrr,
        count(*) FILTER (WHERE s.created_at >= ${tz(start)} AND s.created_at < ${tz(at)}) AS created,
        count(*) FILTER (WHERE ${SUB_END} >= ${tz(start)} AND ${SUB_END} < ${tz(at)}) AS churned
      FROM subscriptions s
      LEFT JOIN LATERAL (
        SELECT ${usdSql("pt.amount", "pt.currency")} AS usd
        FROM payment_transactions pt
        WHERE pt.user_id = s.user_id
          AND ${REPORTABLE_PAYMENT_SQL}
          AND pt.mode = ${CheckoutMode.SUBSCRIPTION}
          AND pt.status IN (${PaymentStatus.SUCCEEDED}, ${PaymentStatus.REFUNDED})
          AND pt.created_at < ${utcTs(at)}
        ORDER BY pt.created_at DESC
        LIMIT 1
      ) lp ON true
      WHERE ${subsFilter(filters)}`);
    const row = result.rows[0];
    return {
      active: num(row?.active),
      mrr: num(row?.mrr),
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
            (s.created_at < ${tz(start)} AND (${SUB_END} IS NULL OR ${SUB_END} >= ${tz(start)})) AS was_active,
            (s.created_at < ${tz(at)} AND (${SUB_END} IS NULL OR ${SUB_END} >= ${tz(at)})) AS is_active,
            CASE WHEN s.billing_interval = ${BillingInterval.YEARLY} OR s.interval = 'year'
              THEN coalesce(open_lp.usd, 0) / 12
              ELSE coalesce(open_lp.usd, 0) END AS open_mrr,
            CASE WHEN s.billing_interval = ${BillingInterval.YEARLY} OR s.interval = 'year'
              THEN coalesce(close_lp.usd, 0) / 12
              ELSE coalesce(close_lp.usd, 0) END AS close_mrr
          FROM subscriptions s
          LEFT JOIN LATERAL (
            SELECT ${usdSql("pt.amount", "pt.currency")} AS usd
            FROM payment_transactions pt
            WHERE pt.user_id = s.user_id
              AND ${REPORTABLE_PAYMENT_SQL}
              AND pt.mode = ${CheckoutMode.SUBSCRIPTION}
              AND pt.status IN (${PaymentStatus.SUCCEEDED}, ${PaymentStatus.REFUNDED})
              AND pt.created_at < ${utcTs(start)}
            ORDER BY pt.created_at DESC
            LIMIT 1
          ) open_lp ON true
          LEFT JOIN LATERAL (
            SELECT ${usdSql("pt.amount", "pt.currency")} AS usd
            FROM payment_transactions pt
            WHERE pt.user_id = s.user_id
              AND ${REPORTABLE_PAYMENT_SQL}
              AND pt.mode = ${CheckoutMode.SUBSCRIPTION}
              AND pt.status IN (${PaymentStatus.SUCCEEDED}, ${PaymentStatus.REFUNDED})
              AND pt.created_at < ${utcTs(at)}
            ORDER BY pt.created_at DESC
            LIMIT 1
          ) close_lp ON true
          WHERE ${subsFilter(filters)}
            AND (
              (s.created_at < ${tz(start)} AND (${SUB_END} IS NULL OR ${SUB_END} >= ${tz(start)}))
              OR (s.created_at < ${tz(at)} AND (${SUB_END} IS NULL OR ${SUB_END} >= ${tz(at)}))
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
          coalesce(sum(
            CASE WHEN s.billing_interval = ${BillingInterval.YEARLY} OR s.interval = 'year'
              THEN coalesce(lp.usd, 0) / 12
              ELSE coalesce(lp.usd, 0) END
          ), 0) AS "lostMrr"
        FROM subscriptions s
        LEFT JOIN LATERAL (
          SELECT ${usdSql("pt.amount", "pt.currency")} AS usd
          FROM payment_transactions pt
          WHERE pt.user_id = s.user_id
            AND ${REPORTABLE_PAYMENT_SQL}
            AND pt.mode = ${CheckoutMode.SUBSCRIPTION}
            AND pt.status IN (${PaymentStatus.SUCCEEDED}, ${PaymentStatus.REFUNDED})
            AND pt.created_at < ${utcTs(at)}
          ORDER BY pt.created_at DESC
          LIMIT 1
        ) lp ON true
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
    const cte = paymentsCte(filters);
    const {
      rows: [row],
    } = await db.execute<
      QueryResultRow & {
        gross: NumLike;
        refunds: NumLike;
        payments: NumLike;
      }
    >(sql`${cte}
      SELECT
        coalesce((SELECT sum(usd) FROM pa WHERE paid AND at >= ${utcTs(start)} AND at < ${utcTs(now)}), 0) AS gross,
        coalesce((SELECT count(*) FROM pa WHERE paid AND at >= ${utcTs(start)} AND at < ${utcTs(now)}), 0)::int AS payments,
        coalesce((SELECT sum(${usdSql("r.amount", "r.currency")}) FROM payment_refunds r JOIN pa ON pa.id = r.transaction_id
          WHERE r.status = ${RefundStatus.SUCCEEDED} AND r.created_at >= ${utcTs(start)} AND r.created_at < ${utcTs(now)}), 0) AS refunds`);
    const grossUsd = round(num(row?.gross));
    const refundsUsd = round(num(row?.refunds));
    return {
      day: toDayKey(start),
      asOfUtc: now.toISOString().slice(11, 16),
      grossUsd,
      refundsUsd,
      netUsd: round(grossUsd - refundsUsd),
      paymentCount: num(row?.payments),
    };
  }

  /** Active subscriptions and MRR at the end of every bucket (capped at now). */
  static async subscriptionTrend(
    win: AnalyticsWindow,
    filters: RevenueFilters,
  ): Promise<{ active: number[]; mrr: number[]; churn30: number[] }> {
    if (win.buckets.length === 0) {
      return { active: [], mrr: [], churn30: [] };
    }
    const now = Date.now();
    const ends = win.buckets.map((bucket, index) => {
      const next = win.buckets[index + 1];
      const end = next ? new Date(`${next}T00:00:00.000Z`) : win.to;
      return sql`(${bucket}::text, ${new Date(Math.min(end.getTime(), now)).toISOString()}::timestamptz)`;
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
        count(s.id) FILTER (WHERE s.created_at < v.e AND (${SUB_END} IS NULL OR ${SUB_END} >= v.e)) AS active,
        count(s.id) FILTER (WHERE ${SUB_END} >= v.e - interval '30 days' AND ${SUB_END} < v.e) AS churned30,
        count(s.id) FILTER (WHERE s.created_at < v.e - interval '30 days'
          AND (${SUB_END} IS NULL OR ${SUB_END} >= v.e - interval '30 days')) AS active30,
        sum(CASE WHEN s.billing_interval = ${BillingInterval.YEARLY} OR s.interval = 'year' THEN lp.usd / 12 ELSE lp.usd END)
          FILTER (WHERE s.created_at < v.e AND (${SUB_END} IS NULL OR ${SUB_END} >= v.e)) AS mrr
      FROM (VALUES ${sql.join(ends, sql`, `)}) AS v(bucket, e)
      LEFT JOIN subscriptions s
        ON ${subsFilter(filters)}
        AND s.created_at < v.e
        AND (${SUB_END} IS NULL OR ${SUB_END} >= v.e - interval '30 days')
      LEFT JOIN LATERAL (
        SELECT ${usdSql("pt.amount", "pt.currency")} AS usd
        FROM payment_transactions pt
        WHERE s.id IS NOT NULL
          AND pt.user_id = s.user_id
          AND ${REPORTABLE_PAYMENT_SQL}
          AND pt.mode = ${CheckoutMode.SUBSCRIPTION}
          AND pt.status IN (${PaymentStatus.SUCCEEDED}, ${PaymentStatus.REFUNDED})
          AND pt.created_at < (v.e AT TIME ZONE 'UTC')
        ORDER BY pt.created_at DESC
        LIMIT 1
      ) lp ON true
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
  ): Promise<RevenueReportResponseOutput> {
    const cte = paymentsCte(filters);
    const from = utcTs(win.from);
    const to = utcTs(win.to);
    const bucket = bucketSql(sql.raw("at"), win.bucket);
    const subBucketCreated = bucketSql(sql.raw("s.created_at"), win.bucket);
    const subBucketEnded = bucketSql(SUB_END, win.bucket);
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
        count(DISTINCT d.user_id) FILTER (WHERE d.paid AND d.at >= ${from} AND d.at < ${to}) AS customers,
        count(*) FILTER (WHERE d.status = ${PaymentStatus.FAILED} AND d.at >= ${from} AND d.at < ${to}) AS failed,
        sum(r.refund) AS refunds
      FROM d
      LEFT JOIN LATERAL (
        SELECT sum(${usdSql("pr.amount", "pr.currency")}) AS refund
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
      refundSeries,
      subSeries,
      byPlan,
      byCurrency,
      byProcessor,
      recent,
      trend,
      costs,
      prevCosts,
    ] = await Promise.all([
      RevenueReportRepository.paymentTotals(filters, win.from, win.to),
      prevFrom && prevTo
        ? RevenueReportRepository.paymentTotals(filters, prevFrom, prevTo)
        : Promise.resolve(null),
      RevenueReportRepository.subscriptionTotals(
        filters,
        win.from,
        new Date(Math.min(win.to.getTime(), Date.now())),
      ),
      prevFrom && prevTo
        ? RevenueReportRepository.subscriptionTotals(filters, prevFrom, prevTo)
        : Promise.resolve(null),
      RevenueReportRepository.subscriptionMovement(
        filters,
        win.from,
        new Date(Math.min(win.to.getTime(), Date.now())),
      ),
      RevenueReportRepository.todayPace(filters),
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
      db.execute<QueryResultRow & { bucket: string; usd: NumLike }>(sql`${cte}
        SELECT ${bucketSql(sql.raw("r.created_at"), win.bucket)} AS bucket,
          sum(${usdSql("r.amount", "r.currency")}) AS usd
        FROM payment_refunds r JOIN pa ON pa.id = r.transaction_id
        WHERE r.status = ${RefundStatus.SUCCEEDED}
          AND r.created_at >= ${from} AND r.created_at < ${to}
        GROUP BY 1`),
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
          user_id: string;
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
      RevenueReportRepository.subscriptionTrend(win, filters),
      RevenueReportRepository.processorCosts(filters, win.from, win.to),
      prevFrom && prevTo
        ? RevenueReportRepository.processorCosts(filters, prevFrom, prevTo)
        : Promise.resolve(null),
    ]);
    const costTotal = processorCostTotal(costs);
    const prevCostTotal = prevCosts ? processorCostTotal(prevCosts) : null;

    const seriesFor = (column: "kind" | "provider", key: string): number[] =>
      fillBuckets(
        win.buckets,
        series.rows
          .filter((r) => r[column] === key)
          .map((r) => ({ bucket: r.bucket, value: round(num(r.usd)) })),
      );

    const grossByBucket = fillBuckets(
      win.buckets,
      series.rows.map((row) => ({ bucket: row.bucket, value: num(row.usd) })),
    );
    const refundsByBucket = fillBuckets(
      win.buckets,
      refundSeries.rows.map((row) => ({
        bucket: row.bucket,
        value: num(row.usd),
      })),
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
        grossRevenueUsd: kpi(current.gross, previous?.gross ?? null),
        netRevenueUsd: kpi(net(current), previous ? net(previous) : null),
        refundsUsd: kpi(current.refunds, previous?.refunds ?? null),
        mrrUsd: kpi(subsNow.mrr, subsPrev?.mrr ?? null),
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
      processorCosts: costs.map((row) => ({
        provider: row.provider,
        grossUsd: round(row.gross),
        processingFeesUsd: round(row.processingFees),
        disputeFeesUsd: round(row.disputeFees),
        alertRefundsUsd: round(row.alertRefunds),
        chargebacksUsd: round(row.chargebacks),
        otherRefundsUsd: round(row.refunds - row.alertRefunds),
        afterFeesUsd: round(afterProcessorCosts(row)),
      })),
      collectionsTrend: {
        buckets: win.buckets,
        series: [
          {
            key: "grossRevenueUsd",
            values: grossByBucket.map((value) => round(value)),
          },
          {
            key: "refundsUsd",
            values: refundsByBucket.map((value) => round(value)),
          },
          {
            key: "netRevenueUsd",
            values: grossByBucket.map((value, index) =>
              round(value - (refundsByBucket[index] ?? 0)),
            ),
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
      fxRates: REVENUE_FX_RATES.flatMap((rate) =>
        rate.currency === "USD" ? [] : [rate],
      ),
      todayPace,
      mrrBridge: movement.mrrBridge,
      cancellationReasons: movement.cancellationReasons,
      graceSubscriptions: movement.graceSubscriptions,
    };
  }
}
