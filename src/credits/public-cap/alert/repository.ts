import "server-only";

import { and, eq, lt, lte, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import {
  PLATFORM_SENDER,
  sendViaPlatformMailer,
} from "@/messenger/system-mailbox/platform-send";
import {
  CREDIT_VALUE_USD,
  FREE_TIER_STANDARD_MARKUP_PERCENTAGE,
} from "@/products/constants";

import { creditTransactions } from "../../db";
import { CreditTransactionType } from "../../enum";
import { scopedTranslation as creditsTranslation } from "../../i18n";
import { notSignupCarryover } from "../../usage-filter";
import { SLOT_RELEASE_STEPS } from "../constants";
import {
  publicCapEvents,
  publicCapSpenders,
  publicFreeTierDailyCap,
} from "../db";
import { poolExhausted } from "../pacing";
import { publicCapAlertState, publicCapHourlyAlertState } from "./db";
import type { PublicCapAlertResponse } from "./definition";
import { isTheaQuotaAlertEnabled } from "./environment";
import { type PublicCapAlertT, scopedTranslation } from "./i18n";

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

  private static buildBody(
    spend: number,
    cap: number,
    start: Date,
    now: Date,
    details: z.infer<typeof PublicCapAlertRepository.detailSchema>,
    locale: CountryLanguage,
  ): string {
    const total = details.find((row) => row.kind === "total");
    // The cap counter follows the ledger commit. Keep recorded provider costs
    // intact and estimate the part that has no recorded price.
    const creditsToPrice = Math.max(spend, total?.credits ?? 0);
    const priced = total?.priced_credits ?? 0;
    // Free credits keep the free-tier price through the paid price ramp.
    const usdPerCredit =
      CREDIT_VALUE_USD / (1 + FREE_TIER_STANDARD_MARKUP_PERCENTAGE);
    const usedUsd =
      (total?.provider_usd ?? 0) + (creditsToPrice - priced) * usdPerCredit;
    const { t } = scopedTranslation.scopedT(locale);
    const intl = toIntlLocale(locale);
    const number = new Intl.NumberFormat(intl, { maximumFractionDigits: 6 });
    const usd = new Intl.NumberFormat(intl, {
      style: "currency",
      currency: "USD",
    });
    const percent = new Intl.NumberFormat(intl, {
      style: "percent",
      maximumFractionDigits: 1,
    });
    const date = new Intl.DateTimeFormat(intl, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    });
    const reset = new Date(start.getTime() + 24 * 60 * 60 * 1000);
    const remaining = Math.max(
      0,
      Math.ceil((reset.getTime() - now.getTime()) / 60_000),
    );
    const remainingHours = new Intl.NumberFormat(intl, {
      style: "unit",
      unit: "hour",
      unitDisplay: "short",
    });
    const remainingMinutes = new Intl.NumberFormat(intl, {
      style: "unit",
      unit: "minute",
      unitDisplay: "short",
    });
    const untilReset = [
      ...(remaining >= 60
        ? [remainingHours.format(Math.floor(remaining / 60))]
        : []),
      remainingMinutes.format(remaining % 60),
    ].join(" ");
    const suggestedCap = Math.ceil(cap * 1.5);
    const lines = [
      t("mail.checked", { time: date.format(now) }),
      t("mail.usage", {
        used: number.format(spend),
        cap: number.format(cap),
        percent: percent.format(cap > 0 ? spend / cap : 0),
      }),
      `${t("mail.reset", { time: date.format(reset) })} (${untilReset})`,
      t("mail.cost", {
        used: usd.format(usedUsd),
        cap: usd.format(cap * usdPerCredit),
      }),
      t("mail.coverage", {
        priced: number.format(priced),
        total: number.format(creditsToPrice),
      }),
      t("mail.raise", {
        command: `vibe credits_public-cap_POST --capAmount=${suggestedCap}`,
      }),
      "",
      t("mail.top"),
    ];
    for (const [kind, label] of [
      ["pool", t("mail.pools")],
      ["user", t("mail.users")],
      ["lead", t("mail.leads")],
    ]) {
      const top = details.filter((row) => row.kind === kind);
      lines.push(
        t("mail.consumers", {
          group: label,
          count: number.format(top[0]?.consumers ?? 0),
        }),
      );
      lines.push(
        ...top.map((row) => `  ${row.id}: ${number.format(row.credits)}`),
      );
    }
    lines.push("", t("mail.effect"), t("mail.early"));
    return lines.join("\n");
  }

  private static async sendHourlyAlert(
    cap: { amount: number; spend: number },
    utcDay: string,
    start: Date,
    now: Date,
    digestHours: number,
    logger: EndpointLogger,
  ): Promise<"sent" | "skipped" | "failed"> {
    // Per UTC hour: when the slot was full (crossing, else first refusal),
    // real refusals after that, and the waits that are not refusals of a
    // full slot: a used-up release step (it reopens minutes later) and
    // callers held until their reopen minute after a full previous hour.
    const { rows } = await db.execute(sql`
      SELECT
        extract(hour FROM created_at) AS utc_hour,
        floor(extract(epoch FROM coalesce(
          min(created_at) FILTER (WHERE kind = 'stage-slot-full'),
          min(created_at) FILTER (WHERE kind = 'slot-full')
        ) - date_trunc('hour', min(created_at))) / 60) AS minute,
        bool_or(kind = 'stage-slot-full') AS recorded_crossing,
        coalesce(sum(hits) FILTER (WHERE kind = 'slot-full'), 0) AS refusals,
        coalesce(sum(hits) FILTER (WHERE kind = 'slot-step-full'), 0) AS step_waits,
        coalesce(sum(hits) FILTER (WHERE kind = 'slot-reopen-wait'), 0) AS reopen_waits
      FROM ${publicCapEvents}
      WHERE created_at >= ${start.toISOString()}
        AND created_at <= ${now.toISOString()}
        AND kind IN ('stage-slot-full', 'slot-full', 'slot-step-full', 'slot-reopen-wait')
      GROUP BY 1
      ORDER BY 1
    `);
    const hours = z
      .array(
        z.object({
          utc_hour: z.coerce.number(),
          minute: z.coerce.number().nullable(),
          refusals: z.coerce.number(),
          step_waits: z.coerce.number(),
          reopen_waits: z.coerce.number(),
          recorded_crossing: z.boolean(),
        }),
      )
      .parse(rows);
    // Minute each release step first refused (the step was used up then).
    const stepMinutes = 60 / Math.max(1, Math.floor(SLOT_RELEASE_STEPS));
    const { rows: stepRows } = await db.execute(sql`
      SELECT
        extract(hour FROM created_at) AS utc_hour,
        floor(min(extract(epoch FROM created_at - date_trunc('hour', created_at))) / 60) AS minute
      FROM ${publicCapEvents}
      WHERE created_at >= ${start.toISOString()}
        AND created_at <= ${now.toISOString()}
        AND kind = 'slot-step-full'
      GROUP BY 1, floor(extract(minute FROM created_at) / ${sql.raw(String(stepMinutes))})
      ORDER BY 1, 2
    `);
    const stepFullMinutes = new Map<number, number[]>();
    for (const row of z
      .array(
        z.object({ utc_hour: z.coerce.number(), minute: z.coerce.number() }),
      )
      .parse(stepRows)) {
      stepFullMinutes.set(row.utc_hour, [
        ...(stepFullMinutes.get(row.utc_hour) ?? []),
        row.minute,
      ]);
    }
    const latest = hours.at(-1);
    if (!latest) {
      return "skipped";
    }

    const locale = getInternalMailLocale();
    const { t } = scopedTranslation.scopedT(locale);
    const intl = toIntlLocale(locale);
    const number = new Intl.NumberFormat(intl, { maximumFractionDigits: 6 });
    const percent = new Intl.NumberFormat(intl, {
      style: "percent",
      maximumFractionDigits: 1,
    });
    const time = new Intl.DateTimeFormat(intl, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    });
    const trigger = t(
      latest.recorded_crossing
        ? "mail.full"
        : latest.refusals > 0
          ? "mail.refused"
          : latest.step_waits > 0
            ? "mail.step"
            : "mail.reopen",
    );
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

    const text = [
      `${trigger} · ${time.format(new Date(start.getTime() + latest.utc_hour * 3_600_000))} UTC`,
      t("mail.usage", {
        used: number.format(cap.spend),
        cap: number.format(cap.amount),
        percent: percent.format(cap.amount > 0 ? cap.spend / cap.amount : 0),
      }),
      "",
      t("mail.slots", { steps: number.format(SLOT_RELEASE_STEPS) }),
      ...hours.map(
        ({
          utc_hour: hour,
          minute,
          refusals,
          step_waits: stepWaits,
          reopen_waits: reopenWaits,
        }) =>
          [
            `${String(hour).padStart(2, "0")}:00`,
            minute === null
              ? ""
              : t("mail.elapsed", { minutes: number.format(minute) }),
            refusals ? `${t("mail.refusals")}: ${number.format(refusals)}` : "",
            stepWaits
              ? `${t("mail.stepWait")}: ${number.format(stepWaits)} (${(stepFullMinutes.get(hour) ?? []).map((m) => `:${String(m).padStart(2, "0")}`).join(" ")})`
              : "",
            reopenWaits
              ? `${t("mail.reopenWait")}: ${number.format(reopenWaits)}`
              : "",
          ]
            .filter(Boolean)
            .join(" · "),
      ),
    ].join("\n");
    const sent = await sendViaPlatformMailer(
      {
        to: PLATFORM_SENDER,
        ccEmail: "thea@unbottled.ai",
        subject: `[unbottled] ${t("mail.hourly", { trigger })}`,
        text,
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

      const hourly = cap.alerts.hourlyAlertEnabled
        ? await this.sendHourlyAlert(
            cap,
            utcDay,
            start,
            now,
            cap.alerts.hourlyDigestHours,
            logger,
          )
        : "skipped";

      // The counters have six decimal places. Compare in whole microcredits
      // so an exact crossing of a fractional cap cannot round off the threshold.
      const spend = this.toMicrocredits(cap.spend);
      const limit = this.toMicrocredits(cap.amount);
      // The pool is used up once spend reaches the cap, once the leftover is
      // too small to ever serve a request, or once a request was refused for
      // lack of pool (prod 2026-12-14: 2.38 of 22,000 left, spend never
      // reached the cap, so the 100% mail never fired).
      const exhausted =
        options.poolRefusing === true ||
        poolExhausted(cap.amount, cap.spend, cap.pacing.exhaustedPercent);
      const reached = cap.alerts.dailyThresholds.filter(
        (threshold) =>
          spend * BigInt(100) >= limit * BigInt(threshold) ||
          (threshold === 100 && exhausted),
      );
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
      const { t: mailT } = scopedTranslation.scopedT(locale);
      const intl = toIntlLocale(locale);
      const percent = new Intl.NumberFormat(intl, { style: "percent" });
      const capLabel = creditsTranslation
        .scopedT(locale)
        .t("get.balance.credits", {
          count: new Intl.NumberFormat(intl, {
            maximumFractionDigits: 6,
          }).format(cap.amount),
        });
      const body =
        unclaimed.length === 0
          ? ""
          : this.buildBody(
              cap.spend,
              cap.amount,
              start,
              now,
              await this.loadDetails(utcDay, start, now),
              locale,
            );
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

        const sent = await sendViaPlatformMailer(
          {
            to: PLATFORM_SENDER,
            ccEmail: "thea@unbottled.ai",
            subject: `[unbottled] ${mailT("mail.subject", { percent: percent.format(threshold / 100) })} (${capLabel})`,
            text: body,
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
