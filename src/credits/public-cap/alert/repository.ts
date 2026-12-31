import "server-only";

import { and, eq, gte, inArray, lt, lte, sql } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { adminToolUrl } from "next-vibe/help-tool/shell/tool-url";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import {
  PLATFORM_SENDER,
  sendViaPlatformMailer,
} from "@/messenger/system-mailbox/platform-send";

import { creditTransactions, creditWallets } from "../../db";
import { CreditTransactionType } from "../../enum";
import { notSignupCarryover } from "../../usage-filter";
import { PUBLIC_CAP_WAIT_KINDS } from "../constants";
import {
  publicCapEvents,
  publicCapSpenders,
  publicFreeTierDailyCap,
} from "../db";
import { HOUR_SPENDER_KIND } from "../gate/situation";
import { poolExhausted, slotStartOf } from "../pacing";
import { runsOutAt } from "../plan";
import { publicCapAlertState, publicCapHourlyAlertState } from "./db";
import type { PublicCapAlertResponse } from "./definition";
import { isTheaQuotaAlertEnabled } from "./environment";
import type { PublicCapAlertT } from "./i18n";
import {
  buildDailyFreeTierMail,
  buildHourlyFreeTierMail,
  WAIT_FOLLOW_UP_HOURS,
  type WaitFollowUp,
} from "./mail";
import { loadFreeTierMailBreakdown } from "./mail-breakdown";

/** publicCapAlertState.threshold of the "runs out today" mail: no percentage. */
const RUNS_OUT_CLAIM = 0;

export class PublicCapAlertRepository {
  private static readonly detailSchema = z.array(
    z.object({
      kind: z.enum(["total", "pool", "user", "lead"]),
      id: z.string().nullable(),
      credits: z.coerce.number(),
      provider_usd: z.coerce.number(),
      priced_credits: z.coerce.number(),
      consumers: z.coerce.number(),
    }),
  );

  private static async loadDetails(
    utcDay: string,
    start: Date,
    now: Date,
  ): Promise<z.infer<typeof PublicCapAlertRepository.detailSchema>> {
    // Pool and account ids come from the original debit. A wallet can fund a
    // different lead and a guest can sign up later in the day.
    const { rows } = await db.execute(sql`
      WITH debits AS (
        SELECT
          metadata ->> 'publicCapPoolKey' AS pool_id,
          metadata ->> 'publicCapUserId' AS user_id,
          -amount AS credits,
          CASE
            WHEN coalesce(metadata ->> 'upstreamCostUsd', metadata ->> 'fallbackCostUsd') IS NOT NULL
            THEN coalesce((metadata ->> 'upstreamCostUsd')::numeric, 0)
               + coalesce((metadata ->> 'fallbackCostUsd')::numeric, 0)
          END AS provider_usd
        FROM ${creditTransactions}
        WHERE ${creditTransactions.type} = ${CreditTransactionType.USAGE}
          AND ${creditTransactions.createdAt} >= ${start.toISOString()}
          AND ${creditTransactions.createdAt} <= ${now.toISOString()}
          AND amount < 0
          AND (metadata ->> 'freeCreditsUsed')::numeric > 0
          AND ${notSignupCarryover}
      ), grouped AS (
        SELECT
          CASE
            WHEN GROUPING(pool_id) = 0 THEN 'pool'
            WHEN GROUPING(user_id) = 0 THEN 'user'
            ELSE 'total'
          END AS kind,
          coalesce(pool_id, user_id) AS id,
          coalesce(sum(credits), 0) AS credits,
          coalesce(sum(provider_usd), 0) AS provider_usd,
          coalesce(sum(credits) FILTER (WHERE provider_usd IS NOT NULL), 0) AS priced_credits
        FROM debits
        GROUP BY GROUPING SETS ((), (pool_id), (user_id))
        HAVING (GROUPING(pool_id) = 1 OR pool_id IS NOT NULL)
           AND (GROUPING(user_id) = 1 OR user_id IS NOT NULL)
        UNION ALL
        SELECT 'lead', key, spend, 0, 0
        FROM ${publicCapSpenders}
        WHERE day = ${utcDay} AND kind = 'lead'
      ), ranked AS (
        SELECT *,
          count(*) OVER (PARTITION BY kind) AS consumers,
          row_number() OVER (PARTITION BY kind ORDER BY credits DESC, id) AS rank
        FROM grouped
      )
      SELECT kind, id, credits, provider_usd, priced_credits, consumers
      FROM ranked
      WHERE rank <= 5
      ORDER BY kind, rank
    `);
    return this.detailSchema.parse(rows);
  }

