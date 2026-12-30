/**
 * Subscription Admin Stats Repository
 */

import "server-only";

import { and, eq, gte, lte, sql } from "drizzle-orm";
import { getDateRangeFromPreset } from "next-vibe/core/core-utils/stats-filtering.schema";
import {
  DateRangePreset,
  TimePeriod,
} from "next-vibe/core/core-utils/stats-filtering.schema";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  countFigure,
  coveredDays,
  moneyUnit,
  type Scalar,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type {
  SenseLink,
  SenseResult,
  SenseUnit,
} from "next-vibe/dataflow/views/contracts/schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { creditPacks, creditTransactions, creditWallets } from "@/credits/db";
import { CreditPackType, CreditTransactionType } from "@/credits/enum";
import { financeRevenueEvents } from "@/finance/db";
import { RevenueEventKind } from "@/finance/enum";
import { REVENUE_REPORT_ALIAS } from "@/payment/analytics/revenue/constants";
import { paymentTransactions } from "@/payment/db";
import { PaymentStatus } from "@/payment/enum";
import { payoutRequests, referralEarnings, userReferrals } from "@/referral/db";
import { PayoutStatus } from "@/referral/enum";
import { subscriptions } from "@/subscription/db";
import { BillingInterval, SubscriptionStatus } from "@/subscription/enum";
import {
  RecurringRevenue,
  recurringTotal,
} from "@/subscription/recurring-revenue";
import { usdAmountSql } from "@/users/money-sql";

