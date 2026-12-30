import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatCountryDisplayName } from "next-vibe/core/i18n/core/display-names";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { comparedFigure } from "next-vibe/dataflow/dashboard/analytics";
import {
  coveredDays,
  dateColumn,
  numberColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type {
  SenseLink,
  SenseResult,
  SenseUnit,
} from "next-vibe/dataflow/views/contracts/schema";
import {
  EmailCampaignStage,
  LeadSource,
  LeadSourceFilter,
  LeadStatus,
  LeadStatusFilter,
} from "next-vibe/identity/lead/enum";
import { scopedTranslation as leadTranslation } from "next-vibe/identity/lead/i18n";
import { isValidEnumValue } from "next-vibe/unified-ui/_shared/enum";
import { scopedTranslation as chartTranslation } from "next-vibe/unified-ui/analytics/i18n";

import { LEADS_LIST_ALIAS } from "../list/constants";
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
  | "statsToday"
  | "statsWeek"
  | "statsMonth"
  | "statsStatus"
  | "statsSource"
  | "statsTopCampaigns"
  | "statsTopSources"
  | "statsRecent"
  | "statsCountry"
  | "statsCampaignStage"
>;

type LeadStatusValue = (typeof LeadStatus)[keyof typeof LeadStatus];
type LeadStatusFilterValue =
  (typeof LeadStatusFilter)[keyof typeof LeadStatusFilter];
type LeadSourceValue = (typeof LeadSource)[keyof typeof LeadSource];
type LeadSourceFilterValue =
  (typeof LeadSourceFilter)[keyof typeof LeadSourceFilter];

const LEAD_STATUS_TO_FILTER: Record<LeadStatusValue, LeadStatusFilterValue> = {
  [LeadStatus.NEW]: LeadStatusFilter.NEW,
  [LeadStatus.PENDING]: LeadStatusFilter.PENDING,
  [LeadStatus.CAMPAIGN_RUNNING]: LeadStatusFilter.CAMPAIGN_RUNNING,
  [LeadStatus.WEBSITE_USER]: LeadStatusFilter.WEBSITE_USER,
  [LeadStatus.NEWSLETTER_SUBSCRIBER]: LeadStatusFilter.NEWSLETTER_SUBSCRIBER,
  [LeadStatus.IN_CONTACT]: LeadStatusFilter.IN_CONTACT,
  [LeadStatus.SIGNED_UP]: LeadStatusFilter.SIGNED_UP,
  [LeadStatus.SUBSCRIPTION_CONFIRMED]: LeadStatusFilter.SUBSCRIPTION_CONFIRMED,
  [LeadStatus.UNSUBSCRIBED]: LeadStatusFilter.UNSUBSCRIBED,
  [LeadStatus.BOUNCED]: LeadStatusFilter.BOUNCED,
  [LeadStatus.INVALID]: LeadStatusFilter.INVALID,
};

const LEAD_SOURCE_TO_FILTER: Record<LeadSourceValue, LeadSourceFilterValue> = {
  [LeadSource.WEBSITE]: LeadSourceFilter.WEBSITE,
  [LeadSource.SOCIAL_MEDIA]: LeadSourceFilter.SOCIAL_MEDIA,
  [LeadSource.EMAIL_CAMPAIGN]: LeadSourceFilter.EMAIL_CAMPAIGN,
  [LeadSource.REFERRAL]: LeadSourceFilter.REFERRAL,
  [LeadSource.CSV_IMPORT]: LeadSourceFilter.CSV_IMPORT,
};

function getTodayLabel(now: Date, locale: string): string {
  return now.toLocaleDateString(stableIntlLocale(locale), {
    month: "short",
    day: "numeric",
  });
}

function getWeekRange(now: Date, locale: string): { from: string; to: string } {
  const day = now.getDay(); // 0 = Sun
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((day + 6) % 7));
  monday.setHours(0, 0, 0, 0);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return {
    from: monday.toLocaleDateString(stableIntlLocale(locale), {
      month: "short",
      day: "numeric",
    }),
    to: sunday.toLocaleDateString(stableIntlLocale(locale), {
      month: "short",
      day: "numeric",
    }),
  };
}

function getMonthRange(
  now: Date,
  locale: string,
): { from: string; to: string } {
  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return {
    from: first.toLocaleDateString(stableIntlLocale(locale), {
      month: "short",
      day: "numeric",
    }),
    to: last.toLocaleDateString(stableIntlLocale(locale), {
      month: "short",
      day: "numeric",
    }),
  };
}