  private static toMicrocredits(value: number): bigint {
    return BigInt(Math.max(0, value).toFixed(6).replace(".", ""));
  }

  private static async loadWaitFollowUp(
    now: Date,
    logger: EndpointLogger,
  ): Promise<WaitFollowUp | undefined> {
    const hourMs = 3_600_000;
    const end = new Date(
      slotStartOf(now).getTime() - WAIT_FOLLOW_UP_HOURS * hourMs,
    );
    const start = new Date(end.getTime() - hourMs);
    const canonicalUuid = "^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$";
    try {
      const { rows } = await db.execute(sql`
        WITH waited AS (
          SELECT lead_id::uuid AS lead, min(created_at) AS first_wait
          FROM ${publicCapEvents}
          WHERE created_at >= ${start.toISOString()}
            AND created_at < ${end.toISOString()}
            AND lead_id ~ ${canonicalUuid}
            AND ${inArray(publicCapEvents.kind, PUBLIC_CAP_WAIT_KINDS)}
          GROUP BY 1
        )
        SELECT count(*) AS visitors, count(*) FILTER (WHERE NOT EXISTS (
          WITH accounts AS (
            SELECT user_id FROM ${userLeadLinks}
            WHERE lead_id = waited.lead
              AND linked_at <= waited.first_wait + ${WAIT_FOLLOW_UP_HOURS} * interval '1 hour'
            UNION
            SELECT converted_user_id FROM ${leads} WHERE id = waited.lead
          )
          SELECT 1
          FROM (
            SELECT id FROM chat_threads WHERE lead_id = waited.lead
            UNION
            SELECT id FROM chat_threads WHERE user_id IN (SELECT user_id FROM accounts)
          ) threads
          JOIN chat_messages m ON m.thread_id = threads.id
          WHERE m.role = 'user' AND m.created_at > waited.first_wait
            AND m.created_at <= waited.first_wait + ${WAIT_FOLLOW_UP_HOURS} * interval '1 hour'
          UNION ALL
          SELECT 1
          FROM (
            SELECT id, user_id FROM ${creditWallets} WHERE lead_id = waited.lead
            UNION
            SELECT id, user_id FROM ${creditWallets} WHERE user_id IN (SELECT user_id FROM accounts)
          ) wallets
          JOIN ${creditTransactions} usage ON usage.wallet_id = wallets.id
          WHERE usage.type = ${CreditTransactionType.USAGE}
            AND usage.amount < 0 AND usage.message_id IS NOT NULL
            AND usage.model_id IS NOT NULL AND usage.feature IS NULL
            AND coalesce(usage.metadata->>'requestType', 'chat-turn') = 'chat-turn'
            AND (wallets.user_id IS NOT NULL
              OR coalesce(usage.metadata->>'actorLeadId', waited.lead::text) = waited.lead::text)
            AND coalesce(usage.metadata->>'signupCarryover', 'false') <> 'true'
            AND usage.created_at > waited.first_wait
            AND usage.created_at <= waited.first_wait + ${WAIT_FOLLOW_UP_HOURS} * interval '1 hour'
        )) AS no_message
        FROM waited
      `);
      const result = z
        .object({
          visitors: z.coerce.number(),
          no_message: z.coerce.number(),
        })
        .parse(rows[0]);
      return { start, ...result };
    } catch (error) {
      logger.error(
        "Failed to measure chat follow-up after free-pool waits",
        parseError(error),
      );
      return undefined;
    }
  }

