import "server-only";

import { sql } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatCountryDisplayName } from "next-vibe/core/i18n/core/display-names";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { adminToolUrl } from "next-vibe/help-tool/shell/tool-url";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";

import { automatedSignupsSql } from "@/leads/analytics/automated-signups-sql";
import { dimensionValueLabel } from "@/leads/analytics/dimension-label";
import { LeadChannelFilter } from "@/leads/analytics/enum";
import { scopedTranslation as leadsTranslation } from "@/leads/analytics/i18n";
import { UNKNOWN_COUNTRY } from "@/leads/geo/constants";
import { conversionMailRecipients } from "@/leads/growth/conversion-mail/recipients";
import { growthJourneys } from "@/leads/growth/db";
import { ChannelType } from "@/leads/growth/enum";
import { alertFormats } from "@/messenger/alert-cases/format";
import { renderInternalMail } from "@/messenger/internal-mail";
import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import {
  isProductionMailer,
  sendViaPlatformMailer,
} from "@/messenger/system-mailbox/platform-send";

import { humanUserSql } from "../../audience-sql";
import { USERS_STATS_ALIAS } from "../constants";
import type {
  DayCount,
  SignupDailyMailRequest,
  SignupDailyMailResponse,
} from "./definition";
import { scopedTranslation, type SignupMailT } from "./i18n";

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_DAYS = 7;
const GROUPS_SHOWN = 10;

interface SignupRow {
  /** 0 is the day itself, 1 the day before. */
  ago: number;
  channel: string | null;
  channelType: string | null;
  country: string | null;
  automated: boolean;
  verified: boolean;
  count: number;
}
type Numbers = Omit<SignupDailyMailResponse, "subject" | "sent">;

function countOf(rows: readonly SignupRow[]): DayCount {
  const sum = (part: readonly SignupRow[]): number =>
    part.reduce((total, { count }) => total + count, 0);
  return {
    day: sum(rows.filter(({ ago }) => ago === 0)),
    before: sum(rows.filter(({ ago }) => ago === 1)),
    average: sum(rows.filter(({ ago }) => ago > 0)) / WEEK_DAYS,
  };
}

/** The largest groups of the day, and the rest as one line. */
function groupsOf(
  rows: readonly SignupRow[],
  nameOf: (row: SignupRow) => string,
  t: SignupMailT,
): SignupDailyMailResponse["sources"] {
  const groups = [...Map.groupBy(rows, nameOf)]
    .map(([name, part]) => ({ name, rows: part, ...countOf(part) }))
    .toSorted((a, b) => b.day - a.day || b.average - a.average);
  const rest = groups.slice(GROUPS_SHOWN);
  return [
    ...groups.slice(0, GROUPS_SHOWN).map(({ name, day, before, average }) => ({
      name,
      day,
      before,
      average,
    })),
    ...(rest.length > 0
      ? [
          {
            name: t("others", { count: rest.length }),
            ...countOf(rest.flatMap((group) => group.rows)),
          },
        ]
      : []),
  ];
}

export class SignupDailyMailRepository {
  private static async load(from: Date): Promise<SignupRow[]> {
    const day = from.toISOString().slice(0, 10);
    const start = `(timestamp '${day}' - interval '${WEEK_DAYS} days')`;
    const end = `(timestamp '${day}' + interval '1 day')`;
    const { rows } = await db.execute<SignupRow & Record<string, string>>(sql`
      WITH automated AS MATERIALIZED (${sql.raw(automatedSignupsSql(start, end))})
      SELECT (date ${sql.raw(`'${day}'`)} - ${users.createdAt}::date)::int AS "ago",
        lower(${growthJourneys.firstChannel}) AS "channel",
        ${growthJourneys.firstChannelType} AS "channelType",
        ${growthJourneys.firstGeoCountry} AS "country",
        automated.user_id IS NOT NULL AS "automated",
        ${users.emailVerified} AS "verified",
        count(*)::int AS "count"
      FROM ${users}
      LEFT JOIN ${growthJourneys} ON ${growthJourneys.userId} = ${users.id}
      LEFT JOIN automated ON automated.user_id = ${users.id}
      WHERE ${users.createdAt} >= ${sql.raw(start)}
        AND ${users.createdAt} < ${sql.raw(end)}
        AND ${humanUserSql(users.id, users.email)}
      GROUP BY 1, 2, 3, 4, 5, 6`);
    return rows;
  }

