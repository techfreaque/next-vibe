/**
 * Revenue Report repository.
 *
 * Collections use payment transactions, succeeded refunds and verified processor
 * debits on their respective event dates. Subscription snapshots use the
 * payment attached to each subscription at the same cutoff as the MRR bridge.
 */

import "server-only";

import { AsyncLocalStorage } from "node:async_hooks";

import { type SQL, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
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

import {
  isCustomerExit,
  type MovementKind,
  type PaidTerm,
  RecurringRevenue,
  recurringTotal,
  renewalLate,
} from "@/subscription/recurring-revenue";
import { SUB_END_SQL, tzSql } from "@/subscription/series-sql";

import type { FeeKind } from "../../accounting/constants";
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
  refundReasonIsFraud,
  REPORTABLE_PAYMENT_SQL,
  reportingPaymentUserSql,
  reportingUserSql,
  utcTs,
} from "../money-sql";
import { readCheckoutConversion } from "./checkout-conversion";
import { PAYMENT_KINDS, type PaymentKind } from "./constants";
import {
  recentPaymentSchema,
  type RevenueReportRequestOutput,
  type RevenueReportResponseOutput,
} from "./definition";
import { RevenueKind } from "./enum";
import { type RevenueReportT, scopedTranslation } from "./i18n";
import { revenueDashboard } from "./layout";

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
const KIND_SQL: Record<string, PaymentKind> = {
  [RevenueKind.PACK]: "pack",
  [RevenueKind.NEW_SUBSCRIPTION]: "newSubscription",
  [RevenueKind.PLAN_CHANGE]: "planChange",
  [RevenueKind.BOUGHT_AGAIN]: "boughtAgain",
  [RevenueKind.RENEWAL]: "renewal",
};

const KIND_FROM_SQL: Record<
  PaymentKind,
  RevenueReportResponseOutput["recentPayments"][number]["kind"]
> = {
  pack: RevenueKind.PACK,
  newSubscription: RevenueKind.NEW_SUBSCRIPTION,
  planChange: RevenueKind.PLAN_CHANGE,
  boughtAgain: RevenueKind.BOUGHT_AGAIN,
  renewal: RevenueKind.RENEWAL,
};

export interface RevenueFilters {
  kind: RevenueReportRequestOutput["kind"];
  provider?: RevenueReportRequestOutput["provider"];
  currency?: RevenueReportRequestOutput["currency"];
  plan?: RevenueReportRequestOutput["plan"];
  includeInternal: boolean;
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
    OR ${refundReasonIsFraud("r", sql`pa.provider`)}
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

type RevenueBridgeLine = NonNullable<
  RevenueReportResponseOutput["mrrBridge"]
>["lines"][number];

function subscriptionEvidence(
  term: PaidTerm,
  at: number,
  cents: number,
): RevenueBridgeLine["subscriptions"][number] {
  return {
    subscriptionId: term.subscriptionId,
    provider: term.provider,
    plan: term.plan,
    reason: term.reason,
    at: new Date(at).toISOString(),
    amountUsd: cents / 100,
  };
}

function snapshotLine(
  id: "opening" | "closing" | "late" | "scheduled" | "paidOnce",
  terms: PaidTerm[],
  at: Date,
): RevenueBridgeLine {
  return {
    id,
    amountUsd: recurringTotal(terms) / 100,
    subscriptions: terms.map((term) =>
      subscriptionEvidence(
        term,
        id === "opening" || id === "closing" ? at.getTime() : term.end,
        term.cents,
      ),
    ),
  };
}

declare global {
  var __vibeRevenueDashboardReport:
    | AsyncLocalStorage<RevenueReportResponseOutput>
    | undefined;
}

function dashboardReport(): AsyncLocalStorage<RevenueReportResponseOutput> {
  globalThis.__vibeRevenueDashboardReport ??= new AsyncLocalStorage();
  return globalThis.__vibeRevenueDashboardReport;
}

export interface GivenBackFee {
  month: string;
  cause: "alert" | "protective" | "customer" | "chargeback";
  /** Null where the booking never stored it. */
  kind: FeeKind | null;
  /** Alert and dispute fees, as opposed to fees of the sale itself. */
  dispute: boolean;
  usd: number;
  /** Payments given back for this month and cause. */
  payments: number;
}

export class RevenueReportRepository {
  /** The source shares the report already loaded for the inherited period. */
  static dashboardReport(): RevenueReportResponseOutput | undefined {
    return dashboardReport().getStore();
  }

