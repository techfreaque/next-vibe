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
  dateColumn,
  moneyUnit,
  numberColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import { sharedFigures } from "next-vibe/dataflow/dashboard/shared-read";
import type {
  SenseColumn,
  SenseLink,
  SenseUnit,
} from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import type {
  BreakdownRow,
  Kpi,
  TimeSeries,
} from "next-vibe/unified-ui/analytics/schema";

import { SubscriptionPlan } from "@/subscription/enum";

import { USERS_CHANNEL_NONE, USERS_LIST_ALIAS } from "../list/constants";
import type { UserListRequestOutput } from "../list/definition";
import {
  AccountStateFilter,
  ListSortOrder,
  PayerFilter,
  SubscriptionFilter,
  UserListSortField,
  UserPlanFilter,
} from "../list/enum";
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

const planFilters = {
  [SubscriptionPlan.SUBSCRIPTION]: UserPlanFilter.SUBSCRIPTION,
  [SubscriptionPlan.PLUS]: UserPlanFilter.PLUS,
  [SubscriptionPlan.PRO]: UserPlanFilter.PRO,
  [SubscriptionPlan.ULTRA]: UserPlanFilter.ULTRA,
};

function planFilter(key: string | null): UserListRequestOutput["plan"] {
  return Object.entries(planFilters).find(([id]) => id === key)?.[1];
}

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
    const base = {
      ...(data.audience ? { audience: data.audience } : {}),
      ...(data.channel ? { channel: data.channel } : {}),
      ...(data.channelType ? { channelType: data.channelType } : {}),
      ...(data.refCode ? { refCode: data.refCode } : {}),
      ...(data.payer ? { payer: data.payer } : {}),
      ...(data.plan ? { plan: data.plan } : {}),
      ...(data.accountState?.length ? { accountState: data.accountState } : {}),
    };
    const request = analyticsLink(win, data.granularity)(USERS_STATS_ALIAS);
    const answer = await UsersStatsRepository.getUserStats(
      statsDefinition.GET.requestSchema.parse({ ...request.data, ...base }),
      logger,
      locale,
    );
    if (!answer.success) {
      return answer;
    }
    const { kpis, totals, ...report } = answer.data;
    const { from, to } = report.window;
    const link = (extra: SenseLink["data"]): SenseLink => ({
      tool: USERS_LIST_ALIAS,
      data: { ...base, ...extra },
    });
    const signups = { signupFrom: from, signupTo: to };
    const active = { activeFrom: from, activeTo: to };
    const paid = { paidFrom: from, paidTo: to };
    const payerRank = link({
      ...paid,
      sortBy: UserListSortField.TOTAL_PAID,
      sortOrder: ListSortOrder.DESC,
    });
    const verified = link({
      ...signups,
      requiredState: AccountStateFilter.VERIFIED,
    });
    const activated = link({ ...signups, hasSpentCredits: true });
    const converted = link({ ...signups, payer: PayerFilter.PAID });
    const wants = (name: keyof Figures): boolean =>
      wantsFigure(data.figures, name);
    // A share of nobody is unknown, not zero.
    const ofSignups = (
      name: "verifiedRate" | "activatedRate" | "paidConversion",
      count: number,
      drill: SenseLink | undefined,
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
              link: drill,
            },
          )
        : undefined;
    const number = (
      name: "activeAccounts" | "freeBurn" | "bannedSignups",
      kpi: Kpi,
      better: "higher" | "lower",
      note: string,
      drill: SenseLink,
    ): Figures[typeof name] =>
      wants(name)
        ? comparedFigure(kpi, COUNT, { range: win, better, note, link: drill })
        : undefined;
    const lines = (
      name: "signupOutcomes" | "activity",
      { series }: TimeSeries,
      labels: Record<string, string>,
      note: string,
      pointLink?: NonNullable<Figures["signupOutcomes"]>["pointLink"],
      seriesTotals?: Readonly<Record<string, number>>,
    ): Figures[typeof name] =>
      wants(name)
        ? linesFigure(
            win,
            series.flatMap(({ key, values }) =>
              labels[key]
                ? [
                    {
                      key,
                      values,
                      unit: COUNT,
                      label: labels[key],
                      total: seriesTotals?.[key],
                    },
                  ]
                : [],
            ),
            { range: win, pointLink, note },
          )
        : undefined;
    const table = (
      name: "byPlan" | "byLocale" | "byChannel" | "byRefCode",
      rows: readonly BreakdownRow[],
      columns: SenseColumn[],
      label: (key: string | null) => string,
      rowLink: (key: string | null) => SenseLink | undefined,
      note?: string,
    ): Figures[typeof name] => {
      if (!wants(name)) {
        return undefined;
      }
      const showShare = name !== "byPlan";
      const allSignups = rows.reduce(
        (sum, { metrics }) => sum + (metrics.signups ?? 0),
        0,
      );
      return {
        kind: "groups",
        range: coveredDays(win),
        note,
        columns: showShare
          ? [
              ...columns,
              numberColumn("share", t("analytics.chart.share"), SHARE),
            ]
          : columns,
        rows: rows.map(({ key, metrics }) => ({
          link: rowLink(key),
          key: key ?? "none",
          cells: {
            ...metrics,
            name: label(key),
            ...(showShare
              ? {
                  share:
                    allSignups > 0 ? (metrics.signups ?? 0) / allSignups : 0,
                }
              : {}),
          },
        })),
        filteredTotal: rows.length,
        nextCursor: null,
      };
    };
    const attribution = [
      numberColumn("signups", t("widget.columns.signups")),
      numberColumn("verified", t("widget.columns.verified")),
      numberColumn("active", t("widget.columns.active")),
      numberColumn("paid", t("widget.columns.paid")),
      numberColumn("conversion", t("widget.columns.conversion"), SHARE),
      numberColumn("revenueUsd", t("widget.columns.revenueWindow"), DOLLARS),
    ];
    const milestoneLinks: Record<string, { label: string; link: SenseLink }> = {
      signups: { label: t("widget.funnel.signups"), link: link(signups) },
      verified: { label: t("widget.funnel.verified"), link: verified },
      paid: { label: t("widget.funnel.paid"), link: converted },
      active: { label: t("widget.funnel.active"), link: activated },
    };
    return success({
      signups: wants("signups")
        ? comparedFigure(kpis.signups, COUNT, {
            range: win,
            note: t("widget.kpi.signupsHint", { total: totals.cohortUsers }),
            trend: report.signupTrend.series.reduce<number[]>(
              (sums, series) =>
                series.values.map((value, i) => value + (sums[i] ?? 0)),
              [],
            ),
            link: link(signups),
          })
        : undefined,
      payingUsers: wants("payingUsers")
        ? comparedFigure(kpis.payingUsers, COUNT, {
            range: win,
            note: t("widget.kpi.payingHint"),
            link: payerRank,
          })
        : undefined,
      revenue: wants("revenue")
        ? comparedFigure(kpis.revenueUsd, DOLLARS, {
            range: win,
            note: t("widget.kpi.revenueHint"),
            link: payerRank,
          })
        : undefined,
      revenuePerPayer: wants("revenuePerPayer")
        ? comparedFigure(
            {
              value:
                kpis.payingUsers.value > 0
                  ? kpis.revenueUsd.value / kpis.payingUsers.value
                  : null,
              previous:
                kpis.payingUsers.previous && kpis.revenueUsd.previous !== null
                  ? kpis.revenueUsd.previous / kpis.payingUsers.previous
                  : null,
            },
            DOLLARS,
            {
              range: win,
              note: t("widget.kpi.revenuePerPayerHint"),
              link: payerRank,
            },
          )
        : undefined,
      milestones: wants("milestones")
        ? {
            kind: "funnel",
            range: coveredDays(win),
            note: t("widget.charts.funnelHint"),
            steps: report.funnel.map(({ key, value }) => ({
              key,
              value,
              label: milestoneLinks[key]?.label ?? key,
              link: value > 0 ? milestoneLinks[key]?.link : undefined,
            })),
          }
        : undefined,
      byChannel: table(
        "byChannel",
        report.byChannel,
        [textColumn("name", t("widget.columns.channel")), ...attribution],
        (key) => key ?? t("widget.noJourney"),
        (key) => link({ ...signups, channel: key ?? USERS_CHANNEL_NONE }),
        t("widget.charts.byChannelHint"),
      ),
      byRefCode: table(
        "byRefCode",
        report.byRefCode.filter(({ key }) => key !== null),
        [textColumn("name", t("widget.columns.refCode")), ...attribution],
        (key) => key ?? "",
        (key) =>
          key ? link({ ...signups, attributedRefCode: key }) : undefined,
        t("widget.charts.byRefCodeHint"),
      ),
      verifiedRate: ofSignups(
        "verifiedRate",
        totals.verified,
        totals.verified ? verified : undefined,
      ),
      activatedRate: ofSignups("activatedRate", totals.activated, activated),
      paidConversion: ofSignups(
        "paidConversion",
        totals.converted,
        totals.converted ? converted : undefined,
      ),
      activeAccounts: number(
        "activeAccounts",
        kpis.activeUsers,
        "higher",
        t("widget.kpi.activeHint"),
        link({ ...active, sortBy: UserListSortField.LAST_ACTIVE }),
      ),
      freeBurn: number(
        "freeBurn",
        kpis.freeBurnCredits,
        "lower",
        t("widget.kpi.freeBurnHint", { count: totals.freeBurners }),
        link({
          ...active,
          payer: PayerFilter.FREE,
          sortBy: UserListSortField.CREDITS_SPENT,
          sortOrder: ListSortOrder.DESC,
        }),
      ),
      bannedSignups: number(
        "bannedSignups",
        kpis.banned,
        "lower",
        t("widget.kpi.bannedHint"),
        link({ ...signups, requiredState: AccountStateFilter.BANNED }),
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
        { ...link({}), from: "signupFrom", to: "signupTo" },
      ),
      activity: lines(
        "activity",
        report.activityTrend,
        {
          active: t("widget.series.active"),
          paying: t("widget.series.paying"),
        },
        t("widget.kpi.activeHint"),
        undefined,
        { active: kpis.activeUsers.value, paying: kpis.payingUsers.value },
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
        (key) => {
          if (key === "__lapsed") {
            return undefined;
          }
          const plan = planFilter(key);
          return link({
            ...paid,
            ...(key === "__packs"
              ? { subscription: SubscriptionFilter.NEVER }
              : {
                  subscription: SubscriptionFilter.HAS_ACTIVE,
                  ...(plan ? { plan } : {}),
                }),
          });
        },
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
        (key) => (key ? link({ ...signups, accountLocale: key }) : undefined),
      ),
      freeBurners: wants("freeBurners")
        ? {
            kind: "groups",
            range: coveredDays(win),
            note: t("widget.charts.freeBurnersHint"),
            columns: [
              textColumn("account", t("widget.columns.account")),
              dateColumn("signedUp", t("widget.columns.signups")),
              textColumn("state", t("widget.columns.verified")),
              numberColumn("spent", t("widget.columns.creditsSpent")),
              numberColumn("granted", t("widget.columns.creditsGranted")),
              numberColumn("spentTotal", t("widget.columns.creditsSpentTotal")),
              numberColumn("balance", t("widget.columns.creditBalance")),
            ],
            rows: report.freeBurners.map((account) => ({
              key: account.userId,
              cells: {
                account: account.email,
                signedUp: account.signedUpAt.toISOString(),
                state: [
                  account.isBanned ? t("widget.banned") : "",
                  account.emailVerified ? "" : t("widget.unverified"),
                ]
                  .filter(Boolean)
                  .join(" · "),
                spent: account.creditsSpent,
                granted: account.creditsGranted,
                spentTotal: account.creditsSpentTotal,
                balance: account.creditBalance,
              },
              link: {
                tool: USERS_VIEW_ALIAS,
                data: { userId: account.userId },
              },
            })),
            filteredTotal: report.freeBurners.length,
            nextCursor: null,
          }
        : undefined,
    });
  }
}
