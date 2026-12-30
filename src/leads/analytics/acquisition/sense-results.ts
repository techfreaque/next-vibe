import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { formatDate } from "next-vibe/core/i18n/core/localization-utils";
import {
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
import type {
  SenseLink,
  SenseResult,
  SenseUnit,
} from "next-vibe/dataflow/views/contracts/schema";
import {
  ANALYTICS_BUCKET_KEY,
  AnalyticsRange,
} from "next-vibe/unified-ui/analytics/enum";
import { formatBucketLabel } from "next-vibe/unified-ui/analytics/format";
import { nextBucket, toDayKey } from "next-vibe/unified-ui/analytics/window";
import { scopedTranslation as evidenceTranslation } from "next-vibe/unified-ui/templates/states/i18n";

import { LEADS_LIST_ALIAS } from "@/leads/list/constants";

import { dimensionFilter, dimensionValueLabel } from "../dimension-label";
import { FunnelReach, LeadDimension, TrafficFilter } from "../enum";
import type { LeadFiguresResponseOutput } from "../figures/definition";
import {
  DIMENSION_LABEL,
  type LeadDrillFilters,
  type LeadSegmentFilters,
} from "../filters";
import { scopedTranslation as leadTranslation } from "../i18n";
import {
  acquisitionVisits,
  computeTrafficConversionBridge,
  rankSourceContributions,
} from "./analysis";
import { ACQUISITION_REPORT_ALIAS } from "./constants";
import type { AcquisitionReportResponseOutput } from "./definition";
import { scopedTranslation } from "./i18n";

export const ACQUISITION_FIGURES = [
  "acquisitionBridge",
  "acquisitionContribution",
  "acquisitionSources",
  "acquisitionAgents",
  "acquisitionBrowserLanguages",
  "acquisitionVisits",
  "acquisitionSignups",
  "acquisitionAutomatedSignups",
  "acquisitionPayers",
  "acquisitionVisitRate",
  "acquisitionHumanLeads",
  "acquisitionBotLeads",
  "acquisitionFirstChats",
  "acquisitionConversions",
  "acquisitionLeadTrend",
  "acquisitionVisitTrend",
  "acquisitionBotTrend",
] as const;

type FigureName = (typeof ACQUISITION_FIGURES)[number];
export type AcquisitionFigures = Pick<LeadFiguresResponseOutput, FigureName>;

const COUNT: SenseUnit = { kind: "count" };
const RATE: SenseUnit = { kind: "ratio" };

export function acquisitionResults(
  report: AcquisitionReportResponseOutput,
  segments: LeadSegmentFilters,
  locale: CountryLanguage,
  figures?: readonly string[],
): AcquisitionFigures {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: leadT } = leadTranslation.scopedT(locale);
  const { window: period, kpis, trend } = report;
  const visits = acquisitionVisits(report);
  const range = {
    from: new Date(period.from),
    to: nextBucket(new Date(period.to), "day"),
  };
  const reached = (
    step: NonNullable<LeadDrillFilters["reached"]>,
  ): LeadDrillFilters => ({
    reached: step,
    reachedFrom: period.from,
    reachedTo: period.to,
  });
  const created = { createdFrom: period.from, createdTo: period.to };
  const leads = (params: LeadDrillFilters): SenseLink => ({
    tool: LEADS_LIST_ALIAS,
    data: { ...segments, ...params },
  });
  const evidence = (
    metric: "signups" | "payers",
    bucket?: string,
    label?: string,
  ): SenseLink => ({
    tool: ACQUISITION_REPORT_ALIAS,
    label,
    data: {
      ...segments,
      dimension: report.dimensionUsed,
      granularity: ANALYTICS_BUCKET_KEY[period.bucket],
      range: AnalyticsRange.CUSTOM,
      from: period.from,
      to: period.to,
      evidence: { metric, page: 1, ...(bucket ? { bucket } : {}) },
    },
  });
  const values = (key: string): number[] =>
    trend.series.find((line) => line.key === key)?.values ?? [];
  const line = (
    key: string,
    label: string,
  ): {
    key: string;
    label: string;
    unit: SenseUnit;
    values: number[];
  } => ({
    key,
    label,
    unit: COUNT,
    values: values(key),
  });
  const chartWindow = {
    from: range.from,
    bucket: period.bucket,
    buckets: trend.buckets,
  };
  const signupValues = values("signups");
  const peakIndex = signupValues.reduce(
    (best, count, index) => (count > (signupValues[best] ?? 0) ? index : best),
    0,
  );
  const peak = signupValues[peakIndex] ? trend.buckets[peakIndex] : undefined;
  const formatCount = new Intl.NumberFormat(stableIntlLocale(locale));
  const hasAutomation =
    kpis.automatedSignups.value > 0 ||
    (kpis.automatedSignups.previous ?? 0) > 0;
  const requestedFigure = (name: FigureName): boolean =>
    wantsFigure(figures, name);

  const { t: evidenceT } = evidenceTranslation.scopedT(locale);
  const leadsColumn = numberColumn(
    "leads",
    leadT("leadAnalytics.metrics.leads"),
  );
  const signupsColumn = numberColumn(
    "signups",
    leadT("leadAnalytics.metrics.signups"),
  );
  const payerColumn = numberColumn("payers", t("widget.firstPayments"));
  const sourceColumn = textColumn(
    "source",
    leadT(DIMENSION_LABEL[report.dimensionUsed]),
  );
  const sourceEvidence = (
    metric: "signups" | "payers",
    source: string | null,
    label: string,
  ): SenseLink => ({
    ...evidence(metric, undefined, label),
    data: {
      ...evidence(metric).data,
      evidence: {
        metric,
        page: 1,
        ...(source === null ? { sourceMissing: true } : { sourceKey: source }),
      },
    },
  });
  const sourceRows: Extract<SenseResult, { kind: "records" }>["rows"] =
    requestedFigure("acquisitionSources")
      ? report.breakdown
          .toSorted(
            (a, b) =>
              (b.metrics.payers ?? 0) - (a.metrics.payers ?? 0) ||
              (b.metrics.signups ?? 0) - (a.metrics.signups ?? 0),
          )
          .map(({ key, metrics }) => {
            const source = dimensionValueLabel(key, leadT);
            const id = JSON.stringify(key);
            return {
              key: id,
              cells: {
                source,
                payers: metrics.payers ?? 0,
                signups: metrics.signups ?? 0,
                leads: metrics.leads ?? 0,
              },
              link: leads({
                ...created,
                ...dimensionFilter(report.dimensionUsed, key),
              }),
              actions: [
                sourceEvidence(
                  "payers",
                  key,
                  evidenceT("evidence.payerCount", {
                    count: formatCount.format(metrics.payers ?? 0),
                  }),
                ),
                sourceEvidence(
                  "signups",
                  key,
                  evidenceT("evidence.signupCount", {
                    count: formatCount.format(metrics.signups ?? 0),
                  }),
                ),
              ],
              detail: {
                label: evidenceT("evidence.sourceDetails"),
                columns: [
                  numberColumn(
                    "botShare",
                    leadT("leadAnalytics.metrics.botShare"),
                    RATE,
                  ),
                  numberColumn("visits", leadT("leadAnalytics.metrics.visits")),
                  numberColumn(
                    "revenueUsd",
                    t("widget.revenue"),
                    moneyUnit("USD"),
                  ),
                ],
                rows: [
                  {
                    key: id,
                    cells: {
                      botShare: metrics.botShare ?? null,
                      visits: metrics.visits ?? null,
                      revenueUsd: metrics.revenueUsd ?? null,
                    },
                  },
                ],
              },
            };
          })
      : [];
  const today = new Date();
  const languagesSince = new Date(today.getTime() - 30 * 86_400_000);
  const bridge = computeTrafficConversionBridge({
    currentVisits: kpis.humanVisits.value,
    priorVisits: kpis.humanVisits.previous,
    currentSignups: kpis.visitSignups?.value ?? 0,
    priorSignups: kpis.visitSignups?.previous ?? null,
    comparableVisits:
      visits.comparableVisits && kpis.visitSignups?.value !== undefined,
  });
  const signedCount = new Intl.NumberFormat(stableIntlLocale(locale), {
    signDisplay: "exceptZero",
  });
  const percent = new Intl.NumberFormat(stableIntlLocale(locale), {
    style: "percent",
    maximumFractionDigits: 1,
  });
  const bridgeNote =
    bridge.kind === "ready"
      ? [
          t("widget.bridgeFormula", {
            prior: formatCount.format(bridge.priorSignups),
            traffic: signedCount.format(bridge.trafficEffect),
            conversion: signedCount.format(bridge.conversionEffect),
            current: formatCount.format(bridge.currentSignups),
          }),
          hasAutomation ? t("widget.bridgeWithoutAutomated") : undefined,
        ]
          .filter(Boolean)
          .join(" ")
      : bridge.reason === "coverage" && report.coverage.visitsSince
        ? t("widget.bridgeUnavailableCoverage", {
            date: formatDate(
              new Date(`${report.coverage.visitsSince}T12:00:00Z`),
              locale,
              "PP",
            ),
          })
        : t(
            bridge.reason === "zeroVisits"
              ? "widget.bridgeUnavailableZero"
              : "widget.bridgeUnavailableNoPrior",
          );
  const contributions = requestedFigure("acquisitionContribution")
    ? rankSourceContributions(report.sourceComparison ?? []).slice(0, 8)
    : [];
  return {
    acquisitionBridge: requestedFigure("acquisitionBridge")
      ? {
          kind: "records",
          range: coveredDays(range),
          note: bridgeNote,
          columns: [
            textColumn("step", t("widget.whyTitle")),
            textColumn("detail", t("widget.bridgeTitle")),
            signupsColumn,
          ],
          rows:
            bridge.kind === "ready"
              ? [
                  {
                    key: "prior",
                    cells: {
                      step: t("widget.bridgePrior"),
                      detail:
                        period.previousFrom && period.previousTo
                          ? evidenceT("scope.range", {
                              from: formatDate(
                                new Date(`${period.previousFrom}T12:00:00Z`),
                                locale,
                                "PP",
                              ),
                              to: formatDate(
                                new Date(`${period.previousTo}T12:00:00Z`),
                                locale,
                                "PP",
                              ),
                            })
                          : null,
                      signups: bridge.priorSignups,
                    },
                  },
                  {
                    key: "traffic",
                    cells: {
                      step: t("widget.bridgeTraffic"),
                      detail: t("widget.bridgeTrafficDetail", {
                        visitDelta: signedCount.format(bridge.visitDelta),
                        rate: percent.format(bridge.priorRate),
                      }),
                      signups: bridge.trafficEffect,
                    },
                  },
                  {
                    key: "conversion",
                    cells: {
                      step: t("widget.bridgeConversion"),
                      detail: t("widget.bridgeConversionDetail", {
                        rate: percent.format(bridge.currentRate),
                        visits: formatCount.format(bridge.currentVisits),
                      }),
                      signups: bridge.conversionEffect,
                    },
                  },
                ]
              : [],
          footer:
            bridge.kind === "ready"
              ? {
                  step: t("widget.bridgeCurrent"),
                  signups: bridge.currentSignups,
                }
              : undefined,
          filteredTotal: bridge.kind === "ready" ? 3 : 0,
          nextCursor: null,
        }
      : undefined,
    acquisitionContribution: requestedFigure("acquisitionContribution")
      ? {
          kind: "records",
          range: coveredDays(range),
          note: t(
            contributions.length
              ? "widget.contributionSubtitle"
              : "widget.contributionEmpty",
          ),
          columns: [
            sourceColumn,
            numberColumn("rate", t("widget.visitorToSignup"), RATE),
            numberColumn("change", t("widget.contributionTitle")),
          ],
          rows: contributions.map(
            ({ key, conversionRate, delta, signups }) => ({
              key: JSON.stringify(key),
              cells: {
                source: dimensionValueLabel(key, leadT),
                rate: conversionRate,
                change: delta,
              },
              tone: delta > 0 ? "good" : delta < 0 ? "critical" : "quiet",
              link: sourceEvidence(
                "signups",
                key,
                evidenceT("evidence.signupCount", {
                  count: formatCount.format(signups),
                }),
              ),
            }),
          ),
          filteredTotal: contributions.length,
          nextCursor: null,
        }
      : undefined,
    acquisitionSources: requestedFigure("acquisitionSources")
      ? {
          kind: "records",
          range: coveredDays(range),
          note: t("widget.breakdownSubtitle"),
          columns: [sourceColumn, payerColumn, signupsColumn, leadsColumn],
          rows: sourceRows,
          filteredTotal: sourceRows.length,
          nextCursor: null,
        }
      : undefined,
    acquisitionAgents: requestedFigure("acquisitionAgents")
      ? {
          kind: "groups",
          range: coveredDays(range),
          note: t("widget.agentsSubtitle"),
          columns: [
            textColumn("agent", leadT("leadAnalytics.dimension.botFamily")),
            leadsColumn,
            signupsColumn,
          ],
          rows: report.agents.map(({ key, metrics }) => ({
            key: JSON.stringify(key),
            cells: {
              agent: dimensionValueLabel(key, leadT),
              leads: metrics.leads ?? null,
              signups: metrics.signups ?? null,
            },
            link: leads({
              ...created,
              ...dimensionFilter(LeadDimension.BOT_FAMILY, key),
            }),
          })),
          filteredTotal: report.agents.length,
          nextCursor: null,
        }
      : undefined,
    acquisitionBrowserLanguages: requestedFigure("acquisitionBrowserLanguages")
      ? {
          kind: "groups",
          note: t("widget.browserLanguagesSubtitle"),
          columns: [
            textColumn(
              "language",
              leadT("leadAnalytics.dimension.browserLanguage"),
            ),
            leadsColumn,
          ],
          rows: report.browserLanguagesLast30Days.map(
            ({ language, count }) => ({
              key: language,
              cells: { language, leads: count },
              link: {
                tool: LEADS_LIST_ALIAS,
                data: {
                  traffic: TrafficFilter.NOT_BOTS,
                  browserLanguage: language,
                  createdFrom: toDayKey(languagesSince),
                  createdTo: toDayKey(today),
                },
              },
            }),
          ),
          filteredTotal: report.browserLanguagesLast30Days.length,
          nextCursor: null,
        }
      : undefined,
    acquisitionVisits: requestedFigure("acquisitionVisits")
      ? comparedFigure(
          { value: visits.currentVisits, previous: visits.previousVisits },
          COUNT,
          {
            range,
            note: t("widget.botsExcludedChip", {
              count: formatCount.format(kpis.botVisits.value),
            }),
            trend: values("humanVisits"),
            link: leads({
              traffic: TrafficFilter.HUMANS,
              ...reached(FunnelReach.VISITED),
            }),
          },
        )
      : undefined,
    acquisitionSignups: requestedFigure("acquisitionSignups")
      ? comparedFigure(kpis.signups, COUNT, {
          range,
          trend: signupValues,
          link: evidence("signups"),
        })
      : undefined,
    acquisitionAutomatedSignups: requestedFigure("acquisitionAutomatedSignups")
      ? comparedFigure(kpis.automatedSignups, COUNT, {
          range,
          better: "lower",
          note: hasAutomation ? t("widget.automatedSignupsHint") : undefined,
        })
      : undefined,
    acquisitionPayers: requestedFigure("acquisitionPayers")
      ? comparedFigure(kpis.payers, COUNT, {
          range,
          trend: values("payers"),
          link: evidence("payers"),
        })
      : undefined,
    acquisitionVisitRate: requestedFigure("acquisitionVisitRate")
      ? comparedFigure(
          { value: visits.currentRate, previous: visits.previousRate },
          RATE,
          {
            range,
            note: t(
              visits.currentRate === null
                ? "widget.visitorToSignupNoVisits"
                : "widget.visitorToSignupHint",
            ),
            link: evidence("signups"),
          },
        )
      : undefined,
    acquisitionHumanLeads: requestedFigure("acquisitionHumanLeads")
      ? comparedFigure(kpis.humanLeads, COUNT, {
          range,
          trend: values("humanLeads"),
          note:
            kpis.unknownLeads.value > 0
              ? t("widget.unknownLeadsHint", {
                  count: formatCount.format(kpis.unknownLeads.value),
                })
              : undefined,
          link: leads({ ...created, traffic: TrafficFilter.HUMANS }),
        })
      : undefined,
    acquisitionBotLeads: requestedFigure("acquisitionBotLeads")
      ? comparedFigure(kpis.botLeads, COUNT, {
          range,
          better: "lower",
          trend: values("botLeads"),
          note: t("widget.botShareHint", {
            percent: new Intl.NumberFormat(stableIntlLocale(locale), {
              style: "percent",
              maximumFractionDigits: 1,
            }).format(
              kpis.botLeads.value /
                Math.max(
                  1,
                  kpis.humanLeads.value +
                    kpis.botLeads.value +
                    kpis.unknownLeads.value,
                ),
            ),
          }),
          link: leads({ ...created, traffic: TrafficFilter.BOTS }),
        })
      : undefined,
    acquisitionFirstChats: requestedFigure("acquisitionFirstChats")
      ? comparedFigure(kpis.firstChats, COUNT, {
          range,
          trend: values("firstChats"),
          link: leads(reached(FunnelReach.FIRST_CHAT)),
        })
      : undefined,
    acquisitionConversions: requestedFigure("acquisitionConversions")
      ? linesFigure(
          chartWindow,
          [
            line("signups", leadT("leadAnalytics.metrics.signups")),
            line("payers", t("widget.firstPayments")),
          ],
          {
            range,
            note: t("widget.conversionsSubtitle"),
            link: peak
              ? evidence(
                  "signups",
                  peak,
                  t("widget.peakDayChip", {
                    date: formatBucketLabel(peak, period.bucket, locale),
                    count: formatCount.format(signupValues[peakIndex] ?? 0),
                  }),
                )
              : undefined,
            pointLink: {
              ...evidence("signups"),
              from: "bucketStart",
              to: "bucketEnd",
            },
          },
        )
      : undefined,
    acquisitionLeadTrend: requestedFigure("acquisitionLeadTrend")
      ? linesFigure(
          chartWindow,
          [line("humanLeads", leadT("leadAnalytics.metrics.humanLeads"))],
          {
            range,
            note: t("widget.leadsSubtitle"),
            pointLink: {
              ...leads({ traffic: TrafficFilter.HUMANS }),
              from: "createdFrom",
              to: "createdTo",
            },
          },
        )
      : undefined,
    acquisitionVisitTrend: requestedFigure("acquisitionVisitTrend")
      ? linesFigure(
          chartWindow,
          [
            line("humanVisits", t("widget.humanVisits")),
            line("botVisits", t("widget.botVisits")),
          ],
          {
            range,
            note: t("widget.visitsSubtitle"),
            pointLink: {
              ...leads({ reached: FunnelReach.VISITED }),
              from: "reachedFrom",
              to: "reachedTo",
            },
          },
        )
      : undefined,
    acquisitionBotTrend: requestedFigure("acquisitionBotTrend")
      ? linesFigure(
          chartWindow,
          [line("botLeads", leadT("leadAnalytics.metrics.botLeads"))],
          {
            range,
            note: t("widget.botsSubtitle"),
            pointLink: {
              ...leads({ traffic: TrafficFilter.BOTS }),
              from: "createdFrom",
              to: "createdTo",
            },
          },
        )
      : undefined,
  };
}