  static async openDashboard(
    data: RevenueReportRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RevenueReportResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const report = await this.getReport(data, logger, t);
    if (!report.success || data.evidence || data.movement) {
      return report;
    }
    const { from, to } = report.data.window;
    const { kind, provider, currency, plan, granularity, includeInternal } =
      data;
    const end = new Date(`${to}T00:00:00.000Z`);
    end.setUTCDate(end.getUTCDate() + 1);
    const dashboard = await dashboardReport().run(report.data, () =>
      SenseDashboardRepository.open({
        shipped: revenueDashboard,
        title: t("get.title"),
        actor: { user, locale },
        companyId: null,
        canShare: true,
        editing: data.editing,
        period: data.period,
        defaultRange: { from: new Date(`${from}T00:00:00.000Z`), to: end },
        sourceParams: {
          reportView: true,
          kind,
          granularity,
          includeInternal,
          ...(provider ? { provider } : {}),
          ...(currency ? { currency } : {}),
          ...(plan ? { plan } : {}),
        },
        defaultSourceParams: {
          reportRange: data.range,
          reportFrom: data.from,
          reportTo: data.to,
        },
        logger,
      }),
    );
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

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
                OR ${refundReasonIsFraud("earlier", sql`r.provider`)})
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

  /** Each refunded transaction can contribute only once, to its own sale cohort. */
  /**
   * What the processor kept or charged on money that went back in the period:
   * one row per month, cause and fee kind. A payment counts once, under the
   * gravest thing that happened to it.
   */
  static async givenBackFees(
    filters: RevenueFilters,
    start: Date,
    end: Date,
  ): Promise<GivenBackFee[]> {
    const result = await db.execute<
      QueryResultRow & {
        month: string;
        cause: GivenBackFee["cause"];
        kind: FeeKind | null;
        dispute: boolean;
        usd: NumLike;
        payments: NumLike;
      }
    >(sql`
      ${collectionEvents(filters, start, end)}, given AS (
        SELECT DISTINCT ON (x.transaction_id) x.transaction_id, pa.provider, pa.intent,
          to_char(x.at, 'YYYY-MM') AS month, x.category AS cause
        FROM (
          SELECT transaction_id, at, category FROM refunds
          UNION ALL
          SELECT transaction_id, at, category FROM events WHERE category = 'chargeback'
        ) x JOIN pa ON pa.id = x.transaction_id
        WHERE pa.provider <> ${PaymentProvider.NOWPAYMENTS}
        ORDER BY x.transaction_id, (x.category = 'chargeback') DESC,
          (x.category = 'alert') DESC, x.at
      ), counted AS (
        SELECT month, cause, count(*) AS payments FROM given GROUP BY month, cause
      ), fees AS (
        SELECT g.month, g.cause, e.fee_kind AS kind,
          coalesce(e.provider = ${PaymentProvider.WHOP} AND e.gross_minor = e.fee_minor, false) AS dispute,
          ${evidenceUsd("fee_minor")} AS usd
        FROM given g
        JOIN payment_accounting_evidence e ON e.provider = g.provider
          AND e.payment_intent_id = g.intent AND e.fee_minor IS NOT NULL
          AND e.source_kind IN ('fee', 'refund')
      )
      SELECT c.month, c.cause, c.payments, f.kind,
        coalesce(f.dispute, false) AS dispute, coalesce(sum(f.usd), 0) AS usd
      FROM counted c LEFT JOIN fees f ON f.month = c.month AND f.cause = c.cause
      GROUP BY c.month, c.cause, c.payments, f.kind, f.dispute
      ORDER BY c.month DESC, c.cause, f.kind`);
    return result.rows.map((row) => ({
      month: row.month,
      cause: row.cause,
      kind: row.kind,
      dispute: row.dispute,
      usd: num(row.usd),
      payments: num(row.payments),
    }));
  }

  static async refundCohort(
    start: Date,
    end: Date,
    asOf: Date,
    filters: RevenueFilters = { kind: RevenueKind.ALL, includeInternal: false },
  ): Promise<{ paid: number; refunded: number }> {
    const rows = await RevenueReportRepository.refundCohorts(
      start,
      end,
      asOf,
      filters,
    );
    return rows[0] ?? { paid: 0, refunded: 0 };
  }

