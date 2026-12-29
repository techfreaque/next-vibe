/** The credit usage report as results every dashboard can show. */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import {
  analyticsLink,
  analyticsSourceWindow,
  comparedFigure,
  linesFigure,
} from "next-vibe/dataflow/dashboard/analytics";
import {
  countFigure,
  coveredDays,
  moneyUnit,
  numberColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import { sharedFigures } from "next-vibe/dataflow/dashboard/shared-read";
import type { SenseUnit } from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import { formatAnalyticsValue } from "next-vibe/unified-ui/analytics/format";
import type {
  BreakdownRow,
  TimeSeries,
} from "next-vibe/unified-ui/analytics/schema";

import { SUBSCRIPTION_ADMIN_PURCHASES_ALIAS } from "@/subscription/admin/purchases/constants";

import { getCreditTotals } from "../totals";
import { CREDIT_USAGE_REPORT_ALIAS } from "../usage/constants";
import usageDefinition from "../usage/definition";
import type { CreditUsageReportT } from "../usage/i18n";
import { CreditUsageReportRepository } from "../usage/repository";
import type {
  CreditFiguresRequestOutput,
  CreditFiguresResponseOutput,
} from "./definition";

type Figures = CreditFiguresResponseOutput;

const COUNT: SenseUnit = { kind: "count" };
const SHARE: SenseUnit = { kind: "ratio" };
const DOLLARS = moneyUnit("USD");

const NUMBERS = {
  creditsSpent: [COUNT, "higher"],
  spendUsd: [DOLLARS, "higher"],
  activeSpenders: [COUNT, "higher"],
  guestShare: [SHARE, undefined],
  freeShare: [SHARE, undefined],
  paidShare: [SHARE, "higher"],
  upstreamCostUsd: [DOLLARS, "lower"],
  freeCostUsd: [DOLLARS, "lower"],
  marginUsd: [DOLLARS, "higher"],
  marginPct: [SHARE, "higher"],
} as const satisfies Partial<
  Record<keyof Figures, readonly [SenseUnit, "higher" | "lower" | undefined]>
>;
type NumberName = keyof typeof NUMBERS;

/** A charge without a model is listed under its feature. */
const FEATURE_PREFIX = "feature:";

export class CreditFiguresRepository {
  /** The same for every viewer, so one read serves all of them. */
  static readonly read = sharedFigures(
    ({
      data,
      t,
      logger,
      locale,
    }: {
      data: CreditFiguresRequestOutput;
      t: CreditUsageReportT;
      logger: EndpointLogger;
      locale: CountryLanguage;
    }) => CreditFiguresRepository.load(data, t, logger, locale),
  );

  private static async load(
    data: CreditFiguresRequestOutput,
    t: CreditUsageReportT,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Figures>> {
    const win = analyticsSourceWindow(data);
    const open = analyticsLink(win, data.granularity);
    const link = open(CREDIT_USAGE_REPORT_ALIAS, undefined, t("get.title"));
    const wants = (name: keyof Figures): boolean =>
      wantsFigure(data.figures, name);
    const [answer, totals] = await Promise.all([
      CreditUsageReportRepository.getReport(
        usageDefinition.GET.requestSchema.parse(link.data),
        logger,
        t,
        locale,
      ),
      wants("creditsPurchased") || wants("creditsUnused")
        ? getCreditTotals(win)
        : undefined,
    ]);
    if (!answer.success) {
      return answer;
    }
    const report = answer.data;
    const { kpis } = report;
    const costed = t("widget.extra.marginHint2", {
      value: formatAnalyticsValue(kpis.costCoverage.value, {
        format: "percent",
        locale,
      }),
    });
    const number = (name: NumberName, note?: string): Figures[NumberName] => {
      const [unit, better] = NUMBERS[name];
      return wants(name)
        ? comparedFigure(kpis[name], unit, { range: win, better, note, link })
        : undefined;
    };
    const lines = (
      name: "spendByActor" | "spendByFunding" | "costVsSpend",
      { series }: TimeSeries,
      unit: SenseUnit,
      labels: Record<string, string>,
      note?: string,
    ): Figures[typeof name] =>
      wants(name)
        ? linesFigure(
            win,
            series.flatMap(({ key, values }) =>
              labels[key] ? [{ key, values, unit, label: labels[key] }] : [],
            ),
            { range: win, link, note },
          )
        : undefined;
    const featureName = (id: string): string =>
      id === "chat" ? t("widget.label.chat") : (report.featureLabels[id] ?? id);
    const table = (
      name: "byModel" | "byFeature" | "byProvider",
      rows: readonly BreakdownRow[],
      filter: "model" | "feature" | "provider",
      unknown: string,
    ): Figures[typeof name] => {
      if (!wants(name)) {
        return undefined;
      }
      return {
        kind: "groups",
        range: coveredDays(win),
        link,
        filteredTotal: rows.length,
        nextCursor: null,
        columns: [
          textColumn("name", t(`widget.breakdown.${filter}`)),
          numberColumn("credits", t("widget.column.credits")),
          numberColumn("usd", t("widget.column.usd"), DOLLARS),
          numberColumn("costUsd", t("widget.column.costUsd"), DOLLARS),
          numberColumn("costCoverage", t("widget.extra.costedPct"), SHARE),
          numberColumn("marginPct", t("widget.column.marginPct"), SHARE),
          numberColumn("spenders", t("widget.column.spenders")),
        ],
        rows: rows.map(({ key, metrics }) => {
          const feature = key?.startsWith(FEATURE_PREFIX)
            ? key.slice(FEATURE_PREFIX.length)
            : filter === "feature"
              ? key
              : null;
          return {
            key: key ?? "none",
            cells: {
              name: feature ? featureName(feature) : (key ?? unknown),
              credits: metrics.credits ?? 0,
              usd: metrics.usd ?? 0,
              costUsd: metrics.costUsd ?? null,
              costCoverage: metrics.costCoverage ?? null,
              marginPct: metrics.marginPct ?? null,
              spenders: metrics.spenders ?? 0,
            },
            link:
              key === null
                ? link
                : open(
                    CREDIT_USAGE_REPORT_ALIAS,
                    feature ? { feature } : { [filter]: key },
                    t("get.title"),
                  ),
          };
        }),
      };
    };
    return success({
      creditsPurchased:
        totals && wants("creditsPurchased")
          ? countFigure(totals.purchased, {
              range: win,
              better: "higher",
              link: { tool: SUBSCRIPTION_ADMIN_PURCHASES_ALIAS },
            })
          : undefined,
      // What is left now, whatever period the dashboard shows.
      creditsUnused:
        totals && wants("creditsUnused")
          ? countFigure(totals.unused, {
              link: { tool: "finance-credit-liabilities" },
            })
          : undefined,
      creditsSpent: number("creditsSpent"),
      spendUsd: number("spendUsd"),
      activeSpenders: number("activeSpenders"),
      guestShare: number("guestShare", t("widget.hint.guestShare")),
      freeShare: number("freeShare", t("widget.hint.freeShare")),
      paidShare: number("paidShare"),
      upstreamCostUsd: number("upstreamCostUsd", costed),
      freeCostUsd: number("freeCostUsd", costed),
      marginUsd: number("marginUsd", costed),
      marginPct: number("marginPct", costed),
      spendByActor: lines("spendByActor", report.spendByActor, COUNT, {
        users: t("widget.series.users"),
        guests: t("widget.series.guests"),
      }),
      spendByFunding: lines(
        "spendByFunding",
        report.spendByFunding,
        COUNT,
        {
          allowance: t("widget.extra.fundAllowance"),
          freeBonus: t("widget.extra.fundFreeBonus"),
          freeUnknown: t("widget.extra.fundFreeUnknown"),
          purchased: t("widget.extra.fundPurchased"),
          subscription: t("widget.extra.fundSubscription"),
          referral: t("widget.extra.fundEarned"),
          adminGrant: t("widget.extra.fundAdminGrant"),
          packUnknown: t("widget.extra.fundUnknown"),
        },
        t("widget.extra.fundingNote"),
      ),
      costVsSpend: lines(
        "costVsSpend",
        report.costVsSpend,
        DOLLARS,
        {
          costedSpendUsd: t("widget.extra.costedSpend"),
          upstreamCostUsd: t("widget.series.upstreamCostUsd"),
        },
        t("widget.chart.costNote"),
      ),
      byModel: table(
        "byModel",
        report.byModel,
        "model",
        t("widget.label.noModel"),
      ),
      byFeature: table(
        "byFeature",
        report.byFeature,
        "feature",
        t("widget.label.noFeature"),
      ),
      byProvider: table(
        "byProvider",
        report.byProvider,
        "provider",
        t("widget.label.noProvider"),
      ),
    });
  }
}
