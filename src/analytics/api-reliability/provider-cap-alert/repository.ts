/**
 * Provider daily-cap alert. Two triggers, one mail per provider, threshold
 * and UTC day (to hi@ with thea@ in copy, production only):
 *  - check(): cron, today's ledger spend for a capped provider reached 80% or
 *    100% of PROVIDER_DAILY_CAPS.
 *  - notifyExhausted(): a /v1 request just hit the provider's own cap 429
 *    (api_key_usd_limit), whatever the ledger says.
 */

import "server-only";

import { and, eq, gte, lt, sql } from "drizzle-orm";
import { readGabAccountCredits } from "next-vibe/agent/ai-stream/providers/quota-routes";
import {
  ApiProvider,
  apiProviderDisplayNames,
} from "next-vibe/agent/models/models";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { creditTransactions } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { isTheaQuotaAlertEnabled } from "@/credits/public-cap/alert/environment";
import { notSignupCarryover } from "@/credits/usage-filter";
import { listedCreditsToProviderCostUsd } from "@/finance/cost-providers";
import { financeEnv } from "@/finance/env";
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
  type ProviderDailyCap,
} from "./config";
import { providerCapAlertState } from "./db";
import type { ProviderCapAlertResponse } from "./definition";

const OPS_LOCALE: CountryLanguage = "en-GLOBAL";
const OPS_CC = "thea@unbottled.ai";
const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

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
    lines: string[],
    logger: EndpointLogger,
    extraRecipients: readonly string[] = [],
  ): Promise<boolean> {
    let allSent = true;
    for (const to of [PLATFORM_SENDER, ...extraRecipients]) {
      const sent = await sendViaPlatformMailer(
        {
          to,
          ...(to === PLATFORM_SENDER ? { ccEmail: OPS_CC } : {}),
          subject,
          text: lines.join("\n"),
        },
        logger,
        OPS_LOCALE,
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

  private static consequenceLines(cap: number | undefined): string[] {
    return [
      "",
      "At the cap the provider answers 429 until 00:00 UTC: /v1 callers get 503 model_overloaded and chat turns on models routed through this provider fail.",
      cap === undefined
        ? "No daily cap is expected on this key (PROVIDER_DAILY_CAPS lists none): remove it on the provider dashboard."
        : `Raise the cap on the provider dashboard, then update PROVIDER_DAILY_CAPS (now ${usd.format(cap)}/day) in src/analytics/api-reliability/provider-cap-alert/config.ts.`,
    ];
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
      const spendLine =
        spent === null
          ? `Recorded Gab quota use today: ${gabSpent === null ? "unavailable" : `${gabSpent.toFixed(2)} credits`}.`
          : `Ledger spend through ${label} today: ${usd.format(spent)}.`;
      const gabBalanceLine = gabBalance
        ? `Gab /v1/credits at alert time: ${gabBalance.total.toFixed(2)} total (${gabBalance.plan.toFixed(2)} monthly + ${gabBalance.purchased.toFixed(2)} purchased).`
        : "Gab /v1/credits at alert time: unavailable.";
      const reportedBalanceLine =
        balanceDetail?.availableBalance || balanceDetail?.requiredBalance
          ? `Reported ${label} balance: ${balanceDetail.availableBalance ?? "unknown"} available${balanceDetail.requiredBalance ? ` (request required up to ${balanceDetail.requiredBalance})` : ""}.`
          : null;
      await this.send(
        reason === "spend-cap"
          ? `[unbottled] ${label} key hit its daily cap`
          : `[unbottled] ${label} balance could not cover a request`,
        reason === "spend-cap"
          ? [
              `Seen at ${now.toISOString()} (UTC): a request got the provider's own spend-cap 429 (api_key_usd_limit).`,
              spendLine,
              ...this.consequenceLines(cap),
            ]
          : [
              `Seen at ${now.toISOString()} (UTC): the provider refused one request's credit authorization (402 insufficient_balance).`,
              ...(reportedBalanceLine ? [reportedBalanceLine] : []),
              ...(gabBalanceAlert ? [gabBalanceLine] : []),
              spendLine,
              "",
              ...(gabBalanceAlert
                ? [
                    "Compare the request authorization with the account balance to investigate credit eligibility or in-flight reservations.",
                  ]
                : [
                    `New requests skip ${label} for a few minutes, then re-probe: models with another route fail over, models served only here answer "temporarily unavailable" unbilled.`,
                    "Raise the auto top-up threshold and amount above the largest single reservation, or top up now.",
                  ]),
            ],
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

  /** Cron: ledger spend vs. cap for every capped provider. */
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
        const ok = await this.send(
          `[unbottled] ${label} key at ${Math.floor(percent)}% of its ${usd.format(cap.capUsd)} daily cap`,
          [
            `Checked at ${now.toISOString()} (UTC).`,
            `Ledger spend through ${label} today: ${usd.format(spent)} of ${usd.format(cap.capUsd)} (${percent.toFixed(1)}%).`,
            "Ledger spend uses the recorded provider cost, else our listed price before markup. The provider's own counter can run slightly ahead.",
            ...this.consequenceLines(cap.capUsd),
          ],
          logger,
        );
        if (ok) {
          alertsSent++;
        } else {
          failed = true;
        }
      }
      if (failed) {
        const { t } = scopedTranslation.scopedT(locale);
        return fail({
          message: t("errors.server.title"),
          errorType: ErrorResponseTypes.EMAIL_ERROR,
        });
      }
      return success({ alertsSent, providersChecked: caps.length });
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
