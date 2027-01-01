/**
 * Anti-Farming Report - Repository
 * Server-only. Aggregates free_pool_claims and anti_farming_events.
 *
 * Account pools are budgeted per calendar month, so their granted/blocked
 * counts always cover the current UTC month. Guest pools, blocked events and
 * email domains cover the requested `days` window.
 * created_at is a zoneless UTC timestamp: last_seen is cast to timestamptz
 * (AT TIME ZONE 'UTC') so the driver does not parse it as server-local time.
 */

import "server-only";

import { type SQL, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import { sensePeriodRange } from "next-vibe/dataflow/dashboard/schema";
import { sharedRead } from "next-vibe/dataflow/dashboard/shared-read";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { QueryResultRow } from "pg";

import {
  ACCOUNT_POOLS_PER_SUBNET_PER_MONTH,
  GUEST_IP_POOL_WINDOW_HOURS,
  GUEST_POOLS_PER_SUBNET_PER_DAY,
  IP_SUBNET_PREFIX,
  SIGNUP_GUEST_SPEND_LOOKBACK_HOURS,
  SIGNUPS_PER_SUBNET_PER_DAY,
} from "../config";
import { nonBlockingEventKinds } from "../db";
import { protectionEnv } from "../env";
import type {
  AntiFarmingReportRequestOutput,
  AntiFarmingReportResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { farmingDashboard } from "./layout";

const TOP_LIMIT = 20;
export const FARMING_DAY_MS = 24 * 60 * 60 * 1000;

type RawReport = Omit<AntiFarmingReportResponseOutput, "view">;

const notBlocking = sql.join(
  nonBlockingEventKinds.map((kind) => sql`${kind}`),
  sql`, `,
);

type NumLike = string | number | null;
type SubnetRow = AntiFarmingReportResponseOutput["subnetsByBlocked"][number];

interface SubnetDbRow extends QueryResultRow {
  subnet: string;
  blocked: NumLike;
  account_granted: NumLike;
  account_blocked: NumLike;
  guest_granted: NumLike;
  guest_blocked: NumLike;
  last_seen: string | Date;
}

function num(value: NumLike | undefined): number {
  return value === null || value === undefined ? 0 : Number(value);
}

/** UTC timestamp literal comparable with timestamp-without-time-zone columns. */
function ts(date: Date): SQL {
  return sql`(${date.toISOString()}::timestamptz at time zone 'UTC')`;
}

function toSubnetRow(r: SubnetDbRow): SubnetRow {
  return {
    subnet: r.subnet,
    blocked: num(r.blocked),
    accountGranted: num(r.account_granted),
    accountBlocked: num(r.account_blocked),
    guestGranted: num(r.guest_granted),
    guestBlocked: num(r.guest_blocked),
    lastSeen: new Date(r.last_seen),
  };
}

export class AntiFarmingReportRepository {
  static async counts({
    from,
    to,
  }: {
    from: Date;
    to: Date;
  }): Promise<RawReport["totals"]> {
    const since = ts(from);
    const until = ts(to);
    const totals = await db.execute<
      QueryResultRow & {
        total: NumLike;
        shadow_crawler: NumLike;
        shadow_cluster: NumLike;
        shadow_model: NumLike;
        subnet_account_limit: NumLike;
        subnet_guest_limit: NumLike;
        duplicate_email: NumLike;
        disposable_email: NumLike;
        subnet_signup_limit: NumLike;
      }
    >(sql`
          SELECT
            count(*) FILTER (WHERE kind NOT IN (${notBlocking})) AS total,
            count(*) FILTER (WHERE kind = 'shadow_crawler') AS shadow_crawler,
            count(*) FILTER (WHERE kind = 'shadow_cluster') AS shadow_cluster,
            count(*) FILTER (WHERE kind = 'shadow_model') AS shadow_model,
            count(*) FILTER (WHERE kind = 'subnet_account_limit') AS subnet_account_limit,
            count(*) FILTER (WHERE kind = 'subnet_guest_limit') AS subnet_guest_limit,
            count(*) FILTER (WHERE kind = 'duplicate_email') AS duplicate_email,
            count(*) FILTER (WHERE kind IN ('disposable_email', 'shadow_disposable_email')) AS disposable_email,
            count(*) FILTER (WHERE kind = 'subnet_signup_limit') AS subnet_signup_limit
          FROM anti_farming_events
          WHERE created_at >= ${since} AND created_at < ${until}
        `);
    const t0 = totals.rows[0];

    const showShadow =
      protectionEnv.FREE_CRAWLER_MODE === "shadow" ||
      protectionEnv.FREE_CLUSTER_MODE === "shadow" ||
      protectionEnv.FREE_MODEL_MODE === "shadow" ||
      num(t0?.shadow_crawler) +
        num(t0?.shadow_cluster) +
        num(t0?.shadow_model) >
        0;

    return {
      total: num(t0?.total),
      ...(showShadow && {
        shadowHits: {
          crawler: num(t0?.shadow_crawler),
          cluster: num(t0?.shadow_cluster),
          model: num(t0?.shadow_model),
        },
      }),
      subnetAccountLimit: num(t0?.subnet_account_limit),
      subnetGuestLimit: num(t0?.subnet_guest_limit),
      duplicateEmail: num(t0?.duplicate_email),
      disposableEmail: num(t0?.disposable_email),
      subnetSignupLimit: num(t0?.subnet_signup_limit),
    };
  }

  static readonly read = sharedRead(
    ({
      from,
      to,
      days,
    }: {
      from: Date;
      to: Date;
      days: number;
      logger: EndpointLogger;
      locale: CountryLanguage;
    }) => `${from.toISOString()}|${to.toISOString()}|${days}`,
    (input) => AntiFarmingReportRepository.load(input),
  );

  static getReport(
    { days }: { days: number },
    logger: EndpointLogger,
    locale: CountryLanguage,
    now = new Date(),
  ): Promise<ResponseType<RawReport>> {
    return this.read({
      from: new Date(now.getTime() - days * FARMING_DAY_MS),
      to: now,
      days,
      logger,
      locale,
    });
  }

  static async openDashboard(
    data: AntiFarmingReportRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AntiFarmingReportResponseOutput>> {
    const now = new Date();
    const range = data.period
      ? sensePeriodRange(data.period, now)
      : { from: new Date(now.getTime() - data.days * FARMING_DAY_MS), to: now };
    const days = Math.max(
      1,
      Math.ceil((range.to.getTime() - range.from.getTime()) / FARMING_DAY_MS),
    );
    const opened = await SenseDashboardRepository.open({
      shipped: farmingDashboard,
      title: scopedTranslation.scopedT(locale).t("get.title"),
      actor: { user, locale },
      companyId: null,
      canShare: true,
      period: data.period,
      defaultRange: range,
      editing: data.editing,
      logger,
    });
    if (!opened.success) {
      return opened;
    }
    const report = data.period
      ? await this.read({ ...range, days, logger, locale })
      : await this.getReport(data, logger, locale, now);
    return report.success
      ? success({ ...report.data, ...opened.data })
      : report;
  }

  private static async load({
    from,
    to,
    days,
    logger,
    locale,
  }: {
    from: Date;
    to: Date;
    days: number;
    logger: EndpointLogger;
    locale: CountryLanguage;
  }): Promise<ResponseType<RawReport>> {
    const month = new Date().toISOString().slice(0, 7);
    const since = ts(from);
    const until = ts(to);

    /**
     * One row per subnet seen in the window: blocked events joined with
     * account claims (current month) and guest claims (window).
     * `where` + `order` pick the rows and ranking for the two subnet tables.
     */
    const subnetQuery = (where: SQL, order: SQL): SQL => sql`
      WITH ev AS (
        SELECT subnet, count(*) AS blocked, max(created_at) AS last_ev
        FROM anti_farming_events
        WHERE subnet IS NOT NULL AND created_at >= ${since} AND created_at < ${until}
          AND kind NOT IN (${notBlocking})
        GROUP BY subnet
      ),
      cl AS (
        SELECT subnet,
          count(*) FILTER (WHERE kind = 'account' AND granted) AS account_granted,
          count(*) FILTER (WHERE kind = 'account' AND NOT granted) AS account_blocked,
          count(*) FILTER (WHERE kind = 'guest' AND granted) AS guest_granted,
          count(*) FILTER (WHERE kind = 'guest' AND NOT granted) AS guest_blocked,
          max(created_at) AS last_cl
        FROM free_pool_claims fpc
        WHERE (
            (fpc.kind = 'account' AND fpc.period = ${month})
            OR (fpc.kind = 'guest' AND fpc.created_at >= ${since} AND fpc.created_at < ${until})
          )
          AND NOT (
            fpc.kind = 'guest'
            AND fpc.pool_key ~ '^lead:[0-9a-fA-F-]{36}$'
            AND EXISTS (
              SELECT 1 FROM leads bl
              WHERE bl.id = substring(fpc.pool_key from 6)::uuid
                AND bl.is_bot = true
            )
          )
        GROUP BY subnet
      )
      SELECT
        coalesce(ev.subnet, cl.subnet) AS subnet,
        coalesce(ev.blocked, 0) AS blocked,
        coalesce(cl.account_granted, 0) AS account_granted,
        coalesce(cl.account_blocked, 0) AS account_blocked,
        coalesce(cl.guest_granted, 0) AS guest_granted,
        coalesce(cl.guest_blocked, 0) AS guest_blocked,
        greatest(ev.last_ev, cl.last_cl) AT TIME ZONE 'UTC' AS last_seen
      FROM ev FULL OUTER JOIN cl ON ev.subnet = cl.subnet
      WHERE ${where}
      ORDER BY ${order}
      LIMIT ${TOP_LIMIT}
    `;

    try {
      const [totals, byBlocked, byClaims, domains] = await Promise.all([
        AntiFarmingReportRepository.counts({ from, to }),
        db.execute<SubnetDbRow>(
          subnetQuery(
            sql`coalesce(ev.blocked, 0) > 0`,
            sql`blocked DESC, (account_blocked + guest_blocked) DESC, last_seen DESC`,
          ),
        ),
        db.execute<SubnetDbRow>(
          subnetQuery(
            sql`cl.subnet IS NOT NULL`,
            sql`(account_granted + account_blocked + guest_granted + guest_blocked) DESC, blocked DESC, last_seen DESC`,
          ),
        ),
        db.execute<
          QueryResultRow & {
            domain: string;
            duplicate: NumLike;
            disposable: NumLike;
            total: NumLike;
            last_seen: string | Date;
          }
        >(sql`
          SELECT
            email_domain AS domain,
            count(*) FILTER (WHERE kind = 'duplicate_email') AS duplicate,
            count(*) FILTER (WHERE kind IN ('disposable_email', 'shadow_disposable_email')) AS disposable,
            count(*) AS total,
            max(created_at) AT TIME ZONE 'UTC' AS last_seen
          FROM anti_farming_events
          WHERE email_domain IS NOT NULL
            AND kind IN ('duplicate_email', 'disposable_email', 'shadow_disposable_email')
            AND created_at >= ${since} AND created_at < ${until}
          GROUP BY email_domain
          ORDER BY total DESC, last_seen DESC
          LIMIT ${TOP_LIMIT}
        `),
      ]);

      return success({
        window: { days, from, month },
        thresholds: {
          accountPoolsPerSubnetPerMonth: ACCOUNT_POOLS_PER_SUBNET_PER_MONTH,
          guestPoolsPerSubnetPerDay: GUEST_POOLS_PER_SUBNET_PER_DAY,
          guestIpPoolWindowHours: GUEST_IP_POOL_WINDOW_HOURS,
          signupGuestSpendLookbackHours: SIGNUP_GUEST_SPEND_LOOKBACK_HOURS,
          subnetPrefixV4: IP_SUBNET_PREFIX.v4,
          subnetPrefixV6: IP_SUBNET_PREFIX.v6,
          signupsPerSubnetPerDay: SIGNUPS_PER_SUBNET_PER_DAY,
        },
        totals,
        subnetsByBlocked: byBlocked.rows.map(toSubnetRow),
        subnetsByClaims: byClaims.rows.map(toSubnetRow),
        emailDomains: domains.rows.map((r) => ({
          domain: r.domain,
          duplicate: num(r.duplicate),
          disposable: num(r.disposable),
          total: num(r.total),
          lastSeen: new Date(r.last_seen),
        })),
      });
    } catch (error) {
      logger.error("Failed to build anti-farming report", parseError(error), {
        days,
      });
      const { t } = scopedTranslation.scopedT(locale);
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
