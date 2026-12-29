/** The signups report as results every dashboard can show. */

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
  moneyUnit,
  numberColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import { sharedFigures } from "next-vibe/dataflow/dashboard/shared-read";
import type {
  SenseColumn,
  SenseUnit,
} from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import type {
  BreakdownRow,
  Kpi,
  TimeSeries,
} from "next-vibe/unified-ui/analytics/schema";

import { USERS_STATS_ALIAS } from "../stats/constants";
import statsDefinition from "../stats/definition";
import { scopedTranslation } from "../stats/i18n";
import { localeLabel, planGroupLabel } from "../stats/labels";
import { UsersStatsRepository } from "../stats/repository";
import { USERS_VIEW_ALIAS } from "../view/constants";
import type {
  UserFiguresRequestOutput,
  UserFiguresResponseOutput,
} from "./definition";

type Figures = UserFiguresResponseOutput;

const COUNT: SenseUnit = { kind: "count" };
const SHARE: SenseUnit = { kind: "ratio" };
const DOLLARS = moneyUnit("USD");

export class UserFiguresRepository {
  /** The same for every viewer, so one read serves all of them. */
  static readonly read = sharedFigures(
    ({
      data,
      logger,
      locale,
    }: {
      data: UserFiguresRequestOutput;
      logger: EndpointLogger;
      locale: CountryLanguage;
    }) => UserFiguresRepository.load(data, logger, locale),
  );

  private static async load(
    data: UserFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Figures>> {
    const { t } = scopedTranslation.scopedT(locale);
    const win = analyticsSourceWindow(data);
    const link = analyticsLink(win, data.granularity)(
      USERS_STATS_ALIAS,
      undefined,
      t("title"),
    );
    const answer = await UsersStatsRepository.getUserStats(
      statsDefinition.GET.requestSchema.parse(link.data),
      logger,
      locale,
    );
    if (!answer.success) {
      return answer;
    }
    const { kpis, totals, ...report } = answer.data;
    const wants = (name: keyof Figures): boolean =>
      wantsFigure(data.figures, name);
    // A share of nobody is unknown, not zero.
    const ofSignups = (
      name: "verifiedRate" | "activatedRate" | "paidConversion",
      count: number,
    ): Figures[typeof name] =>
      wants(name)
        ? comparedFigure(
            {
              value: kpis.signups.value > 0 ? kpis[name].value : null,
              previous: kpis.signups.previous ? kpis[name].previous : null,
            },
            SHARE,
            {
              range: win,
              better: "higher",
              note: t("figures.ofSignups", {
                count,
                total: kpis.signups.value,
              }),
              link,
            },
          )
        : undefined;
    const number = (
      name: "activeAccounts" | "freeBurn" | "bannedSignups",
      kpi: Kpi,
      better: "higher" | "lower",
      note: string,
    ): Figures[typeof name] =>
      wants(name)
        ? comparedFigure(kpi, COUNT, { range: win, better, note, link })
        : undefined;
    const lines = (
      name: "signupOutcomes" | "activity",
      { series }: TimeSeries,
      labels: Record<string, string>,
      note: string,
    ): Figures[typeof name] =>
      wants(name)
        ? linesFigure(
            win,
            series.flatMap(({ key, values }) =>
              labels[key]
                ? [{ key, values, unit: COUNT, label: labels[key] }]
                : [],
            ),
            { range: win, link, note },
          )
        : undefined;
    const table = (
      name: "byPlan" | "byLocale",
      rows: readonly BreakdownRow[],
      columns: SenseColumn[],
      label: (key: string | null) => string,
      note?: string,
    ): Figures[typeof name] =>
      wants(name)
        ? {
            kind: "groups",
            range: coveredDays(win),
            note,
            link,
            columns,
            rows: rows.map(({ key, metrics }) => ({
              key: key ?? "none",
              cells: { ...metrics, name: label(key) },
            })),
            filteredTotal: rows.length,
            nextCursor: null,
          }
        : undefined;
    return success({
      verifiedRate: ofSignups("verifiedRate", totals.verified),
      activatedRate: ofSignups("activatedRate", totals.activated),
      paidConversion: ofSignups("paidConversion", totals.converted),
      activeAccounts: number(
        "activeAccounts",
        kpis.activeUsers,
        "higher",
        t("widget.kpi.activeHint"),
      ),
      freeBurn: number(
        "freeBurn",
        kpis.freeBurnCredits,
        "lower",
        t("widget.kpi.freeBurnHint", { count: totals.freeBurners }),
      ),
      bannedSignups: number(
        "bannedSignups",
        kpis.banned,
        "lower",
        t("widget.kpi.bannedHint"),
      ),
      signupOutcomes: lines(
        "signupOutcomes",
        report.signupTrend,
        {
          paid: t("widget.series.paid"),
          verified: t("widget.series.verified"),
          unverified: t("widget.series.unverified"),
        },
        t("widget.cohortNote"),
      ),
      activity: lines(
        "activity",
        report.activityTrend,
        {
          active: t("widget.series.active"),
          paying: t("widget.series.paying"),
        },
        t("widget.kpi.activeHint"),
      ),
      byPlan: table(
        "byPlan",
        report.byPlan,
        [
          textColumn("name", t("widget.columns.plan")),
          numberColumn("subscribers", t("widget.columns.subscribers")),
          numberColumn(
            "revenueUsd",
            t("widget.columns.revenueWindow"),
            DOLLARS,
          ),
        ],
        (key) => planGroupLabel(key, t, locale),
        t("widget.charts.byPlanHint"),
      ),
      byLocale: table(
        "byLocale",
        report.byLocale,
        [
          textColumn("name", t("widget.columns.locale")),
          numberColumn("signups", t("widget.columns.signups")),
          numberColumn("paid", t("widget.columns.paid")),
          numberColumn("conversion", t("widget.columns.conversion"), SHARE),
        ],
        (key) => (key ? localeLabel(key, locale) : "-"),
      ),
      freeBurners: wants("freeBurners")
        ? {
            kind: "groups",
            range: coveredDays(win),
            note: t("widget.charts.freeBurnersHint"),
            link,
            columns: [
              textColumn("account", t("widget.columns.account")),
              numberColumn("spent", t("widget.columns.creditsSpent")),
              numberColumn("spentTotal", t("widget.columns.creditsSpentTotal")),
              numberColumn("balance", t("widget.columns.creditBalance")),
            ],
            rows: report.freeBurners.map((account) => ({
              key: account.userId,
              cells: {
                account: account.email,
                spent: account.creditsSpent,
                spentTotal: account.creditsSpentTotal,
                balance: account.creditBalance,
              },
              link: {
                tool: USERS_VIEW_ALIAS,
                urlPathParams: { id: account.userId },
              },
            })),
            filteredTotal: report.freeBurners.length,
            nextCursor: null,
          }
        : undefined,
    });
  }
}
