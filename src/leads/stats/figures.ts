import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatCountryDisplayName } from "next-vibe/core/i18n/core/display-names";
import { comparedFigure } from "next-vibe/dataflow/dashboard/analytics";
import {
  coveredDays,
  numberColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type {
  SenseResult,
  SenseUnit,
} from "next-vibe/dataflow/views/contracts/schema";
import { scopedTranslation as leadTranslation } from "next-vibe/identity/lead/i18n";
import { scopedTranslation as chartTranslation } from "next-vibe/unified-ui/analytics/i18n";

import type { LeadsStatsResponseOutput } from "./definition";
import type { LeadsStatsT } from "./i18n";

const COUNT: SenseUnit = { kind: "count" };
const RATE: SenseUnit = { kind: "ratio" };

type Figures = Pick<
  LeadsStatsResponseOutput,
  | "statsTotal"
  | "statsActive"
  | "statsConverted"
  | "statsConversionRate"
  | "statsOpenRate"
  | "statsClickRate"
  | "statsUnsubscribeRate"
  | "statsConversionFunnel"
  | "statsCountry"
  | "statsCampaignStage"
>;

export function leadsStatsFigures(
  data: LeadsStatsResponseOutput,
  requested: Set<string>,
  t: LeadsStatsT,
  locale: CountryLanguage,
): Figures {
  const { t: rateT } = chartTranslation.scopedT(locale);
  const { t: leadT } = leadTranslation.scopedT(locale);
  const range = {
    from: new Date(data.dataRange.from),
    to: new Date(Date.parse(data.dataRange.to) + 1),
  };
  const measure = (
    key: keyof Figures,
    value: number,
    unit: SenseUnit,
  ): Extract<SenseResult, { kind: "scalar" }> | undefined =>
    requested.has(key) ? comparedFigure({ value }, unit, { range }) : undefined;
  const group = (
    name: keyof Figures,
    label: string,
    rows: { key: string; label: string; count: number; share?: number }[],
  ): Extract<SenseResult, { kind: "groups" }> | undefined =>
    requested.has(name)
      ? {
          kind: "groups",
          range: coveredDays(range),
          columns: [
            textColumn("group", label),
            numberColumn("leads", t("widget.totalLeads")),
            numberColumn("share", rateT("analytics.chart.share"), RATE),
          ],
          rows: rows.map(({ key, label: title, count, share }) => ({
            key,
            cells: { group: title, leads: count, share: share ?? null },
          })),
          filteredTotal: rows.length,
          nextCursor: null,
        }
      : undefined;
  return {
    statsTotal: measure("statsTotal", data.totalLeads, COUNT),
    statsActive: measure("statsActive", data.activeLeads, COUNT),
    statsConverted: measure("statsConverted", data.convertedLeads, COUNT),
    statsConversionRate: measure(
      "statsConversionRate",
      data.conversionRate,
      RATE,
    ),
    statsOpenRate: measure("statsOpenRate", data.averageOpenRate, RATE),
    statsClickRate: measure("statsClickRate", data.averageClickRate, RATE),
    statsUnsubscribeRate: measure(
      "statsUnsubscribeRate",
      data.totalLeads > 0 ? data.unsubscribedLeads / data.totalLeads : 0,
      RATE,
    ),
    statsConversionFunnel:
      requested.has("statsConversionFunnel") && data.totalLeads > 0
        ? {
            kind: "funnel",
            range: coveredDays(range),
            steps: [
              {
                key: "total",
                label: t("widget.funnelTotalLeads"),
                value: data.totalLeads,
              },
              {
                key: "campaign",
                label: t("widget.funnelCampaignRunning"),
                value: data.campaignRunningLeads,
              },
              {
                key: "signup",
                label: t("widget.funnelSignedUp"),
                value: data.signedUpLeads,
              },
              {
                key: "confirmed",
                label: t("widget.funnelSubscriptionConfirmed"),
                value: data.subscriptionConfirmedLeads,
              },
            ],
          }
        : undefined,
    statsCountry: group(
      "statsCountry",
      t("widget.byCountry"),
      data.groupedStats.byCountry.map((row) => ({
        key: row.category,
        label: formatCountryDisplayName(row.category, locale),
        count: row.value,
        share: row.percentage,
      })),
    ),
    statsCampaignStage: group(
      "statsCampaignStage",
      t("widget.byCampaignStage"),
      data.groupedStats.byCampaignStage.map((row) => ({
        key: row.category,
        label: leadT(row.category),
        count: row.value,
        share: row.percentage,
      })),
    ),
  };
}
