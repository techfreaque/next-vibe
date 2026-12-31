/** Key figures of the platform as results every dashboard can show. */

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
import {
  coveredDays,
  moneyUnit,
  numberColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import type { SenseUnit } from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isValidEnumValue } from "next-vibe/unified-ui/_shared/enum";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import { formatAnalyticsValue } from "next-vibe/unified-ui/analytics/format";
import type { AnalyticsWindow } from "next-vibe/unified-ui/analytics/window";

import { CREDIT_USAGE_REPORT_ALIAS } from "@/credits/analytics/usage/constants";
import { CreditUsageReportRepository } from "@/credits/analytics/usage/repository";
import { ACQUISITION_REPORT_ALIAS } from "@/leads/analytics/acquisition/constants";
import { LeadChannelFilter, TrafficFilter } from "@/leads/analytics/enum";
import { FUNNEL_REPORT_ALIAS } from "@/leads/analytics/funnel/constants";
import { REVENUE_REPORT_ALIAS } from "@/payment/analytics/revenue/constants";
import { REFERRAL_CODE_REPORT_ALIAS } from "@/referral/admin/code/constants";
import { REFERRAL_OVERVIEW_ALIAS } from "@/referral/admin/overview/constants";

import { type BusinessOverviewT, scopedTranslation } from "../overview/i18n";
import { attentionItems } from "./attention";
import type {
  BusinessFiguresRequestOutput,
  BusinessFiguresResponseOutput,
} from "./definition";
import {
  type BusinessSection,
  type BusinessSections,
  loadSections,
} from "./sections";

type Figures = BusinessFiguresResponseOutput;
type FigureName = keyof Figures;

const COUNT: SenseUnit = { kind: "count" };
const SHARE: SenseUnit = { kind: "ratio" };
const DOLLARS = moneyUnit("USD");

/** The reports a figure is made of. Only these are read. */
const NEEDS: Record<FigureName, readonly BusinessSection[]> = {
  visits: ["acquisition"],
  newLeads: ["acquisition"],
  signups: ["acquisition"],
  payers: ["money"],
  collected: ["money"],
  aiUsage: ["money"],
  aiMargin: ["money"],
  botShare: ["acquisition"],
  refusedToolCalls: ["ops"],
  attention: ["acquisition", "referral", "money", "ops"],
  leadsOverTime: ["acquisition"],
  collectedOverTime: ["money"],
  sources: ["acquisition", "money"],
  referralCodes: ["referral", "money"],
};

interface Scope {
  sections: Partial<BusinessSections>;
  win: AnalyticsWindow;
  t: BusinessOverviewT;
  open: ReturnType<typeof analyticsLink>;
  write: Record<"count" | "money" | "share", (value: number) => string>;
}

function ratio(part: number, whole: number): number | null {
  return whole > 0 ? part / whole : null;
}

