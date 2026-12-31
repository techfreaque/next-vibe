/** The credit usage report as results every dashboard can show. */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  isCreditSalesOn,
  isWebsiteOn,
} from "next-vibe/core/installation-modules/store.server";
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
  dateColumn,
  moneyUnit,
  numberColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import { sharedFigures } from "next-vibe/dataflow/dashboard/shared-read";
import type {
  SenseColumn,
  SenseLink,
  SenseUnit,
} from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import {
  formatAnalyticsValue,
  kpiChange,
} from "next-vibe/unified-ui/analytics/format";
import type {
  BreakdownRow,
  TimeSeries,
} from "next-vibe/unified-ui/analytics/schema";

import { CREDIT_VALUE_USD } from "@/products/constants";
import { SUBSCRIPTION_ADMIN_PURCHASES_ALIAS } from "@/subscription/admin/purchases/constants";
import { USERS_VIEW_ALIAS } from "@/users/view/constants";

import { TOOL_COST_PROVIDERS } from "../../tool-cost-providers";
import { getCreditTotals } from "../totals";
import { CREDIT_USAGE_REPORT_ALIAS } from "../usage/constants";
import usageDefinition from "../usage/definition";
import { UsageActor, UsageCreditKind } from "../usage/enum";
import type { CreditUsageReportT } from "../usage/i18n";
import {
  costCarriesMargin,
  CreditUsageReportRepository,
} from "../usage/repository";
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
  answers: [COUNT, "higher"],
  guestShare: [SHARE, undefined],
  freeShare: [SHARE, undefined],
  paidShare: [SHARE, undefined],
  costedSpendUsd: [DOLLARS, undefined],
  originMissingShare: [SHARE, "lower"],
  costCoverage: [SHARE, "higher"],
  upstreamCostUsd: [DOLLARS, "lower"],
  freeCostUsd: [DOLLARS, "lower"],
  marginUsd: [DOLLARS, "higher"],
  marginPct: [SHARE, "higher"],
} as const satisfies Partial<
  Record<keyof Figures, readonly [SenseUnit, "higher" | "lower" | undefined]>
>;
type NumberName = keyof typeof NUMBERS;

/** Only for an installation that sells credits. */
const SALES_COLUMNS = [
  "usd",
  "marginPct",
  "freeShare",
  "purchasedShare",
  "subscriptionShare",
  "grantsShare",
  "unknownShare",
];

const TOOL_SERVICES: ReadonlySet<string | null> = new Set(
  Object.values(TOOL_COST_PROVIDERS).map(({ modelId }) => modelId),
);

/** Search engines and page readers stand under what they were used for. */
function isToolService(model: string | null): boolean {
  return TOOL_SERVICES.has(model);
}

