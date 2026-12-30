import "server-only";

import { count, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { comparedFigure } from "next-vibe/dataflow/dashboard/analytics";
import { countFigure, wantsFigure } from "next-vibe/dataflow/dashboard/figures";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import {
  nextBucket,
  toDayKey,
  utcDay,
} from "next-vibe/unified-ui/analytics/window";

import { humanUserSql } from "../audience-sql";
import { USERS_LIST_ALIAS } from "../list/constants";
import { AccountStateFilter, UsersAudience } from "../list/enum";
import type { UsersSummaryOutput, UsersSummaryRequest } from "./definition";
import { scopedTranslation, type UsersSummaryT } from "./i18n";
import { usersSummaryDashboard } from "./layout";

export class UsersSummaryRepository {
  static async openDashboard(
    data: UsersSummaryRequest,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<UsersSummaryOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const report = await this.get(t, new Date(), data.range);
    if (!report.success) {
      return report;
    }
    const { summary } = report.data;
    const range = {
      from: new Date(summary.from),
      to: nextBucket(new Date(summary.to), "day"),
    };
    if (data.figures?.length) {
      const figure = (
        key: "accounts" | "signups" | "verified" | "unverified",
      ): UsersSummaryOutput[typeof key] => {
        const metric = summary.kpis.find(({ label }) => label === key);
        return metric && wantsFigure(data.figures, key)
          ? comparedFigure(
              metric,
              { kind: "count" },
              {
                range: key === "signups" ? range : undefined,
                link: metric.drill && {
                  tool: metric.drill.alias,
                  data: metric.drill.args,
                },
              },
            )
          : undefined;
      };
      const pending = summary.attention[0];
      return success({
        ...report.data,
        accounts: figure("accounts"),
        signups: figure("signups"),
        verified: figure("verified"),
        unverified: figure("unverified"),
        pendingVerification: wantsFigure(data.figures, "pendingVerification")
          ? countFigure(pending?.count ?? 0, {
              range,
              link: pending && {
                tool: pending.drill.alias,
                data: pending.drill.args,
                label: t("reviewAccounts"),
              },
            })
          : undefined,
      });
    }
    const dashboard = await SenseDashboardRepository.open({
      actor: { user, locale },
      shipped: usersSummaryDashboard,
      title: t("title"),
      companyId: null,
      canShare: true,
      range: data.range,
      defaultRange: range,
      period: data.period,
      editing: data.editing,
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

  static async get(
    t: UsersSummaryT,
    now = new Date(),
    range?: UsersSummaryRequest["range"],
  ): Promise<ResponseType<UsersSummaryOutput>> {
    const day = 86_400_000;
    const end = range?.to ?? nextBucket(utcDay(now), "day");
    const start = range?.from ?? new Date(end.getTime() - 7 * day);
    const from = toDayKey(start);
    const to = toDayKey(new Date(end.getTime() - 1));
    const previous = toDayKey(
      new Date(start.getTime() - (end.getTime() - start.getTime())),
    );
    const during = sql`${users.createdAt} >= ${from}::date AND ${users.createdAt} < ${to}::date + interval '1 day'`;
    const audience = UsersAudience.HUMANS;
    const accounts = { alias: USERS_LIST_ALIAS, args: { audience } };
    const signupWindow = { audience, signupFrom: from, signupTo: to };
    try {
      const [row] = await db
        .select({
          accounts: count(),
          verified: sql<number>`count(*) FILTER (WHERE ${users.emailVerified})::int`,
          signups: sql<number>`count(*) FILTER (WHERE ${during})::int`,
          priorSignups: sql<number>`count(*) FILTER (WHERE ${users.createdAt} >= ${previous}::date AND ${users.createdAt} < ${from}::date)::int`,
          awaiting: sql<number>`count(*) FILTER (WHERE ${during} AND NOT ${users.emailVerified})::int`,
        })
        .from(users)
        .where(humanUserSql(users.id, users.email));
      if (!row) {
        return fail({
          message: t("errors.server.description"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      return success({
        summary: {
          from,
          to,
          attentionAvailable: true,
          recent: [],
          kpis: [
            {
              label: "accounts",
              format: "number",
              value: row.accounts,
              drill: accounts,
            },
            {
              label: "signups",
              format: "number",
              value: row.signups,
              previous: row.priorSignups,
              drill: { alias: USERS_LIST_ALIAS, args: signupWindow },
            },
            {
              label: "verified",
              format: "number",
              value: row.verified,
              drill: {
                alias: USERS_LIST_ALIAS,
                args: { audience, requiredState: AccountStateFilter.VERIFIED },
              },
            },
            {
              label: "unverified",
              format: "number",
              value: row.accounts - row.verified,
              drill: {
                alias: USERS_LIST_ALIAS,
                args: {
                  audience,
                  requiredState: AccountStateFilter.UNVERIFIED,
                },
              },
            },
          ],
          attention:
            row.awaiting > 0
              ? [
                  {
                    label: "reviewUnverified",
                    count: row.awaiting,
                    severity: "info",
                    drill: {
                      alias: USERS_LIST_ALIAS,
                      args: {
                        ...signupWindow,
                        requiredState: AccountStateFilter.UNVERIFIED,
                      },
                    },
                  },
                ]
              : [],
        },
      });
    } catch {
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