function acquisitionFigures({
  sections: { acquisition, money },
  win,
  t,
  open,
  write,
}: Scope): Partial<Figures> {
  if (!acquisition) {
    return {};
  }
  const { kpis, trend, topSources, abuse } = acquisition;
  const values = (key: string): number[] | undefined =>
    trend.series.find((line) => line.key === key)?.values;
  const excluded = (
    kind: "Leads" | "Visits",
    bots: number,
    unknown: number,
  ): string | undefined =>
    unknown > 0
      ? t(`get.widget.kpi.excluded${kind}Hint`, {
          bots: write.count(bots),
          unknown: write.count(unknown),
        })
      : bots > 0
        ? t(`get.widget.kpi.bot${kind}Hint`, { count: write.count(bots) })
        : undefined;
  const humans = open(ACQUISITION_REPORT_ALIAS, {
    traffic: TrafficFilter.HUMANS,
  });
  const signupRate = ratio(kpis.signups.value, kpis.humanLeads.value);
  const share = (read: "value" | "previous"): number | null => {
    const [bots, known, unknown] = [
      kpis.botLeads[read],
      kpis.humanLeads[read],
      kpis.unknownLeads[read],
    ];
    return bots === null || known === null
      ? null
      : ratio(bots, bots + known + (unknown ?? 0));
  };
  const bots = write.count(kpis.botLeads.value);
  const inRows = topSources.reduce(
    (sum, { metrics }) => sum + (metrics.revenueUsd ?? 0),
    0,
  );
  return {
    visits: comparedFigure(kpis.visits, COUNT, {
      range: win,
      better: "higher",
      note: excluded("Visits", kpis.botVisits.value, kpis.unknownVisits.value),
      trend: values("visits"),
      link: humans,
    }),
    newLeads: comparedFigure(kpis.humanLeads, COUNT, {
      range: win,
      better: "higher",
      note: excluded("Leads", kpis.botLeads.value, kpis.unknownLeads.value),
      trend: values("leads"),
      link: humans,
    }),
    signups: comparedFigure(kpis.signups, COUNT, {
      range: win,
      better: "higher",
      note:
        signupRate === null
          ? undefined
          : t("get.widget.kpi.signupRateHint", {
              rate: write.share(signupRate),
            }),
      trend: values("signups"),
      link: open(FUNNEL_REPORT_ALIAS),
    }),
    botShare: comparedFigure(
      { value: share("value"), previous: share("previous") },
      SHARE,
      {
        range: win,
        better: "lower",
        note: abuse.topPrefix
          ? t("get.widget.kpi.botShareTopHint", {
              count: bots,
              prefix: abuse.topPrefix,
            })
          : t("get.widget.kpi.botShareHint", { count: bots }),
        link: open(ACQUISITION_REPORT_ALIAS, { traffic: TrafficFilter.BOTS }),
      },
    ),
    leadsOverTime: linesFigure(
      win,
      [
        {
          key: "leads",
          label: t("get.widget.series.leads"),
          unit: COUNT,
          values: values("leads") ?? [],
        },
        {
          key: "signups",
          label: t("get.widget.series.signups"),
          unit: COUNT,
          values: values("signups") ?? [],
        },
      ],
      {
        range: win,
        note: t("get.widget.trafficChartHint"),
        link: open(
          ACQUISITION_REPORT_ALIAS,
          undefined,
          t("get.widget.open.acquisition"),
        ),
        pointLink: {
          tool: ACQUISITION_REPORT_ALIAS,
          data: { range: AnalyticsRange.CUSTOM },
          from: "from",
          to: "to",
        },
      },
    ),
    sources: {
      kind: "groups",
      range: coveredDays(win),
      columns: [
        textColumn("source", t("get.widget.sourcesDimension")),
        numberColumn("leads", t("get.widget.columns.leads")),
        numberColumn("signups", t("get.widget.columns.signups")),
        numberColumn("payers", t("get.widget.columns.payers")),
        numberColumn("revenue", t("get.widget.columns.revenueUsd"), DOLLARS),
        numberColumn("share", t("get.widget.revenueShare"), SHARE),
      ],
      rows: topSources.map(({ key, metrics }) => {
        const channel = key ?? LeadChannelFilter.UNATTRIBUTED;
        return {
          key: channel,
          cells: {
            source: isValidEnumValue(LeadChannelFilter, channel)
              ? t(channel)
              : channel,
            leads: metrics.leads ?? 0,
            signups: metrics.signups ?? 0,
            payers: metrics.payers ?? 0,
            revenue: metrics.revenueUsd ?? 0,
            share: ratio(metrics.revenueUsd ?? 0, inRows),
          },
          link: open(ACQUISITION_REPORT_ALIAS, {
            channelType: channel,
            traffic: TrafficFilter.HUMANS,
          }),
        };
      }),
      filteredTotal: topSources.length,
      nextCursor: null,
      note: [
        t("get.widget.sourcesHint"),
        ...(money
          ? [
              t("get.widget.footerSources", {
                rows: write.money(inRows),
                total: write.money(money.kpis.revenueUsd.value),
              }),
            ]
          : []),
      ].join(". "),
      link: open(FUNNEL_REPORT_ALIAS, undefined, t("get.widget.open.funnel")),
    },
  };
}