/** What costs the most leads, a row without a cost goes last. */
function byCost(rows: readonly BreakdownRow[]): BreakdownRow[] {
  return rows.toSorted(
    (a, b) => (b.metrics.costUsd ?? -1) - (a.metrics.costUsd ?? -1),
  );
}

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
    const filterData = {
      actor: data.actor,
      creditKind: data.creditKind,
      includeInternal: data.includeInternal,
      ...(data.model ? { model: data.model } : {}),
      ...(data.feature ? { feature: data.feature } : {}),
      ...(data.provider ? { provider: data.provider } : {}),
      ...(data.person ? { person: data.person } : {}),
    };
    const drill = (filters?: SenseLink["data"], label?: string): SenseLink =>
      open(CREDIT_USAGE_REPORT_ALIAS, { ...filterData, ...filters }, label);
    const reportLink = drill(undefined, t("get.title"));
    const link = data.onReport ? undefined : reportLink;
    const wants = (name: keyof Figures): boolean =>
      wantsFigure(data.figures, name);
    const [answer, totals, websiteOn, creditSalesOn] = await Promise.all([
      CreditUsageReportRepository.getReport(
        usageDefinition.GET.requestSchema.parse({
          ...reportLink.data,
          peopleBy: data.peopleBy,
          peopleDescending: data.peopleDescending,
        }),
        logger,
        t,
        locale,
      ),
      wants("creditsPurchased") || wants("creditsUnused")
        ? getCreditTotals(win)
        : undefined,
      isWebsiteOn(),
      isCreditSalesOn(),
    ]);
    if (!answer.success) {
      return answer;
    }
    const report = answer.data;
    const closedColumns = new Set([
      ...(creditSalesOn ? [] : SALES_COLUMNS),
      ...(websiteOn && !data.person ? [] : ["guestShare"]),
      ...(data.person ? ["spenders"] : []),
    ]);
    const openColumns = (columns: SenseColumn[]): SenseColumn[] =>
      columns.filter(({ id }) => !closedColumns.has(id));
    const { kpis } = report;
    const coverage = formatAnalyticsValue(kpis.costCoverage.value, {
      format: "percent",
      locale,
    });
    const creditValue = formatAnalyticsValue(CREDIT_VALUE_USD, {
      format: "currency",
      locale,
    });
    const costed = formatAnalyticsValue(kpis.costedSpendUsd.value, {
      format: "currency",
      locale,
    });
    const usageTrend = report.spendByKind.series.reduce<number[]>(
      (sums, series) =>
        series.values.map((value, index) => value + (sums[index] ?? 0)),
      [],
    );
    const number = (
      name: NumberName,
      note?: string,
      target?: SenseLink,
    ): Figures[NumberName] => {
      const [unit, better] = NUMBERS[name];
      const unproven =
        name === "upstreamCostUsd"
          ? // No recorded cost is not a cost of zero.
            kpis.costCoverage.value === 0
          : (name === "marginUsd" || name === "marginPct") &&
            !costCarriesMargin(kpis.costCoverage.value);
      return wants(name)
        ? comparedFigure(unproven ? { value: null } : kpis[name], unit, {
            range: win,
            better,
            note:
              unproven && name !== "upstreamCostUsd"
                ? t("widget.extra.notEnoughCost")
                : note,
            link: target ?? link,
            ...(name === "creditsSpent" ? { trend: usageTrend } : {}),
          })
        : undefined;
    };
    const lines = (
      name:
        | "spendByActor"
        | "spendByFunding"
        | "costVsSpend"
        | "creditsByDay"
        | "costByDay",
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
            {
              range: win,
              link,
              note,
              pointLink: {
                tool: CREDIT_USAGE_REPORT_ALIAS,
                data: { ...filterData, range: AnalyticsRange.CUSTOM },
                from: "from",
                to: "to",
              },
            },
          )
        : undefined;
    const displayName = (id: string): string =>
      id === "chat" ? t("widget.label.chat") : (report.featureLabels[id] ?? id);
    /** The margin, or in words why the recorded cost does not carry one. */
    const marginCell = (
      margin: number | null | undefined,
      costUsd: number | null | undefined,
    ): number | string | null =>
      margin ??
      (costUsd === null || costUsd === undefined
        ? null
        : t("widget.extra.notEnoughCost"));
    /** A percentage, or the old value where it would only show how small that was. */
    const changeCell = ({
      credits,
      previousCredits,
    }: BreakdownRow["metrics"]): number | string | null => {
      const change = kpiChange(credits ?? 0, previousCredits, "credits");
      if (!change) {
        return null;
      }
      if (change.kind === "relative") {
        return change.amount;
      }
      return previousCredits
        ? t("widget.extra.before", {
            value: formatAnalyticsValue(previousCredits, {
              format: "credits",
              locale,
            }),
          })
        : t("widget.extra.newSpend");
    };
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
        columns: openColumns([
          textColumn("name", t(`widget.breakdown.${filter}`)),
          numberColumn("credits", t("widget.column.credits")),
          numberColumn("change", t("widget.extra.change"), SHARE),
          numberColumn("usd", t("widget.column.usd"), DOLLARS),
          numberColumn("costUsd", t("widget.column.costUsd"), DOLLARS),
          numberColumn("costCoverage", t("widget.extra.costedPct"), SHARE),
          numberColumn("marginPct", t("widget.column.marginPct"), SHARE),
          numberColumn("spenders", t("widget.column.spenders")),
          numberColumn("guestShare", t("widget.extra.guestPct"), SHARE),
        ]),
        rows: rows.map(({ key, metrics }) => ({
          key: key ?? "none",
          cells: {
            name: key ? displayName(key) : unknown,
            credits: metrics.credits ?? 0,
            change: changeCell(metrics),
            usd: metrics.usd ?? 0,
            costUsd: metrics.costUsd ?? null,
            costCoverage: metrics.costCoverage ?? null,
            marginPct: marginCell(metrics.marginPct, metrics.costUsd),
            spenders: metrics.spenders ?? 0,
            guestShare: metrics.guestShare ?? null,
          },
          link: key === null ? undefined : drill({ [filter]: key }),
        })),
      };
    };
    const topSpenders: Figures["topSpenders"] = wants("topSpenders")
      ? {
          kind: "records",
          range: coveredDays(win),
          note: t("widget.breakdown.topSpendersHint"),
          columns: openColumns([
            textColumn("spender", t("widget.breakdown.spender")),
            {
              ...textColumn("topModel", t("widget.column.topModel")),
              compactLabel: true,
            },
            {
              ...dateColumn("last", t("widget.column.last")),
              compactLabel: true,
            },
            numberColumn("answers", t("widget.column.answers")),
            numberColumn("credits", t("widget.column.credits")),
            numberColumn("usd", t("widget.column.usd"), DOLLARS),
            numberColumn("costUsd", t("widget.column.costUsd"), DOLLARS),
            numberColumn("marginPct", t("widget.column.marginPct"), SHARE),
            numberColumn("freeShare", t("widget.extra.freePct"), SHARE),
            numberColumn("purchasedShare", t("widget.extra.boughtPct"), SHARE),
            numberColumn("subscriptionShare", t("widget.extra.subPct"), SHARE),
            numberColumn("grantsShare", t("widget.extra.grantsPct"), SHARE),
            numberColumn("unknownShare", t("widget.extra.unknownPct"), SHARE),
          ]),
          rows: report.topSpenders.map((row) => {
            const { userId, leadId } = row;
            const label =
              row.email ??
              userId ??
              (leadId
                ? t("widget.label.guest", { id: leadId.slice(0, 8) })
                : t("widget.label.unknownGuest"));
            return {
              key: userId ?? leadId ?? "unknown",
              cells: {
                spender: label,
                topModel: row.topModel ? displayName(row.topModel) : null,
                last: row.lastActivity,
                answers: row.answers,
                credits: row.credits,
                usd: row.usd,
                costUsd: row.costUsd,
                marginPct: marginCell(row.marginPct, row.costUsd),
                freeShare: row.freeShare,
                purchasedShare: row.purchasedShare,
                subscriptionShare: row.subscriptionShare,
                grantsShare: row.grantsShare,
                unknownShare: row.unknownShare,
              },
              // First their days and models, from there their account.
              link: userId
                ? data.person
                  ? { tool: USERS_VIEW_ALIAS, data: { userId } }
                  : drill({ person: userId })
                : leadId
                  ? { tool: "leads_id_GET", urlPathParams: { id: leadId } }
                  : undefined,
            };
          }),
          filteredTotal: Math.max(
            report.kpis.activeSpenders.value,
            report.topSpenders.length,
          ),
          nextCursor: null,
        }
      : undefined;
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
      creditsSpent: number(
        "creditsSpent",
        data.person
          ? undefined
          : t("widget.extra.spendersHint", {
              count: String(kpis.activeSpenders.value),
            }),
      ),
      spendUsd: number("spendUsd", t("widget.hint.spendUsd", { creditValue })),
      activeSpenders: number("activeSpenders", t("widget.hint.activeSpenders")),
      answers: number("answers", t("widget.hint.answers")),
      guestShare: number(
        "guestShare",
        t("widget.hint.guestShare"),
        drill({ actor: UsageActor.GUESTS }),
      ),
      freeShare: number(
        "freeShare",
        t("widget.hint.freeShare"),
        drill({ creditKind: UsageCreditKind.FREE }),
      ),
      paidShare: number(
        "paidShare",
        t("widget.extra.paidShareHint2", {
          missing: formatAnalyticsValue(kpis.originMissingShare.value, {
            format: "percent",
            locale,
          }),
        }),
        drill({ creditKind: UsageCreditKind.PURCHASED }),
      ),
      originMissingShare: number("originMissingShare"),
      costCoverage: number("costCoverage"),
      costedSpendUsd: number(
        "costedSpendUsd",
        t("widget.hint.upstreamCostUsd", { coverage }),
      ),
      upstreamCostUsd: number(
        "upstreamCostUsd",
        kpis.costCoverage.value < 1
          ? t("widget.hint.upstreamCostUsd", { coverage })
          : undefined,
      ),
      freeCostUsd: number(
        "freeCostUsd",
        t("widget.extra.freeCostHint3", {
          credits: formatAnalyticsValue(kpis.freeCredits.value, {
            format: "credits",
            locale,
          }),
          coverage: formatAnalyticsValue(kpis.freeCostCoverage.value, {
            format: "percent",
            locale,
          }),
        }),
        drill({ creditKind: UsageCreditKind.FREE }),
      ),
      marginUsd: number(
        "marginUsd",
        t("widget.extra.marginHint2", { value: costed }),
      ),
      marginPct: number(
        "marginPct",
        t("widget.extra.markupPctHint", { creditValue }),
      ),
      topSpenders,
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
          ...(creditSalesOn && {
            costedSpendUsd: t("widget.extra.costedSpend"),
          }),
          upstreamCostUsd: t("widget.series.upstreamCostUsd"),
        },
        t("widget.chart.costNote"),
      ),
      creditsByDay: lines(
        "creditsByDay",
        {
          buckets: report.spendByKind.buckets,
          series: [{ key: "credits", values: usageTrend }],
        },
        COUNT,
        { credits: t("widget.column.credits") },
      ),
      costByDay: lines("costByDay", report.costVsSpend, DOLLARS, {
        upstreamCostUsd: t("widget.series.upstreamCostUsd"),
      }),
      byModel: table(
        "byModel",
        byCost(report.byModel.filter(({ key }) => !isToolService(key))),
        "model",
        t("widget.label.noModel"),
      ),
      byFeature: table(
        "byFeature",
        byCost(report.byFeature),
        "feature",
        t("widget.label.noFeature"),
      ),
      byProvider: table(
        "byProvider",
        byCost(report.byProvider),
        "provider",
        t("widget.label.noProvider"),
      ),
    });
  }
}
