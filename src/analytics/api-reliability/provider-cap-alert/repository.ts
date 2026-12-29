/**
 * Provider cap and availability alerts. Cap alerts send once per threshold
 * and UTC day (to hi@ with thea@ in copy, production only):
 *  - check(): cron, today's ledger spend for a capped provider reached 80% or
 *    100% of PROVIDER_DAILY_CAPS.
 *  - notifyExhausted(): a /v1 request just hit the provider's own cap 429
 *    (api_key_usd_limit), whatever the ledger says.
 *  - check(): one sustained outage mail per model route until it recovers.
 */

import "server-only";

import { and, eq, gte, inArray, lt, sql } from "drizzle-orm";
import { providerGenerationAttempts } from "next-vibe/agent/ai-stream/provider-costs/db";
import { readGabAccountCredits } from "next-vibe/agent/ai-stream/providers/routing/quota-routes";
import {
  ApiProvider,
  apiProviderDisplayNames,
} from "next-vibe/agent/models/models";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { getDefaultTimezone } from "next-vibe/core/i18n/core/localization-utils";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { adminToolUrl } from "next-vibe/help-tool/shell/tool-url";
import type { EndpointLogger } from "next-vibe/logger/types";

import { creditTransactions } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { isTheaQuotaAlertEnabled } from "@/credits/public-cap/alert/environment";
import { notSignupCarryover } from "@/credits/usage-filter";
import { listedCreditsToProviderCostUsd } from "@/finance/cost-providers";
import { financeEnv } from "@/finance/env";
import { scopedTranslation as financeTranslation } from "@/finance/i18n";
import {
  type InternalMailContent,
  renderInternalMail,
} from "@/messenger/internal-mail";
import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import {
  PLATFORM_SENDER,
  sendViaPlatformMailer,
} from "@/messenger/system-mailbox/platform-send";

import { scopedTranslation } from "../i18n";
import {
  PROVIDER_BALANCE_EXHAUSTED_THRESHOLD,
  PROVIDER_CAP_EXHAUSTED_THRESHOLD,
  PROVIDER_CAP_THRESHOLDS,
  PROVIDER_DAILY_CAPS,
  PROVIDER_OUTAGE_MIN_FAILURES,
  PROVIDER_OUTAGE_MIN_SPAN_MS,
  PROVIDER_OUTAGE_THRESHOLD,
  PROVIDER_OUTAGE_WINDOW_HOURS,
  PROVIDER_OUTAGE_WINDOW_MS,
  type ProviderDailyCap,
} from "./config";
import { providerCapAlertState } from "./db";
import type { ProviderCapAlertResponse } from "./definition";

const OPS_CC = "thea@unbottled.ai";
function mailFormatting(locale: CountryLanguage): {
  intlLocale: string;
  usd: Intl.NumberFormat;
  decimal: Intl.NumberFormat;
  timestamp: Intl.DateTimeFormat;
  timeZone: string;
} {
  const intlLocale = stableIntlLocale(locale);
  const usd = new Intl.NumberFormat(intlLocale, {
    currency: "USD",
    style: "currency",
  });
  const decimal = new Intl.NumberFormat(intlLocale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const timeZone = getDefaultTimezone(locale);
  const timestamp = new Intl.DateTimeFormat(intlLocale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone,
  });
  return { intlLocale, usd, decimal, timestamp, timeZone };
}

const apiProviderByValue = new Map<string, ApiProvider>(
  Object.values(ApiProvider).map((provider) => [provider, provider]),
);

function providerLabel(apiProvider: string): string {
  const known = apiProviderByValue.get(apiProvider);
  return known ? apiProviderDisplayNames[known] : apiProvider;
}

