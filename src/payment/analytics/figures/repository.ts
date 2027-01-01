/** The revenue report as results every dashboard can show. */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import {
  analyticsLink,
  analyticsSourceWindow,
  comparedFigure,
  linesFigure,
} from "next-vibe/dataflow/dashboard/analytics";
import { wantsFigure } from "next-vibe/dataflow/dashboard/figures";
import { sharedFigures } from "next-vibe/dataflow/dashboard/shared-read";
import type {
  SenseLink,
  SenseUnit,
} from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  AnalyticsGranularity,
  AnalyticsRange,
} from "next-vibe/unified-ui/analytics/enum";
import { resolveAnalyticsWindow } from "next-vibe/unified-ui/analytics/window";

import { SubscriptionStatusAdminFilter } from "@/subscription/admin/enum";
import { SUBSCRIPTION_ADMIN_LIST_ALIAS } from "@/subscription/admin/list/constants";

import { PaymentStatus } from "../../enum";
import { PAYMENT_KINDS, REVENUE_REPORT_ALIAS } from "../revenue/constants";
import { RevenueKind } from "../revenue/enum";
import { scopedTranslation } from "../revenue/i18n";
import { RevenueReportRepository } from "../revenue/repository";
import type {
  RevenueFiguresRequestOutput,
  RevenueFiguresResponseOutput,
} from "./definition";
import {
  givenBackFeesTable,
  MIN_CHURN_SAMPLE,
  ratio,
  recurringTables,
  revenueAttention,
  revenueLabel,
  revenueTables,
  USD,
} from "./tables";

type Figures = RevenueFiguresResponseOutput;

const COUNT: SenseUnit = { kind: "count" };
const DOLLARS = USD;

/** Unit of every single number and which direction is good. */
const NUMBERS = {
  grossRevenueUsd: [DOLLARS, "higher"],
  netRevenueUsd: [DOLLARS, "higher"],
  refundsUsd: [DOLLARS, "lower"],
  mrrUsd: [DOLLARS, "higher"],
  payingCustomers: [COUNT, "higher"],
  activeSubscriptions: [COUNT, "higher"],
  newSubscriptions: [COUNT, "higher"],
  churnedSubscriptions: [COUNT, "lower"],
  renewals: [COUNT, "higher"],
  firstPayments: [COUNT, "higher"],
  packPurchases: [COUNT, "higher"],
  disputes: [COUNT, "lower"],
  failedPayments: [COUNT, "lower"],
} as const satisfies Partial<
  Record<keyof Figures, readonly [SenseUnit, "higher" | "lower"]>
>;
type NumberName = keyof typeof NUMBERS;

const subscriptionLink = (
  status:
    | typeof SubscriptionStatusAdminFilter.ACTIVE
    | typeof SubscriptionStatusAdminFilter.CANCELED,
): SenseLink => ({
  tool: SUBSCRIPTION_ADMIN_LIST_ALIAS,
  data: { searchFilters: { status: [status] } },
});

export class RevenueFiguresRepository {
  static read(input: {
    data: RevenueFiguresRequestOutput;
    logger: EndpointLogger;
    locale: CountryLanguage;
  }): Promise<ResponseType<Figures>> {
    return input.data.reportRange && RevenueReportRepository.dashboardReport()
      ? this.load(input.data, input.logger, input.locale)
      : this.shared(input);
  }

  /** The same for every viewer, so one read serves all of them. */
  private static readonly shared = sharedFigures(
    ({
      data,
      logger,
      locale,
    }: {
      data: RevenueFiguresRequestOutput;
      logger: EndpointLogger;
      locale: CountryLanguage;
    }) => RevenueFiguresRepository.load(data, logger, locale),
  );

