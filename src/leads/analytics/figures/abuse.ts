/** Leads that arrive in bursts and free credits spent without an account. */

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
  coveredDays,
  numberColumn,
  statusColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type { SenseUnit } from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import { nextBucket } from "next-vibe/unified-ui/analytics/window";

import { LEADS_LIST_ALIAS } from "@/leads/list/constants";

import { ABUSE_REPORT_ALIAS } from "../abuse/constants";
import abuseDefinition from "../abuse/definition";
import { scopedTranslation } from "../abuse/i18n";
import { AbuseReportRepository } from "../abuse/repository";
import { dimensionValueLabel } from "../dimension-label";
import { AbuseGroupBy } from "../enum";
import { pickSegmentFilters } from "../filters";
import type {
  LeadFiguresRequestOutput,
  LeadFiguresResponseOutput,
} from "./definition";

export const ABUSE_FIGURES = [
  "burstClusterCount",
  "burstLeads",
  "guestCredits",
  "guestSpenders",
  "burstTrend",
  "burstNetworks",
  "guestSpendByLead",
] as const satisfies readonly (keyof LeadFiguresResponseOutput)[];

const COUNT: SenseUnit = { kind: "count" };
const CREDITS: SenseUnit = { kind: "credits" };
const FAST_BURST_PER_HOUR = 5;

export async function abuseFigures(
  data: LeadFiguresRequestOutput,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<
  ResponseType<Pick<LeadFiguresResponseOutput, (typeof ABUSE_FIGURES)[number]>>
> {
  const { t } = scopedTranslation.scopedT(locale);
  const win = analyticsSourceWindow(data);
  const segments = pickSegmentFilters(data);
  const link = analyticsLink(win, data.granularity)(
    ABUSE_REPORT_ALIAS,
    {
      ...segments,
      ...(data.traffic ? { traffic: data.traffic } : {}),
      ...(data.abuseGroupBy ? { groupBy: data.abuseGroupBy } : {}),
      ...(data.abuseMinLeads === undefined
        ? {}
        : { minLeads: data.abuseMinLeads }),
    },
    t("get.title"),
  );
  const input = abuseDefinition.GET.requestSchema.parse(link.data);
  const report = await AbuseReportRepository.getReport(input, t, logger);
  if (!report.success) {
    return report;
  }
  const {
    kpis,
    clusters,
    minLeadsUsed,
    burners,
    trend,
    window: reportPeriod,
    groupByUsed,
  } = report.data;
  const byUa = groupByUsed === AbuseGroupBy.UA_FINGERPRINT;
  const range = {
    from: new Date(reportPeriod.from),
    to: nextBucket(new Date(reportPeriod.to), "day"),
  };
  const shared = { range, better: "lower", link } as const;
  const values =
    trend.series.find(({ key }) => key === "flagged")?.values ?? [];
  return success({
    burstClusterCount: comparedFigure(kpis.flaggedClusters, COUNT, {
      ...shared,
      note: t("widget.thresholdHint", { count: minLeadsUsed }),
    }),
    burstLeads: comparedFigure(kpis.flaggedLeads, COUNT, {
      ...shared,
      trend: values,
      note: t("widget.flaggedShare", {
        percent: Math.round(kpis.flaggedShare * 100),
      }),
    }),
    guestCredits: comparedFigure(kpis.freeCredits, CREDITS, {
      ...shared,
      note: t("widget.freeCreditsHint"),
    }),
    guestSpenders: comparedFigure(kpis.burners, COUNT, {
      ...shared,
      note: t("widget.burnersHint"),
    }),
    burstTrend: linesFigure(
      { from: range.from, bucket: reportPeriod.bucket, buckets: trend.buckets },
      [
        {
          key: "flagged",
          label: t("widget.seriesFlagged"),
          unit: COUNT,
          values,
        },
      ],
      { range, note: t("widget.trendSubtitle", { count: minLeadsUsed }) },
    ),
    burstNetworks: {
      kind: "groups",
      range: coveredDays(range),
      note: clusters.length
        ? t("widget.clustersSubtitle", { rate: FAST_BURST_PER_HOUR })
        : t("widget.noClusters", { count: minLeadsUsed }),
      link,
      columns: [
        textColumn("network", t(byUa ? "widget.userAgent" : "widget.prefix")),
        textColumn("sample", t("widget.details")),
        statusColumn("status", t("widget.fast")),
        numberColumn("leads", t("leadAnalytics.metrics.leads")),
        numberColumn(
          "distinctOther",
          t(byUa ? "widget.prefixes" : "widget.agents"),
        ),
        numberColumn("signups", t("leadAnalytics.metrics.signups")),
        numberColumn(
          "freeCredits",
          t("leadAnalytics.metrics.freeCredits"),
          CREDITS,
        ),
        numberColumn("perHour", t("widget.perHour")),
        numberColumn("botShare", t("leadAnalytics.metrics.botShare"), {
          kind: "ratio",
        }),
      ],
      rows: clusters.map((row) => {
        const fast = row.perHour >= FAST_BURST_PER_HOUR;
        return {
          key: row.key,
          tone: fast ? "critical" : undefined,
          cells: {
            network: byUa ? (row.sample ?? row.key) : row.key,
            sample: [
              byUa ? row.key : row.sample,
              `${row.firstSeen} → ${row.lastSeen}`,
            ]
              .filter(Boolean)
              .join(" · "),
            status: fast ? t("widget.fast") : null,
            leads: row.leads,
            distinctOther: row.distinctOther,
            perHour: row.perHour,
            signups: row.signups,
            freeCredits: row.freeCredits,
            botShare: row.botShare,
          },
          link: {
            tool: LEADS_LIST_ALIAS,
            data: {
              ...segments,
              createdFrom: reportPeriod.from,
              createdTo: reportPeriod.to,
              ...(byUa ? { uaFingerprint: row.key } : { ipPrefix: row.key }),
            },
          },
        };
      }),
      filteredTotal: kpis.flaggedClusters.value,
      nextCursor: null,
    },
    guestSpendByLead: {
      kind: "records",
      range: coveredDays(range),
      columns: [
        textColumn("lead", t("widget.lead")),
        textColumn("lastAt", t("widget.details")),
        numberColumn(
          "credits",
          t("leadAnalytics.metrics.freeCredits"),
          CREDITS,
        ),
        numberColumn("tx", t("widget.requests")),
      ],
      rows: burners.map((row) => {
        const bot = dimensionValueLabel(row.botFamily, t);
        const country = row.country
          ? dimensionValueLabel(row.country, t)
          : null;
        return {
          key: row.leadId,
          cells: {
            lead:
              row.label ??
              [t("widget.noIp"), bot, country].filter(Boolean).join(" · "),
            lastAt: [
              row.leadId.slice(0, 8),
              row.ipPrefix,
              bot,
              country,
              row.lastAt,
            ]
              .filter(Boolean)
              .join(" · "),
            credits: row.credits,
            tx: row.tx,
          },
          link: { tool: "leads_id_GET", urlPathParams: { id: row.leadId } },
        };
      }),
      filteredTotal: kpis.burners.value,
      nextCursor: null,
      note: t(burners.length ? "widget.burnersSubtitle" : "widget.noBurners"),
    },
  });
}