export class ProviderCapAlertRepository {
  /** Today's ledger spend (USD, before markup) billed through one provider. */
  static async spentTodayUsd(apiProvider: string, now: Date): Promise<number> {
    const dayStart = new Date(
      `${now.toISOString().slice(0, 10)}T00:00:00.000Z`,
    );
    const upstream = sql`(${creditTransactions.metadata}->>'upstreamCostUsd')::numeric`;
    const fallback = sql`(${creditTransactions.metadata}->>'fallbackCostUsd')::numeric`;
    const fromCredits = sql`-${creditTransactions.amount} * ${listedCreditsToProviderCostUsd(1)}::numeric`;
    const [row] = await db
      .select({
        usd: sql<string | number>`coalesce(sum(case
          when ${upstream} is not null or ${fallback} is not null
            then coalesce(${upstream}, 0) + coalesce(${fallback}, 0)
          else ${fromCredits}
        end), 0)`,
      })
      .from(creditTransactions)
      .where(
        and(
          eq(creditTransactions.type, CreditTransactionType.USAGE),
          gte(creditTransactions.createdAt, dayStart),
          lt(creditTransactions.amount, 0),
          notSignupCarryover,
          sql`${creditTransactions.metadata}->>'apiProvider' = ${apiProvider}`,
        ),
      );
    return Number(row?.usd ?? 0);
  }

  private static async gabCreditsToday(now: Date): Promise<number | null> {
    const dayStart = new Date(
      `${now.toISOString().slice(0, 10)}T00:00:00.000Z`,
    );
    const [row] = await db
      .select({
        credits: sql<string | null>`sum((
          select sum(value::numeric)
          from jsonb_array_elements_text(${creditTransactions.metadata}->'gabQuotaCredits')
        ))`,
      })
      .from(creditTransactions)
      .where(
        and(
          eq(creditTransactions.type, CreditTransactionType.USAGE),
          gte(creditTransactions.createdAt, dayStart),
          lt(
            creditTransactions.createdAt,
            new Date(dayStart.getTime() + 86_400_000),
          ),
          notSignupCarryover,
          sql`${creditTransactions.metadata}->>'apiProvider' = ${ApiProvider.GAB_AI}`,
          sql`jsonb_typeof(${creditTransactions.metadata}->'gabQuotaCredits') = 'array'`,
        ),
      );
    return row && row.credits !== null ? Number(row.credits) : null;
  }

  /** Claims (provider, threshold) for today; false when already claimed. */
  private static async claim(
    apiProvider: string,
    threshold: number,
    utcDay: string,
  ): Promise<boolean> {
    const [claimed] = await db
      .insert(providerCapAlertState)
      .values({ apiProvider, threshold, utcDay })
      .onConflictDoUpdate({
        target: [
          providerCapAlertState.apiProvider,
          providerCapAlertState.threshold,
        ],
        set: { utcDay },
        setWhere: lt(providerCapAlertState.utcDay, utcDay),
      })
      .returning({ threshold: providerCapAlertState.threshold });
    return claimed !== undefined;
  }

  private static async send(
    subject: string,
    content: InternalMailContent,
    logger: EndpointLogger,
    extraRecipients: readonly string[] = [],
  ): Promise<boolean> {
    const { locale } = content;
    const { t } = financeTranslation.scopedT(locale);
    const mail = renderInternalMail({
      ...content,
      buttons: [
        {
          label: t("category"),
          href: adminToolUrl(
            coreEnv.NEXT_PUBLIC_APP_URL,
            locale,
            "finance-status",
          ),
        },
      ],
    });
    let allSent = true;
    for (const to of [PLATFORM_SENDER, ...extraRecipients]) {
      const sent = await sendViaPlatformMailer(
        {
          to,
          ...(to === PLATFORM_SENDER ? { ccEmail: OPS_CC } : {}),
          subject,
          ...mail,
        },
        logger,
        content.locale,
      );
      if (!sent.ok) {
        logger.error("Provider cap alert mail failed", {
          subject,
          extraRecipient: to !== PLATFORM_SENDER,
        });
        allSent = false;
      }
    }
    return allSent;
  }