  private static async sendHourlyAlert(
    cap: { amount: number; spend: number },
    utcDay: string,
    start: Date,
    now: Date,
    digestHours: number,
    exhausted: boolean,
    logger: EndpointLogger,
  ): Promise<"sent" | "skipped" | "failed"> {
    // Count each recorded attempt once and distinct identified visitors
    // separately. An attempt can wait through several checks before succeeding.
    const { rows } = await db.execute(sql`
      SELECT
        extract(hour FROM created_at) AS utc_hour,
        bool_or(kind = 'stage-slot-full') AS recorded_crossing,
        coalesce(sum(hits) FILTER (WHERE kind = 'slot-full'), 0) AS refusals,
        coalesce(sum(hits) FILTER (WHERE kind IN ('slot-step-full', 'newcomers-first')), 0) AS step_waits,
        coalesce(sum(hits) FILTER (WHERE kind = 'slot-reopen-wait'), 0) AS reopen_waits,
        count(DISTINCT lead_id) FILTER (WHERE ${inArray(publicCapEvents.kind, PUBLIC_CAP_WAIT_KINDS)}) AS delayed_leads
      FROM ${publicCapEvents}
      WHERE created_at >= ${start.toISOString()}
        AND created_at <= ${now.toISOString()}
        AND ${inArray(publicCapEvents.kind, ["stage-slot-full", ...PUBLIC_CAP_WAIT_KINDS])}
      GROUP BY 1
      ORDER BY 1
    `);
    const hours = z
      .array(
        z.object({
          utc_hour: z.coerce.number(),
          refusals: z.coerce.number(),
          step_waits: z.coerce.number(),
          reopen_waits: z.coerce.number(),
          recorded_crossing: z.boolean(),
          delayed_leads: z.coerce.number(),
        }),
      )
      .parse(rows);
    const latest = hours.at(-1);
    if (!latest) {
      return "skipped";
    }

    const locale = getInternalMailLocale();
    const cutoff = new Date(now.getTime() - digestHours * 3_600_000);
    // Claim before mail delivery, as with daily alerts. The conflict predicate
    // uses the winning row, so concurrent cron and spend checks share one claim.
    const [claim] = await db
      .insert(publicCapHourlyAlertState)
      .values({ utcDay, lastAlertAt: now, lastHour: latest.utc_hour })
      .onConflictDoUpdate({
        target: publicCapHourlyAlertState.utcDay,
        set: { lastAlertAt: now, lastHour: latest.utc_hour },
        setWhere: and(
          lte(publicCapHourlyAlertState.lastAlertAt, cutoff),
          lt(publicCapHourlyAlertState.lastHour, latest.utc_hour),
        ),
      })
      .returning({ utcDay: publicCapHourlyAlertState.utcDay });
    if (!claim) {
      return "skipped";
    }

    const followUp = await this.loadWaitFollowUp(now, logger);
    const mail = buildHourlyFreeTierMail(
      { ...cap, start, now, exhausted },
      latest,
      hours,
      locale,
      adminToolUrl(coreEnv.NEXT_PUBLIC_APP_URL, locale, "credits-public-cap"),
      followUp,
    );
    const sent = await sendViaPlatformMailer(
      {
        to: PLATFORM_SENDER,
        ccEmail: "thea@unbottled.ai",
        ...mail,
      },
      logger,
      locale,
    );
    if (!sent.ok) {
      logger.error("Free-tier hourly alert mail failed", {
        utcDay,
        hour: latest.utc_hour,
      });
      return "failed";
    }
    return "sent";
  }

  /** Credits an hour over the running hour and up to three before it. */
  private static async recentSpendPerHour(
    utcDay: string,
    now: Date,
  ): Promise<number> {
    const first = Math.max(0, now.getUTCHours() - 3);
    const [recent] = await db
      .select({
        spend: sql<number>`coalesce(sum(${publicCapSpenders.spend}), 0)::float8`,
      })
      .from(publicCapSpenders)
      .where(
        and(
          eq(publicCapSpenders.day, utcDay),
          eq(publicCapSpenders.kind, HOUR_SPENDER_KIND),
          gte(publicCapSpenders.key, String(first).padStart(2, "0")),
        ),
      );
    const hours =
      now.getUTCHours() +
      now.getUTCMinutes() / 60 +
      now.getUTCSeconds() / 3600 -
      first;
    return hours > 0 ? (recent?.spend ?? 0) / hours : 0;
  }

