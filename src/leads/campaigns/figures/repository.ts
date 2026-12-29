/** The campaign performance report as results every dashboard can show. */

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
  numberColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import { sharedFigures } from "next-vibe/dataflow/dashboard/shared-read";
import type { SenseUnit } from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CAMPAIGN_STATS_ALIAS } from "../stats/constants";
import statsDefinition from "../stats/definition";
import { scopedTranslation } from "../stats/i18n";
import { leadLabel } from "../stats/labels";
import { CampaignStatsRepository } from "../stats/repository";
import type {
  CampaignFiguresRequestOutput,
  CampaignFiguresResponseOutput,
} from "./definition";
import { readLatestNewsletter } from "./latest-newsletter";

type Figures = CampaignFiguresResponseOutput;

const COUNT: SenseUnit = { kind: "count" };
const SHARE: SenseUnit = { kind: "ratio" };

export class CampaignFiguresRepository {
  /** The same for every viewer, so one read serves all of them. */
  static readonly read = sharedFigures(
    ({
      data,
      logger,
      locale,
    }: {
      data: CampaignFiguresRequestOutput;
      logger: EndpointLogger;
      locale: CountryLanguage;
    }) => CampaignFiguresRepository.load(data, logger, locale),
  );

  private static async load(
    data: CampaignFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Figures>> {
    const { t } = scopedTranslation.scopedT(locale);
    const latest = wantsFigure(data.figures, "latestNewsletter")
      ? await readLatestNewsletter(locale, logger)
      : undefined;
    if (latest?.success === false) {
      return latest;
    }
    const latestNewsletter = latest?.data;
    if (
      data.figures?.length === 1 &&
      data.figures.includes("latestNewsletter")
    ) {
      return success({ latestNewsletter });
    }
    const win = analyticsSourceWindow(data);
    const link = analyticsLink(win, data.granularity)(
      CAMPAIGN_STATS_ALIAS,
      undefined,
      t("title"),
    );
    const answer = await CampaignStatsRepository.getStats(
      statsDefinition.GET.requestSchema.parse(link.data),
      logger,
      t,
    );
    if (!answer.success) {
      return answer;
    }
    const { kpis, totals, queue, trend, byVariant } = answer.data;
    const wants = (name: keyof Figures): boolean =>
      wantsFigure(data.figures, name);
    const number = (
      name: keyof typeof kpis,
      better: "higher" | "lower",
      note?: string,
    ): Figures[typeof name] =>
      wants(name)
        ? comparedFigure(
            kpis[name],
            name === "openRate" || name === "clickRate" ? SHARE : COUNT,
            { range: win, better, note, link },
          )
        : undefined;
    return success({
      latestNewsletter,
      sent: number("sent", "higher"),
      openRate: number(
        "openRate",
        "higher",
        t("widget.kpi.ofSent", { count: totals.opened }),
      ),
      clickRate: number(
        "clickRate",
        "higher",
        t("widget.kpi.ofSent", { count: totals.clicked }),
      ),
      unsubscribed: number("unsubscribed", "lower"),
      bounced: number("bounced", "lower"),
      failed: number(
        "failed",
        "lower",
        totals.skipped > 0
          ? t("widget.kpi.skippedHint", { count: totals.skipped })
          : undefined,
      ),
      // What waits now, whatever period the dashboard shows.
      due: wants("due")
        ? countFigure(queue.dueNow, {
            better: "lower",
            note:
              queue.dueNow > 0
                ? t("widget.queue.oldest", { emails: queue.dueLeads })
                : t("widget.queue.nothingDue"),
            link,
          })
        : undefined,
      overTime: wants("overTime")
        ? linesFigure(
            win,
            (["sent", "opened", "clicked"] as const).map((key) => ({
              key,
              label: t(`widget.series.${key}`),
              unit: COUNT,
              values:
                trend.series.find((line) => line.key === key)?.values ?? [],
            })),
            { range: win, link },
          )
        : undefined,
      byJourney: wants("byJourney")
        ? {
            kind: "groups",
            range: coveredDays(win),
            note: t("widget.charts.byVariantHint"),
            link,
            columns: [
              textColumn("journey", t("widget.columns.variant")),
              numberColumn("sent", t("widget.columns.sent")),
              numberColumn("openRate", t("widget.columns.openRate"), SHARE),
              numberColumn("clickRate", t("widget.columns.clickRate"), SHARE),
              numberColumn("unsubscribed", t("widget.columns.unsubscribed")),
              numberColumn("bounced", t("widget.columns.bounced")),
              numberColumn("failed", t("widget.columns.failed")),
              numberColumn("due", t("widget.columns.due")),
            ],
            rows: byVariant.map(({ key, metrics }) => ({
              key: key ?? "none",
              cells: { ...metrics, journey: leadLabel(key, locale) },
            })),
            filteredTotal: byVariant.length,
            nextCursor: null,
          }
        : undefined,
    });
  }
}