function moneyFigures(
  { sections: { money }, win, t, open, write }: Scope,
  hasRecordedCost: boolean | null,
): Partial<Figures> {
  if (!money) {
    return {};
  }
  const { kpis, trend } = money;
  const values = (key: string): number[] | undefined =>
    trend.series.find((line) => line.key === key)?.values;
  const cost = write.money(kpis.upstreamCostUsd.value);
  const guests = write.money(kpis.guestSpendUsd.value);
  const costBefore = kpis.upstreamCostUsd.previous;
  const { marginUsd: margin, costedSpendUsd: costed } = kpis;
  const marginRate = ratio(margin.value, costed.value);
  const revenue = open(REVENUE_REPORT_ALIAS);
  const usage = open(CREDIT_USAGE_REPORT_ALIAS, { includeInternal: false });
  return {
    payers: comparedFigure(kpis.payingCustomers, COUNT, {
      range: win,
      better: "higher",
      note: t("get.widget.kpi.payersHint"),
      link: revenue,
    }),
    collected: comparedFigure(kpis.revenueUsd, DOLLARS, {
      range: win,
      better: "higher",
      note: t("get.widget.kpi.revenueHint"),
      trend: values("revenueUsd"),
      link: revenue,
    }),
    aiUsage: comparedFigure(kpis.creditSpendUsd, DOLLARS, {
      range: win,
      better: "higher",
      note:
        hasRecordedCost === null
          ? t("platformSummary.unavailable")
          : !hasRecordedCost
            ? t("get.widget.kpi.creditSpendHintNoCost", { guests })
            : costBefore === null
              ? t(
                  win.previousFrom === null
                    ? "get.widget.kpi.creditSpendHintNoCompare"
                    : "get.widget.kpi.creditSpendHintNoPrevCost",
                  { cost, guests },
                )
              : t("get.widget.kpi.creditSpendHint", {
                  cost,
                  guests,
                  previous: write.money(costBefore),
                }),
      trend: values("spendUsd"),
      link: usage,
    }),
    aiMargin:
      marginRate === null
        ? comparedFigure(
            { ...margin, value: hasRecordedCost ? margin.value : null },
            DOLLARS,
            {
              range: win,
              better: "higher",
              note: hasRecordedCost
                ? t("get.widget.kpi.marginHint", { cost })
                : t("platformSummary.unavailable"),
              link: usage,
            },
          )
        : comparedFigure(
            {
              value: marginRate,
              previous:
                margin.previous === null || costed.previous === null
                  ? null
                  : ratio(margin.previous, costed.previous),
            },
            SHARE,
            {
              range: win,
              better: "higher",
              note: t("get.widget.kpi.marginRateHint", {
                margin: write.money(margin.value),
                base: write.money(costed.value),
                coverage: write.share(
                  ratio(costed.value, kpis.creditSpendUsd.value) ?? 0,
                ),
              }),
              link: usage,
            },
          ),
    collectedOverTime: linesFigure(
      win,
      [
        {
          key: "revenueUsd",
          label: t("get.widget.series.revenueUsd"),
          unit: DOLLARS,
          values: values("revenueUsd") ?? [],
        },
      ],
      {
        range: win,
        note: t("get.widget.moneyChartHint"),
        link: open(
          REVENUE_REPORT_ALIAS,
          undefined,
          t("get.widget.open.revenue"),
        ),
      },
    ),
  };
}