  static async check(
    logger: EndpointLogger,
    t: PublicCapAlertT,
    now = new Date(),
    options: { poolRefusing?: boolean } = {},
  ): Promise<ResponseType<PublicCapAlertResponse>> {
    if (!isTheaQuotaAlertEnabled()) {
      return success({ alertsSent: 0 });
    }
    try {
      const utcDay = now.toISOString().slice(0, 10);
      const [cap] = await db
        .select({
          amount: publicFreeTierDailyCap.capAmount,
          spend: publicFreeTierDailyCap.spendToday,
          resetAt: publicFreeTierDailyCap.lastResetAt,
          alerts: publicFreeTierDailyCap.alerts,
          pacing: publicFreeTierDailyCap.pacing,
        })
        .from(publicFreeTierDailyCap)
        .limit(1);
      const start = new Date(`${utcDay}T00:00:00.000Z`);
      if (
        !cap ||
        cap.resetAt.toISOString().slice(0, 10) !== utcDay ||
        cap.amount <= 0
      ) {
        return success({ alertsSent: 0 });
      }

      // The pool is used up once spend reaches the cap, once the leftover is
      // too small to ever serve a request, or once a request was refused for
      // lack of pool (prod 2026-12-14: 2.38 of 22,000 left, spend never
      // reached the cap, so the 100% mail never fired).
      const exhausted =
        options.poolRefusing === true ||
        poolExhausted(cap.amount, cap.spend, cap.pacing.exhaustedPercent);

      const byHours = cap.pacing.rule === "hours";
      const hourly =
        byHours && cap.alerts.hourlyAlertEnabled
          ? await this.sendHourlyAlert(
              cap,
              utcDay,
              start,
              now,
              cap.alerts.hourlyDigestHours,
              exhausted,
              logger,
            )
          : "skipped";

      // The counters have six decimal places. Compare in whole microcredits
      // so an exact crossing of a fractional cap cannot round off the threshold.
      const spend = this.toMicrocredits(cap.spend);
      const limit = this.toMicrocredits(cap.amount);
      const reached = cap.alerts.dailyThresholds.filter(
        (threshold) =>
          spend * BigInt(100) >= limit * BigInt(threshold) ||
          (threshold === 100 && exhausted),
      );
      // The plan rule warns once a day, before the money ends.
      const runsOut =
        byHours || exhausted
          ? null
          : runsOutAt({
              capAmount: cap.amount,
              spent: cap.spend,
              recentPerHour: await this.recentSpendPerHour(utcDay, now),
              now,
            });
      if (runsOut) {
        reached.push(RUNS_OUT_CLAIM);
      }
      const matchingClaims =
        reached.length === 0
          ? []
          : await db
              .select()
              .from(publicCapAlertState)
              .where(eq(publicCapAlertState.utcDay, utcDay));
      const unclaimed = reached.filter(
        (threshold) =>
          !matchingClaims.some(
            (claim) =>
              claim.threshold === threshold &&
              this.toMicrocredits(claim.capAmount) === limit,
          ),
      );
      const locale = getInternalMailLocale();
      const [details, breakdown] =
        unclaimed.length > 0
          ? await Promise.all([
              this.loadDetails(utcDay, start, now),
              loadFreeTierMailBreakdown(start, now, locale, logger),
            ])
          : [[], undefined];
      let alertsSent = hourly === "sent" ? 1 : 0;
      let failed = hourly === "failed";
      for (const threshold of unclaimed) {
        // Commit the claim before SMTP. Ambiguous sends must not be repeated
        // after a restart or by the other production node.
        const [claim] = await db
          .insert(publicCapAlertState)
          .values({ threshold, utcDay, capAmount: cap.amount })
          .onConflictDoNothing()
          .returning({ threshold: publicCapAlertState.threshold });
        if (!claim) {
          continue;
        }

        const mail = buildDailyFreeTierMail(
          {
            ...cap,
            start,
            now,
            ...(claim.threshold === RUNS_OUT_CLAIM && runsOut
              ? { runsOutAt: runsOut }
              : { threshold: claim.threshold }),
            exhausted,
          },
          details,
          breakdown,
          locale,
          adminToolUrl(
            coreEnv.NEXT_PUBLIC_APP_URL,
            locale,
            "credits/public-cap/POST",
          ),
        );
        const sent = await sendViaPlatformMailer(
          {
            to: PLATFORM_SENDER,
            ccEmail: "thea@unbottled.ai",
            ...mail,
          },
          logger,
          locale,
        );
        if (sent.ok) {
          alertsSent++;
        } else {
          failed = true;
          logger.error("Free-tier quota alert mail failed", {
            threshold,
            utcDay,
            capAmount: cap.amount,
          });
        }
      }

      return failed
        ? fail({
            message: t("errors.failed.title"),
            errorType: ErrorResponseTypes.EMAIL_ERROR,
          })
        : success({ alertsSent });
    } catch (error) {
      logger.error("Free-tier quota alert check failed", parseError(error));
      return fail({
        message: t("errors.failed.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