  private static capAction(
    cap: number | undefined,
    locale: CountryLanguage,
  ): string {
    const { t } = scopedTranslation.scopedT(locale);
    return cap === undefined
      ? t("providerOpsMail.unexpected")
      : t("providerOpsMail.raiseCap", {
          cap: mailFormatting(locale).usd.format(cap),
          file: "src/analytics/api-reliability/provider-cap-alert/config.ts",
        });
  }

  /**
   * A request just hit the provider key's own cap ("spend-cap", /v1 outcome
   * recorder or the provider wrapper) or our prepaid balance at the provider
   * could not cover a request ("insufficient-balance", provider wrapper).
   * Never throws: called fire-and-forget.
   */
  static async notifyExhausted(
    apiProvider: string,
    logger: EndpointLogger,
    now: Date = new Date(),
    reason: "spend-cap" | "insufficient-balance" = "spend-cap",
    balanceDetail?: {
      readonly availableBalance?: string;
      readonly requiredBalance?: string;
    },
  ): Promise<void> {
    if (!isTheaQuotaAlertEnabled()) {
      return;
    }
    try {
      const utcDay = now.toISOString().slice(0, 10);
      if (
        !(await this.claim(
          apiProvider,
          reason === "spend-cap"
            ? PROVIDER_CAP_EXHAUSTED_THRESHOLD
            : PROVIDER_BALANCE_EXHAUSTED_THRESHOLD,
          utcDay,
        ))
      ) {
        return;
      }
      const knownProvider = apiProviderByValue.get(apiProvider);
      const cap = knownProvider
        ? PROVIDER_DAILY_CAPS.find(
            (entry) => entry.apiProvider === knownProvider,
          )?.capUsd
        : undefined;
      const label = providerLabel(apiProvider);
      const gabBalanceAlert =
        knownProvider === ApiProvider.GAB_AI &&
        reason === "insufficient-balance";
      const [gabBalance, gabSpent, spent] = await Promise.all([
        gabBalanceAlert ? readGabAccountCredits(logger) : undefined,
        gabBalanceAlert ? this.gabCreditsToday(now) : null,
        gabBalanceAlert ? null : this.spentTodayUsd(apiProvider, now),
      ]);
      const locale = getInternalMailLocale();
      const { t } = scopedTranslation.scopedT(locale);
      const { usd, decimal, timestamp, timeZone } = mailFormatting(locale);
      const date = timestamp.format(now);
      const unavailable = t("providerOpsMail.unavailable");
      const spendLine =
        spent === null
          ? t("providerOpsMail.recorded", {
              credits:
                gabSpent === null
                  ? unavailable
                  : t("providerOpsMail.creditAmount", {
                      amount: decimal.format(gabSpent),
                    }),
            })
          : t("providerOpsMail.spent", {
              provider: label,
              amount: usd.format(spent),
            });
      const gabBalanceLine = gabBalance
        ? t("providerOpsMail.gab", {
            total: decimal.format(gabBalance.total),
            plan: decimal.format(gabBalance.plan),
            purchased: decimal.format(gabBalance.purchased),
          })
        : t("providerOpsMail.gabUnknown");
      const reportedBalanceLine =
        balanceDetail?.availableBalance || balanceDetail?.requiredBalance
          ? t("providerOpsMail.reported", {
              provider: label,
              available: balanceDetail.availableBalance ?? unavailable,
              required: balanceDetail.requiredBalance
                ? t("providerOpsMail.required", {
                    amount: balanceDetail.requiredBalance,
                  })
                : "",
            })
          : null;
      const spendCap = reason === "spend-cap";
      const headline = t(
        spendCap ? "providerOpsMail.capHit" : "providerOpsMail.lowBalance",
        { provider: label },
      );
      await this.send(
        `[unbottled] ${headline}`,
        {
          locale,
          headline,
          ...(spent === null
            ? {}
            : {
                figures: [
                  {
                    label: t("providerOpsMail.dailySpend"),
                    value: usd.format(spent),
                  },
                ],
              }),
          sections: [
            {
              title: t("providerOpsMail.impact"),
              paragraphs: spendCap
                ? [t("providerOpsMail.consequence"), spendLine]
                : [
                    ...(reportedBalanceLine ? [reportedBalanceLine] : []),
                    ...(gabBalanceAlert
                      ? [gabBalanceLine, spendLine]
                      : [t("providerOpsMail.retry", { provider: label })]),
                  ],
            },
          ],
          action: {
            title: t("providerOpsMail.action"),
            text: spendCap
              ? this.capAction(cap, locale)
              : t(
                  gabBalanceAlert
                    ? "providerOpsMail.compare"
                    : "providerOpsMail.topup",
                ),
          },
          details: [
            { label: t("providerOpsMail.zone"), value: timeZone },
            { label: "", value: t("providerOpsMail.checked", { date }) },
          ],
        },
        logger,
        // Low-balance warnings also reach the owner (LOW_BALANCE_ALERT_EXTRA_TO).
        reason === "insufficient-balance"
          ? financeEnv.LOW_BALANCE_ALERT_EXTRA_TO.split(",")
              .map((address) => address.trim())
              .filter(Boolean)
          : [],
      );
    } catch (error) {
      logger.error("Provider cap exhausted alert failed", parseError(error), {
        apiProvider,
        reason,
      });
    }
  }