function referralFigures({
  sections: { referral, money },
  win,
  t,
  open,
  write,
}: Scope): Partial<Figures> {
  if (!referral) {
    return {};
  }
  return {
    referralCodes: {
      kind: "groups",
      range: coveredDays(win),
      columns: [
        textColumn("code", t("get.widget.referralsDimension")),
        numberColumn("clicks", t("get.widget.columns.clicks")),
        numberColumn("signups", t("get.widget.columns.signups")),
        numberColumn("rate", t("get.widget.columns.clickToSignup"), SHARE),
        numberColumn("payers", t("get.widget.columns.payers")),
        numberColumn("revenue", t("get.widget.columns.revenueUsd"), DOLLARS),
      ],
      rows: referral.topCodes.map(({ key, metrics }) => ({
        key: key ?? "none",
        cells: {
          code: key,
          clicks: metrics.clicks ?? 0,
          signups: metrics.signups ?? 0,
          rate: ratio(metrics.signups ?? 0, metrics.clicks ?? 0),
          payers: metrics.payers ?? 0,
          revenue: metrics.revenueUsd ?? 0,
        },
        link: key ? open(REFERRAL_CODE_REPORT_ALIAS, { code: key }) : undefined,
      })),
      filteredTotal: referral.topCodes.length,
      nextCursor: null,
      note: [
        t("get.widget.referralsHint"),
        ...(money
          ? [
              t("get.widget.footerReferrals", {
                rows: write.money(referral.kpis.revenueUsd.value),
                total: write.money(money.kpis.revenueUsd.value),
              }),
            ]
          : []),
      ].join(". "),
      link: open(
        REFERRAL_OVERVIEW_ALIAS,
        undefined,
        t("get.widget.open.referrals"),
      ),
    },
  };
}

function operationsFigures(scope: Scope): Partial<Figures> {
  const { sections, win } = scope;
  return {
    refusedToolCalls: sections.ops
      ? comparedFigure(
          { value: sections.ops.toolOutOfCreditsRefusals },
          COUNT,
          {
            range: win,
            better: "lower",
          },
        )
      : undefined,
    // Without one of the reports "nothing to do" would be a guess.
    attention: NEEDS.attention.every((name) => sections[name])
      ? { kind: "status", items: attentionItems(scope) }
      : undefined,
  };
}

export class BusinessFiguresRepository {
  static async read(
    data: BusinessFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Figures>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const win = analyticsSourceWindow(data);
      const wanted = new Set(
        Object.entries(NEEDS).flatMap(([name, needs]) =>
          wantsFigure(data.figures, name) ? needs : [],
        ),
      );
      const scope: Scope = {
        sections: await loadSections(wanted, win, logger, locale),
        win,
        t,
        open: analyticsLink(win, data.granularity),
        write: {
          count: (value) => formatAnalyticsValue(value, { locale }),
          money: (value) =>
            formatAnalyticsValue(value, { format: "currency", locale }),
          share: (value) =>
            formatAnalyticsValue(value, { format: "percent", locale }),
        },
      };
      const { money } = scope.sections;
      let hasRecordedCost: boolean | null =
        (money?.kpis.costedSpendUsd.value ?? 0) > 0;
      // A sub-cent credit valuation can round to zero even with recorded costs.
      if (
        money &&
        !hasRecordedCost &&
        (wantsFigure(data.figures, "aiUsage") ||
          wantsFigure(data.figures, "aiMargin"))
      ) {
        try {
          const usage = await CreditUsageReportRepository.headline(win);
          hasRecordedCost = usage.estimatedCostUsd !== null;
        } catch (error) {
          hasRecordedCost = null;
          logger.error(
            "Business figures: could not check for recorded usage costs",
            parseError(error),
          );
        }
      }
      const all: Partial<Figures> = {
        ...acquisitionFigures(scope),
        ...moneyFigures(scope, hasRecordedCost),
        ...referralFigures(scope),
        ...operationsFigures(scope),
      };
      return success(
        Object.fromEntries(
          Object.entries(all).filter(([name]) =>
            wantsFigure(data.figures, name),
          ),
        ),
      );
    } catch (error) {
      logger.error("Failed to read the business figures", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