const statusLink = (status: LeadStatusValue): SenseLink => ({
  tool: LEADS_LIST_ALIAS,
  data: { statusFilters: { status: [LEAD_STATUS_TO_FILTER[status]] } },
});
const sourceLink = (source: LeadSourceValue): SenseLink => ({
  tool: LEADS_LIST_ALIAS,
  data: { statusFilters: { source: [LEAD_SOURCE_TO_FILTER[source]] } },
});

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
    rows: {
      key: string;
      label: string;
      count: number;
      share?: number;
      link?: SenseLink;
    }[],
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
          rows: rows.map(({ key, label: title, count, share, link }) => ({
            key,
            cells: { group: title, leads: count, share: share ?? null },
            link,
          })),
          filteredTotal: rows.length,
          nextCursor: null,
        }
      : undefined;
  const generated = new Date(data.generatedAt);
  const week = getWeekRange(generated, locale);
  const month = getMonthRange(generated, locale);
  const snapshot = (
    key: keyof Figures,
    value: number,
    note: string,
  ): Figures["statsToday"] =>
    requested.has(key) ? comparedFigure({ value }, COUNT, { note }) : undefined;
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
    statsToday: snapshot(
      "statsToday",
      data.leadsCreatedToday,
      getTodayLabel(generated, locale),
    ),
    statsWeek: snapshot(
      "statsWeek",
      data.leadsCreatedThisWeek,
      `${week.from} ${t("widget.dateSeparator")} ${week.to}`,
    ),
    statsMonth: snapshot(
      "statsMonth",
      data.leadsCreatedThisMonth,
      `${month.from} ${t("widget.dateSeparator")} ${month.to}`,
    ),
    statsStatus: group(
      "statsStatus",
      t("widget.byStatus"),
      data.groupedStats.byStatus.map((row) => ({
        key: row.category,
        label: leadT(row.category),
        count: row.value,
        share: row.percentage,
        link: statusLink(row.category),
      })),
    ),
    statsSource: group(
      "statsSource",
      t("widget.bySource"),
      data.groupedStats.bySource.map((row) => ({
        key: row.category,
        label: leadT(row.category),
        count: row.value,
        share: row.percentage,
        link: sourceLink(row.category),
      })),
    ),
    statsTopCampaigns: requested.has("statsTopCampaigns")
      ? {
          kind: "groups",
          range: coveredDays(range),
          columns: [
            textColumn("campaign", t("widget.topPerformingCampaigns")),
            numberColumn("rate", t("widget.openRate"), RATE),
            numberColumn("leads", t("widget.totalLeads")),
          ],
          rows: data.topPerformingCampaigns
            .slice(0, 5)
            .map((campaign, index) => ({
              key: `${campaign.campaignName}-${index}`,
              cells: {
                campaign: isValidEnumValue(
                  EmailCampaignStage,
                  campaign.campaignName,
                )
                  ? leadT(campaign.campaignName)
                  : campaign.campaignName,
                rate: campaign.openRate ?? null,
                leads: campaign.leadsGenerated ?? null,
              },
            })),
          filteredTotal: data.topPerformingCampaigns.length,
          nextCursor: null,
        }
      : undefined,
    statsTopSources: requested.has("statsTopSources")
      ? {
          kind: "groups",
          range: coveredDays(range),
          columns: [
            textColumn("source", t("widget.topSources")),
            numberColumn("rate", t("widget.conversionRate"), RATE),
            numberColumn("leads", t("widget.totalLeads")),
          ],
          link: { tool: LEADS_LIST_ALIAS, label: t("widget.viewAll") },
          rows: data.topPerformingSources.slice(0, 5).map((source) => ({
            key: source.source,
            cells: {
              source: leadT(source.source),
              rate: source.conversionRate ?? null,
              leads: source.leadsGenerated ?? null,
            },
            link: sourceLink(source.source),
          })),
          filteredTotal: data.topPerformingSources.length,
          nextCursor: null,
        }
      : undefined,
    statsRecent: requested.has("statsRecent")
      ? {
          kind: "records",
          range: coveredDays(range),
          columns: [
            textColumn("activity", t("widget.recentActivity")),
            dateColumn("at", t("response.generatedAt")),
            textColumn("status", t("response.leadsByStatus")),
          ],
          rows: data.recentActivity.slice(0, 20).map((activity, index) => ({
            key: `${activity.id}-${index}`,
            cells: {
              activity: [leadT(activity.type), activity.leadEmail]
                .filter(Boolean)
                .join(" · "),
              at: activity.timestamp
                ? new Date(activity.timestamp).toISOString()
                : null,
              status: activity.details?.status
                ? leadT(activity.details.status)
                : null,
            },
          })),
          filteredTotal: data.recentActivity.length,
          nextCursor: null,
        }
      : undefined,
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
