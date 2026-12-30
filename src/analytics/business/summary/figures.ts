import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { comparedFigure } from "next-vibe/dataflow/dashboard/analytics";
import {
  coveredDays,
  dateColumn,
  moneyUnit,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type { SenseLink } from "next-vibe/dataflow/views/contracts/schema";
import { formatAnalyticsValue } from "next-vibe/unified-ui/analytics/format";

import type { BusinessOverviewT } from "../overview/i18n";
import type { PlatformSummaryOutput } from "./definition";

type Summary = PlatformSummaryOutput["summary"];
type Figures = Omit<PlatformSummaryOutput, "summary" | "view">;

function senseLink(
  value: NonNullable<Summary["kpis"][number]["drill"]>,
): SenseLink {
  return {
    tool: value.alias,
    data: value.args,
    urlPathParams: value.urlPathParams,
  };
}

export function platformSummaryFigures(
  summary: Summary,
  requested: Set<string>,
  t: BusinessOverviewT,
  locale: CountryLanguage,
  range: { from: Date; to: Date },
): Figures {
  const fromLabel = (
    label: Summary["kpis"][number]["label"],
  ): Figures["platformCost"] => {
    const kpi = summary.kpis.find((item) => item.label === label);
    return kpi
      ? comparedFigure(kpi, moneyUnit("USD"), {
          range,
          better: kpi.invertDelta ? "lower" : undefined,
          link: kpi.drill ? senseLink(kpi.drill) : undefined,
        })
      : undefined;
  };
  return {
    platformCost: requested.has("platformCost")
      ? fromLabel("platformSummary.valuationCost")
      : undefined,
    platformMargin: requested.has("platformMargin")
      ? fromLabel("platformSummary.valuationMargin")
      : undefined,
    platformMetrics: requested.has("platformMetrics")
      ? {
          kind: "records",
          range: coveredDays(range),
          columns: [
            textColumn("metric", t("platformSummary.title")),
            textColumn("current", summary.to),
            textColumn("prior", t("platformSummary.period")),
          ],
          rows: summary.kpis.map(
            ({ label, value, previous, currency, format, drill }) => ({
              key: label,
              cells: {
                metric: t(label),
                current: formatAnalyticsValue(value, {
                  locale,
                  currency,
                  format: format === "money" ? "currency" : format,
                }),
                prior:
                  previous === undefined || previous === null
                    ? null
                    : formatAnalyticsValue(previous, {
                        locale,
                        currency,
                        format: format === "money" ? "currency" : format,
                      }),
              },
              link: drill ? senseLink(drill) : undefined,
            }),
          ),
          filteredTotal: summary.kpis.length,
          nextCursor: null,
        }
      : undefined,
    platformAttention: requested.has("platformAttention")
      ? {
          kind: "status",
          items: summary.attention.length
            ? summary.attention.map(({ label, count, severity, drill }) => ({
                key: label,
                label: t(label, { count }),
                state: severity === "danger" ? "critical" : "warning",
                link: senseLink(drill),
              }))
            : [
                {
                  key: "clear",
                  label: t("get.widget.alerts.none"),
                  state: summary.attentionAvailable ? "ok" : "unknown",
                },
              ],
        }
      : undefined,
    platformRecent: requested.has("platformRecent")
      ? {
          kind: "records",
          range: coveredDays(range),
          note:
            summary.recent.length === 0
              ? t("platformSummary.emptyActivity")
              : undefined,
          columns: [
            textColumn("activity", t("platformSummary.recent")),
            dateColumn("at", summary.to),
            textColumn("detail", t("platformSummary.title")),
          ],
          rows: summary.recent.map(
            ({ title, label, detail, subject, at, drill }, index) => ({
              key: `${at}-${drill.alias}-${index}`,
              cells: {
                activity: [title ?? (label ? t(label) : undefined), subject]
                  .filter(Boolean)
                  .join(" · "),
                at,
                detail:
                  detail?.kind === "money"
                    ? formatAnalyticsValue(detail.amount, {
                        locale,
                        currency: detail.currency,
                        format: "currency",
                      })
                    : (detail?.value ?? null),
              },
              link: senseLink(drill),
            }),
          ),
          filteredTotal: summary.recent.length,
          nextCursor: null,
        }
      : undefined,
  };
}
