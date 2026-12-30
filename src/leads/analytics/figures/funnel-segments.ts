import {
  coveredDays,
  numberColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type {
  SenseLink,
  SenseResult,
  SenseUnit,
} from "next-vibe/dataflow/views/contracts/schema";
import { nextBucket } from "next-vibe/unified-ui/analytics/window";

import { dimensionFilter, dimensionValueLabel } from "../dimension-label";
import { DIMENSION_LABEL, type LeadDrillFilters } from "../filters";
import type { FunnelReportResponseOutput } from "../funnel/definition";
import type { FunnelReportT } from "../funnel/i18n";

export const FUNNEL_SEGMENT_FIGURES = [
  "funnelSegments",
  "funnelSignupSegments",
  "funnelWallSegments",
] as const;

type Figure = (typeof FUNNEL_SEGMENT_FIGURES)[number];

const SHARE: SenseUnit = { kind: "ratio" };

export function funnelSegmentFigures(
  report: FunnelReportResponseOutput,
  wants: (name: Figure) => boolean,
  t: FunnelReportT,
  drill: (filters: LeadDrillFilters) => SenseLink,
): Partial<Record<Figure, Extract<SenseResult, { kind: "groups" }>>> {
  const dimension = report.dimensionUsed;
  const period = report.window;
  const range = coveredDays({
    from: new Date(period.from),
    to: nextBucket(new Date(period.to), "day"),
  });
  const result = (
    name: Figure,
    rows: FunnelReportResponseOutput["segments"],
    columns: Extract<SenseResult, { kind: "groups" }>["columns"],
    note: string,
    shareKey: string,
    details?: Extract<SenseResult, { kind: "groups" }>["columns"],
  ): Extract<SenseResult, { kind: "groups" }> | undefined => {
    if (!wants(name)) {
      return undefined;
    }
    const total = rows.reduce(
      (sum, { metrics }) => sum + (metrics[shareKey] ?? 0),
      0,
    );
    return {
      kind: "groups",
      range,
      note,
      columns: [
        textColumn("segment", t(DIMENSION_LABEL[dimension])),
        ...columns,
        numberColumn("share", t("analytics.chart.share"), SHARE),
      ],
      rows: rows.map(({ key, metrics }) => ({
        key: JSON.stringify(key),
        cells: {
          ...metrics,
          segment: dimensionValueLabel(key, t),
          share: total ? (metrics[shareKey] ?? 0) / total : 0,
        },
        link:
          name === "funnelSegments"
            ? drill({
                ...dimensionFilter(dimension, key),
                createdFrom: period.from,
                createdTo: period.to,
              })
            : undefined,
        detail: details
          ? {
              label: t("get.response.segments"),
              columns: details,
              rows: [{ key: JSON.stringify(key), cells: metrics }],
            }
          : undefined,
      })),
      filteredTotal: rows.length,
      nextCursor: null,
    };
  };
  return {
    funnelSegments: result(
      "funnelSegments",
      report.segments,
      [
        numberColumn("humans", t("leadAnalytics.metrics.notBotLeads")),
        numberColumn("signups", t("leadAnalytics.metrics.signups")),
        numberColumn("signupRate", t("widget.signupRate"), SHARE),
        numberColumn("payers", t("leadAnalytics.metrics.payers")),
        numberColumn("overall", t("widget.overallShort"), SHARE),
      ],
      t(report.segments.length ? "widget.segmentsSubtitle" : "widget.empty"),
      "humans",
      [
        numberColumn("leads", t("leadAnalytics.metrics.leads")),
        numberColumn("firstChats", t("leadAnalytics.metrics.firstChats")),
      ],
    ),
    funnelSignupSegments: result(
      "funnelSignupSegments",
      report.signupSegments,
      [
        numberColumn("started", t("widget.started")),
        numberColumn("confirmed", t("widget.confirmed")),
        numberColumn("confirmRate", t("widget.confirmRate"), SHARE),
      ],
      t(
        report.signupSegments.length
          ? "widget.signupSegmentsSubtitle"
          : "widget.signupEmpty",
      ),
      "started",
      [
        numberColumn("emailSent", t("widget.emailSent")),
        numberColumn("bounced", t("widget.bounced")),
        numberColumn("expired", t("widget.expired")),
        numberColumn("reminded", t("widget.reminded")),
      ],
    ),
    funnelWallSegments: result(
      "funnelWallSegments",
      report.wallSegments,
      [
        numberColumn("creditWallGuests", t("widget.creditWallGuests")),
        numberColumn("creditWallAccounts", t("widget.creditWallAccounts")),
        numberColumn("consentDeclined", t("widget.consentDeclined")),
      ],
      report.wallTrackedSince && report.wallTrackedSince > period.from
        ? t("widget.wallTrackedHint", { date: report.wallTrackedSince })
        : t(
            report.wallSegments.length
              ? "widget.wallSegmentsSubtitle"
              : "widget.wallEmpty",
          ),
      "creditWallGuests",
    ),
  };
}