  static async refundCohorts(
    start: Date,
    end: Date,
    asOf: Date,
    filters: RevenueFilters = { kind: RevenueKind.ALL, includeInternal: false },
    bucket?: SQL,
  ): Promise<{ paid: number; refunded: number; bucket: string | null }[]> {
    const { rows } = await db.execute<{
      paid: number;
      refunded: number;
      bucket: string | null;
    }>(sql`
      ${paymentsCte(filters)}
      SELECT ${bucket ?? sql`NULL::text`} AS bucket, count(*)::int AS paid,
        count(*) FILTER (WHERE EXISTS (
          SELECT 1 FROM payment_refunds r
          WHERE r.transaction_id = pa.id AND r.status = ${RefundStatus.SUCCEEDED}
            AND r.amount::numeric > 0 AND r.created_at < ${utcTs(asOf)}
            AND ${refundCategory} = 'customer'
        ))::int AS refunded
      FROM pa WHERE pa.paid AND pa.at >= ${utcTs(start)} AND pa.at < ${utcTs(end)}
      ${bucket ? sql`GROUP BY 1 ORDER BY 1` : sql``}
    `);
    return rows;
  }

  static subscriptionMovement(
    recurring: RecurringRevenue,
    start: Date,
    at: Date,
    churnSamples: number[],
  ): Pick<RevenueReportResponseOutput, "cancellationReasons"> & {
    mrrBridge: NonNullable<RevenueReportResponseOutput["mrrBridge"]>;
  } {
    const opening = recurring.snapshot(start);
    const { renewing: closing, ending, paidOnce } = recurring.running(at);
    const movements = recurring.window(start, at);
    const kinds: MovementKind[] = [
      "new",
      "reactivated",
      "expansion",
      "contraction",
      "left",
      "paymentFailed",
      "protective",
      "moved",
      "transferIn",
      "transferOut",
    ];
    const reasons = new Map<
      string,
      { reason: string; count: number; cents: number }
    >();
    for (const { kind, reason: why, cents } of movements) {
      if (!isCustomerExit(kind) && kind !== "protective") {
        continue;
      }
      const reason = reasons.get(why) ?? {
        reason: why,
        count: 0,
        cents: 0,
      };
      reason.count += 1;
      reason.cents += cents;
      reasons.set(why, reason);
    }
    const lastScheduledEnd = ending.reduce(
      (latest, term) => Math.max(latest, term.end),
      0,
    );
    return {
      mrrBridge: {
        openingMrrUsd: recurringTotal(opening) / 100,
        closingMrrUsd: recurringTotal(closing) / 100,
        lines: [
          snapshotLine("opening", opening, start),
          ...kinds.map((id) => {
            const events = movements.filter(({ kind }) => kind === id);
            return {
              id,
              amountUsd: recurringTotal(events) / 100,
              subscriptions: events.map((event) =>
                subscriptionEvidence(
                  { ...event.term, reason: event.reason },
                  event.at,
                  event.cents,
                ),
              ),
            };
          }),
          snapshotLine("closing", closing, at),
          snapshotLine(
            "late",
            closing.filter((term) => renewalLate(term, at)),
            at,
          ),
          snapshotLine("scheduled", ending, at),
          snapshotLine("paidOnce", paidOnce, at),
        ],
        lastScheduledEnd: lastScheduledEnd
          ? new Date(lastScheduledEnd).toISOString()
          : null,
        churn: recurring.churn(new Date(at.getTime() - 30 * 86_400_000), at),
        churnSamples,
        ...recurring.retention(at),
      },
      cancellationReasons: [...reasons.values()]
        .toSorted((a, b) => b.cents - a.cents)
        .map(({ reason, count, cents }) => ({
          reason,
          count,
          lostMrrUsd: cents / 100,
        })),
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

  static async build(
    win: AnalyticsWindow,
    filters: RevenueFilters,
    now = new Date(),
  ): Promise<RevenueReportResponseOutput> {
    const cte = paymentsCte(filters);
    const from = utcTs(win.from);
    const bucket = bucketSql(sql.raw("at"), win.bucket);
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
      recurring,
      grace,
      todayPace,
      series,
      byPlan,
      byCurrency,
      byProcessor,
      recent,
      costs,
      prevCosts,
      refundCohort,
      checkoutConversion,
    ] = await Promise.all([
      RevenueReportRepository.paymentTotals(filters, win.from, cutoff),
      prevFrom && prevTo
        ? RevenueReportRepository.paymentTotals(filters, prevFrom, prevTo)
        : Promise.resolve(null),
      RecurringRevenue.load(cutoff, {
        ...filters,
        packsOnly: filters.kind === RevenueKind.PACK,
      }),
      db.execute<{ count: number }>(sql`
        SELECT count(*)::int AS count FROM subscriptions s
        WHERE s.payment_failed_at < ${tzSql(cutoff)} AND s.grace_period_ends_at > ${tzSql(cutoff)}
          AND (${SUB_END_SQL} IS NULL OR ${SUB_END_SQL} >= ${tzSql(cutoff)})
          AND ${reportingUserSql("s.user_id", filters.includeInternal)}
          ${filters.provider ? sql`AND s.provider = ${filters.provider}` : sql``}
          ${filters.plan ? sql`AND s.plan_id = ${filters.plan}` : sql``}
          AND ${filters.kind !== RevenueKind.PACK}
      `),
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
          kind: PaymentKind;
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
      RevenueReportRepository.processorCosts(
        filters,
        win.from,
        cutoff,
        win.bucket,
      ),
      prevFrom && prevTo
        ? RevenueReportRepository.processorCosts(filters, prevFrom, prevTo)
        : Promise.resolve(null),
      RevenueReportRepository.refundCohort(win.from, cutoff, now, filters),
      readCheckoutConversion(win, cutoff, now, filters.includeInternal),
    ]);
    const active: number[] = [];
    const mrr: number[] = [];
    const churn30: number[] = [];
    const churnSamples: number[] = [];
    const created: number[] = [];
    const churned: number[] = [];
    for (const [index, bucketKey] of win.buckets.entries()) {
      const bucketStart = new Date(`${bucketKey}T00:00:00.000Z`);
      const next = win.buckets[index + 1];
      const bucketEnd = new Date(
        Math.min(
          next ? Date.parse(`${next}T00:00:00.000Z`) : cutoff.getTime(),
          cutoff.getTime(),
        ),
      );
      const snapshot = recurring.snapshot(bucketEnd);
      active.push(snapshot.length);
      mrr.push(recurringTotal(snapshot) / 100);
      const rate = recurring.churn(
        new Date(bucketEnd.getTime() - 30 * 86_400_000),
        bucketEnd,
      );
      churn30.push(rate.base ? round(rate.left / rate.base, 4) : 0);
      churnSamples.push(rate.base);
      const movements = recurring.window(
        new Date(Math.max(win.from.getTime(), bucketStart.getTime())),
        bucketEnd,
      );
      created.push(movements.filter(({ kind }) => kind === "new").length);
      churned.push(movements.filter(({ kind }) => isCustomerExit(kind)).length);
    }
    const movement = RevenueReportRepository.subscriptionMovement(
      recurring,
      win.from,
      cutoff,
      churnSamples,
    );
    const stats = (
      start: Date,
      end: Date,
    ): {
      active: number;
      mrr: number;
      created: number;
      churned: number;
    } => {
      const events = recurring.window(start, end);
      const snapshot = recurring.snapshot(end);
      return {
        active: snapshot.length,
        mrr: recurringTotal(snapshot) / 100,
        created: events.filter(({ kind }) => kind === "new").length,
        churned: events.filter(({ kind }) => isCustomerExit(kind)).length,
      };
    };
    const subsNow = stats(win.from, cutoff);
    const subsPrev = prevFrom && prevTo ? stats(prevFrom, prevTo) : null;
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
        kind: KIND_FROM_SQL[r.kind],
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
      processorCosts: providerCosts(costs).map(toProcessorCost),
      processorTotal: toProcessorCost(costTotal),
      previousProcessorTotal: prevCostTotal
        ? toProcessorCost(prevCostTotal)
        : undefined,
      previousProcessorCosts: prevCosts
        ? providerCosts(prevCosts).map(toProcessorCost)
        : undefined,
      checkoutConversion,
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
          : PAYMENT_KINDS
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
            values: created,
          },
          { key: "churned", values: churned },
        ],
      },
      mrrTrend: {
        buckets: win.buckets,
        series: [
          { key: "mrrUsd", values: mrr },
          { key: "activeSubscriptions", values: active },
          { key: "churnRate", values: churn30 },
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
      refundCohort,
      graceSubscriptions: grace.rows[0]?.count ?? 0,
    };
  }
}