  private static async load(
    data: RevenueFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Figures>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const { kind, provider, currency, plan, includeInternal } = data;
      const filters = {
        kind,
        includeInternal,
        ...(provider ? { provider } : {}),
        ...(currency ? { currency } : {}),
        ...(plan ? { plan } : {}),
      };
      const now = new Date();
      const win = data.reportRange
        ? resolveAnalyticsWindow(
            {
              range: data.reportRange,
              from: data.reportFrom,
              to: data.reportTo,
              granularity: data.granularity,
            },
            now,
            data.reportRange === AnalyticsRange.ALL_TIME
              ? await RevenueReportRepository.dataFloor(includeInternal)
              : null,
          )
        : analyticsSourceWindow(data);
      const inherited =
        data.reportRange && RevenueReportRepository.dashboardReport();
      const report =
        inherited || (await RevenueReportRepository.build(win, filters, now));
      const linkAt = analyticsLink(win, data.granularity);
      const reportPage = linkAt(REVENUE_REPORT_ALIAS, filters, t("get.title"));
      const reportLink = (extra: SenseLink["data"]): SenseLink =>
        linkAt(REVENUE_REPORT_ALIAS, { ...filters, ...extra });
      const evidence = (metric: string): SenseLink =>
        reportLink({ evidence: { metric, page: 1 } });
      const payments: SenseLink = {
        tool: "payment-processor",
        label: t("widget.extra.openAll"),
        data: {
          ...(provider ? { provider } : {}),
          ...(currency ? { currency } : {}),
          from: report.window.from,
          to: report.window.to,
        },
      };
      const failed: SenseLink = {
        ...payments,
        data: { ...payments.data, status: PaymentStatus.FAILED },
      };
      const active = subscriptionLink(SubscriptionStatusAdminFilter.ACTIVE);
      const canceled = subscriptionLink(SubscriptionStatusAdminFilter.CANCELED);
      const links: Partial<Record<NumberName, SenseLink>> = {
        grossRevenueUsd: evidence("gross"),
        refundsUsd: evidence("refunds"),
        netRevenueUsd: evidence("net"),
        mrrUsd: reportLink({ movement: "all" }),
        activeSubscriptions: active,
        churnedSubscriptions: canceled,
        packPurchases: reportLink({ kind: RevenueKind.PACK }),
        renewals: reportLink({ kind: RevenueKind.RENEWAL }),
        newSubscriptions: reportLink({ kind: RevenueKind.NEW_SUBSCRIPTION }),
        failedPayments: failed,
      };
      const wants = (name: string): boolean => wantsFigure(data.figures, name);
      const trend = (
        series: typeof report.mrrTrend | undefined,
        key: string,
      ): number[] | undefined =>
        series?.series.find((line) => line.key === key)?.values;
      const kindTotal = (key: string): number =>
        trend(report.revenueByKind, key)?.reduce(
          (total, value) => total + value,
          0,
        ) ?? 0;
      const money = (value: number): string =>
        formatMoney(value, "USD", locale);
      const trends: Partial<Record<NumberName, number[] | undefined>> = {
        grossRevenueUsd: trend(report.collectionsTrend, "grossRevenueUsd"),
        refundsUsd: trend(report.collectionsTrend, "refundsUsd"),
        netRevenueUsd: trend(report.collectionsTrend, "netRevenueUsd"),
        mrrUsd: trend(report.mrrTrend, "mrrUsd"),
        activeSubscriptions: trend(report.mrrTrend, "activeSubscriptions"),
      };
      const bridgeLine = (
        id: string,
      ): NonNullable<typeof report.mrrBridge>["lines"][number] | undefined =>
        report.mrrBridge?.lines.find((line) => line.id === id);
      const ending = bridgeLine("scheduled");
      const paidOnce = bridgeLine("paidOnce");
      const notes: Partial<Record<NumberName, string>> = {
        grossRevenueUsd: t("widget.extra.grossHint", {
          subs: money(
            PAYMENT_KINDS.reduce(
              (total, one) => total + (one === "pack" ? 0 : kindTotal(one)),
              0,
            ),
          ),
          packs: money(kindTotal("pack")),
        }),
        refundsUsd: t("widget.hint.refundsUsd"),
        netRevenueUsd: t("widget.extra.netHint"),
        mrrUsd: t("widget.recurring.notCounted", {
          ending: String(ending?.subscriptions.length ?? 0),
          endingAmount: money(ending?.amountUsd ?? 0),
          once: String(paidOnce?.subscriptions.length ?? 0),
          onceAmount: money(paidOnce?.amountUsd ?? 0),
        }),
        payingCustomers: t("widget.hint.payingCustomers"),
        activeSubscriptions: t("widget.hint.activeSubscriptions"),
        newSubscriptions: t("widget.hint.newSubscriptions"),
        churnedSubscriptions: t("widget.extra.churnNote"),
        renewals: t("widget.hint.renewals"),
        packPurchases: t("widget.hint.packPurchases"),
        failedPayments: t("widget.hint.failedPayments"),
        disputes: t("widget.hint.disputes"),
      };
      const number = (name: NumberName): Figures[NumberName] => {
        const [unit, better] = NUMBERS[name];
        return wants(name)
          ? comparedFigure(report.kpis[name], unit, {
              range: win,
              better,
              link: data.reportView ? links[name] : reportPage,
              note: notes[name],
              trend: trends[name],
            })
          : undefined;
      };
      const lines = (
        name: string,
        { series }: typeof report.revenueByKind,
        unit: SenseUnit,
        labels: Record<string, string>,
        note?: string,
        totals?: Record<string, number>,
      ): Figures["revenueByKind"] =>
        wants(name)
          ? linesFigure(
              win,
              series.flatMap(({ key, values }) =>
                labels[key]
                  ? [
                      {
                        key,
                        values,
                        unit,
                        label: labels[key],
                        total: totals?.[key],
                      },
                    ]
                  : [],
              ),
              {
                range: win,
                note,
                link: data.reportView ? undefined : reportPage,
                pointLink: data.reportView
                  ? {
                      ...reportLink({
                        range: AnalyticsRange.CUSTOM,
                        drill: name,
                      }),
                      from: "from",
                      to: "to",
                    }
                  : undefined,
              },
            )
          : undefined;
      const fees = (costs: typeof report.processorTotal): number =>
        (costs?.processingFeesUsd ?? 0) +
        (costs?.refundFeesUsd ?? 0) +
        (costs?.disputeFeesUsd ?? 0);
      const current = report.processorTotal;
      const previous = report.previousProcessorTotal;
      const collections = report.collectionsTrend;
      const churn = report.mrrBridge?.churn;
      const today = report.todayPace;
      const sample = report.mrrBridge?.churnSamples;
      const churnChart = lines(
        "churnRate",
        report.mrrTrend,
        { kind: "ratio" },
        {
          churnRate: t("widget.extra.churnChart"),
        },
        t("widget.extra.churnNote"),
      );
      const sampleDates = new Set(
        report.mrrTrend.buckets.flatMap((day, index) =>
          (sample?.[index] ?? 0) >= MIN_CHURN_SAMPLE ? [day] : [],
        ),
      );
      return success({
        ...revenueTables(report, t, locale, wants, reportLink, payments),
        givenBackFees: wants("givenBackFees")
          ? givenBackFeesTable(
              await RevenueReportRepository.givenBackFees(
                filters,
                win.from,
                win.to ?? now,
              ),
              t,
            )
          : undefined,
        ...recurringTables(report, t, locale, wants, (movement) =>
          reportLink({ movement }),
        ),
        totalFees: wants("totalFees")
          ? comparedFigure(
              {
                value: fees(current),
                previous: previous ? fees(previous) : null,
              },
              USD,
              {
                range: win,
                better: "lower",
                link: evidence("fees"),
                note: t("widget.costs.disputeFeeAmount", {
                  amount: money(current?.disputeFeesUsd ?? 0),
                }),
              },
            )
          : undefined,
        alertRefunds: wants("alertRefunds")
          ? comparedFigure(
              {
                value: current?.alertRefundsUsd ?? 0,
                previous: previous?.alertRefundsUsd ?? null,
              },
              USD,
              {
                range: win,
                better: "lower",
                link: evidence("alerts"),
                note: t("widget.costs.eventCount", {
                  count: String(current?.alertRefundCount ?? 0),
                }),
              },
            )
          : undefined,
        collectionsTrend: collections
          ? lines(
              "collectionsTrend",
              {
                ...collections,
                series: collections.series.map((line) =>
                  line.key === "refundsUsd"
                    ? { ...line, values: line.values.map((value) => -value) }
                    : line,
                ),
              },
              USD,
              {
                grossRevenueUsd: t("widget.kpi.grossRevenueUsd"),
                refundsUsd: t("widget.kpi.refundsUsd"),
                netRevenueUsd: t("widget.kpi.netRevenueUsd"),
              },
              t("widget.collectionsTrendHint"),
              {
                grossRevenueUsd: report.kpis.grossRevenueUsd.value,
                refundsUsd: -report.kpis.refundsUsd.value,
                netRevenueUsd: report.kpis.netRevenueUsd.value,
              },
            )
          : undefined,
        revenueByProcessor: lines(
          "revenueByProcessor",
          report.revenueByProcessor,
          USD,
          Object.fromEntries(
            report.revenueByProcessor.series.map(({ key }) => [
              key,
              revenueLabel(key, t),
            ]),
          ),
        ),
        churnRate: churnChart && {
          ...churnChart,
          note:
            sampleDates.size < 2
              ? t("widget.recurring.smallSample")
              : churnChart.note,
          lines:
            sampleDates.size < 2
              ? []
              : churnChart.lines.map((line) => ({
                  ...line,
                  points: line.points.map((point) =>
                    sampleDates.has(point.at.slice(0, 10))
                      ? point
                      : { ...point, value: null, state: "hidden" },
                  ),
                })),
        },
        observedChurn:
          wants("observedChurn") && churn
            ? comparedFigure(
                {
                  value: ratio(churn.left, churn.base),
                },
                { kind: "ratio" },
                {
                  range: win,
                  note: t("widget.recurring.sample", {
                    rate: t("widget.extra.churnChart"),
                    base: String(churn.base),
                  }),
                },
              )
            : undefined,
        endsSoon:
          wants("endsSoon") && ending
            ? comparedFigure({ value: ending.amountUsd }, USD, {
                range: win,
                better: "lower",
                link: reportLink({ movement: "scheduled" }),
                note: t("widget.recurring.endsSoonCount", {
                  count: String(ending.subscriptions.length),
                }),
              })
            : undefined,
        attention: wants("attention")
          ? revenueAttention(report, t, locale, payments, failed, canceled)
          : undefined,
        today:
          wants("today") && today
            ? comparedFigure({ value: today.netUsd }, USD, {
                link: reportLink({
                  range: AnalyticsRange.CUSTOM,
                  from: today.day,
                  to: today.day,
                  granularity: AnalyticsGranularity.DAY,
                }),
                note: [
                  t("widget.todayPaceLabel", {
                    day: formatDocDate(today.day, locale),
                    time: today.asOfUtc,
                  }),
                  t("widget.costs.eventCount", {
                    count: String(today.paymentCount),
                  }),
                  t("widget.todayPaceDetail", {
                    gross: money(today.grossUsd),
                    refunds: money(today.refundsUsd),
                    protective: money(
                      today.processorTotal.protectiveRefundsUsd,
                    ),
                  }),
                ].join(" · "),
              })
            : undefined,
        grossRevenueUsd: number("grossRevenueUsd"),
        netRevenueUsd: number("netRevenueUsd"),
        refundsUsd: number("refundsUsd"),
        mrrUsd: number("mrrUsd"),
        payingCustomers: number("payingCustomers"),
        activeSubscriptions: number("activeSubscriptions"),
        newSubscriptions: number("newSubscriptions"),
        churnedSubscriptions: number("churnedSubscriptions"),
        renewals: number("renewals"),
        firstPayments: number("firstPayments"),
        packPurchases: number("packPurchases"),
        disputes: number("disputes"),
        failedPayments: number("failedPayments"),
        revenueByKind: lines("revenueByKind", report.revenueByKind, DOLLARS, {
          pack: t("widget.series.pack"),
          newSubscription: t("widget.series.newSubscription"),
          planChange: t("widget.series.planChange"),
          boughtAgain: t("widget.series.boughtAgain"),
          renewal: t("widget.series.renewal"),
        }),
        subscriptionFlow: lines(
          "subscriptionFlow",
          report.subscriptionFlow,
          COUNT,
          {
            new: t("widget.series.new"),
            churned: t("widget.series.churned"),
          },
        ),
        mrrOverTime: lines(
          "mrrOverTime",
          report.mrrTrend,
          DOLLARS,
          { mrrUsd: t("widget.kpi.mrrUsd") },
          t("widget.extra.mrrNote"),
          { mrrUsd: report.kpis.mrrUsd.value },
        ),
      });
    } catch (error) {
      logger.error("Failed to read the revenue figures", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