  private static numbers(
    rows: readonly SignupRow[],
    locale: CountryLanguage,
    t: SignupMailT,
  ): Numbers {
    const { t: leadsT } = leadsTranslation.scopedT(locale);
    const people = rows.filter(({ automated }) => !automated);
    return {
      accounts: countOf(rows),
      automated: countOf(rows.filter(({ automated }) => automated)),
      verified: countOf(rows.filter(({ verified }) => verified)),
      sources: groupsOf(
        people,
        ({ channel, channelType }) =>
          dimensionValueLabel(
            channelType === ChannelType.DIRECT
              ? LeadChannelFilter.DIRECT
              : channel,
            leadsT,
          ),
        t,
      ),
      countries: groupsOf(
        people,
        ({ country }) =>
          country === null || country === UNKNOWN_COUNTRY
            ? dimensionValueLabel(UNKNOWN_COUNTRY, leadsT)
            : formatCountryDisplayName(country, locale),
        t,
      ),
    };
  }

  private static mail(
    numbers: Numbers,
    from: Date,
    locale: CountryLanguage,
    t: SignupMailT,
  ): { subject: string } & ReturnType<typeof renderInternalMail> {
    const { number, day } = alertFormats(locale);
    const date = from.toISOString().slice(0, 10);
    const compare = ({ before, average }: DayCount): string =>
      t("compare", {
        before: number.format(before),
        average: number.format(average),
      });
    const { accounts, automated } = numbers;
    const subject = t(automated.day > 0 ? "subjectAutomated" : "subject", {
      automated: number.format(automated.day),
      accounts: t(accounts.day === 1 ? "accounts.one" : "accounts.many", {
        count: number.format(accounts.day),
      }),
      day: day(date),
      before: number.format(accounts.before),
    });
    const table = (
      title: string,
      groups: Numbers["sources"],
    ): {
      title: string;
      columns: string[];
      rows: string[][];
    } => ({
      title,
      columns: ["", day(date), t("columns.before"), t("columns.average")],
      rows: groups.map(({ name, ...count }) => [
        name,
        number.format(count.day),
        number.format(count.before),
        number.format(count.average),
      ]),
    });
    return {
      subject,
      ...renderInternalMail({
        locale,
        headline: subject,
        figures: (["accounts", "automated", "verified"] as const).map(
          (name) => ({
            label: t(`figures.${name}`),
            value: number.format(numbers[name].day),
            comparison: compare(numbers[name]),
          }),
        ),
        tables: [
          table(t("sources"), numbers.sources),
          table(t("countries"), numbers.countries),
        ],
        buttons: [
          {
            label: t("open"),
            href: adminToolUrl(
              coreEnv.NEXT_PUBLIC_APP_URL,
              locale,
              USERS_STATS_ALIAS,
              { range: AnalyticsRange.CUSTOM, from: date, to: date },
            ),
          },
        ],
      }),
    };
  }

  static async run(
    data: SignupDailyMailRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
    t: SignupMailT,
    deps = { mails: isProductionMailer, send: sendViaPlatformMailer },
    now = new Date(),
  ): Promise<ResponseType<SignupDailyMailResponse>> {
    try {
      const from = new Date(
        (data.day ?? new Date(now.getTime() - DAY_MS))
          .toISOString()
          .slice(0, 10),
      );
      const rows = await this.load(from);
      const numbers = this.numbers(rows, locale, t);
      const shown = {
        ...numbers,
        subject: this.mail(numbers, from, locale, t).subject,
      };
      const [to, ccEmail] = conversionMailRecipients();
      if (!data.send || !to || !deps.mails()) {
        return success({ ...shown, sent: false });
      }
      const mailLocale = getInternalMailLocale();
      const { t: mailT } = scopedTranslation.scopedT(mailLocale);
      const { subject, ...content } = this.mail(
        this.numbers(rows, mailLocale, mailT),
        from,
        mailLocale,
        mailT,
      );
      const sent = await deps.send(
        {
          templateId: "daily-signups",
          to,
          ccEmail,
          subject: `[unbottled] ${subject}`,
          ...content,
        },
        logger,
        mailLocale,
      );
      if (!sent.ok) {
        logger.error("Daily sign-up mail failed", { detail: sent.detail });
        return fail({
          message: t("errors.failed.title"),
          errorType: ErrorResponseTypes.EMAIL_ERROR,
        });
      }
      return success({ ...shown, sent: true });
    } catch (error) {
      logger.error("Daily sign-up mail failed", parseError(error));
      return fail({
        message: t("errors.failed.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