  private static async checkOutages(
    now: Date,
    logger: EndpointLogger,
  ): Promise<{ alertsSent: number; failed: boolean }> {
    const since = new Date(now.getTime() - PROVIDER_OUTAGE_WINDOW_MS);
    const attempts = providerGenerationAttempts;
    const route = sql<string>`${attempts.apiProvider} || '/' || ${attempts.modelId}`;
    const status = attempts.httpStatus;
    const reason = sql<string | null>`case
      when ${status} in (400, 429) and ${attempts.lastLookupFailure}
        ilike '429 rate_limit_exceeded: Concurrent request limit reached%'
        then 'concurrency'
      when ${status} = 400 and ${attempts.lastLookupFailure}
        ilike '%maximum context length%' then 'context'
      when ${status} = 546 then 'worker'
      when ${status} between 400 and 599 then ${status}::text
      when ${status} between 200 and 299 then 'stream'
    end`;
    const failedAttempt = sql`${attempts.finishReason} is distinct from 'content_filter'
      and (${attempts.endedBy} in ('http-error', 'body-error')
      or ${attempts.finishReason} = 'error') and (${reason}) is not null`;
    const completedAttempt = sql`${attempts.endedBy} = 'body'
      and ${attempts.finishReason} in ('stop', 'length', 'tool_calls', 'tool-calls')`;
    const [health, active] = await Promise.all([
      db
        .select({
          route,
          model: attempts.modelId,
          provider: attempts.apiProvider,
          failures: sql<number>`count(*) filter (where ${failedAttempt})::int`,
          spanMs: sql<number | null>`(extract(epoch from (
            max(${attempts.startedAt}) filter (where ${failedAttempt}) -
            min(${attempts.startedAt}) filter (where ${failedAttempt})
          )) * 1000)::float8`,
          reason: sql<string | null>`mode() within group (order by ${reason})
            filter (where ${failedAttempt})`,
          completed: sql<boolean>`coalesce(bool_or(${completedAttempt}), false)`,
        })
        .from(attempts)
        .where(and(gte(attempts.createdAt, since), lt(attempts.createdAt, now)))
        .groupBy(attempts.apiProvider, attempts.modelId),
      db
        .select({ route: providerCapAlertState.apiProvider })
        .from(providerCapAlertState)
        .where(eq(providerCapAlertState.threshold, PROVIDER_OUTAGE_THRESHOLD)),
    ]);
    const candidates = health.filter(
      (row) =>
        row.model !== null &&
        row.failures >= PROVIDER_OUTAGE_MIN_FAILURES &&
        (row.spanMs ?? 0) >= PROVIDER_OUTAGE_MIN_SPAN_MS,
    );
    const trackedRoutes = [
      ...new Set([...candidates, ...active].map((row) => row.route)),
    ];
    if (trackedRoutes.length === 0) {
      return { alertsSent: 0, failed: false };
    }

    // Some adapters only write failed attempts to the cost table. Settlement
    // records their completed turns, including incognito turns.
    const metadata = creditTransactions.metadata;
    const lastAttempt = sql`${metadata}->'turnTiming'->'attempts'->-1`;
    const billedRoute = sql<string>`coalesce(${lastAttempt}->>'apiProvider',
      ${metadata}->>'apiProvider') || '/' || ${creditTransactions.modelId}`;
    const billed = await db
      .selectDistinct({ route: billedRoute })
      .from(creditTransactions)
      .where(
        and(
          eq(creditTransactions.type, CreditTransactionType.USAGE),
          gte(creditTransactions.createdAt, since),
          lt(creditTransactions.createdAt, now),
          lt(creditTransactions.amount, 0),
          notSignupCarryover,
          sql`${metadata}->>'waived' is null`,
          sql`coalesce(${lastAttempt}->>'endReason', 'completed') = 'completed'`,
          sql`${lastAttempt}->>'failure' is null`,
          inArray(billedRoute, trackedRoutes),
        ),
      );
    const healthy = new Set([
      ...health.filter((row) => row.completed).map((row) => row.route),
      ...billed.map((row) => row.route),
    ]);
    const recovered = active.filter((row) => healthy.has(row.route));
    if (recovered.length > 0) {
      await db.delete(providerCapAlertState).where(
        and(
          eq(providerCapAlertState.threshold, PROVIDER_OUTAGE_THRESHOLD),
          inArray(
            providerCapAlertState.apiProvider,
            recovered.map((row) => row.route),
          ),
        ),
      );
    }

    const locale = getInternalMailLocale();
    const { t } = scopedTranslation.scopedT(locale);
    let alertsSent = 0;
    let failed = false;
    for (const row of candidates) {
      if (row.model === null || row.reason === null || healthy.has(row.route)) {
        continue;
      }
      const [claimed] = await db
        .insert(providerCapAlertState)
        .values({
          apiProvider: row.route,
          threshold: PROVIDER_OUTAGE_THRESHOLD,
          utcDay: now.toISOString().slice(0, 10),
        })
        .onConflictDoNothing()
        .returning({ route: providerCapAlertState.apiProvider });
      if (!claimed) {
        continue;
      }
      const headline = t("providerOpsMail.outage", {
        model: row.model,
        provider: providerLabel(row.provider),
      });
      const failureReason = t(
        row.reason === "concurrency"
          ? "providerOpsMail.outageConcurrency"
          : row.reason === "context"
            ? "providerOpsMail.outageContext"
            : row.reason === "worker"
              ? "providerOpsMail.outageWorker"
              : row.reason === "stream"
                ? "providerOpsMail.outageStream"
                : "providerOpsMail.outageHttp",
        { status: row.reason },
      );
      if (
        await this.send(
          `[unbottled] ${headline}`,
          {
            locale,
            headline,
            sections: [
              {
                title: t("providerOpsMail.impact"),
                paragraphs: [
                  t("providerOpsMail.outageEvidence", {
                    count: row.failures,
                    hours: PROVIDER_OUTAGE_WINDOW_HOURS,
                  }),
                  failureReason,
                ],
              },
            ],
          },
          logger,
        )
      ) {
        alertsSent++;
      } else {
        failed = true;
        await db
          .delete(providerCapAlertState)
          .where(
            and(
              eq(providerCapAlertState.threshold, PROVIDER_OUTAGE_THRESHOLD),
              eq(providerCapAlertState.apiProvider, row.route),
            ),
          );
      }
    }
    return { alertsSent, failed };
  }