import { effectiveSubscriptionStatus } from "../effective-status";
import { SubscriptionStatusAdminFilter } from "../enum";
import { SUBSCRIPTION_ADMIN_LIST_ALIAS } from "../list/constants";
import { SUBSCRIPTION_ADMIN_PURCHASES_ALIAS } from "../purchases/constants";
import { SUBSCRIPTION_ADMIN_REFERRALS_ALIAS } from "../referrals/constants";
import type {
  SubscriptionStatsRequestOutput,
  SubscriptionStatsResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { subscriptionAdminStatsDashboard } from "./layout";

const USD = moneyUnit("USD");

const subscriptionListLink = (
  status: (typeof SubscriptionStatusAdminFilter)[keyof typeof SubscriptionStatusAdminFilter],
): SenseLink => ({
  tool: SUBSCRIPTION_ADMIN_LIST_ALIAS,
  data: { searchFilters: { status: [status] } },
});

export class SubscriptionAdminStatsRepository {
  static async openDashboard(
    data: SubscriptionStatsRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<SubscriptionStatsResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const defaultRange = getDateRangeFromPreset(
      data.timePeriodOptions?.dateRangePreset ?? DateRangePreset.LAST_30_DAYS,
    );
    const report = await this.getStats(data, logger, locale);
    if (!report.success || data.figures?.length) {
      return report;
    }
    const dashboard = await SenseDashboardRepository.open({
      actor: { user, locale },
      shipped: subscriptionAdminStatsDashboard,
      title: t("get.title"),
      companyId: null,
      canShare: false,
      range: data.range,
      defaultRange,
      period: data.period,
      editing: data.editing,
      sourceParams: {
        bucket:
          data.bucket ?? data.timePeriodOptions?.timePeriod ?? TimePeriod.DAY,
      },
      actions: [
        {
          tool: SUBSCRIPTION_ADMIN_LIST_ALIAS,
          label: t("widget.linkSubscriptions"),
        },
        {
          tool: SUBSCRIPTION_ADMIN_PURCHASES_ALIAS,
          label: t("widget.linkPurchases"),
        },
        {
          tool: SUBSCRIPTION_ADMIN_REFERRALS_ALIAS,
          label: t("widget.linkReferrals"),
        },
        { tool: REVENUE_REPORT_ALIAS, label: t("widget.openRevenueReport") },
      ],
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

  private static getDateTruncFormat(
    timePeriod: (typeof TimePeriod)[keyof typeof TimePeriod],
  ): string {
    switch (timePeriod) {
      case TimePeriod.DAY:
        return "day";
      case TimePeriod.WEEK:
        return "week";
      case TimePeriod.MONTH:
        return "month";
      case TimePeriod.QUARTER:
        return "quarter";
      case TimePeriod.YEAR:
        return "year";
      default:
        return "day";
    }
  }

  private static formatPeriodLabel(
    period: string,
    timePeriod: (typeof TimePeriod)[keyof typeof TimePeriod],
    locale: CountryLanguage,
  ): string {
    const date = new Date(period);
    switch (timePeriod) {
      case TimePeriod.DAY:
        return date.toLocaleDateString(stableIntlLocale(locale), {
          month: "short",
          day: "numeric",
        });
      case TimePeriod.WEEK:
        return `Week ${SubscriptionAdminStatsRepository.getWeekNumber(date)}`;
      case TimePeriod.MONTH:
        return date.toLocaleDateString(stableIntlLocale(locale), {
          month: "short",
          year: "numeric",
        });
      case TimePeriod.QUARTER:
        return `Q${Math.floor(date.getMonth() / 3) + 1} ${date.getFullYear()}`;
      case TimePeriod.YEAR:
        return date.getFullYear().toString();
      default:
        return period;
    }
  }

  private static getWeekNumber(date: Date): number {
    const startOfYear = new Date(date.getFullYear(), 0, 1);
    const diff = date.getTime() - startOfYear.getTime();
    const oneWeek = 7 * 24 * 60 * 60 * 1000;
    return Math.ceil(
      (diff + startOfYear.getDay() * 24 * 60 * 60 * 1000) / oneWeek,
    );
  }

  static async getStats(
    rawQuery: SubscriptionStatsRequestOutput | undefined,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<SubscriptionStatsResponseOutput>> {
    try {
      const timePeriodOptions = rawQuery?.timePeriodOptions;
      const dateRangePreset =
        timePeriodOptions?.dateRangePreset ?? DateRangePreset.LAST_30_DAYS;
      const timePeriod =
        rawQuery?.bucket ?? timePeriodOptions?.timePeriod ?? TimePeriod.DAY;

      logger.debug("Fetching subscription admin statistics", {
        dateRangePreset,
        timePeriod,
      });

      const dateRange =
        rawQuery?.range ?? getDateRangeFromPreset(dateRangePreset);

      const response = await SubscriptionAdminStatsRepository.buildResponse(
        dateRange,
        timePeriod,
        locale,
        rawQuery?.figures,
      );
      return success(response);
    } catch (error) {
      logger.error(
        "Error fetching subscription admin statistics",
        parseError(error),
      );
      const { t } = scopedTranslation.scopedT(locale);
      return fail({
        message: t("get.errors.server.detail", {
          error: parseError(error).message,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Net revenue in range, USD cents. Primary source: the finance ledger
   * (processor data incl. renewals, refunds and disputes). Fallback when it
   * holds nothing in range (finance ingest never ran on this instance): our
   * own succeeded checkouts, FX-normalized (no renewals, so a lower bound).
   */
  private static async revenueInRange(dateRange: {
    from: Date;
    to: Date;
  }): Promise<{
    netCents: number;
    grossCents: number;
    chargeCount: number;
    fromFinanceLedger: boolean;
  }> {
    const [ledger] = await db
      .select({
        gross: sql<number>`coalesce(sum(${financeRevenueEvents.amountUsd}) filter (where ${financeRevenueEvents.kind} = ${RevenueEventKind.CHARGE}), 0)::float`,
        reversed: sql<number>`coalesce(sum(${financeRevenueEvents.amountUsd}) filter (where ${financeRevenueEvents.kind} in (${RevenueEventKind.REFUND}, ${RevenueEventKind.DISPUTE})), 0)::float`,
        charges: sql<number>`count(*) filter (where ${financeRevenueEvents.kind} = ${RevenueEventKind.CHARGE})::int`,
      })
      .from(financeRevenueEvents)
      .where(
        and(
          gte(financeRevenueEvents.occurredAt, dateRange.from),
          lte(financeRevenueEvents.occurredAt, dateRange.to),
        ),
      );
    const charges = ledger?.charges ?? 0;
    if (charges > 0) {
      const gross = ledger?.gross ?? 0;
      const reversed = ledger?.reversed ?? 0;
      return {
        netCents: Math.round((gross - reversed) * 100),
        grossCents: Math.round(gross * 100),
        chargeCount: charges,
        fromFinanceLedger: true,
      };
    }
    const [local] = await db
      .select({
        gross: sql<number>`coalesce(sum(${usdAmountSql(paymentTransactions.amount, paymentTransactions.currency)}), 0)::float`,
        charges: sql<number>`count(*)::int`,
      })
      .from(paymentTransactions)
      .where(
        and(
          eq(paymentTransactions.status, PaymentStatus.SUCCEEDED),
          gte(paymentTransactions.createdAt, dateRange.from),
          lte(paymentTransactions.createdAt, dateRange.to),
        ),
      );
    const grossCents = Math.round((local?.gross ?? 0) * 100);
    return {
      netCents: grossCents,
      grossCents,
      chargeCount: local?.charges ?? 0,
      fromFinanceLedger: false,
    };
  }

  private static async buildResponse(
    dateRange: { from: Date; to: Date },
    timePeriod: (typeof TimePeriod)[keyof typeof TimePeriod],
    locale: CountryLanguage,
    figures?: readonly string[],
  ): Promise<SubscriptionStatsResponseOutput> {
    // All money below is USD CENTS (the widget formats value / 100).
    // payment_transactions holds major units in mixed USD / EUR / PLN, so every
    // sum goes through the finance FX table, never a raw sum of mixed units.
    //
    // Revenue: the finance ledger (finance_revenue_events) is the processor's
    // own record - it carries fees and every Stripe RENEWAL (payment_transactions
    // records renewals only since 2026-11). Fall back to
    // payment_transactions only when the finance ledger has nothing in range.
    const revenue =
      await SubscriptionAdminStatsRepository.revenueInRange(dateRange);
    const totalRevenue = revenue.netCents;
    const transactionCount = revenue.chargeCount;
    const avgOrderValue =
      transactionCount > 0
        ? Math.round(revenue.grossCents / transactionCount)
        : 0;

    const now = new Date();
    const cutoff = new Date(Math.min(now.getTime(), dateRange.to.getTime()));
    const recurring = await RecurringRevenue.load(now);
    const current = recurring.snapshot(now);
    const mrr = recurringTotal(current);
    const arr = mrr * 12;
    const activeCount = current.length;
    const churn = recurring.churn(dateRange.from, cutoff);
    const churnRate = churn.base ? churn.left / churn.base : 0;
    const effectiveStatus = effectiveSubscriptionStatus(now);
    const [subCounts] = await db
      .select({
        pastDueCount: sql<number>`count(*) filter (where ${effectiveStatus} = ${SubscriptionStatus.PAST_DUE})::int`,
        trialingCount: sql<number>`count(*) filter (where ${effectiveStatus} = ${SubscriptionStatus.TRIALING})::int`,
        canceledCount: sql<number>`count(*) filter (where ${effectiveStatus} = ${SubscriptionStatus.CANCELED})::int`,
      })
      .from(subscriptions);
    const trialingCount = subCounts?.trialingCount ?? 0;
    const canceledCount = subCounts?.canceledCount ?? 0;
    const pastDueCount = subCounts?.pastDueCount ?? 0;

    // Interval stats
    const [intervalResult] = await db
      .select({
        monthlyCount: sql<number>`count(*) filter (where ${subscriptions.billingInterval} = ${BillingInterval.MONTHLY})::int`,
        yearlyCount: sql<number>`count(*) filter (where ${subscriptions.billingInterval} = ${BillingInterval.YEARLY})::int`,
      })
      .from(subscriptions)
      .where(
        sql`${effectiveStatus} IN (${SubscriptionStatus.ACTIVE}, ${SubscriptionStatus.TRIALING}, ${SubscriptionStatus.PAST_DUE})`,
      );

    const monthlyCount = intervalResult?.monthlyCount ?? 0;
    const yearlyCount = intervalResult?.yearlyCount ?? 0;
    const totalIntervalCount = monthlyCount + yearlyCount;
    const yearlyRevenuePct =
      totalIntervalCount > 0 ? yearlyCount / totalIntervalCount : 0;

    // Credit stats - packs from user wallets
    const [creditResult] = await db
      .select({
        totalPurchased: sql<number>`coalesce(sum(${creditPacks.originalAmount}::numeric), 0)::int`,
        totalSpent: sql<number>`coalesce(sum((${creditPacks.originalAmount}::numeric - ${creditPacks.remaining}::numeric)), 0)::int`,
        packsSold: sql<number>`count(*)::int`,
        avgPackSize: sql<number>`coalesce(avg(${creditPacks.originalAmount}::numeric), 0)::int`,
      })
      .from(creditPacks)
      .innerJoin(creditWallets, eq(creditPacks.walletId, creditWallets.id))
      // Sold = subscription and bought packs only (grants and referral
      // earnings are not sales)
      .where(
        sql`${creditWallets.userId} IS NOT NULL and ${creditPacks.type} in (${CreditPackType.SUBSCRIPTION}, ${CreditPackType.PERMANENT})`,
      );

    const totalPurchased = creditResult?.totalPurchased ?? 0;
    // Spent = credits actually consumed (usage ledger), not pack remainders,
    // which free-credit draws and pool merges never touch.
    const [spentResult] = await db
      .select({
        spent: sql<number>`coalesce(round(sum(-${creditTransactions.amount})), 0)::int`,
      })
      .from(creditTransactions)
      .where(eq(creditTransactions.type, CreditTransactionType.USAGE));
    const [packsUsedResult] = await db
      .select({
        used: sql<number>`coalesce(round(sum(${creditPacks.originalAmount}::numeric - ${creditPacks.remaining}::numeric)), 0)::int`,
      })
      .from(creditPacks)
      .innerJoin(creditWallets, eq(creditPacks.walletId, creditWallets.id))
      .where(sql`${creditWallets.userId} IS NOT NULL`);
    const totalSpent = Math.max(
      spentResult?.spent ?? 0,
      creditResult?.totalSpent ?? 0,
    );
    const packsSold = creditResult?.packsSold ?? 0;
    const avgPackSize = creditResult?.avgPackSize ?? 0;

    // Referral stats
    const [referralResult] = await db
      .select({
        totalReferrals: sql<number>`count(*)::int`,
      })
      .from(userReferrals);

    const [earningsResult] = await db
      .select({
        totalEarned: sql<number>`coalesce(sum(${referralEarnings.amountCents}), 0)::int`,
      })
      .from(referralEarnings);

    const [payoutResult] = await db
      .select({
        pendingPayouts: sql<number>`coalesce(sum(${payoutRequests.amountCents}) filter (where ${payoutRequests.status} IN (${PayoutStatus.PENDING}, ${PayoutStatus.APPROVED})), 0)::int`,
      })
      .from(payoutRequests);

    // Conversion: of the users referred in the period, those who have paid.
    const [referredResult] = await db
      .select({
        referred: sql<number>`count(*)::int`,
        converted: sql<number>`(count(*) filter (where exists (select 1 from ${paymentTransactions}
            where ${paymentTransactions.userId} = ${userReferrals.referredUserId}
              and ${paymentTransactions.status} = ${PaymentStatus.SUCCEEDED}
              and ${paymentTransactions.createdAt} >= ${userReferrals.createdAt} AT TIME ZONE 'UTC'
              and ${paymentTransactions.createdAt} <= ${cutoff})))::int`,
      })
      .from(userReferrals)
      .where(
        and(
          gte(userReferrals.createdAt, dateRange.from),
          lte(userReferrals.createdAt, dateRange.to),
        ),
      );

    const totalReferrals = referralResult?.totalReferrals ?? 0;
    const totalEarned = earningsResult?.totalEarned ?? 0;
    const pendingPayouts = payoutResult?.pendingPayouts ?? 0;
    const referred = referredResult?.referred ?? 0;
    const conversionRate =
      referred > 0 ? (referredResult?.converted ?? 0) / referred : 0;

    // Revenue chart - time series
    const dateTruncFormat =
      SubscriptionAdminStatsRepository.getDateTruncFormat(timePeriod);
    const revenueChartData = revenue.fromFinanceLedger
      ? await db
          .select({
            period: sql<string>`date_trunc(${sql.raw(`'${dateTruncFormat}'`)}, ${financeRevenueEvents.occurredAt})::text`,
            total: sql<number>`round(coalesce(sum(case when ${financeRevenueEvents.kind} = ${RevenueEventKind.CHARGE} then ${financeRevenueEvents.amountUsd} when ${financeRevenueEvents.kind} in (${RevenueEventKind.REFUND}, ${RevenueEventKind.DISPUTE}) then -${financeRevenueEvents.amountUsd} else 0 end), 0) * 100)::int`,
          })
          .from(financeRevenueEvents)
          .where(
            and(
              gte(financeRevenueEvents.occurredAt, dateRange.from),
              lte(financeRevenueEvents.occurredAt, dateRange.to),
            ),
          )
          .groupBy(sql`1`)
          .orderBy(sql`1`)
      : await db
          .select({
            period: sql<string>`date_trunc(${sql.raw(`'${dateTruncFormat}'`)}, ${paymentTransactions.createdAt})::text`,
            total: sql<number>`round(coalesce(sum(${usdAmountSql(paymentTransactions.amount, paymentTransactions.currency)}) filter (where ${paymentTransactions.status} = ${PaymentStatus.SUCCEEDED}), 0) * 100)::int`,
          })
          .from(paymentTransactions)
          .where(
            and(
              gte(paymentTransactions.createdAt, dateRange.from),
              lte(paymentTransactions.createdAt, dateRange.to),
            ),
          )
          .groupBy(sql`1`)
          .orderBy(sql`1`);

    const newSubscriptionDays = recurring
      .window(dateRange.from, cutoff)
      .flatMap(({ at, kind }) =>
        kind === "new" ? [new Date(at).toISOString()] : [],
      );
    const subscriptionChartData =
      newSubscriptionDays.length === 0
        ? []
        : (
            await db.execute<{ period: string; count: number }>(sql`
        SELECT date_trunc(${dateTruncFormat}, started.at)::text AS period, count(*)::int AS count
        FROM unnest(ARRAY[${sql.join(
          newSubscriptionDays.map((day) => sql`${day}::timestamptz`),
          sql`, `,
        )}]) started(at)
        GROUP BY 1 ORDER BY 1
      `)
          ).rows;
    const periodLabel = (period: string): string =>
      this.formatPeriodLabel(period, timePeriod, locale);
    const revenueChart = revenueChartData.map(({ period, total }) => ({
      x: periodLabel(period),
      y: total,
      label: periodLabel(period),
    }));
    const subscriptionChart = subscriptionChartData.map(
      ({ period, count }) => ({
        x: periodLabel(period),
        y: count,
        label: periodLabel(period),
      }),
    );

    const { t } = scopedTranslation.scopedT(locale);
    const wants = (key: keyof SubscriptionStatsResponseOutput): boolean =>
      Boolean(figures?.length) && wantsFigure(figures, key);
    const scalar = (
      key: keyof SubscriptionStatsResponseOutput,
      value: number,
      unit: SenseUnit,
      options?: {
        flow?: boolean;
        note?: string;
        link?: SenseLink;
        better?: "higher" | "lower";
      },
    ): Scalar | undefined =>
      wants(key)
        ? {
            ...countFigure(value, {
              range: options?.flow ? dateRange : undefined,
              note: options?.note,
              link: options?.link,
              better: options?.better,
            }),
            unit,
          }
        : undefined;
    const series = (
      key: "revenueChart" | "subscriptionChart",
      label: string,
      unit: SenseUnit,
      points: readonly { period: string; value: number }[],
    ): Extract<SenseResult, { kind: "series" }> | undefined => {
      if (!wants(key)) {
        return undefined;
      }
      return {
        kind: "series",
        granularity:
          timePeriod === TimePeriod.DAY
            ? "day"
            : timePeriod === TimePeriod.WEEK
              ? "week"
              : "month",
        range: coveredDays(dateRange),
        lines: [
          {
            key,
            label,
            unit,
            points: points.map(({ period, value }) => ({
              at: new Date(period).toISOString(),
              value,
              state: "ready",
            })),
          },
        ],
      };
    };
    const numberUnit = { kind: "count" } satisfies SenseUnit;
    const creditUnit = { kind: "credits" } satisfies SenseUnit;
    const ratio = { kind: "ratio" } satisfies SenseUnit;
    const spentFromFree = Math.max(
      totalSpent - (packsUsedResult?.used ?? 0),
      0,
    );
    const usdHint = t("widget.approxUsd");

    return {
      mrr: scalar("mrr", mrr / 100, USD, { note: usdHint }),
      arr: scalar("arr", arr / 100, USD, { note: usdHint }),
      totalRevenue: scalar("totalRevenue", totalRevenue / 100, USD, {
        flow: true,
        note: usdHint,
      }),
      avgOrderValue: scalar("avgOrderValue", avgOrderValue / 100, USD, {
        flow: true,
        note: usdHint,
      }),
      activeCount: scalar("activeCount", activeCount, numberUnit, {
        note: t("widget.activePaidHint"),
        better: "higher",
        link: subscriptionListLink(SubscriptionStatusAdminFilter.ACTIVE),
      }),
      pastDueCount: scalar("pastDueCount", pastDueCount, numberUnit, {
        note: t("widget.pastDueHint"),
        better: "lower",
        link: subscriptionListLink(SubscriptionStatusAdminFilter.PAST_DUE),
      }),
      trialingCount: scalar("trialingCount", trialingCount, numberUnit, {
        link:
          trialingCount > 0
            ? subscriptionListLink(SubscriptionStatusAdminFilter.TRIALING)
            : undefined,
      }),
      canceledCount: scalar("canceledCount", canceledCount, numberUnit, {
        link: subscriptionListLink(SubscriptionStatusAdminFilter.CANCELED),
      }),
      churnRate: scalar("churnRate", churnRate, ratio, {
        flow: true,
        note: t("widget.churnHint"),
      }),
      monthlyCount: scalar("monthlyCount", monthlyCount, numberUnit),
      yearlyCount: scalar("yearlyCount", yearlyCount, numberUnit),
      yearlyRevenuePct: scalar("yearlyRevenuePct", yearlyRevenuePct, ratio, {
        note: t("widget.yearlyShareHint"),
      }),
      totalPurchased: scalar("totalPurchased", totalPurchased, creditUnit, {
        note: t("widget.creditsSoldHint"),
      }),
      totalSpent: scalar("totalSpent", totalSpent, creditUnit, {
        note: t("widget.spentSplit", {
          packs: new Intl.NumberFormat(stableIntlLocale(locale)).format(
            Math.max(totalSpent - spentFromFree, 0),
          ),
          free: new Intl.NumberFormat(stableIntlLocale(locale)).format(
            spentFromFree,
          ),
        }),
      }),
      spentFromFree: scalar("spentFromFree", spentFromFree, creditUnit),
      packsSold: scalar("packsSold", packsSold, numberUnit),
      avgPackSize: scalar("avgPackSize", avgPackSize, creditUnit),
      totalReferrals: scalar("totalReferrals", totalReferrals, numberUnit),
      conversionRate: scalar("conversionRate", conversionRate, ratio, {
        flow: true,
      }),
      totalEarned: scalar("totalEarned", totalEarned / 100, USD, {
        note: usdHint,
      }),
      pendingPayouts: scalar("pendingPayouts", pendingPayouts / 100, USD, {
        note: usdHint,
      }),
      revenueChart: series(
        "revenueChart",
        t("get.response.growthMetrics.revenueChart.label"),
        USD,
        revenueChartData.map(({ period, total }) => ({
          period,
          value: total / 100,
        })),
      ),
      subscriptionChart: series(
        "subscriptionChart",
        t("get.response.growthMetrics.subscriptionChart.label"),
        numberUnit,
        subscriptionChartData.map(({ period, count }) => ({
          period,
          value: count,
        })),
      ),
      revenueStats: {
        mrr,
        arr,
        totalRevenue,
        avgOrderValue,
      },
      subscriptionStats: {
        activeCount,
        trialingCount,
        pastDueCount,
        canceledCount,
        churnRate,
      },
      intervalStats: {
        monthlyCount,
        yearlyCount,
        yearlyRevenuePct,
      },
      creditStats: {
        totalPurchased,
        totalSpent,
        // Same source as the credit packs list: pack size minus remaining over
        // every account pack. The rest of the usage came from free allowances.
        spentFromFree,
        packsSold,
        avgPackSize,
      },
      referralStats: {
        totalReferrals,
        conversionRate,
        totalEarned,
        pendingPayouts,
      },
      growthMetrics: {
        revenueChart,
        subscriptionChart,
      },
      businessInsights: {
        generatedAt: new Date(),
      },
    };
  }
}
