/**
 * Provider Costs Repository: settles recorded OpenRouter and NanoGPT attempts.
 *
 * Every OpenRouter chat-completion attempt is recorded at the fetch layer
 * (provider_generation_attempts, see providers/openrouter/generation-attempts).
 * Most carry the cost OpenRouter streamed (`usage.cost`). Attempts that ended
 * before their usage chunk (stop, client gone, stream error, guard resend,
 * process killed) do not: for those this task asks OpenRouter's generation
 * stats (GET /api/v1/generation?id=), staggered and with backoff, and fills
 * provider_cost_usd. A generation that answers 404 on every try was never
 * billed (cost 0).
 *
 * It also marks whether a ledger row (credit_transactions) carries the
 * generation id: unledgered attempts are cost we absorb. Users are never
 * charged from here (Max 2026-12-06: absorb the gap).
 */

import "server-only";

import {
  and,
  asc,
  eq,
  exists,
  gt,
  gte,
  inArray,
  isNotNull,
  isNull,
  lt,
  lte,
  ne,
  or,
  sql,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { REFUSAL_DETAIL_LOG_KEY } from "next-vibe/logger/refusal-detail";
import type { EndpointLogger } from "next-vibe/logger/types";

import { creditTransactions } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";

import { ApiProvider } from "../../models/models";
import { agentUsageLedger } from "../../usage-meter/db";
import {
  type CutOffCostResult,
  reconcileCutOffStepCost,
} from "../repository/errors/cut-off-cost";
import {
  type LedgerTurnTiming,
  ledgerTurnTimingSchema,
} from "../repository/timing/turn-timing-schema";
import {
  PROVIDER_ATTEMPT_JITTER_MS,
  PROVIDER_ATTEMPT_LOOKUP_GAP_MS,
  PROVIDER_ATTEMPT_RETRY_DELAYS_MS,
} from "./constants";
import {
  type NewProviderGenerationAttempt,
  type ProviderGenerationAttemptRow,
  providerGenerationAttempts,
} from "./db";
import type {
  ProviderCostsPostRequestOutput,
  ProviderCostsPostResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import {
  fetchNanoGptDayUsage,
  judgeDayTotal,
  nanoGptCatalogLabel,
  unclaimedRollupLabels,
} from "./nano-gpt-day-total";
import {
  lookupNanoGptReceipt,
  NANO_GPT_FINAL_LOOKUP_AGE_MS,
  NANO_GPT_RECEIPT_FORBIDDEN,
  NANO_GPT_RECEIPT_LATE_BACKOFF_MS,
  NANO_GPT_RECEIPT_TRANSPORT_ERROR,
  NANO_GPT_RECEIPT_WINDOW_MS,
  NANO_GPT_UPSTREAM_REQUEST_ID,
  type NanoGptLookupReceipt,
  nanoGptReceiptExpired,
  nextNanoGptLookup,
} from "./nano-gpt-receipts";

/** A claimed row is left alone by other runs (other HA node) for this long. */
const CLAIM_LEASE_MS = 15 * 60_000;
/** A ledger row is written after its attempts; look this far before them. */
const LEDGER_LOOKBACK_MS = 60 * 60_000;
/** Vendor allows 60 per minute per key, including overlapping settle runs. */
const NANO_GPT_LOOKUP_GAP_MS = 2100;
/** Leave time for OpenRouter within the shared five-minute job. */
const NANO_GPT_LOOKUPS_PER_RUN = 60;
const NANO_GPT_PROVIDER_ID: string = ApiProvider.NANO_GPT;
const DAY_MS = 24 * 60 * 60_000;
/** Closed UTC days reconciled against NanoGPT's usage rollup per run. */
const NANO_GPT_DAY_TOTALS_PER_RUN = 2;
/** A day whose rollup could not be read is tried again after this. */
const NANO_GPT_DAY_TOTAL_RETRY_MS = 6 * 60 * 60_000;
const DAY_TOTAL_UNAVAILABLE = "NanoGPT day total unavailable";

/**
 * A NanoGPT receipt that never came (404 for the whole receipt window): the
 * row waits for its UTC day's usage rollup (nano-gpt-day-total.ts) instead
 * of an error per run. Other failures (no key, bad receipt) stay errors.
 */
export function awaitsNanoGptDayTotal(failure: string | null): boolean {
  return (
    failure !== null &&
    (failure.startsWith("HTTP 404") ||
      failure === NANO_GPT_UPSTREAM_REQUEST_ID ||
      failure === "NanoGPT receipt window expired" ||
      failure.startsWith(DAY_TOTAL_UNAVAILABLE))
  );
}

/** Injectable for tests (no live OpenRouter calls). */
export interface ProviderCostsDeps {
  lookup: (generationId: string) => Promise<CutOffCostResult>;
  lookupNanoGpt: typeof lookupNanoGptReceipt;
  nanoGptDayUsage: (day: string) => ReturnType<typeof fetchNanoGptDayUsage>;
  sleep: (ms: number) => Promise<void>;
  now: () => number;
  random: () => number;
}

const defaultDeps: ProviderCostsDeps = {
  lookup: (generationId) =>
    reconcileCutOffStepCost({
      apiProvider: ApiProvider.OPENROUTER,
      generationId,
      // One call per run; the backoff lives in next_lookup_at.
      delaysMs: [0],
    }),
  lookupNanoGpt: lookupNanoGptReceipt,
  nanoGptDayUsage: (day) => fetchNanoGptDayUsage(day),
  sleep: (ms) =>
    new Promise((resolve) => {
      setTimeout(resolve, ms);
    }),
  now: () => Date.now(),
  random: Math.random,
};

type RowUpdate = Partial<
  Pick<
    NewProviderGenerationAttempt,
    | "providerCostUsd"
    | "costSource"
    | "upstreamProvider"
    | "lookupState"
    | "lookupAttempts"
    | "nextLookupAt"
    | "lastLookupFailure"
    | "ledgered"
    | "settledAt"
    | "endedAt"
  >
>;

/** A request OpenRouter refused with a 4xx never became a billed generation. */
export function isUnbilledHttpRejection(
  row: Pick<ProviderGenerationAttemptRow, "endedBy" | "httpStatus">,
): boolean {
  return (
    row.endedBy === "http-error" &&
    row.httpStatus !== null &&
    row.httpStatus >= 400 &&
    row.httpStatus < 500
  );
}

/** The turn debit whose recorded timing names an unsettled attempt. */
export interface TurnChargeEvidence {
  messageId: string | null;
  /** Credits the turn's debit charged (all its billed steps). */
  credits: number;
  /** The attempt's end as the turn saw it (eof, cancelled, ...). */
  endReason: string | null;
  /** Provider the same step was sent to next, if the turn re-sent it. */
  resentTo: string | null;
}

/**
 * Read a usage debit's turnTiming for `generationId`: which step it was, how
 * the turn saw it end, and whether the step went out again (failover). Null
 * when the timing does not name the id (pure, tested).
 */
export function turnChargeEvidence(
  generationId: string,
  debit: {
    messageId: string | null;
    amount: number;
    turnTiming: LedgerTurnTiming | null;
  },
): TurnChargeEvidence | null {
  const timing = ledgerTurnTimingSchema.safeParse(debit.turnTiming);
  if (!timing.success) {
    return null;
  }
  const attempts = timing.data.attempts;
  const index = attempts.findIndex(
    (attempt) => attempt.providerRequestId === generationId,
  );
  const attempt = attempts[index];
  if (attempt === undefined) {
    return null;
  }
  const resend = attempts
    .slice(index + 1)
    .find((next) => next.step === attempt.step);
  return {
    messageId: debit.messageId,
    credits: Math.abs(debit.amount),
    endReason: attempt.endReason ?? null,
    resentTo: resend === undefined ? null : (resend.apiProvider ?? "unknown"),
  };
}

/**
 * One failed row's evidence for the give-up error: what we charged for it
 * (its id is on no debit, else it settled as ledgered) next to what the
 * provider shows (no receipt), plus the turn that sent it.
 */
export function describeUnsettledCharge(
  evidence: TurnChargeEvidence | undefined,
): string {
  if (evidence === undefined) {
    return "charged:none(no turn debit names it)";
  }
  return [
    `charged:0(turn ${evidence.messageId ?? "-"} debited ${evidence.credits}cr for its other steps)`,
    `turnEnd:${evidence.endReason ?? "-"}`,
    `resentTo:${evidence.resentTo ?? "-"}`,
  ].join(":");
}

/** What one lookup result does to a row (pure, tested). */
export function applyLookupResult(
  row: Pick<
    ProviderGenerationAttemptRow,
    "lookupAttempts" | "upstreamProvider"
  >,
  result: CutOffCostResult,
  now: Date,
  random: () => number,
): RowUpdate {
  const lookupAttempts = row.lookupAttempts + 1;
  if (result.kind === "reconciled") {
    return {
      providerCostUsd: result.costUsd,
      costSource: "generation-lookup",
      upstreamProvider: row.upstreamProvider ?? result.upstreamProvider,
      lookupState: "settled",
      lookupAttempts,
      lastLookupFailure: null,
      settledAt: now,
    };
  }
  switch (result.reason) {
    case "lookup-disabled-outside-production":
      return { lookupState: "lookup-disabled", settledAt: now };
    case "no-generation-id":
      return { lookupState: "no-id", settledAt: now };
    case "provider-has-no-cost-lookup":
    case "upstream-request-id":
    case "no-api-key":
      return {
        lookupState: "failed",
        lastLookupFailure: result.reason,
        settledAt: now,
      };
    case "stats-not-ready":
    case "lookup-failed": {
      const delay = PROVIDER_ATTEMPT_RETRY_DELAYS_MS[lookupAttempts - 1];
      const failure =
        result.reason === "stats-not-ready"
          ? "HTTP 404"
          : (result.lastFailure ?? result.reason);
      if (delay === undefined) {
        // 404 on every try: OpenRouter has no billed generation by that id.
        return result.reason === "stats-not-ready"
          ? {
              lookupState: "not-found",
              providerCostUsd: 0,
              costSource: "generation-lookup",
              lookupAttempts,
              lastLookupFailure: failure,
              settledAt: now,
            }
          : {
              lookupState: "failed",
              lookupAttempts,
              lastLookupFailure: failure,
              settledAt: now,
            };
      }
      return {
        lookupAttempts,
        lastLookupFailure: failure,
        nextLookupAt: new Date(
          now.getTime() +
            delay +
            Math.floor(random() * PROVIDER_ATTEMPT_JITTER_MS),
        ),
      };
    }
    default: {
      const exhaustive: never = result.reason;
      return exhaustive;
    }
  }
}

export class ProviderCostsRepository {
  /**
   * What the usage rows since `from` carry above the prices shown (USD): the
   * person paid the shown price and a dearer host answered.
   */
  static async shownPriceLossUsd(from: Date): Promise<number> {
    const carried = sql`(${creditTransactions.metadata}->>'shownPriceCarriedUsd')::numeric`;
    const [row] = await db
      .select({ lossUsd: sql<string>`coalesce(sum(${carried}), 0)` })
      .from(creditTransactions)
      .where(
        and(
          eq(creditTransactions.type, CreditTransactionType.USAGE),
          gte(creditTransactions.createdAt, from),
          sql`${carried} > 0`,
        ),
      );
    return Number(row?.lossUsd ?? 0);
  }

  static deps: ProviderCostsDeps = defaultDeps;

  static async settle(
    data: ProviderCostsPostRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ProviderCostsPostResponseOutput>> {
    const deps = ProviderCostsRepository.deps;
    const startTime = deps.now();
    const leaseUntil = new Date(startTime + CLAIM_LEASE_MS);
    try {
      const rows = await ProviderCostsRepository.claimDue(
        data.batchSize,
        data.dryRun,
        new Date(startTime),
        leaseUntil,
      );
      const { ledgeredIds, estimatedNanoGptIds } =
        await ProviderCostsRepository.findLedgeredIds(rows);
      const billedEstimates =
        await ProviderCostsRepository.findBilledEstimateMessages(rows);

      let settled = 0;
      let lookedUp = 0;
      let retrying = 0;
      let notFound = 0;
      let failed = 0;
      let ledgered = 0;
      let absorbedCostUsd = 0;
      const absorbedRequests: string[] = [];
      let nanoLookups = 0;
      let nextNanoGptCallAt = 0;
      const failedAttempts: {
        row: ProviderGenerationAttemptRow;
        failure: string;
        lookupAttempts: number;
        matchedLedger: boolean;
        finalLookupReceipt?: NanoGptLookupReceipt;
      }[] = [];

      for (const row of rows) {
        const isNanoGpt = row.apiProvider === NANO_GPT_PROVIDER_ID;
        const isEstimate = row.costSource === "estimate";
        // A request with a reason was never charged, even when earlier steps
        // of the same message were.
        const isLedgered =
          row.absorptionReason === null &&
          (isEstimate
            ? row.messageId !== null &&
              billedEstimates.get(row.apiProvider)?.has(row.messageId) === true
            : row.generationId !== null &&
              ledgeredIds.get(row.apiProvider)?.has(row.generationId) === true);
        let update: RowUpdate;
        let finalLookupReceipt: NanoGptLookupReceipt | undefined;
        if (isEstimate) {
          update = { lookupState: "settled", settledAt: new Date(deps.now()) };
        } else if (row.providerCostUsd !== null || row.generationId === null) {
          update = {
            lookupState: row.generationId === null ? "no-id" : "settled",
            settledAt: new Date(deps.now()),
          };
        } else if (
          isNanoGpt &&
          isLedgered &&
          !estimatedNanoGptIds.has(row.generationId)
        ) {
          // A token-priced debit can name the right request without carrying
          // its supplier cost. Keep those requests in the receipt queue.
          update = { lookupState: "settled", settledAt: new Date(deps.now()) };
        } else if (!isNanoGpt && isUnbilledHttpRejection(row)) {
          // A 4xx answer produced no generation: nothing to look up and
          // nothing billed (prod 2026-12-09: three 403 attempts spent five
          // lookups each on ids OpenRouter never stored, then gave up).
          update = {
            lookupState: "not-found",
            providerCostUsd: 0,
            lastLookupFailure: `HTTP ${row.httpStatus} rejection, never billed`,
            settledAt: new Date(deps.now()),
          };
        } else if (data.dryRun) {
          continue;
        } else if (isNanoGpt) {
          if (nanoLookups >= NANO_GPT_LOOKUPS_PER_RUN) {
            // The claim lease makes this row available for a later run.
            continue;
          }
          const wait = nextNanoGptCallAt - deps.now();
          if (wait > 0) {
            await deps.sleep(wait);
          }
          nextNanoGptCallAt = deps.now() + NANO_GPT_LOOKUP_GAP_MS;
          ({ update, finalLookupReceipt } =
            await ProviderCostsRepository.settleNanoGpt(
              row,
              row.generationId,
              deps,
            ));
          if (update.lookupAttempts !== undefined) {
            nanoLookups += 1;
            lookedUp += 1;
          }
        } else {
          if (lookedUp > 0) {
            await deps.sleep(PROVIDER_ATTEMPT_LOOKUP_GAP_MS);
          }
          lookedUp += 1;
          const result = await deps.lookup(row.generationId);
          update = applyLookupResult(
            row,
            result,
            new Date(deps.now()),
            deps.random,
          );
        }
        update.ledgered =
          !isEstimate &&
          row.generationId === null &&
          row.absorptionReason === null
            ? null
            : isLedgered;

        if (!data.dryRun) {
          // The NanoGPT body observer can settle a refund while this worker
          // awaits the provider's gross receipt. A newer claim can also
          // take over a row while this worker is waiting.
          const [written] = await db
            .update(providerGenerationAttempts)
            .set(update)
            .where(
              and(
                eq(providerGenerationAttempts.id, row.id),
                eq(providerGenerationAttempts.lookupState, "pending"),
                eq(providerGenerationAttempts.nextLookupAt, leaseUntil),
              ),
            )
            .returning({ id: providerGenerationAttempts.id });
          if (!written) {
            continue;
          }
        }

        const finalState = update.lookupState ?? row.lookupState;
        const cost = update.providerCostUsd ?? row.providerCostUsd;
        if (finalState === "settled") {
          settled += 1;
        } else if (finalState === "not-found") {
          notFound += 1;
        } else if (finalState === "failed") {
          failed += 1;
          if (
            isNanoGpt &&
            awaitsNanoGptDayTotal(update.lastLookupFailure ?? null)
          ) {
            continue;
          }
          failedAttempts.push({
            row,
            failure: update.lastLookupFailure ?? "unknown",
            lookupAttempts: update.lookupAttempts ?? row.lookupAttempts,
            matchedLedger: isLedgered,
            finalLookupReceipt,
          });
        } else if (finalState === "pending") {
          retrying += 1;
        }
        if (isLedgered) {
          ledgered += 1;
        } else if (
          finalState === "settled" &&
          cost !== null &&
          !(isEstimate && row.endedBy === "cancelled")
        ) {
          absorbedCostUsd += cost;
          if (cost > 0) {
            // "open": nobody here saw it end (handed over, stopped, restart).
            absorbedRequests.push(
              `${row.generationId ?? row.id}:${row.modelId ?? "-"}:$${cost}:${row.absorptionReason ?? row.endedBy ?? "open"}`,
            );
          }
        }
      }

      if (absorbedCostUsd > 0) {
        logger.info(
          "[ProviderCosts] Provider requests billed outside the ledger",
          {
            absorbedCostUsd: Math.round(absorbedCostUsd * 1e6) / 1e6,
            requests: absorbedRequests.slice(0, 20).join(", "),
            rows: rows.length,
            ledgered,
            notFound,
          },
        );
      }
      if (failedAttempts.length > 0) {
        // The cost stays unknown: name what the turn charged next to the
        // provider's missing receipt, so the row can be judged by hand.
        const turnCharges = await ProviderCostsRepository.findTurnCharges(
          failedAttempts.map(({ row }) => row),
        );
        const byProvider = new Map<string, typeof failedAttempts>();
        for (const attempt of failedAttempts) {
          const provider = attempt.row.apiProvider;
          const attempts = byProvider.get(provider) ?? [];
          attempts.push(attempt);
          byProvider.set(provider, attempts);
        }
        for (const [provider, attempts] of byProvider) {
          const failedRows = attempts
            .slice(0, 10)
            .map(({ row, lookupAttempts }) => {
              const evidence =
                row.generationId === null
                  ? undefined
                  : turnCharges.get(row.generationId);
              return `${row.generationId ?? row.id}:${row.endedBy ?? "open"}:${row.finishReason ?? "-"}:${row.httpStatus ?? "-"}:${row.modelId ?? "-"}:${describeUnsettledCharge(evidence)}:lookupAttempts:${lookupAttempts}`;
            });
          // Provider and failure kind name the class. Row counts, request
          // ids and receipts differ per run: prod 12-17 split one NanoGPT
          // 404 class into six one-occurrence groups by these fields.
          logger.error(
            `[ProviderCosts] Generation cost lookups gave up (${provider})`,
            {
              provider,
              failures: [...new Set(attempts.map(({ failure }) => failure))]
                .toSorted()
                .join(","),
              [REFUSAL_DETAIL_LOG_KEY]: {
                failed: attempts.length,
                failedRows: failedRows.join(","),
                receiptEvidence: attempts
                  .slice(0, 10)
                  .map(
                    ({ row, failure, matchedLedger, finalLookupReceipt }) => ({
                      generationId: row.generationId,
                      providerModel: row.providerModel,
                      requestStartedAt: row.startedAt.toISOString(),
                      requestEndedAt: row.endedAt?.toISOString(),
                      previousLookupFailure: row.lastLookupFailure,
                      finalLookupFailure: failure,
                      ledgered: matchedLedger,
                      finalLookupReceipt,
                    }),
                  ),
              },
            },
          );
        }
      }

      if (!data.dryRun) {
        const days = await ProviderCostsRepository.reconcileNanoGptDays(
          deps,
          logger,
        );
        settled += days.settled;
        notFound += days.notFound;
        absorbedCostUsd += days.absorbedCostUsd;
      }

      return success({
        claimed: rows.length,
        settled,
        lookedUp,
        retrying,
        notFound,
        failed,
        ledgered,
        absorbedCostUsd: Math.round(absorbedCostUsd * 1e6) / 1e6,
        executionTimeMs: deps.now() - startTime,
      });
    } catch (error) {
      logger.error("[ProviderCosts] Settling generation attempts failed", {
        error: parseError(error).message,
      });
      const { t } = scopedTranslation.scopedT(locale);
      return fail({
        message: t("errors.failed", { error: parseError(error).message }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * NanoGPT rows whose receipt never came, once their UTC day and receipt
   * windows are closed: judged against the key's usage rollup per model per
   * UTC day (nano-gpt-day-total.ts). Unbilled only when the day total proves
   * it; otherwise each row carries its share of the model-day's net cost.
   */
  private static async reconcileNanoGptDays(
    deps: ProviderCostsDeps,
    logger: EndpointLogger,
  ): Promise<{ settled: number; notFound: number; absorbedCostUsd: number }> {
    const totals = { settled: 0, notFound: 0, absorbedCostUsd: 0 };
    const attempts = providerGenerationAttempts;
    const now = new Date(deps.now());
    const startOfToday = Math.floor(now.getTime() / DAY_MS) * DAY_MS;
    // Rows of a day before yesterday: the day is closed and every receipt
    // window (24 h from the request) has ended.
    const closedBefore = new Date(startOfToday - DAY_MS);
    // Before headers there is no generation ID to look up. The key's
    // closed-day rollup is the available reconciliation evidence.
    const cancelledEstimate = and(
      eq(attempts.costSource, "estimate"),
      eq(attempts.endedBy, "cancelled"),
      isNull(attempts.generationId),
      eq(attempts.lookupState, "settled"),
    );
    const missingReceipt = and(
      eq(attempts.lookupState, "failed"),
      isNull(attempts.providerCostUsd),
      isNotNull(attempts.generationId),
    );
    const pendingDayTotal = or(missingReceipt, cancelledEstimate);
    const waiting = await db
      .select()
      .from(attempts)
      .where(
        and(
          eq(attempts.apiProvider, NANO_GPT_PROVIDER_ID),
          pendingDayTotal,
          isNotNull(attempts.providerModel),
          or(isNull(attempts.ledgered), eq(attempts.ledgered, false)),
          lt(attempts.startedAt, closedBefore),
          gte(attempts.startedAt, new Date(startOfToday - 30 * DAY_MS)),
          lte(attempts.nextLookupAt, now),
        ),
      )
      .orderBy(asc(attempts.startedAt))
      .limit(500);
    const byDay = new Map<string, ProviderGenerationAttemptRow[]>();
    for (const row of waiting) {
      if (
        row.costSource !== "estimate" &&
        row.lastLookupFailure !== NANO_GPT_RECEIPT_TRANSPORT_ERROR &&
        row.lastLookupFailure !== NANO_GPT_RECEIPT_FORBIDDEN &&
        !awaitsNanoGptDayTotal(row.lastLookupFailure)
      ) {
        continue;
      }
      const day = row.startedAt.toISOString().slice(0, 10);
      byDay.set(day, [...(byDay.get(day) ?? []), row]);
    }
    for (const [day, dayRows] of [...byDay].slice(
      0,
      NANO_GPT_DAY_TOTALS_PER_RUN,
    )) {
      const result = await deps.nanoGptDayUsage(day);
      if (result.kind === "disabled") {
        return totals;
      }
      const retryLater = async (
        rows: readonly ProviderGenerationAttemptRow[],
        reason: string,
      ): Promise<void> => {
        await db
          .update(attempts)
          .set({
            lastLookupFailure: `${DAY_TOTAL_UNAVAILABLE}: ${reason}`,
            nextLookupAt: new Date(now.getTime() + NANO_GPT_DAY_TOTAL_RETRY_MS),
          })
          .where(
            and(
              inArray(
                attempts.id,
                rows.map((row) => row.id),
              ),
              pendingDayTotal,
            ),
          );
        logger.error(`[ProviderCosts] ${DAY_TOTAL_UNAVAILABLE}`, {
          provider: NANO_GPT_PROVIDER_ID,
          reason: reason.startsWith("model ") ? "unknown-model" : reason,
          [REFUSAL_DETAIL_LOG_KEY]: {
            day,
            rows: rows.length,
            detail: reason,
            generationIds: rows
              .slice(0, 10)
              .map((row) => row.generationId)
              .join(","),
          },
        });
      };
      if (result.kind === "failed") {
        await retryLater(dayRows, result.reason);
        continue;
      }
      const dayStart = new Date(`${day}T00:00:00.000Z`);
      const dayEnd = new Date(dayStart.getTime() + DAY_MS);
      const byModel = new Map<string, ProviderGenerationAttemptRow[]>();
      for (const row of dayRows) {
        const model = row.providerModel ?? "";
        byModel.set(model, [...(byModel.get(model) ?? []), row]);
      }
      const verdicts: Record<string, string> = {};
      for (const [providerModel, rows] of byModel) {
        const [known] = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(attempts)
          .where(
            and(
              eq(attempts.apiProvider, NANO_GPT_PROVIDER_ID),
              eq(attempts.providerModel, providerModel),
              gte(attempts.startedAt, dayStart),
              lt(attempts.startedAt, dayEnd),
              or(
                eq(attempts.ledgered, true),
                and(
                  isNotNull(attempts.providerCostUsd),
                  // A previous day-total pass already proved these unbilled.
                  // Counting them as receipts can hide a remaining charge.
                  ne(attempts.lookupState, "not-found"),
                  sql`${attempts.costSource} is distinct from 'estimate'`,
                ),
              ),
            ),
          );
        const verdict = judgeDayTotal(
          result.usage,
          providerModel,
          known?.count ?? 0,
          rows.length,
          nanoGptCatalogLabel(providerModel),
        );
        if (verdict.kind === "unknown-model") {
          await retryLater(
            rows,
            `model ${providerModel} has no NanoGPT label, unclaimed in the rollup: ${unclaimedRollupLabels(result.usage).join(" | ") || "none"}`,
          );
          continue;
        }
        const note = `NanoGPT day total ${day}: ${String(verdict.billableRequests)} billable requests, ${String(verdict.knownRequests)} with a receipt or debit`;
        const settledAt = new Date(deps.now());
        const written = await db
          .update(attempts)
          .set(
            verdict.kind === "unbilled"
              ? {
                  lookupState: "not-found",
                  providerCostUsd: 0,
                  costSource: "day-total",
                  lastLookupFailure: note,
                  ledgered: false,
                  settledAt,
                }
              : {
                  lookupState: "settled",
                  providerCostUsd: verdict.costPerRowUsd,
                  costSource: "day-total",
                  lastLookupFailure: `${note}; ${String(verdict.billedRows)} of ${String(rows.length)} unresolved billed`,
                  ledgered: false,
                  settledAt,
                },
          )
          .where(
            and(
              inArray(
                attempts.id,
                rows.map((row) => row.id),
              ),
              pendingDayTotal,
            ),
          )
          .returning({ id: attempts.id });
        if (verdict.kind === "unbilled") {
          totals.notFound += written.length;
        } else {
          totals.settled += written.length;
          totals.absorbedCostUsd += verdict.costPerRowUsd * written.length;
        }
        verdicts[providerModel] =
          verdict.kind === "unbilled"
            ? `unbilled ${String(written.length)}`
            : `billed ${String(verdict.billedRows)}/${String(rows.length)} at ${String(verdict.costPerRowUsd)}`;
      }
      if (Object.keys(verdicts).length > 0) {
        logger.info(
          "[ProviderCosts] NanoGPT receipts reconciled against the day total",
          { day, verdicts },
        );
      }
    }
    return totals;
  }

  private static async settleNanoGpt(
    row: ProviderGenerationAttemptRow,
    generationId: string,
    deps: ProviderCostsDeps,
  ): Promise<{ update: RowUpdate; finalLookupReceipt?: NanoGptLookupReceipt }> {
    const now = new Date(deps.now());
    if (nanoGptReceiptExpired(row.startedAt, now)) {
      return {
        update: {
          lookupState: "failed",
          lastLookupFailure: "NanoGPT receipt window expired",
          settledAt: now,
        },
      };
    }
    const result = await deps.lookupNanoGpt(generationId);
    const lookupAttempts = row.lookupAttempts + 1;
    if (result.kind === "disabled") {
      return { update: { lookupState: "lookup-disabled", settledAt: now } };
    }
    if (result.kind === "receipt") {
      return {
        update: {
          lookupState: "settled",
          providerCostUsd: result.usd,
          costSource: "generation-lookup",
          endedAt: result.accountedAt,
          lookupAttempts,
          lastLookupFailure: null,
          settledAt: now,
        },
      };
    }
    if (result.kind === "retry") {
      const observedAt = new Date(deps.now());
      const next = nextNanoGptLookup(
        row.startedAt,
        observedAt,
        result.retryAt,
        lookupAttempts,
        deps.random,
      );
      if (next !== null) {
        return {
          update: {
            nextLookupAt: next,
            lookupAttempts,
            lastLookupFailure: result.reason,
          },
        };
      }
      if (
        result.retryAt >=
        row.startedAt.getTime() + NANO_GPT_RECEIPT_WINDOW_MS
      ) {
        return {
          update: {
            lookupState: "failed",
            lookupAttempts,
            lastLookupFailure: `${result.reason}; supplier retry time exceeds receipt window`,
            settledAt: observedAt,
          },
          finalLookupReceipt: result.lookupReceipt,
        };
      }
    }
    // A missing NanoGPT receipt is unresolved: the vendor documents that a
    // 404 never means zero cost. The row's endedBy/finishReason (recorded
    // since 12-15) show whether the request streamed to its end or was cut.
    return {
      update: {
        lookupState: "failed",
        lookupAttempts,
        lastLookupFailure: result.reason,
        settledAt: now,
      },
      finalLookupReceipt: result.lookupReceipt,
    };
  }

  /**
   * Due pending rows, oldest first. Claimed by pushing next_lookup_at out by
   * a lease, so the other HA node's run skips them (SKIP LOCKED + lease).
   */
  private static async claimDue(
    batchSize: number,
    dryRun: boolean,
    now: Date,
    leaseUntil: Date,
  ): Promise<ProviderGenerationAttemptRow[]> {
    const attempts = providerGenerationAttempts;
    // Older schedules abandoned receipts when their next backoff crossed
    // expiry. Reclaim them under the same lease as pending rows.
    const finalLookupAt = sql<Date>`${attempts.startedAt} + make_interval(secs => ${NANO_GPT_FINAL_LOOKUP_AGE_MS / 1000})`;
    const receiptWindowStart = new Date(
      now.getTime() - NANO_GPT_RECEIPT_WINDOW_MS,
    );
    // Older runs marked the attempt settled as soon as a debit existed.
    // Reclaim recent cut-offs only when the exact debit used a token estimate.
    const estimatedDebit = db
      .select({ id: creditTransactions.id })
      .from(creditTransactions)
      .where(
        and(
          eq(creditTransactions.providerJobId, attempts.generationId),
          eq(creditTransactions.type, CreditTransactionType.USAGE),
          sql`${creditTransactions.metadata}->>'apiProvider' = ${NANO_GPT_PROVIDER_ID}`,
          sql`${creditTransactions.metadata}->>'billingBasis' = 'token_price'`,
          sql`(${creditTransactions.amount} < 0 or ${creditTransactions.metadata} ? 'uncollectedCredits')`,
        ),
      );
    const due = and(
      lte(attempts.nextLookupAt, now),
      or(
        eq(attempts.lookupState, "pending"),
        and(
          eq(attempts.lookupState, "settled"),
          eq(attempts.apiProvider, NANO_GPT_PROVIDER_ID),
          eq(attempts.endedBy, "cancelled"),
          eq(attempts.ledgered, true),
          eq(attempts.lookupAttempts, 0),
          isNull(attempts.providerCostUsd),
          isNotNull(attempts.generationId),
          gt(attempts.startedAt, receiptWindowStart),
          gt(attempts.createdAt, receiptWindowStart),
          exists(estimatedDebit),
        ),
        and(
          eq(attempts.lookupState, "failed"),
          eq(attempts.apiProvider, NANO_GPT_PROVIDER_ID),
          isNull(attempts.providerCostUsd),
          isNotNull(attempts.generationId),
          gt(attempts.startedAt, receiptWindowStart),
          or(
            and(
              eq(attempts.lastLookupFailure, NANO_GPT_RECEIPT_FORBIDDEN),
              lt(attempts.settledAt, finalLookupAt),
            ),
            and(
              inArray(attempts.lastLookupFailure, [
                "HTTP 404",
                NANO_GPT_RECEIPT_TRANSPORT_ERROR,
              ]),
              or(
                and(
                  eq(
                    attempts.lookupAttempts,
                    PROVIDER_ATTEMPT_RETRY_DELAYS_MS.length,
                  ),
                  lte(
                    attempts.settledAt,
                    new Date(now.getTime() - NANO_GPT_RECEIPT_LATE_BACKOFF_MS),
                  ),
                ),
                and(
                  gt(
                    attempts.lookupAttempts,
                    PROVIDER_ATTEMPT_RETRY_DELAYS_MS.length,
                  ),
                  lte(
                    attempts.startedAt,
                    new Date(now.getTime() - NANO_GPT_FINAL_LOOKUP_AGE_MS),
                  ),
                  lt(attempts.settledAt, finalLookupAt),
                ),
              ),
            ),
          ),
        ),
      ),
    );
    if (dryRun) {
      return db
        .select()
        .from(providerGenerationAttempts)
        .where(due)
        .orderBy(asc(providerGenerationAttempts.nextLookupAt))
        .limit(batchSize);
    }
    return db.transaction(async (tx) => {
      const rows = await tx
        .select()
        .from(providerGenerationAttempts)
        .where(due)
        .orderBy(asc(providerGenerationAttempts.nextLookupAt))
        .limit(batchSize)
        .for("update", { skipLocked: true });
      if (rows.length > 0) {
        await tx
          .update(providerGenerationAttempts)
          .set({
            nextLookupAt: leaseUntil,
            lookupState: "pending",
            settledAt: null,
          })
          .where(
            inArray(
              providerGenerationAttempts.id,
              rows.map((row) => row.id),
            ),
          );
      }
      return rows.map((row) => ({ ...row, lookupState: "pending" }));
    });
  }

  /**
   * Messages whose turn charged a cut-off step by estimate (a usage row with
   * a fallback cost), per provider, for the estimated attempts among `rows`:
   * that charge covers the attempt, so it is not absorbed cost.
   */
  private static async findBilledEstimateMessages(
    rows: readonly ProviderGenerationAttemptRow[],
  ): Promise<Map<string, Set<string>>> {
    const estimated = rows.filter(
      (row) => row.costSource === "estimate" && row.messageId !== null,
    );
    const messageIds = [
      ...new Set(
        estimated.flatMap((row) => (row.messageId ? [row.messageId] : [])),
      ),
    ];
    const found = new Map<string, Set<string>>();
    if (messageIds.length === 0) {
      return found;
    }
    const earliest = Math.min(
      ...estimated.map((row) => row.startedAt.getTime()),
    );
    const matches = await db
      .select({
        apiProvider: sql<
          string | null
        >`${creditTransactions.metadata}->>'apiProvider'`,
        messageId: creditTransactions.messageId,
      })
      .from(creditTransactions)
      .where(
        and(
          eq(creditTransactions.type, CreditTransactionType.USAGE),
          sql`(${creditTransactions.amount} < 0 or ${creditTransactions.metadata} ? 'uncollectedCredits')`,
          // No index covers messageId: the time keeps this off the whole ledger.
          gte(
            creditTransactions.createdAt,
            new Date(earliest - LEDGER_LOOKBACK_MS),
          ),
          inArray(creditTransactions.messageId, messageIds),
          sql`coalesce((${creditTransactions.metadata}->>'fallbackCostUsd')::numeric, 0) > 0`,
        ),
      );
    for (const match of matches) {
      if (match.apiProvider !== null && match.messageId !== null) {
        const ids = found.get(match.apiProvider) ?? new Set<string>();
        ids.add(match.messageId);
        found.set(match.apiProvider, ids);
      }
    }
    return found;
  }

  /**
   * Usage debits whose turn timing names one of `rows`' generation ids (the
   * step was sent by a billed turn but its id is not among the billed ones).
   */
  private static async findTurnCharges(
    rows: readonly ProviderGenerationAttemptRow[],
  ): Promise<Map<string, TurnChargeEvidence>> {
    const found = new Map<string, TurnChargeEvidence>();
    const ids = [
      ...new Set(
        rows
          .map((row) => row.generationId)
          .filter((id): id is string => id !== null),
      ),
    ];
    if (ids.length === 0) {
      return found;
    }
    const earliest = Math.min(...rows.map((row) => row.startedAt.getTime()));
    const latest = Math.max(...rows.map((row) => row.startedAt.getTime()));
    const named = sql.join(
      ids.map(
        (id) =>
          sql`${creditTransactions.metadata}->'turnTiming'->'attempts' @> ${JSON.stringify([{ providerRequestId: id }])}::jsonb`,
      ),
      sql` or `,
    );
    const debits = await db
      .select({
        messageId: creditTransactions.messageId,
        amount: creditTransactions.amount,
        // jsonb from the ledger: parsed again before use.
        turnTiming: sql<LedgerTurnTiming | null>`${creditTransactions.metadata}->'turnTiming'`,
      })
      .from(creditTransactions)
      .where(
        and(
          eq(creditTransactions.type, CreditTransactionType.USAGE),
          sql`(${creditTransactions.amount} < 0 or ${creditTransactions.metadata} ? 'uncollectedCredits')`,
          gte(creditTransactions.createdAt, new Date(earliest)),
          lte(
            creditTransactions.createdAt,
            new Date(latest + LEDGER_LOOKBACK_MS),
          ),
          sql`(${named})`,
        ),
      );
    for (const debit of debits) {
      for (const id of ids) {
        const evidence = turnChargeEvidence(id, {
          messageId: debit.messageId,
          amount: debit.amount,
          turnTiming: debit.turnTiming,
        });
        if (evidence !== null && !found.has(id)) {
          found.set(id, evidence);
        }
      }
    }
    return found;
  }

  /** Match customer debits separately from their supplier cost evidence. */
  private static async findLedgeredIds(
    rows: readonly ProviderGenerationAttemptRow[],
  ): Promise<{
    ledgeredIds: Map<string, Set<string>>;
    estimatedNanoGptIds: Set<string>;
  }> {
    const ledgeredIds = new Map<string, Set<string>>();
    const estimatedNanoGptIds = new Set<string>();
    const ids = [
      ...new Set(
        rows
          .map((row) => row.generationId)
          .filter((id): id is string => id !== null),
      ),
    ];
    if (ids.length === 0) {
      return { ledgeredIds, estimatedNanoGptIds };
    }
    const earliest = Math.min(...rows.map((row) => row.startedAt.getTime()));
    const idArray = sql`array[${sql.join(
      ids.map((id) => sql`${id}`),
      sql`, `,
    )}]::text[]`;
    const matches = await db
      .select({
        apiProvider: sql<
          string | null
        >`${creditTransactions.metadata}->>'apiProvider'`,
        providerJobId: creditTransactions.providerJobId,
        billingBasis: sql<
          string | null
        >`${creditTransactions.metadata}->>'billingBasis'`,
        providerJobIds: sql<
          string[] | null
        >`${creditTransactions.metadata}->'providerJobIds'`,
      })
      .from(creditTransactions)
      .where(
        and(
          eq(creditTransactions.type, CreditTransactionType.USAGE),
          sql`(${creditTransactions.amount} < 0 or ${creditTransactions.metadata} ? 'uncollectedCredits')`,
          gte(
            creditTransactions.createdAt,
            new Date(earliest - LEDGER_LOOKBACK_MS),
          ),
          or(
            inArray(creditTransactions.providerJobId, ids),
            sql`(${creditTransactions.metadata}->'providerJobIds') ?| ${idArray}`,
          ),
        ),
      );
    const wanted = new Set(ids);
    for (const match of matches) {
      // Older OpenRouter rows can predate the apiProvider stamp.
      const apiProvider = match.apiProvider ?? ApiProvider.OPENROUTER;
      const providerIds = ledgeredIds.get(apiProvider) ?? new Set<string>();
      for (const id of [match.providerJobId, ...(match.providerJobIds ?? [])]) {
        if (id && wanted.has(id)) {
          providerIds.add(id);
          if (
            apiProvider === NANO_GPT_PROVIDER_ID &&
            match.billingBasis === "token_price"
          ) {
            estimatedNanoGptIds.add(id);
          }
        }
      }
      ledgeredIds.set(apiProvider, providerIds);
    }
    // Owner-metered runs carry the receipt ids in the meter entry instead.
    const metered = await db
      .select({
        provider: sql<
          string | null
        >`${agentUsageLedger.entry}->'evidence'->>'provider'`,
        ids: sql<
          string[] | null
        >`${agentUsageLedger.entry}->'evidence'->'providerRequestIds'`,
      })
      .from(agentUsageLedger)
      .where(
        and(
          gte(
            agentUsageLedger.createdAt,
            new Date(earliest - LEDGER_LOOKBACK_MS),
          ),
          sql`(${agentUsageLedger.entry}->'evidence'->'providerRequestIds') ?| ${idArray}`,
        ),
      );
    for (const row of metered) {
      const apiProvider = row.provider ?? ApiProvider.OPENROUTER;
      const providerIds = ledgeredIds.get(apiProvider) ?? new Set<string>();
      for (const id of row.ids ?? []) {
        if (wanted.has(id)) {
          providerIds.add(id);
        }
      }
      ledgeredIds.set(apiProvider, providerIds);
    }
    return { ledgeredIds, estimatedNanoGptIds };
  }
}