  /** Cron: ledger spend vs. cap and sustained model route failures. */
  static async check(
    logger: EndpointLogger,
    locale: CountryLanguage,
    now: Date = new Date(),
    caps: readonly ProviderDailyCap[] = PROVIDER_DAILY_CAPS,
  ): Promise<ResponseType<ProviderCapAlertResponse>> {
    if (!isTheaQuotaAlertEnabled()) {
      return success({ alertsSent: 0, providersChecked: 0 });
    }
    try {
      const utcDay = now.toISOString().slice(0, 10);
      let alertsSent = 0;
      let failed = false;
      for (const cap of caps) {
        const spent = await this.spentTodayUsd(cap.apiProvider, now);
        const percent = cap.capUsd > 0 ? (spent / cap.capUsd) * 100 : 0;
        // Highest reached threshold only: one mail per run and provider.
        const reached = PROVIDER_CAP_THRESHOLDS.filter((t) => percent >= t).at(
          -1,
        );
        if (reached === undefined) {
          continue;
        }
        if (!(await this.claim(cap.apiProvider, reached, utcDay))) {
          continue;
        }
        const label = apiProviderDisplayNames[cap.apiProvider];
        const mailLocale = getInternalMailLocale();
        const { t } = scopedTranslation.scopedT(mailLocale);
        const { intlLocale, usd, timestamp, timeZone } =
          mailFormatting(mailLocale);
        const formatPercent = (value: number, precision: number): string =>
          (value / 100).toLocaleString(intlLocale, {
            style: "percent",
            maximumFractionDigits: precision,
          });
        const capAmount = usd.format(cap.capUsd);
        const headline = t("providerOpsMail.reached", {
          provider: label,
          percent: formatPercent(Math.floor(percent), 0),
          cap: capAmount,
        });
        const ok = await this.send(
          `[unbottled] ${headline}`,
          {
            locale: mailLocale,
            headline,
            progress: {
              fraction: percent / 100,
              label: t("providerOpsMail.usage", {
                provider: label,
                spent: usd.format(spent),
                cap: capAmount,
                percent: formatPercent(percent, 1),
              }),
            },
            figures: [
              {
                label: t("providerOpsMail.dailySpend"),
                value: usd.format(spent),
              },
              { label: t("providerOpsMail.dailyCap"), value: capAmount },
              {
                label: t("providerOpsMail.remaining"),
                value: usd.format(Math.max(0, cap.capUsd - spent)),
              },
            ],
            sections: [
              {
                title: t("providerOpsMail.impact"),
                paragraphs: [t("providerOpsMail.consequence")],
              },
            ],
            action: {
              title: t("providerOpsMail.action"),
              text: this.capAction(cap.capUsd, mailLocale),
            },
            details: [
              {
                label: "",
                value: t("providerOpsMail.checked", {
                  date: timestamp.format(now),
                }),
              },
              { label: t("providerOpsMail.zone"), value: timeZone },
              { label: "", value: t("providerOpsMail.ledger") },
            ],
          },
          logger,
        );
        if (ok) {
          alertsSent++;
        } else {
          failed = true;
        }
      }
      const outages = await this.checkOutages(now, logger);
      if (failed || outages.failed) {
        const { t } = scopedTranslation.scopedT(locale);
        return fail({
          message: t("errors.server.title"),
          errorType: ErrorResponseTypes.EMAIL_ERROR,
        });
      }
      return success({
        alertsSent: alertsSent + outages.alertsSent,
        providersChecked: caps.length,
      });
    } catch (error) {
      logger.error("Provider cap alert check failed", parseError(error));
      const { t } = scopedTranslation.scopedT(locale);
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
