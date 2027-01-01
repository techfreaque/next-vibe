/**
 * What a provider does to our model routes, as alert cases (production only):
 *  - check(): cron. Today's ledger spend for a capped provider reached 80% or
 *    100% of PROVIDER_DAILY_CAPS, or a model route fails until it answers.
 *  - notifyExhausted(): a request was refused at the provider's own daily cap
 *    (api_key_usd_limit), whatever the ledger says, or for lack of credits.
 */

import "server-only";

import { and, eq, gte, inArray, lt, sql } from "drizzle-orm";
import { providerGenerationAttempts } from "next-vibe/agent/ai-stream/provider-costs/db";
import { ApiProvider } from "next-vibe/agent/models/models";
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
import {
  readsProviderBalance,
  reportProviderCreditsExhausted,
} from "@/finance/provider-exhausted";
import { AlertKind } from "@/messenger/alert-cases/enum";
import {
  AlertCasesRepository,
  type AlertRaised,
} from "@/messenger/alert-cases/repository";

import { scopedTranslation } from "../i18n";
import {
  PROVIDER_CAP_WARNING_SHARE,
  PROVIDER_DAILY_CAPS,
  PROVIDER_OUTAGE_MIN_FAILURES,
  PROVIDER_OUTAGE_MIN_SPAN_MS,
  PROVIDER_OUTAGE_WINDOW_MS,
  type ProviderDailyCap,
} from "./config";
import type { ProviderCapAlertResponse } from "./definition";
import type { ModelAlertFacts } from "./facts";

const OUTAGE_KEY = "outage:";

const apiProviderByValue = new Map<string, ApiProvider>(
  Object.values(ApiProvider).map((provider) => [provider, provider]),
);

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

  private static capCase(
    provider: ApiProvider,
    spentUsd: number,
    hit: boolean,
    now: Date,
    logger: EndpointLogger,
    capUsd = PROVIDER_DAILY_CAPS.find((cap) => cap.apiProvider === provider)
      ?.capUsd ?? null,
  ): Promise<AlertRaised> {
    const facts: ModelAlertFacts = {
      about: "cap",
      provider,
      spentUsd,
      capUsd,
      hit,
    };
    return AlertCasesRepository.raise(
      {
        kind: AlertKind.MODEL,
        key: `cap:${provider}:${now.toISOString().slice(0, 10)}`,
        severity: hit ? 2 : 1,
        causes: ["cap"],
        facts,
      },
      logger,
      now,
    );
  }

  /**
   * A provider refused a request at our key's own daily cap ("spend-cap") or
   * for lack of credits ("insufficient-balance").
   * Never throws: called fire-and-forget.
   */
  static async notifyExhausted(
    apiProvider: ApiProvider,
    logger: EndpointLogger,
    now: Date = new Date(),
    reason: "spend-cap" | "insufficient-balance" = "spend-cap",
  ): Promise<void> {
    if (!isTheaQuotaAlertEnabled()) {
      return;
    }
    if (
      reason === "insufficient-balance" &&
      readsProviderBalance(apiProvider)
    ) {
      await reportProviderCreditsExhausted(apiProvider, logger, now);
      return;
    }
    try {
      if (reason === "spend-cap") {
        const spent = await this.spentTodayUsd(apiProvider, now);
        await this.capCase(apiProvider, spent, true, now, logger);
        return;
      }
      const facts: ModelAlertFacts = { about: "empty", provider: apiProvider };
      await AlertCasesRepository.raise(
        {
          kind: AlertKind.MODEL,
          key: `empty:${apiProvider}`,
          severity: 1,
          causes: ["empty"],
          facts,
        },
        logger,
        now,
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
  ): Promise<number> {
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
    const [health, openKeys] = await Promise.all([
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
      AlertCasesRepository.openKeys(AlertKind.MODEL),
    ]);
    const openRoutes = openKeys.flatMap((key) =>
      key.startsWith(OUTAGE_KEY) ? [key.slice(OUTAGE_KEY.length)] : [],
    );
    const candidates = health.filter(
      (row) =>
        row.model !== null &&
        row.failures >= PROVIDER_OUTAGE_MIN_FAILURES &&
        (row.spanMs ?? 0) >= PROVIDER_OUTAGE_MIN_SPAN_MS,
    );
    const trackedRoutes = [
      ...new Set([...candidates.map((row) => row.route), ...openRoutes]),
    ];
    if (trackedRoutes.length === 0) {
      return 0;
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
    for (const open of openRoutes.filter((key) => healthy.has(key))) {
      const [provider] = open.split("/");
      const known = apiProviderByValue.get(provider ?? "");
      const facts: ModelAlertFacts | undefined = known && {
        about: "outage",
        provider: known,
        model: open.slice(known.length + 1),
        failures: 0,
        reason: "",
        answered: true,
      };
      await AlertCasesRepository.calm(
        {
          kind: AlertKind.MODEL,
          key: `${OUTAGE_KEY}${open}`,
          facts,
          calmMinutes: 0,
        },
        logger,
        now,
      );
    }

    let alertsSent = 0;
    for (const row of candidates) {
      const provider = apiProviderByValue.get(row.provider);
      if (
        provider === undefined ||
        row.model === null ||
        row.reason === null ||
        healthy.has(row.route)
      ) {
        continue;
      }
      const facts = {
        about: "outage",
        provider,
        model: row.model,
        failures: row.failures,
        reason: row.reason,
        answered: false,
      } satisfies ModelAlertFacts;
      const raised = await AlertCasesRepository.raise(
        {
          kind: AlertKind.MODEL,
          key: `${OUTAGE_KEY}${row.route}`,
          severity: 1,
          causes: [row.reason],
          facts,
        },
        logger,
        now,
      );
      alertsSent += raised === "mailed" ? 1 : 0;
    }
    return alertsSent;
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
      let alertsSent = await this.checkOutages(now, logger);
      for (const { apiProvider, capUsd } of caps) {
        const spent = await this.spentTodayUsd(apiProvider, now);
        if (spent < capUsd * PROVIDER_CAP_WARNING_SHARE) {
          continue;
        }
        const raised = await this.capCase(
          apiProvider,
          spent,
          spent >= capUsd,
          now,
          logger,
          capUsd,
        );
        alertsSent += raised === "mailed" ? 1 : 0;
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
