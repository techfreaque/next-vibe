/**
 * Provider margin guard repository: reads the wallet hours of the last closed
 * UTC day, the ledger rows and the absorbed generation attempts of the same
 * day, evaluates them (logic.ts) and mails hi@ with thea@ in copy when a
 * provider or model is below 30% net. Every provider gets a reconcile line
 * over the actual wallet intervals with spend evidence. The model check
 * keeps its UTC-day window. Read-only on finance, ledger and attempt data.
 */

import "server-only";

import {
  and,
  gt,
  gte,
  inArray,
  isNotNull,
  lt,
  lte,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { Environment } from "next-vibe/env/env-util";
import type { EndpointLogger } from "next-vibe/logger/types";

import { creditTransactions } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { notSignupCarryover } from "@/credits/usage-filter";
import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import {
  PLATFORM_SENDER,
  sendViaPlatformMailer,
} from "@/messenger/system-mailbox/platform-send";
import {
  absorbedCostGroups,
  unconfirmedAttemptCost,
} from "@/vibe/agent/ai-stream/provider-costs/absorbed";
import { providerGenerationAttempts } from "@/vibe/agent/ai-stream/provider-costs/db";
import { imageGenModelDefinitions } from "@/vibe/agent/image-generation/models";
import { MEDIA_PROVIDER_REFUSAL_REASON } from "@/vibe/agent/models/media-refusal";
import {
  ApiProvider,
  getProviderFundingFactor,
} from "@/vibe/agent/models/models";
import {
  PAID_NET_CASH_PER_CREDIT_USD,
  TARGET_NET_MARGIN,
} from "@/vibe/agent/models/provider-margin";
import { musicGenModelDefinitions } from "@/vibe/agent/music-generation/models";
import { agentUsageLedger } from "@/vibe/agent/usage-meter/db";
import { videoGenModelDefinitions } from "@/vibe/agent/video-generation/models";

import { FINANCE_CONFIG } from "../config";
import { listedCreditsToProviderCostUsd } from "../cost-providers";
import { financeProviderSnapshots } from "../db";
import type { FinanceSourceValue } from "../enum";
import type { FinanceT } from "../i18n";
import { scopedTranslation as mailTranslation } from "../i18n";
import { startOfUtcDay } from "../logic";
import { defaultFinanceDeps } from "../repository";
import { type FinanceHttp, liveHttp } from "../sources/http";
import { PROVIDER_ADAPTERS } from "../sources/providers";
import { walletLedgerDebitAt } from "../wallet-ledger-time";
import type {
  FinanceMarginGuardRequest,
  FinanceMarginGuardResponse,
} from "./definition";
import {
  type CutOffCarriedTotals,
  evaluateMargins,
  formatAtCost,
  formatCutOffCarried,
  formatFinding,
  formatReconcile,
  type ModelWindowTotals,
  type ProviderWindowTotals,
  reconcileProvider,
  type WalletSpendPeriod,
  walletSpendPeriods,
} from "./logic";

function formatMarginMailRow(
  title: string,
  values: readonly [string, string][],
): string {
  return `${title} · ${values.map(([label, value]) => `${label}: ${value}`).join(" · ")}`;
}

const OPS_CC = "thea@unbottled.ai";
const WINDOW_HOURS = 24;

const MEDIA_MODEL_IDS: ReadonlySet<string> = new Set([
  ...Object.keys(imageGenModelDefinitions),
  ...Object.keys(videoGenModelDefinitions),
  ...Object.keys(musicGenModelDefinitions),
]);

/**
 * Cash per USD of wallet spend. OpenRouter's key counter is in OpenRouter
 * credits, bought with the card funding fee; the other wallets are cash USD.
 */
function walletCashFactor(apiProviders: readonly string[]): number {
  return apiProviders.includes(ApiProvider.OPENROUTER)
    ? getProviderFundingFactor(ApiProvider.OPENROUTER)
    : 1;
}

interface LedgerGroup {
  /** UTC hour of the rows, e.g. "2026-12-08T13". */
  hour: string;
  apiProvider: string;
  modelId: string | null;
  credits: number;
  costUsd: number;
  jobs: number;
  /**
   * Part of the above charged at provider cost by design (provider-billed
   * media refusals, Max 2026-12-13): no markup is expected on these rows.
   */
  atCostCredits: number;
  atCostUsd: number;
  atCostJobs: number;
}

/** Map key of one model at one provider. */
function modelKey(apiProvider: string, modelId: string): string {
  return `${apiProvider}\u0000${modelId}`;
}

interface AbsorbedGroup {
  /** UTC hour the attempts started, e.g. "2026-12-08T13". */
  hour: string;
  apiProvider: string;
  modelId: string | null;
  absorbedUsd: number;
  attempts: number;
}

interface WalletCoverage {
  apiProviders: readonly string[];
  periods: readonly WalletSpendPeriod[];
}

export class FinanceMarginGuardRepository {
  /** Model costs are grouped by model for the last closed UTC day. */
  static window(now: Date): { from: Date; to: Date } {
    const to = startOfUtcDay(now);
    return {
      from: new Date(to.getTime() - WINDOW_HOURS * FINANCE_CONFIG.hourMs),
      to,
    };
  }

  /** Absorbed attempt cost per UTC hour, provider and model in [from, to). */
  private static async absorbedGroups(
    from: Date,
    to: Date,
  ): Promise<AbsorbedGroup[]> {
    const rows = await absorbedCostGroups({ from, to, bucket: "hour" });
    return rows
      .filter((row) => row.attempts > 0)
      .map((row) => ({
        hour: row.day,
        apiProvider: row.apiProvider,
        modelId: row.modelId,
        absorbedUsd: row.absorbedUsd,
        attempts: row.attempts,
      }));
  }

  private static async ledgerGroups(
    from: Date,
    to: Date,
    coverage?: readonly WalletCoverage[],
  ): Promise<LedgerGroup[]> {
    const apiProvider = sql<string>`${creditTransactions.metadata}->>'apiProvider'`;
    const upstream = sql`(${creditTransactions.metadata}->>'upstreamCostUsd')::numeric`;
    const fallback = sql`(${creditTransactions.metadata}->>'fallbackCostUsd')::numeric`;
    const absorbed = sql`coalesce((${creditTransactions.metadata}->>'absorbedCostUsd')::numeric, 0)`;
    const listedUsdPerCredit = listedCreditsToProviderCostUsd(1);
    const hour = sql<string>`to_char(date_trunc('hour', ${creditTransactions.createdAt}), 'YYYY-MM-DD"T"HH24')`;
    const rowCost = sql`case
          when ${apiProvider} = ${ApiProvider.VENICE_AI} and ${upstream} is null and ${fallback} is null
            then -${creditTransactions.amount} * ${listedUsdPerCredit}::numeric
          else coalesce(${upstream}, 0) + coalesce(${fallback}, 0) - ${absorbed}
        end`;
    const jobKey = sql`coalesce(${creditTransactions.providerJobId}, ${creditTransactions.messageId}::text, ${creditTransactions.id}::text)`;
    const atCost = sql`${creditTransactions.metadata}->>'reason' = ${MEDIA_PROVIDER_REFUSAL_REASON}`;
    const earliestCapture = coverage
      ?.flatMap(({ periods }) => periods)
      .reduce(
        (earliest, period) => (period.from < earliest ? period.from : earliest),
        from,
      );
    const rows = await db
      .select({
        hour,
        apiProvider,
        modelId: creditTransactions.modelId,
        credits: sql<string>`sum(-${creditTransactions.amount})`,
        costUsd: sql<string>`sum(${rowCost})`,
        jobs: sql<string>`count(distinct ${jobKey})`,
        atCostCredits: sql<string>`coalesce(sum(-${creditTransactions.amount}) filter (where ${atCost}), 0)`,
        atCostUsd: sql<string>`coalesce(sum(${rowCost}) filter (where ${atCost}), 0)`,
        atCostJobs: sql<string>`count(distinct ${jobKey}) filter (where ${atCost})`,
      })
      .from(creditTransactions)
      .where(
        and(
          sql`${creditTransactions.type} = ${CreditTransactionType.USAGE}`,
          coverage && earliestCapture
            ? and(
                gte(creditTransactions.createdAt, earliestCapture),
                this.walletWindowCondition(
                  apiProvider,
                  walletLedgerDebitAt(apiProvider),
                  coverage,
                ),
              )
            : and(
                gte(creditTransactions.createdAt, from),
                lt(creditTransactions.createdAt, to),
              ),
          lt(creditTransactions.amount, 0),
          notSignupCarryover,
          sql`${apiProvider} is not null`,
        ),
      )
      .groupBy(hour, apiProvider, creditTransactions.modelId);
    return rows.map((row) => ({
      hour: row.hour,
      apiProvider: row.apiProvider,
      modelId: row.modelId,
      credits: Number(row.credits),
      costUsd: Number(row.costUsd),
      jobs: Number(row.jobs),
      atCostCredits: Number(row.atCostCredits),
      atCostUsd: Number(row.atCostUsd),
      atCostJobs: Number(row.atCostJobs),
    }));
  }

  /**
   * Provider cost of stopped answers above what the person paid for them.
   * Already inside the ledger cost; listed so a provider that bills or
   * generates past a stop shows up.
   */
  private static async cutOffCarried(
    from: Date,
    to: Date,
  ): Promise<CutOffCarriedTotals[]> {
    const apiProvider = sql<string>`coalesce(${creditTransactions.metadata}->>'apiProvider', 'unknown')`;
    const carried = sql`(${creditTransactions.metadata}->>'cutOffCarriedUsd')::numeric`;
    const jobKey = sql`coalesce(${creditTransactions.providerJobId}, ${creditTransactions.messageId}::text, ${creditTransactions.id}::text)`;
    const receipt = sql`${creditTransactions.metadata}->>'billingBasis' = 'upstream_cost'`;
    const rows = await db
      .select({
        apiProvider,
        answers: sql<string>`count(distinct ${jobKey})`,
        carriedUsd: sql<string>`sum(${carried})`,
        receiptAnswers: sql<string>`count(distinct ${jobKey}) filter (where ${receipt})`,
        receiptCarriedUsd: sql<string>`coalesce(sum(${carried}) filter (where ${receipt}), 0)`,
      })
      .from(creditTransactions)
      .where(
        and(
          sql`${creditTransactions.type} = ${CreditTransactionType.USAGE}`,
          gte(creditTransactions.createdAt, from),
          lt(creditTransactions.createdAt, to),
          notSignupCarryover,
          sql`${carried} > 0`,
        ),
      )
      .groupBy(apiProvider)
      .orderBy(sql`sum(${carried}) desc`);
    return rows.map((row) => ({
      apiProvider: row.apiProvider,
      answers: Number(row.answers),
      carriedUsd: Number(row.carriedUsd),
      receiptAnswers: Number(row.receiptAnswers),
      receiptCarriedUsd: Number(row.receiptCarriedUsd),
    }));
  }

  private static walletWindowCondition(
    apiProvider: SQL,
    timestamp: SQL,
    coverage: readonly WalletCoverage[],
  ): SQL {
    return (
      or(
        ...coverage
          .filter(
            ({ apiProviders, periods }) =>
              apiProviders.length > 0 && periods.length > 0,
          )
          .map(({ apiProviders, periods }) =>
            and(
              inArray(apiProvider, apiProviders),
              or(
                ...periods.map(
                  ({ from, to }) =>
                    sql`${timestamp} >= ${from.toISOString()} and ${timestamp} < ${to.toISOString()}`,
                ),
              ),
            ),
          ),
      ) ?? sql`false`
    );
  }

  /** Match settled attempts and owner receipts to actual wallet captures. */
  private static async walletCosts(
    coverage: readonly WalletCoverage[],
  ): Promise<Map<string, { absorbed: number; reported: number }>> {
    const attempts = providerGenerationAttempts;
    const ownerProvider = sql<string>`substr(${agentUsageLedger.source}, length('api-key:') + 1)`;
    const ownerCoverage = coverage.map(({ apiProviders, periods }) => ({
      apiProviders: apiProviders.map((provider) => `api-key:${provider}`),
      periods,
    }));
    const [rows, ownerRows] = await Promise.all([
      db
        .select({
          provider: attempts.apiProvider,
          absorbed:
            sql`coalesce(sum(${attempts.providerCostUsd}) filter (where ${attempts.ledgered} = false), 0)`.mapWith(
              Number,
            ),
          reported:
            sql`coalesce(sum(${attempts.providerCostUsd}) filter (where ${attempts.costSource} in ('stream-usage', 'generation-lookup')), 0)`.mapWith(
              Number,
            ),
        })
        .from(attempts)
        .where(
          and(
            isNotNull(attempts.ledgered),
            isNotNull(attempts.providerCostUsd),
            sql`not (${unconfirmedAttemptCost()})`,
            this.walletWindowCondition(
              sql`${attempts.apiProvider}`,
              sql`coalesce(${attempts.endedAt}, ${attempts.startedAt})`,
              coverage,
            ),
          ),
        )
        .groupBy(attempts.apiProvider),
      // The attempt reconciler marks these receipts ledgered against the owner
      // meter. They still debit our provider wallet and collect no credits.
      db
        .select({
          provider: ownerProvider,
          absorbed: sql`sum(${agentUsageLedger.reportedCostUsd})`.mapWith(
            Number,
          ),
        })
        .from(agentUsageLedger)
        .where(
          and(
            isNotNull(agentUsageLedger.reportedCostUsd),
            this.walletWindowCondition(
              sql`${agentUsageLedger.source}`,
              sql`${agentUsageLedger.createdAt}`,
              ownerCoverage,
            ),
          ),
        )
        .groupBy(ownerProvider),
    ]);
    const totals = new Map(rows.map((row) => [row.provider, row]));
    for (const row of ownerRows) {
      const current = totals.get(row.provider);
      totals.set(row.provider, {
        provider: row.provider,
        absorbed: (current?.absorbed ?? 0) + row.absorbed,
        reported: current?.reported ?? 0,
      });
    }
    return totals;
  }

  /**
   * Model totals: every media model with ledger rows, and every model with
   * absorbed attempts (its ledger rows of the day joined in).
   */
  static modelTotals(
    ledger: readonly LedgerGroup[],
    absorbed: readonly AbsorbedGroup[],
  ): ModelWindowTotals[] {
    const models = new Map<string, ModelWindowTotals>();
    const entry = (apiProvider: string, modelId: string): ModelWindowTotals => {
      const existing = models.get(modelKey(apiProvider, modelId));
      if (existing) {
        return existing;
      }
      const created: ModelWindowTotals = {
        modelId,
        apiProvider,
        jobs: 0,
        ledgerCostUsd: 0,
        absorbedCostUsd: 0,
        absorbedAttempts: 0,
        credits: 0,
        costCashFactor: getProviderFundingFactor(apiProvider),
        atCostUsd: 0,
        atCostCredits: 0,
        atCostJobs: 0,
      };
      models.set(modelKey(apiProvider, modelId), created);
      return created;
    };
    const absorbedModels = new Set(
      absorbed.flatMap((row) =>
        row.modelId === null ? [] : [modelKey(row.apiProvider, row.modelId)],
      ),
    );
    for (const row of ledger) {
      if (
        row.modelId === null ||
        (!MEDIA_MODEL_IDS.has(row.modelId) &&
          !absorbedModels.has(modelKey(row.apiProvider, row.modelId)))
      ) {
        continue;
      }
      const model = entry(row.apiProvider, row.modelId);
      // At-cost rows earn no markup by design: listed, never judged.
      model.atCostUsd = (model.atCostUsd ?? 0) + row.atCostUsd;
      model.atCostCredits = (model.atCostCredits ?? 0) + row.atCostCredits;
      model.atCostJobs = (model.atCostJobs ?? 0) + row.atCostJobs;
      model.jobs += row.jobs - row.atCostJobs;
      model.ledgerCostUsd += row.costUsd - row.atCostUsd;
      model.credits += row.credits - row.atCostCredits;
    }
    for (const row of absorbed) {
      if (row.modelId === null) {
        continue;
      }
      const model = entry(row.apiProvider, row.modelId);
      model.absorbedCostUsd += row.absorbedUsd;
      model.absorbedAttempts += row.attempts;
    }
    return [...models.values()];
  }

  /**
   * Choose the buckets closing on the named day. Retain the actual captures
   * so credit and attempt timestamps are compared over the measured debits.
   */
  private static async walletTotals(
    from: Date,
    to: Date,
  ): Promise<
    Map<string, { usd: number; hours: number; periods: WalletSpendPeriod[] }>
  > {
    const rows = await db
      .select({
        provider: financeProviderSnapshots.provider,
        capturedAt: financeProviderSnapshots.capturedAt,
        elapsedHours: financeProviderSnapshots.elapsedHours,
        usd: financeProviderSnapshots.spendUsd,
      })
      .from(financeProviderSnapshots)
      .where(
        and(
          gt(financeProviderSnapshots.bucketAt, from),
          lte(financeProviderSnapshots.bucketAt, to),
          inArray(financeProviderSnapshots.spendEvidence, [
            "counter",
            "balance-delta",
          ]),
          isNotNull(financeProviderSnapshots.spendUsd),
        ),
      );
    const byProvider = new Map<
      string,
      {
        usd: number;
        buckets: { capturedAt: Date; elapsedHours: number | null }[];
      }
    >();
    for (const row of rows) {
      const entry = byProvider.get(row.provider) ?? { usd: 0, buckets: [] };
      entry.usd += row.usd ?? 0;
      entry.buckets.push({
        capturedAt: row.capturedAt,
        elapsedHours: row.elapsedHours,
      });
      byProvider.set(row.provider, entry);
    }
    return new Map(
      [...byProvider].map(([provider, entry]) => [
        provider,
        {
          usd: entry.usd,
          hours: entry.buckets.length,
          periods: walletSpendPeriods(entry.buckets),
        },
      ]),
    );
  }

  /**
   * Authoritative closed-day spend for providers whose billing API reports
   * net daily cost directly (immune to top-ups and temporary pre-auth holds).
   * Disabled outside production unless tests inject `deps.http`.
   */
  private static async daySpendOverrides(
    from: Date,
    to: Date,
    logger: EndpointLogger,
    deps?: {
      http?: FinanceHttp;
      apiKey?: (source: typeof FinanceSourceValue) => string | undefined;
    },
  ): Promise<
    Map<string, { usd: number; hours: number; periods: WalletSpendPeriod[] }>
  > {
    const overrides = new Map<
      string,
      { usd: number; hours: number; periods: WalletSpendPeriod[] }
    >();
    if (!deps?.http && coreEnv.NODE_ENV !== Environment.PRODUCTION) {
      return overrides;
    }
    const http = deps?.http ?? liveHttp;
    const getApiKey =
      deps?.apiKey ??
      ((source: typeof FinanceSourceValue): string | undefined =>
        defaultFinanceDeps.apiKey(source));
    const day = from.toISOString().slice(0, 10);
    await Promise.all(
      PROVIDER_ADAPTERS.map(async (adapter) => {
        if (
          adapter.spendBasis !== "provider-api" ||
          !adapter.fetchDaySpendUsd
        ) {
          return;
        }
        const apiKey = getApiKey(adapter.source);
        if (!apiKey) {
          return;
        }
        try {
          const result = await adapter.fetchDaySpendUsd(http, apiKey, day);
          if (result.spendUsd !== null) {
            overrides.set(adapter.source, {
              usd: result.spendUsd,
              hours: WINDOW_HOURS,
              periods: [{ from, to }],
            });
          } else {
            logger.warn("Margin guard: provider day spend lookup failed", {
              provider: adapter.source,
              day,
              reason: result.reason,
            });
          }
        } catch (error) {
          logger.warn("Margin guard: provider day spend lookup threw", {
            provider: adapter.source,
            day,
            error: parseError(error).message,
          });
        }
      }),
    );
    return overrides;
  }

  static async check(
    data: FinanceMarginGuardRequest,
    logger: EndpointLogger,
    t: FinanceT,
    now: Date = new Date(),
    deps?: {
      http?: FinanceHttp;
      apiKey?: (source: typeof FinanceSourceValue) => string | undefined;
    },
  ): Promise<ResponseType<FinanceMarginGuardResponse>> {
    try {
      const { from, to } = this.window(now);
      const [wallets, dayOverrides] = await Promise.all([
        this.walletTotals(from, to),
        this.daySpendOverrides(from, to, logger, deps),
      ]);
      const adapters = PROVIDER_ADAPTERS.flatMap((adapter) => {
        const wallet =
          dayOverrides.get(adapter.source) ?? wallets.get(adapter.source);
        // A dashboard can supply measured spend even when the adapter's
        // fallback is a ledger estimate. walletTotals already checks evidence.
        return wallet ? [{ adapter, wallet }] : [];
      });
      const coverage = adapters.map(({ adapter, wallet }) => ({
        apiProviders: adapter.apiProviders,
        periods: wallet.periods,
      }));
      const [ledger, absorbed, walletLedger, attemptCosts, cutOffCarried] =
        await Promise.all([
          this.ledgerGroups(from, to),
          this.absorbedGroups(from, to),
          this.ledgerGroups(from, to, coverage),
          this.walletCosts(coverage),
          this.cutOffCarried(from, to),
        ]);
      const cutOffLines = cutOffCarried.map(formatCutOffCarried);

      const providers: ProviderWindowTotals[] = [];
      for (const { adapter, wallet } of adapters) {
        const rows = walletLedger.filter((row) =>
          adapter.apiProviders.includes(row.apiProvider),
        );
        const costs = adapter.apiProviders.map((api) => attemptCosts.get(api));
        const absorbedCostUsd = costs.reduce(
          (sum, cost) => sum + (cost?.absorbed ?? 0),
          0,
        );
        providers.push({
          label: adapter.label,
          walletUsd: wallet.usd,
          walletHours: wallet.hours,
          walletCashFactor: walletCashFactor(adapter.apiProviders),
          ledgerCostUsd: rows.reduce((sum, row) => sum + row.costUsd, 0),
          absorbedCostUsd,
          reportedAttemptCostUsd: costs.reduce(
            (sum, cost) => sum + (cost?.reported ?? 0),
            0,
          ),
          credits: rows.reduce((sum, row) => sum + row.credits, 0),
          atCostUsd: rows.reduce((sum, row) => sum + row.atCostUsd, 0),
          atCostCredits: rows.reduce((sum, row) => sum + row.atCostCredits, 0),
        });
      }

      const models = this.modelTotals(ledger, absorbed);

      const { checked, below } = evaluateMargins({ providers, models });
      const lines = below.map(formatFinding);
      const reconcile = providers
        .filter(
          (provider) => provider.walletUsd > 0 || provider.absorbedCostUsd > 0,
        )
        .map((provider) => formatReconcile(reconcileProvider(provider)));
      const atCostLines = models.flatMap((model) => {
        const line = formatAtCost(model);
        return line === null ? [] : [line];
      });
      const absorbedLines = models
        .filter((model) => model.absorbedCostUsd > 0)
        .toSorted((a, b) => b.absorbedCostUsd - a.absorbedCostUsd)
        .map(
          (model) =>
            `Absorbed ${model.modelId} (${model.apiProvider}): $${model.absorbedCostUsd.toFixed(4)} across ${model.absorbedAttempts} records`,
        );
      let alertsSent = 0;
      if (lines.length > 0 && !data.dryRun) {
        const locale = getInternalMailLocale();
        const { t: mailT } = mailTranslation.scopedT(locale);
        const intl = toIntlLocale(locale);
        const usd = new Intl.NumberFormat(intl, {
          style: "currency",
          currency: "USD",
          maximumFractionDigits: 4,
        });
        const number = new Intl.NumberFormat(intl);
        const percent = new Intl.NumberFormat(intl, {
          style: "percent",
          maximumFractionDigits: 1,
        });
        const date = new Intl.DateTimeFormat(intl, {
          dateStyle: "medium",
          timeStyle: "short",
          timeZone: "UTC",
        });
        const subject = mailT("alertMail.marginSubject", {
          count: number.format(below.length),
          target: percent.format(TARGET_NET_MARGIN),
        });
        const sent = await sendViaPlatformMailer(
          {
            to: PLATFORM_SENDER,
            ccEmail: OPS_CC,
            subject: `[unbottled] ${subject}`,
            text: [
              `${mailT("alertMail.window")}: ${date.formatRange(from, to)}`,
              "",
              ...below.map((finding) =>
                formatMarginMailRow(
                  `${mailT(finding.scope === "provider" ? "alertMail.provider" : "alertMail.model")} ${finding.key}`,
                  [
                    [
                      mailT("alertMail.margin"),
                      percent.format(finding.netMargin),
                    ],
                    [mailT("alertMail.cost"), usd.format(finding.cashUsd)],
                    [
                      mailT("alertMail.absorbed"),
                      usd.format(finding.absorbedCashUsd),
                    ],
                    [
                      mailT("alertMail.charged"),
                      usd.format(finding.revenueUsd),
                    ],
                    ...(finding.jobs === null
                      ? []
                      : [
                          [
                            mailT("alertMail.attempts"),
                            number.format(finding.jobs),
                          ] satisfies [string, string],
                        ]),
                  ],
                ),
              ),
              "",
              mailT("alertMail.reconciliation"),
              ...providers
                .filter(
                  ({ walletUsd, absorbedCostUsd }) =>
                    walletUsd > 0 || absorbedCostUsd > 0,
                )
                .map(reconcileProvider)
                .map((item) =>
                  formatMarginMailRow(item.label, [
                    [mailT("alertMail.wallet"), usd.format(item.walletUsd)],
                    [mailT("alertMail.ledger"), usd.format(item.ledgerCostUsd)],
                    [
                      mailT("alertMail.absorbed"),
                      usd.format(item.absorbedCostUsd),
                    ],
                    [
                      mailT("alertMail.attempts"),
                      usd.format(item.additionalAttemptCostUsd),
                    ],
                    [
                      mailT("alertMail.unexplained"),
                      usd.format(item.unexplainedUsd),
                    ],
                  ]),
                ),
              ...models
                .filter((model) => (model.atCostUsd ?? 0) > 0)
                .map((model) =>
                  formatMarginMailRow(
                    `${mailT("alertMail.atCost")} · ${model.modelId} (${model.apiProvider})`,
                    [
                      [
                        mailT("alertMail.cost"),
                        usd.format(
                          (model.atCostUsd ?? 0) * model.costCashFactor,
                        ),
                      ],
                      [
                        mailT("alertMail.charged"),
                        usd.format(
                          (model.atCostCredits ?? 0) *
                            PAID_NET_CASH_PER_CREDIT_USD,
                        ),
                      ],
                      [
                        mailT("alertMail.attempts"),
                        number.format(model.atCostJobs ?? 0),
                      ],
                    ],
                  ),
                ),
              ...(absorbedLines.length ? [mailT("alertMail.absorbed")] : []),
              ...models
                .filter((model) => model.absorbedCostUsd > 0)
                .map((model) =>
                  formatMarginMailRow(
                    `${model.modelId} (${model.apiProvider})`,
                    [
                      [
                        mailT("alertMail.absorbed"),
                        usd.format(model.absorbedCostUsd),
                      ],
                      [
                        mailT("alertMail.attempts"),
                        number.format(model.absorbedAttempts),
                      ],
                    ],
                  ),
                ),
              ...cutOffCarried.map((item) =>
                formatMarginMailRow(item.apiProvider, [
                  [mailT("alertMail.absorbed"), usd.format(item.carriedUsd)],
                  [mailT("alertMail.attempts"), number.format(item.answers)],
                  [
                    mailT("alertMail.evidence"),
                    `${usd.format(item.receiptCarriedUsd)} · ${number.format(item.receiptAnswers)}`,
                  ],
                ]),
              ),
              "",
              mailT("alertMail.verify"),
            ].join("\n"),
          },
          logger,
          locale,
        );
        if (!sent.ok) {
          logger.error("Margin guard alert mail failed", {
            below: below.length,
          });
          return fail({
            message: t("errors.server.title"),
            errorType: ErrorResponseTypes.EMAIL_ERROR,
          });
        }
        alertsSent = 1;
      }
      if (below.length > 0) {
        logger.info("Margin guard: below 30% net", { findings: lines });
      }
      return success({
        windowFrom: from.toISOString(),
        windowTo: to.toISOString(),
        providersChecked: checked.filter((f) => f.scope === "provider").length,
        modelsChecked: checked.filter((f) => f.scope === "model").length,
        alertsSent,
        belowTarget: lines.join("\n"),
        reconcile: [
          ...reconcile,
          ...absorbedLines,
          ...atCostLines,
          ...cutOffLines,
        ].join("\n"),
      });
    } catch (error) {
      logger.error("Margin guard check failed", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
