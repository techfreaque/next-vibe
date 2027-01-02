/** The campaign performance report as results every dashboard can show. */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatLocaleDisplayName } from "next-vibe/core/i18n/core/display-names";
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
  statusColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import { sharedFigures } from "next-vibe/dataflow/dashboard/shared-read";
import type {
  SenseLink,
  SenseResult,
  SenseUnit,
} from "next-vibe/dataflow/views/contracts/schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { readCompanyNewsletter } from "@/newsletter/overview/results";
import { readSignupNewsletterShare } from "@/newsletter/overview/signup-share";
import { readNewsletterScope } from "@/newsletter/scope";
import { SIGNUP_BOUNCE_SYNC_TASK_ID } from "@/user/public/signup/bounces/constants";

import { CAMPAIGN_QUEUE_ALIAS } from "../queue/constants";
import { QueueDelivery, type QueueDeliveryValue } from "../queue/enum";
import { CAMPAIGN_STATS_ALIAS } from "../stats/constants";
import statsDefinition from "../stats/definition";
import { type CampaignStatsT, scopedTranslation } from "../stats/i18n";
import {
  errorLabel,
  formatWhen,
  leadLabel,
  perfValues,
  stageFilterOf,
  variantFilterOf,
} from "../stats/labels";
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
  static async readScoped(
    data: CampaignFiguresRequestOutput,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<ResponseType<Figures>> {
    const { t } = scopedTranslation.scopedT(locale);
    const scope = await readNewsletterScope(
      data.companyId,
      user,
      locale,
      logger,
      t("get.errors.forbidden.title"),
    );
    if (!scope.success) {
      return scope;
    }
    if (scope.data) {
      return success({
        latestNewsletter: await readCompanyNewsletter(scope.data.id, locale),
      });
    }
    return this.read({ data, locale, logger });
  }

  /** The platform report is the same for every authorized operator. */
  private static readonly read = sharedFigures(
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

  private static async signupsJoined(
    win: ReturnType<typeof analyticsSourceWindow>,
    t: CampaignStatsT,
  ): Promise<Figures["signupsJoined"]> {
    const { from, to, previousFrom } = win;
    const [now, before] = await Promise.all([
      readSignupNewsletterShare(from, to),
      previousFrom ? readSignupNewsletterShare(previousFrom, from) : null,
    ]);
    const share = (part: typeof before): number | null =>
      part && part.ticked > 0 ? part.joined / part.ticked : null;
    return comparedFigure(
      { value: share(now), previous: share(before) },
      SHARE,
      { range: win, better: "higher", note: t("figures.signupsJoinedOf", now) },
    );
  }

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
    const win = analyticsSourceWindow(data);
    const signupsJoined = wantsFigure(data.figures, "signupsJoined")
      ? await CampaignFiguresRepository.signupsJoined(win, t)
      : undefined;
    // The two newsletter figures need no campaign report.
    if (
      data.figures?.length &&
      data.figures.every(
        (name) => name === "latestNewsletter" || name === "signupsJoined",
      )
    ) {
      return success({ latestNewsletter, signupsJoined });
    }
    const filters = {
      ...(data.journeyVariant ? { journeyVariant: data.journeyVariant } : {}),
      ...(data.stage ? { stage: data.stage } : {}),
      ...(data.locale ? { locale: data.locale } : {}),
    };
    const link = analyticsLink(win, data.granularity)(
      CAMPAIGN_STATS_ALIAS,
      filters,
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
    const {
      kpis,
      totals,
      queue,
      engine,
      trend,
      byVariant,
      byStage,
      byLocale,
      problems,
      variantTrend,
      topErrors,
      window: period,
    } = answer.data;
    const queueLink = (
      delivery: typeof QueueDeliveryValue,
      periodBound = false,
      patch?: SenseLink["data"],
    ): SenseLink => ({
      tool: CAMPAIGN_QUEUE_ALIAS,
      data: {
        ...filters,
        ...(periodBound ? { eventFrom: period.from, eventTo: period.to } : {}),
        delivery,
        ...patch,
      },
    });
    const biggest = byVariant.reduce<(typeof byVariant)[number] | null>(
      (best, row) =>
        (row.metrics.due ?? 0) > (best?.metrics.due ?? 0) ? row : best,
      null,
    );
    const sendPoint = {
      ...queueLink(QueueDelivery.SENT),
      from: "eventFrom",
      to: "eventTo",
    };
    const bucketWindow = { ...win, bucket: period.bucket };
    const numberLinks = {
      sent: QueueDelivery.SENT,
      openRate: QueueDelivery.OPENED,
      clickRate: QueueDelivery.CLICKED,
      unsubscribed: QueueDelivery.UNSUBSCRIBED,
      bounced: QueueDelivery.BOUNCED,
      failed: QueueDelivery.FAILED,
    };
    const breakdown = (
      name: "byJourney" | "byStage" | "byLocale",
      label: string,
      rows: typeof byVariant,
      format: (key: string | null) => string,
      groupFilter: (key: string | null) => SenseLink["data"],
      note?: string,
    ): Extract<SenseResult, { kind: "groups" }> | undefined =>
      wants(name)
        ? {
            kind: "groups",
            range: coveredDays(win),
            note,
            link: data.campaignReport ? undefined : link,
            columns: [
              textColumn("journey", label),
              numberColumn("sent", t("widget.columns.sent")),
              numberColumn("openRate", t("widget.columns.openRate"), SHARE),
              numberColumn("clickRate", t("widget.columns.clickRate"), SHARE),
              numberColumn("due", t("widget.columns.due")),
              statusColumn("status", t("widget.stuck")),
            ],
            rows: rows.map(({ key, metrics }) => {
              const due = (metrics.due ?? 0) > 0;
              const sent = (metrics.sent ?? 0) > 0;
              const delivery = due
                ? QueueDelivery.DUE_NOW
                : sent
                  ? QueueDelivery.SENT
                  : (metrics.failed ?? 0) > 0
                    ? QueueDelivery.FAILED
                    : (metrics.bounced ?? 0) > 0
                      ? QueueDelivery.BOUNCED
                      : QueueDelivery.UNSUBSCRIBED;
              return {
                key: key ?? "none",
                cells: {
                  ...perfValues(metrics),
                  journey: format(key),
                  status: due && !sent ? t("widget.stuck") : null,
                },
                tone: due && !sent ? "warning" : undefined,
                link: data.campaignReport
                  ? queueLink(delivery, !due, groupFilter(key))
                  : undefined,
                detail: {
                  label: t("get.response.totals"),
                  columns: [
                    numberColumn(
                      "unsubscribed",
                      t("widget.columns.unsubscribed"),
                    ),
                    numberColumn("bounced", t("widget.columns.bounced")),
                    numberColumn("failed", t("widget.columns.failed")),
                  ],
                  rows: [
                    {
                      key: key ?? "none",
                      cells: {
                        unsubscribed: metrics.unsubscribed ?? null,
                        bounced: metrics.bounced ?? null,
                        failed: metrics.failed ?? null,
                      },
                    },
                  ],
                },
              };
            }),
            filteredTotal: rows.length,
            nextCursor: null,
          }
        : undefined;
    const wants = (name: keyof Figures): boolean =>
      wantsFigure(data.figures, name);
    const number = (
      name: keyof typeof kpis,
      better: "higher" | "lower",
      note?: string,
    ): Figures[typeof name] =>
      wants(name)
        ? comparedFigure(
            data.campaignReport && (name === "openRate" || name === "clickRate")
              ? {
                  value: kpis.sent.value > 0 ? kpis[name].value : null,
                  previous: kpis.sent.previous ? kpis[name].previous : null,
                }
              : kpis[name],
            name === "openRate" || name === "clickRate" ? SHARE : COUNT,
            {
              range: win,
              better,
              note,
              link: data.campaignReport
                ? queueLink(numberLinks[name], true)
                : link,
              trend:
                name === "sent"
                  ? trend.series.find(({ key }) => key === "sent")?.values
                  : undefined,
            },
          )
        : undefined;
    return success({
      latestNewsletter,
      signupsJoined,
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
      bounced: number(
        "bounced",
        "lower",
        engine.tasks.some(
          (task) =>
            task.id === SIGNUP_BOUNCE_SYNC_TASK_ID &&
            (task.state === "missing" || task.state === "disabled"),
        )
          ? t("widget.bounceProcessingOff")
          : undefined,
      ),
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
                ? biggest && data.campaignReport
                  ? t("widget.queue.oldestBiggest", {
                      emails: queue.dueLeads,
                      journey: leadLabel(biggest.key, locale),
                      count: biggest.metrics.due ?? 0,
                    })
                  : t("widget.queue.oldest", { emails: queue.dueLeads })
                : t("widget.queue.nothingDue"),
            link: data.campaignReport ? queueLink(QueueDelivery.DUE_NOW) : link,
          })
        : undefined,
      overTime: wants("overTime")
        ? linesFigure(
            { ...bucketWindow, buckets: trend.buckets },
            (["sent", "opened", "clicked"] as const).map((key) => ({
              key,
              label: t(`widget.series.${key}`),
              unit: COUNT,
              values:
                trend.series.find((line) => line.key === key)?.values ?? [],
            })),
            {
              range: win,
              link: data.campaignReport ? undefined : link,
              pointLink: data.campaignReport ? sendPoint : undefined,
              note: t("widget.charts.trendHint"),
            },
          )
        : undefined,
      oldestDue: wants("oldestDue")
        ? comparedFigure(
            { value: queue.oldestDueAt ? queue.oldestDueDays : null },
            COUNT,
            {
              note: queue.oldestDueAt
                ? t("widget.queue.stuckDaysHint", {
                    when: formatWhen(queue.oldestDueAt, locale),
                  })
                : t("widget.queue.nothingDue"),
              link: queue.oldestDueAt
                ? queueLink(
                    queue.overdue24h > 0
                      ? QueueDelivery.OVERDUE
                      : QueueDelivery.DUE_NOW,
                  )
                : undefined,
            },
          )
        : undefined,
      scheduled: wants("scheduled")
        ? countFigure(queue.scheduled, {
            note: queue.nextScheduledAt
              ? t("widget.queue.scheduledHint", {
                  count: queue.scheduledNext24h,
                  when: formatWhen(queue.nextScheduledAt, locale),
                })
              : t("widget.queue.nothingScheduled"),
            link: queueLink(QueueDelivery.SCHEDULED),
          })
        : undefined,
      stuckClaims: wants("stuckClaims")
        ? countFigure(queue.stuckClaims, {
            note: t("widget.queue.stuckClaimsHint"),
            link:
              queue.stuckClaims > 0
                ? queueLink(QueueDelivery.STUCK)
                : undefined,
          })
        : undefined,
      problemTrend: wants("problemTrend")
        ? linesFigure(
            { ...bucketWindow, buckets: problems.buckets },
            (["failed", "bounced", "unsubscribed"] as const).map((key) => ({
              key,
              label: t(`widget.series.${key}`),
              unit: COUNT,
              values:
                problems.series.find((line) => line.key === key)?.values ?? [],
            })),
            { range: win, note: t("widget.charts.problemsHint") },
          )
        : undefined,
      variantTrend: wants("variantTrend")
        ? linesFigure(
            { ...bucketWindow, buckets: variantTrend.buckets },
            variantTrend.series.map(({ key, values }) => ({
              key,
              values,
              unit: COUNT,
              label: leadLabel(key, locale),
            })),
            {
              range: win,
              note: t("widget.charts.variantTrendHint"),
              pointLink: sendPoint,
            },
          )
        : undefined,
      byJourney: breakdown(
        "byJourney",
        t("widget.columns.variant"),
        byVariant,
        (key) => leadLabel(key, locale),
        (key) => {
          const variant = variantFilterOf(key);
          return variant ? { journeyVariant: variant } : undefined;
        },
        t("widget.charts.byVariantHint"),
      ),
      byStage: breakdown(
        "byStage",
        t("widget.columns.stage"),
        byStage,
        (key) => leadLabel(key, locale),
        (key) => {
          const stage = stageFilterOf(key);
          return stage ? { stage } : undefined;
        },
      ),
      byLocale: breakdown(
        "byLocale",
        t("widget.columns.locale"),
        byLocale,
        (key) => formatLocaleDisplayName(key, locale) || "-",
        (key) => (key ? { locale: key } : undefined),
      ),
      topErrors: wants("topErrors")
        ? {
            kind: "groups",
            range: coveredDays(win),
            note: t("widget.charts.errorsHint", { count: totals.skipped }),
            columns: [
              textColumn("error", t("widget.columns.error")),
              numberColumn("count", t("widget.columns.count")),
            ],
            rows: topErrors.map(({ key, metrics }) => ({
              key: key ?? "none",
              cells: {
                error: errorLabel(key, t, locale),
                count: metrics.count ?? null,
              },
            })),
            filteredTotal: topErrors.length,
            nextCursor: null,
          }
        : undefined,
    });
  }
}
