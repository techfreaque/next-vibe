/**
 * Revenue report + money overview: invariants on the Atlas data (read-only).
 */

import "server-only";

import { randomUUID } from "node:crypto";

import { eq, sql } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  AnalyticsGranularity,
  AnalyticsRange,
} from "next-vibe/unified-ui/analytics/enum";
import { resolveAnalyticsWindow } from "next-vibe/unified-ui/analytics/window";
import { describe, expect, it } from "vitest";

import { paymentAccountingEvidence } from "../../accounting/db";
import { paymentRefunds, paymentTransactions } from "../../db";
import {
  CheckoutMode,
  PaymentProvider,
  PaymentStatus,
  RefundStatus,
} from "../../enum";
import {
  collectedAmountSql,
  collectionUsdSql,
  refundReasonIsFraud,
  REPORTABLE_PAYMENT_SQL,
  reportingPaymentUserSql,
  utcTs,
} from "../money-sql";
import { getMoneyOverview } from "../overview";
import figures from "../figures/definition";
import { RevenueFiguresRepository } from "../figures/repository";
import { rollingRevenueDays } from "./constants";
import definitions, { type RevenueReportResponseOutput } from "./definition";
import { RevenueKind } from "./enum";
import { scopedTranslation } from "./i18n";
import { RevenueReportRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

async function report(
  input: Record<string, string | boolean>,
): Promise<RevenueReportResponseOutput> {
  const parsed = definitions.GET.requestSchema.safeParse(input);
  if (!parsed.success) {
    return expect.unreachable(parsed.error.message);
  }
  const res = await RevenueReportRepository.getReport(parsed.data, logger, t);
  if (!res.success) {
    return expect.unreachable(res.message);
  }
  return res.data;
}

function sum(values: readonly number[]): number {
  return values.reduce((a, b) => a + b, 0);
}

describe("revenue report", () => {
  it("includes the current UTC day in both the preset and the default request", () => {
    expect(rollingRevenueDays(30, new Date("2026-12-21T16:20:00Z"))).toEqual({
      from: "2026-11-22",
      to: "2026-12-21",
    });
    const parsed = definitions.GET.requestSchema.parse({});
    expect(parsed.to).toBe(rollingRevenueDays(30).to);
  });

  it("keeps the filtered Sense amounts, settlement and chart equal to Revenue", async () => {
    const input = {
      range: AnalyticsRange.LAST_30_DAYS,
      provider: PaymentProvider.WHOP,
      currency: "EUR",
      granularity: AnalyticsGranularity.WEEK,
    };
    const legacy = await report(input);
    const data = figures.GET.requestSchema.parse({
      ...input,
      range: undefined,
      reportRange: input.range,
      figures: ["grossRevenueUsd", "netRevenueUsd", "refundsUsd", "settlement", "byCurrency", "revenueByProcessor"],
    });
    const answer = await RevenueFiguresRepository.read({ data, logger, locale: defaultLocale });
    if (!answer.success) {
      return expect.unreachable(answer.message);
    }
    const source = figures.GET.responseSchema.parse(answer.data);
    for (const key of ["grossRevenueUsd", "netRevenueUsd", "refundsUsd"] as const) {
      expect(source[key]?.current.value).toBe(legacy.kpis[key].value);
      expect(source[key]?.baseline?.value ?? null).toBe(legacy.kpis[key].previous);
    }
    expect(source.settlement?.rows.find(({ key }) => key === "afterFeesUsd")?.cells.current).toBe(legacy.processorTotal?.afterFeesUsd);
    expect(source.byCurrency?.rows.map(({ cells }) => cells.amount)).toEqual(legacy.byCurrency.map(({ metrics }) => metrics.amount));
    expect(source.revenueByProcessor?.lines.flatMap(({ points }) => points.map(({ value }) => value)))
      .toEqual(legacy.revenueByProcessor.series.flatMap(({ values }) => values));
  });

  it("counts customers whose receipts remain after account deletion", async () => {
    const win = resolveAnalyticsWindow({
      range: AnalyticsRange.LAST_30_DAYS,
      granularity: AnalyticsGranularity.AUTO,
    });
    const [
      result,
      {
        rows: [counts],
      },
    ] = await Promise.all([
      RevenueReportRepository.headline(win),
      db.execute<{ accounts: number; erased: number }>(sql`
        SELECT count(DISTINCT pt.user_id)::int AS accounts,
          count(DISTINCT pt.deleted_user_ref) FILTER (WHERE pt.user_id IS NULL)::int AS erased
        FROM payment_transactions pt
        WHERE ${REPORTABLE_PAYMENT_SQL} AND pt.mode <> ${CheckoutMode.SETUP}
          AND ${reportingPaymentUserSql()} AND ${collectedAmountSql("pt")} > 0
          AND pt.created_at >= ${utcTs(win.from)} AND pt.created_at < ${utcTs(win.to)}
      `),
    ]);
    expect(result.payingCustomers.value).toBe(
      (counts?.accounts ?? 0) + (counts?.erased ?? 0),
    );
  });

  it("counts partial crypto receipts until the finalized invoice takes over", async () => {
    const receipts = JSON.stringify({
      nowpayments: {
        payments: {
          first: {
            status: "partially_paid",
            actuallyPaid: "0.00015705",
            payAmount: "0.00017705",
            payCurrency: "btc",
          },
        },
      },
    });
    const { rows } = await db.execute<{ collected: string }>(sql`
      SELECT ${collectedAmountSql("pt")} AS collected
      FROM (VALUES
        (1, ${PaymentProvider.NOWPAYMENTS}, ${PaymentStatus.PROCESSING}, 8::numeric, ${receipts}::jsonb),
        (2, ${PaymentProvider.NOWPAYMENTS}, ${PaymentStatus.SUCCEEDED}, 8::numeric, ${receipts}::jsonb)
      ) AS pt(id, provider, status, amount, metadata)
      ORDER BY id`);
    expect(rows.map((row) => Number(row.collected))).toEqual([7.1, 8]);
  });

  it("keeps ordinary Whop refund notes out of fraud classification", async () => {
    const { rows } = await db.execute<{ risk: boolean }>(sql`
      SELECT ${refundReasonIsFraud("r", sql`r.provider`)} AS risk
      FROM (VALUES
        (1, ${PaymentProvider.WHOP}, '{"source":"admin"}'::jsonb, 'fraud'),
        (2, ${PaymentProvider.WHOP}, '{}'::jsonb, 'fraud'),
        (3, ${PaymentProvider.STRIPE}, '{"source":"admin"}'::jsonb, 'fraudulent')
      ) AS r(id, provider, metadata, reason)
      ORDER BY id`);
    expect(rows.map(({ risk }) => risk)).toEqual([false, true, true]);
  });

  it("uses the stored Whop rate as of the movement and keeps the Stripe basis", async () => {
    const { rows } = await db.execute<{ usd: string }>(sql`
      WITH exchange_rates(base_currency, quote_currency, rate, rate_date, source, company_id) AS (
        VALUES ('EUR', 'USD', 1.09::numeric, DATE '2026-12-18', 'ECB', NULL::uuid),
          ('EUR', 'USD', 1.25::numeric, DATE '2026-12-22', 'ECB', NULL::uuid)
      )
      SELECT ${collectionUsdSql("pt.amount", "pt.currency", "pt.provider", "pt.created_at")} AS usd
      FROM (VALUES
        (1, ${PaymentProvider.WHOP}, 'EUR', 100::numeric, TIMESTAMP '2026-12-21'),
        (2, ${PaymentProvider.STRIPE}, 'EUR', 100::numeric, TIMESTAMP '2026-12-21')
      ) AS pt(id, provider, currency, amount, created_at)
      ORDER BY id`);
    expect(rows.map((row) => Number(row.usd))).toEqual([109, 108]);
  });

  it("returns a schema-valid report whose series add up to gross revenue", async () => {
    const data = await report({ range: AnalyticsRange.LAST_90_DAYS });
    expect(definitions.GET.responseSchema.safeParse(data).success).toBe(true);
    const gross = data.kpis.grossRevenueUsd.value;
    const byKind = sum(data.revenueByKind.series.flatMap((s) => s.values));
    const byProcessor = sum(
      data.revenueByProcessor.series.flatMap((s) => s.values),
    );
    expect(byKind).toBeCloseTo(gross, 0);
    expect(byProcessor).toBeCloseTo(gross, 0);
    expect(data.kpis.netRevenueUsd).toEqual(data.kpis.afterFeesUsd);
    expect(data.kpis.mrrUsd.value).toBe(data.mrrBridge?.closingMrrUsd);
    expect(
      sum(
        data.collectionsTrend?.series.find(({ key }) => key === "netRevenueUsd")
          ?.values ?? [],
      ),
    ).toBeCloseTo(data.kpis.netRevenueUsd.value, 0);
    expect(data.fxRates.every(({ usdRate }) => usdRate > 0)).toBe(true);
    const [mrr, active] = data.mrrTrend.series;
    expect(mrr?.values.length).toBe(data.mrrTrend.buckets.length);
    expect(active?.values.at(-1)).toBe(data.kpis.activeSubscriptions.value);
    expect(mrr?.values.at(-1)).toBeCloseTo(data.kpis.mrrUsd.value, 0);
  }, 30_000);

  it("splits revenue into disjoint kinds and processors", async () => {
    const all = await report({ range: AnalyticsRange.LAST_90_DAYS });
    let kinds = 0;
    for (const kind of [
      RevenueKind.PACK,
      RevenueKind.NEW_SUBSCRIPTION,
      RevenueKind.PLAN_CHANGE,
      RevenueKind.BOUGHT_AGAIN,
      RevenueKind.RENEWAL,
    ]) {
      const slice = await report({ range: AnalyticsRange.LAST_90_DAYS, kind });
      kinds += slice.kpis.grossRevenueUsd.value;
      expect(slice.recentPayments.every((p) => p.kind === kind)).toBe(true);
    }
    expect(kinds).toBeCloseTo(all.kpis.grossRevenueUsd.value, 0);
    const stripe = await report({
      range: AnalyticsRange.LAST_90_DAYS,
      provider: PaymentProvider.STRIPE,
    });
    expect(
      stripe.recentPayments.every((p) => p.provider === PaymentProvider.STRIPE),
    ).toBe(true);
  }, 30_000);

  it("processor costs reconcile with gross, refunds and the cost KPIs", async () => {
    const data = await report({ range: AnalyticsRange.LAST_90_DAYS });
    const rows = data.processorCosts ?? [];
    expect(sum(rows.map((r) => r.grossUsd))).toBeCloseTo(
      data.kpis.grossRevenueUsd.value,
      0,
    );
    expect(
      sum(
        rows.map(
          (r) => r.alertRefundsUsd + r.protectiveRefundsUsd + r.otherRefundsUsd,
        ),
      ),
    ).toBeCloseTo(data.kpis.refundsUsd.value, 0);
    expect(sum(rows.map((r) => r.processingFeesUsd))).toBeCloseTo(
      data.kpis.processingFeesUsd.value,
      0,
    );
    expect(
      sum(
        rows.map(
          (r) => r.disputeFeesUsd + r.alertRefundsUsd + r.chargebacksUsd,
        ),
      ),
    ).toBeCloseTo(data.kpis.disputeCostsUsd.value, 0);
    for (const r of rows) {
      expect(r.afterFeesUsd).toBeCloseTo(
        r.grossUsd -
          r.alertRefundsUsd -
          r.otherRefundsUsd -
          r.protectiveRefundsUsd -
          r.refundFeesUsd -
          r.processingFeesUsd -
          r.disputeFeesUsd -
          r.chargebacksUsd,
        1,
      );
    }
    expect(data.kpis.afterFeesUsd.value).toBeCloseTo(
      sum(rows.map((r) => r.afterFeesUsd)),
      0,
    );
  }, 30_000);

  it("money overview matches the two reports", async () => {
    const win = resolveAnalyticsWindow({ range: AnalyticsRange.LAST_30_DAYS });
    const overview = await getMoneyOverview(win, logger, defaultLocale);
    expect(overview.success).toBe(true);
    if (!overview.success) {
      return;
    }
    const revenue = await report({ range: AnalyticsRange.LAST_30_DAYS });
    expect(overview.data.kpis.revenueUsd.value).toBeCloseTo(
      revenue.kpis.grossRevenueUsd.value,
      1,
    );
    expect(overview.data.trend.series.map((s) => s.key)).toEqual([
      "revenueUsd",
      "spendUsd",
      "upstreamCostUsd",
    ]);
    for (const s of overview.data.trend.series) {
      expect(s.values.length).toBe(win.buckets.length);
    }
  }, 30_000);
});

describe("fees on money given back", () => {
  it("counts each payment once, under its gravest cause, by fee kind", async () => {
    const paymentId = randomUUID();
    const intent = `pay_${paymentId}`;
    // A month no other record lives in.
    const paid = new Date("1997-03-02T10:00:00Z");
    try {
      await db.insert(paymentTransactions).values({
        id: paymentId,
        // A deleted buyer: counted without a user row.
        deletedUserRef: paymentId,
        providerSessionId: `ch_${paymentId}`,
        providerPaymentIntentId: intent,
        amount: "20.00",
        currency: "USD",
        status: PaymentStatus.REFUNDED,
        provider: PaymentProvider.WHOP,
        mode: CheckoutMode.PAYMENT,
        createdAt: paid,
      });
      await db.insert(paymentRefunds).values({
        transactionId: paymentId,
        providerRefundId: `rf_${paymentId}`,
        amount: "20.00",
        currency: "USD",
        status: RefundStatus.SUCCEEDED,
        metadata: { source: "protective" },
        createdAt: new Date("1997-03-03T10:00:00Z"),
      });
      const fee = {
        provider: PaymentProvider.WHOP,
        merchantId: "test",
        sourceKind: "fee" as const,
        paymentIntentId: intent,
        currency: "USD",
        sourceDate: paid,
      };
      await db.insert(paymentAccountingEvidence).values([
        {
          ...fee,
          externalId: `base_${paymentId}`,
          grossMinor: 2000,
          feeMinor: 54,
          feeKind: "payment_processing_percentage_fee",
        },
        {
          ...fee,
          externalId: `old_${paymentId}`,
          grossMinor: 2000,
          feeMinor: 30,
        },
        {
          ...fee,
          externalId: `alert_${paymentId}`,
          grossMinor: 2900,
          feeMinor: 2900,
          feeKind: "dispute_alert_fee",
        },
      ]);
      const rows = await RevenueReportRepository.givenBackFees(
        { kind: RevenueKind.ALL, includeInternal: true },
        new Date("1997-03-01T00:00:00Z"),
        new Date("1997-04-01T00:00:00Z"),
      );
      expect(
        rows.map(({ month, cause, kind, dispute, usd, payments }) => ({
          month,
          cause,
          kind,
          dispute,
          usd,
          payments,
        })),
      ).toEqual(
        expect.arrayContaining([
          {
            month: "1997-03",
            cause: "protective",
            kind: "payment_processing_percentage_fee",
            dispute: false,
            usd: 0.54,
            payments: 1,
          },
          {
            month: "1997-03",
            cause: "protective",
            kind: null,
            dispute: false,
            usd: 0.3,
            payments: 1,
          },
          {
            month: "1997-03",
            cause: "protective",
            kind: "dispute_alert_fee",
            dispute: true,
            usd: 29,
            payments: 1,
          },
        ]),
      );
      expect(rows).toHaveLength(3);
    } finally {
      await db
        .delete(paymentAccountingEvidence)
        .where(eq(paymentAccountingEvidence.paymentIntentId, intent));
      await db
        .delete(paymentTransactions)
        .where(eq(paymentTransactions.id, paymentId));
    }
  });
});
