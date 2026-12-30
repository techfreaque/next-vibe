import { comparedFigure } from "next-vibe/dataflow/dashboard/analytics";
import { dateColumn, textColumn } from "next-vibe/dataflow/dashboard/figures";
import type { TimeRange } from "next-vibe/dataflow/shared/fields";
import { nextBucket } from "next-vibe/unified-ui/analytics/window";

import type { LeadsDashboardResponseOutput } from "./definition";
import type { LeadsDashboardT } from "./i18n";

type LeadSnapshot = LeadsDashboardResponseOutput["last7Days"];
type LeadFigures = Pick<
  LeadsDashboardResponseOutput,
  | "humanLeads"
  | "signups"
  | "payers"
  | "flaggedNetworks"
  | "acquisitionAttention"
  | "recentIdentifiedLeads"
>;

export function leadSnapshotRange(snapshot: LeadSnapshot): TimeRange {
  const { from, to } = snapshot.window;
  return {
    from: new Date(from),
    to: nextBucket(new Date(to), "day"),
  };
}

export function leadDashboardFigures(
  snapshot: LeadSnapshot,
  recent: LeadsDashboardResponseOutput["recentLeads"],
  t: LeadsDashboardT,
): LeadFigures {
  const range = leadSnapshotRange(snapshot);
  const attention = snapshot.flaggedNetworks.value ?? 0;
  const count = (
    value: LeadSnapshot["humanLeads"],
    trend: number[],
    tool: string,
  ): ReturnType<typeof comparedFigure> =>
    comparedFigure(value, { kind: "count" }, { range, trend, link: { tool } });
  return {
    humanLeads: count(
      snapshot.humanLeads,
      snapshot.humanTrend,
      "acquisition-report",
    ),
    signups: count(snapshot.signups, snapshot.signupTrend, "funnel-report"),
    payers: count(snapshot.payers, snapshot.payerTrend, "funnel-report"),
    flaggedNetworks: count(
      snapshot.flaggedNetworks,
      snapshot.flaggedTrend,
      "abuse-report",
    ),
    acquisitionAttention: {
      kind: "status",
      range: { from: range.from.toISOString(), to: range.to.toISOString() },
      items: [
        attention > 0
          ? {
              key: "flagged",
              label: t("widget.flaggedAttention", { count: attention }),
              state: "warning",
              link: { tool: "abuse-report" },
            }
          : { key: "clear", label: t("widget.noAttention"), state: "ok" },
      ],
    },
    recentIdentifiedLeads: {
      kind: "records",
      columns: [
        textColumn("lead", t("get.response.recentLeads.businessName")),
        dateColumn("at", t("get.response.recentLeads.createdAt")),
      ],
      rows: recent.map((lead) => ({
        key: lead.id,
        cells: {
          lead:
            lead.businessName.trim() ||
            lead.email.trim() ||
            t("widget.unnamedLead"),
          at: lead.createdAt,
        },
        link: { tool: "leads_id_GET", urlPathParams: { id: lead.id } },
      })),
      filteredTotal: recent.length,
      nextCursor: null,
    },
  };
}
