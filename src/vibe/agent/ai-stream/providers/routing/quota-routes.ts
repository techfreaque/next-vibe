/**
 * Plan quota of flat-rate providers whose catalog routes are `quotaFirst`.
 *
 * Gab Plus (2026-12): 2,000 credits per calendar month (UTC) that expire
 * unused, plus a small purchased balance that persists. Quota-first routes
 * (the frontier models Gab carries) spend the plan on a LINEAR monthly pace:
 * the route is open while used-this-month stays at or below
 * (plan - reserve) * elapsed share of the month. Unused pace carries over
 * (being under pace re-opens the route), and in the last QUOTA_BURN_HOURS the
 * pace limit lifts down to the reserve (the credits expire anyway). It reuses
 * evaluatePacingWindow of the owner usage policy (usage-policy/pacing.ts).
 *
 * The reserve keeps Gab AI Arya, which only Gab serves, answering to the end
 * of the month. A request is also kept off the plan when its estimated cost
 * would push the balance below the reserve (estimateQuotaTurn), or when the
 * authorization Gab places on maximum output would use the reserve.
 *
 * Turn setup never waits on the provider: it reads the last reading held
 * here and, when that is older than QUOTA_REFRESH_MS, starts a refresh in
 * the background for the turns after it. No reading, one older than
 * QUOTA_READING_MAX_AGE_MS (failed refreshes) or one from a previous month
 * counts as closed: the turn takes the priced route. Process-local like the
 * route stall breaker: each HA node reads the shared plan balance itself.
 *
 * A closed plan route keeps its price position as a failover, but never
 * when its authorization would leave the combined balance below the reserve
 * (isQuotaRouteShort). State
 * changes are logged against the state stored in platform_kv, so restarts
 * and the second node do not log the state the plan already had.
 */

import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { agentEnv } from "../../../env";
import { ApiProvider, calculateTokenCostUsd } from "../../../models/models";
import {
  defaultSourcePacing,
  evaluatePacingWindow,
  type PaceReason,
} from "../../../usage-policy/pacing";
import { type ChatModelOption, isQuotaFirstOption } from "../../models";
import { summarizeUpstreamError } from "../wire/upstream-error";
import {
  claimQuotaRouteState,
  type QuotaRouteStateClaim,
} from "./quota-route-state";

/** Monthly plan credits of each flat-rate provider plan. */
export const QUOTA_PLAN_CREDITS: Readonly<
  Partial<Record<ApiProvider, number>>
> = {
  // Gab Plus.
  [ApiProvider.GAB_AI]: 2_000,
};

/**
 * Gab AI Arya (only Gab serves it) real turn cost on Gab, from prod chat
 * messages 2026-12-14: 31 turns this month, p95 10 credits (median 5, max 15,
 * the charged credits less our markup). 50 p95 turns = 500 credits, enough
 * for ~100 median turns, 1.6x all Arya volume of the month so far.
 */
const ARYA_P95_TURN_CREDITS = 10;
const ARYA_RESERVED_TURNS = 50;

/** Monthly plan credits each provider keeps back from quota-first routing. */
export const QUOTA_ROUTE_RESERVE_CREDITS: Readonly<
  Partial<Record<ApiProvider, number>>
> = {
  [ApiProvider.GAB_AI]: ARYA_P95_TURN_CREDITS * ARYA_RESERVED_TURNS,
};

/** In the last hours of the month the pace limit lifts down to the reserve. */
export const QUOTA_BURN_HOURS = 36;

/**
 * What one plan credit buys on a provider, and how it sizes the hold it
 * places before a request.
 */
interface QuotaPlanPricing {
  /** Plan credits per USD of the provider's own (landed) model cost. */
  readonly creditsPerUsd: number;
  /**
   * Landed cost of a provider model relative to the route's catalog token
   * prices (1 when they match).
   */
  readonly landedPriceFactors: Readonly<Record<string, number>>;
  /** Share of the maximum output the provider prices into its hold. */
  readonly holdOutputShare: number;
}

/**
 * Gab Plus pricing, calibrated 2026-12-15 from Gab's own usage records
 * (GET /v1/usage, 742 chat requests 2026-12-01..15, 404 settled with a
 * billing breakdown) and its balance refusals in prod error_logs (12 groups
 * 2026-12-14/15):
 *
 * - Every settled record bills credits_used = landed_model_cost_usd /
 *   (usd_per_credit 0.0034965 * (1 - target_gross_margin 0.15)), i.e.
 *   336.47 credits per landed USD, exact on all 404. (Before: 100 per USD,
 *   a 3.4x underestimate of spend.)
 * - Landed token rates (least squares on uncached / cache-read /
 *   cache-write / output tokens, exact fit): GPT-6.1 Terra (199 records),
 *   GPT-6.2 Sol (3), GPT-6.2 Astra (6) and Gemini 4 Carbon (1) cost the
 *   catalog prices; Claude Sonnet 5.5 (100) and Opus 5.5 (2) cost 1.055x
 *   them; Gemini 4 Argon (39) costs $2 / $10, half the catalog's $4 / $20.
 * - The hold is not the full maximum output: at max_tokens 128,000 Gab held
 *   126-131 credits for Terra (5 refusals; 129 on a step after an 8,463
 *   token prompt) and 265-268 for Sonnet 5.5 (7), where the full output
 *   would cost 216 and 455. Terra's 126 at the smallest context and
 *   Sonnet's 265 bound the share at or below 0.5832, Terra's 129 after
 *   8,463 prompt tokens at or above 0.5812: hold = ceil(credits per USD *
 *   landed cost of (prompt, 0.583 * max output)).
 *
 * Gab's docs publish neither rates nor the hold formula (/v1/models
 * credit_cost is a "pricing setting, not a fixed price").
 */
const GAB_USD_PER_CREDIT = 0.0034965;
const GAB_TARGET_GROSS_MARGIN = 0.15;

const QUOTA_PLAN_PRICING: Readonly<
  Partial<Record<ApiProvider, QuotaPlanPricing>>
> = {
  [ApiProvider.GAB_AI]: {
    creditsPerUsd: 1 / (GAB_USD_PER_CREDIT * (1 - GAB_TARGET_GROSS_MARGIN)),
    landedPriceFactors: {
      "claude-sonnet-5-5": 1.055,
      "claude-opus-5-5": 1.055,
      "gemini-4-argon": 0.5,
    },
    holdOutputShare: 0.583,
  },
};
/**
 * Spend shape of one plan turn for the reserve guard, a measured p95 (not
 * the max-output worst case, which only the per-request hold uses). Gab
 * /v1/usage records 2026-12-01..15 joined to our gab-ai credit transactions
 * (each request to the turn of its model that settled next, within 15 min):
 * 180 turns, 323 requests (Terra 86 turns, Sonnet 5.5 66, Argon 26, Opus
 * 5.5 1, Sol 1). Requests per turn p50 1.5 / p95 4 / max 5; output tokens
 * per request p50 84 / p95 885. Spend = steps * (context at the input rate
 * + output) in plan credits covers 98% of Terra turns, 100% of Sonnet, 96%
 * of Argon at the turn's first prompt size (median 2.4-5.8x the actual
 * spend). The former 3 steps x 8,000 output x 1.25 was ~10x the actual.
 */
const ESTIMATED_TURN_STEPS = 4;
/** Output of one step, p95 (see ESTIMATED_TURN_STEPS). */
const ESTIMATED_STEP_OUTPUT_TOKENS = 885;
/** Context size when the thread has no earlier answer to read it from. */
export const QUOTA_UNKNOWN_PROMPT_TOKENS = 30_000;
/** Output limit assumed for the hold when the route states none. */
const DEFAULT_MAX_OUTPUT_TOKENS = 128_000;

/** A reading older than this starts a background refresh. */
export const QUOTA_REFRESH_MS = 2 * 60_000;
/** A reading older than this no longer opens the route. */
export const QUOTA_READING_MAX_AGE_MS = 15 * 60_000;

interface QuotaReading {
  /** Plan credits left this period (purchased credits not counted). */
  readonly remaining: number;
  /**
   * Everything the provider can authorize a request against: plan plus
   * purchased credits (Gab `total_available`).
   */
  readonly available: number;
  readonly readAt: number;
}

interface QuotaState {
  readonly readings: Map<string, QuotaReading>;
  refreshes?: Map<ApiProvider, QuotaRefresh>;
}

interface QuotaRefresh {
  nextAt: number;
  pending?: Promise<void>;
}

declare global {
  // eslint-disable-next-line no-var
  var __vibeQuotaRoutes: QuotaState | undefined;
}

const state: QuotaState = (globalThis.__vibeQuotaRoutes ??= {
  readings: new Map<string, QuotaReading>(),
});
const refreshes = (state.refreshes ??= new Map<ApiProvider, QuotaRefresh>());

/**
 * Store a plan reading (refresh result, tests). `available` defaults to the
 * plan remainder when the source states no total.
 */
export function recordQuotaReading(
  apiProvider: ApiProvider,
  remaining: number,
  now: number = Date.now(),
  available: number = remaining,
): void {
  state.readings.set(apiProvider, { remaining, available, readAt: now });
}

/** A recent Gab balance below the reserve excludes every frontier route. */
export function isGabFrontierReserveProtected(
  now: number = Date.now(),
): boolean {
  const reading = freshQuotaReading(ApiProvider.GAB_AI, now);
  const reserve = QUOTA_ROUTE_RESERVE_CREDITS[ApiProvider.GAB_AI];
  return (
    reading !== undefined &&
    reserve !== undefined &&
    reading.available <= reserve
  );
}

function freshQuotaReading(
  apiProvider: ApiProvider,
  now: number,
): QuotaReading | undefined {
  const reading = state.readings.get(apiProvider);
  return reading &&
    now - reading.readAt < QUOTA_READING_MAX_AGE_MS &&
    reading.readAt >= monthWindow(now).startMs
    ? reading
    : undefined;
}

declare global {
  // eslint-disable-next-line no-var
  var __vibeQuotaRouteHolds: Map<string, number> | undefined;
}

/**
 * Authorization each plan route asked for in its last balance refusal (Gab
 * states it: "can use up to 126 credits based on its maximum output
 * setting"). It covers what the calibrated estimate (QUOTA_PLAN_PRICING)
 * does not see, e.g. Gab changing a model's price.
 */
const refusedHolds: Map<string, number> = (globalThis.__vibeQuotaRouteHolds ??=
  new Map<string, number>());

function holdKey(apiProvider: string, providerModel: string): string {
  return `${apiProvider}\u0000${providerModel}`;
}

/** Store the authorization a plan route was refused for (provider wrapper). */
export function recordQuotaHoldRefusal(
  apiProvider: ApiProvider,
  providerModel: string,
  requiredCredits: number,
): void {
  refusedHolds.set(holdKey(apiProvider, providerModel), requiredCredits);
}

/**
 * True when the provider's fresh balance cannot cover the reserve plus the
 * authorization a plan route needs: the larger of the calibrated hold (estimateQuotaTurn)
 * for this context and the hold the provider last refused for the route.
 * Turn setup and failover skip the route to keep that authorization from
 * occupying Arya’s reserve. A fresh reading of this month is required.
 */
export function isQuotaRouteShort(
  option: ChatModelOption,
  promptTokens: number | null,
  now: number = Date.now(),
): boolean {
  if (!isQuotaFirstOption(option)) {
    return false;
  }
  const reading = freshQuotaReading(option.apiProvider, now);
  if (!reading) {
    return false;
  }
  const hold = Math.max(
    estimateQuotaTurn(option, promptTokens).holdCredits,
    refusedHolds.get(holdKey(option.apiProvider, option.providerModel)) ?? 0,
  );
  const reserve = QUOTA_ROUTE_RESERVE_CREDITS[option.apiProvider] ?? 0;
  return reading.available - hold < reserve;
}

/** The last reading of a provider's plan, if any. */
export function quotaReading(
  apiProvider: ApiProvider,
): QuotaReading | undefined {
  return state.readings.get(apiProvider);
}

export type QuotaClosedReason = PaceReason | "no-reading" | "stale";

/** Plan, pace and reserve of one provider at one moment (admin status). */
export interface QuotaRouteStatus {
  readonly apiProvider: ApiProvider;
  readonly planCredits: number;
  readonly usedCredits: number | null;
  readonly remainingCredits: number | null;
  /** Credits quota-first routes may have used by now (pace, or reserve in the burn). */
  readonly paceLimitCredits: number | null;
  readonly reserveCredits: number;
  readonly burning: boolean;
  readonly resetsAt: string;
  readonly readAt: string | null;
  readonly open: boolean;
  readonly closedReason: QuotaClosedReason | null;
}

function monthWindow(now: number): { startMs: number; endMs: number } {
  const date = new Date(now);
  return {
    startMs: Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1),
    endMs: Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1),
  };
}

/**
 * Pace of one plan: the pacing window covers the spendable part of the plan
 * (plan - reserve), so its target is `elapsed share * spendable` and its
 * ceiling lifts to the whole spendable part in the burn hours. Pure.
 */
export function quotaRouteStatus(
  apiProvider: ApiProvider,
  now: number = Date.now(),
): QuotaRouteStatus | undefined {
  const planCredits = QUOTA_PLAN_CREDITS[apiProvider];
  const reserveCredits = QUOTA_ROUTE_RESERVE_CREDITS[apiProvider];
  if (planCredits === undefined || reserveCredits === undefined) {
    return undefined;
  }
  const { startMs, endMs } = monthWindow(now);
  const resetsAt = new Date(endMs).toISOString();
  const reading = state.readings.get(apiProvider);
  const base = {
    apiProvider,
    planCredits,
    reserveCredits,
    resetsAt,
    readAt: reading ? new Date(reading.readAt).toISOString() : null,
  };
  const closed = (closedReason: QuotaClosedReason): QuotaRouteStatus => ({
    ...base,
    usedCredits: null,
    remainingCredits: reading?.remaining ?? null,
    paceLimitCredits: null,
    burning: false,
    open: false,
    closedReason,
  });
  if (reading === undefined) {
    return closed("no-reading");
  }
  // A reading from a previous month describes a plan that has expired.
  if (
    now - reading.readAt >= QUOTA_READING_MAX_AGE_MS ||
    reading.readAt < startMs
  ) {
    return closed("stale");
  }
  const spendable = planCredits - reserveCredits;
  const usedCredits = Math.max(0, planCredits - reading.remaining);
  const pace = evaluatePacingWindow(
    "monthly",
    {
      usedPercent: (100 * usedCredits) / spendable,
      resetsAt,
    },
    {
      ...defaultSourcePacing,
      reservePercent: 0,
      burnHours: QUOTA_BURN_HOURS,
    },
    null,
    now,
    false,
    endMs - startMs,
  );
  const ceiling = pace.autonomousCeilingPercent;
  return {
    ...base,
    usedCredits,
    remainingCredits: reading.remaining,
    paceLimitCredits: ceiling === null ? null : (ceiling / 100) * spendable,
    burning: endMs - now <= QUOTA_BURN_HOURS * 3_600_000,
    open: pace.reason === null,
    closedReason: pace.reason,
  };
}

/** One turn's expected plan credits and the hold Gab places before it. */
export interface QuotaTurnEstimate {
  readonly spendCredits: number;
  readonly holdCredits: number;
}

/**
 * Cost of a quota-first turn before it runs, in the provider's plan credits
 * (QUOTA_PLAN_PRICING), from the context size (the last answer's prompt
 * tokens of the thread, QUOTA_UNKNOWN_PROMPT_TOKENS when unknown): the p95
 * spend of a turn (pacing and reserve) and, separately, the authorization
 * the provider holds for its next request at the route's maximum output
 * (the refusal guard).
 */
export function estimateQuotaTurn(
  route: ChatModelOption,
  promptTokens: number | null,
): QuotaTurnEstimate {
  const pricing = QUOTA_PLAN_PRICING[route.apiProvider];
  // A route without token prices or plan pricing cannot be estimated: it
  // never leads.
  if (
    pricing === undefined ||
    !("inputTokenCost" in route) ||
    typeof route.inputTokenCost !== "number"
  ) {
    return { spendCredits: Infinity, holdCredits: Infinity };
  }
  const creditsPerCatalogUsd =
    pricing.creditsPerUsd *
    (pricing.landedPriceFactors[route.providerModel] ?? 1);
  const prompt = promptTokens ?? QUOTA_UNKNOWN_PROMPT_TOKENS;
  const spendUsd = calculateTokenCostUsd(
    route,
    prompt * ESTIMATED_TURN_STEPS,
    ESTIMATED_STEP_OUTPUT_TOKENS * ESTIMATED_TURN_STEPS,
  );
  const holdUsd = calculateTokenCostUsd(
    route,
    prompt,
    (route.maxOutputTokens ?? DEFAULT_MAX_OUTPUT_TOKENS) *
      pricing.holdOutputShare,
  );
  return {
    spendCredits: spendUsd * creditsPerCatalogUsd,
    holdCredits: Math.ceil(holdUsd * creditsPerCatalogUsd),
  };
}

/**
 * True while the provider's plan is on pace and, with an estimate, the turn
 * keeps the balance above the reserve and within what Gab will authorize.
 * Pure on the stored reading: never fetches. An estimate that is not a
 * number closes the route.
 */
export function isProviderQuotaOpen(
  apiProvider: ApiProvider,
  now: number = Date.now(),
  estimate?: QuotaTurnEstimate,
): boolean {
  const status = quotaRouteStatus(apiProvider, now);
  if (status === undefined || !status.open) {
    return false;
  }
  if (estimate === undefined) {
    return true;
  }
  const remaining = status.remainingCredits ?? 0;
  // The turn’s p95 spend comes out of the plan. Authorizations use the
  // combined balance and must also leave room for Arya.
  const available = state.readings.get(apiProvider)?.available ?? remaining;
  return (
    remaining - estimate.spendCredits >= status.reserveCredits &&
    available - estimate.holdCredits >= status.reserveCredits
  );
}

/**
 * Turn setup's quota check for one route option: the stored answer now, and
 * a background refresh when the reading is stale. `estimateFor` prices the
 * option's turn (estimateQuotaTurn) so a request that would eat the reserve
 * stays on the priced route.
 */
export function isQuotaRouteOpen<
  O extends { readonly apiProvider: ApiProvider },
>(
  option: O,
  logger: EndpointLogger,
  now: number = Date.now(),
  estimateFor?: (option: O) => QuotaTurnEstimate,
): boolean {
  const apiProvider = option.apiProvider;
  if (QUOTA_ROUTE_RESERVE_CREDITS[apiProvider] === undefined) {
    return false;
  }
  void refreshStaleQuota(apiProvider, logger, now);
  logQuotaStateChange(apiProvider, now, logger);
  return isProviderQuotaOpen(apiProvider, now, estimateFor?.(option));
}

/**
 * Status for the admin view: refreshes a reading older than
 * QUOTA_REFRESH_MS first (this one may wait on the provider).
 */
export async function loadQuotaRouteStatuses(
  logger: EndpointLogger,
  now: number = Date.now(),
): Promise<QuotaRouteStatus[]> {
  const statuses: QuotaRouteStatus[] = [];
  for (const provider of Object.values(ApiProvider)) {
    if (QUOTA_PLAN_CREDITS[provider] === undefined) {
      continue;
    }
    await refreshStaleQuota(provider, logger, now);
    const status = quotaRouteStatus(provider, now);
    if (status) {
      statuses.push(status);
    }
  }
  return statuses;
}

/**
 * Last state seen per provider in this process: the shared store
 * (quota-route-state.ts) is asked only when it differs.
 */
const loggedStates = new Map<ApiProvider, string>();

type QuotaRouteStateClaimer = (
  apiProvider: ApiProvider,
  routeState: string,
) => Promise<QuotaRouteStateClaim>;

let claimRouteState: QuotaRouteStateClaimer = claimQuotaRouteState;

/** Test helper: swap the shared state store (default: platform_kv). */
export function setQuotaRouteStateClaimer(
  claimer: QuotaRouteStateClaimer = claimQuotaRouteState,
): void {
  claimRouteState = claimer;
}

/**
 * Log a plan-route state change once: judged against the state recorded in
 * the shared store, so a restart or the other node logs nothing while the
 * plan stays in the state it was in, and a real change logs on one node.
 */
function logQuotaStateChange(
  apiProvider: ApiProvider,
  now: number,
  logger: EndpointLogger,
): void {
  const status = quotaRouteStatus(apiProvider, now);
  // "stale" is the age of the reading, not a plan state: the background
  // refresh repairs it, and logging it made a plan flap stale <-> exhausted
  // (a group per flip, prod 2026-12-15 03:00-09:20).
  if (
    status === undefined ||
    status.closedReason === "no-reading" ||
    status.closedReason === "stale"
  ) {
    return;
  }
  const key = status.open ? "open" : (status.closedReason ?? "closed");
  const previousInProcess = loggedStates.get(apiProvider);
  if (previousInProcess === key) {
    return;
  }
  loggedStates.set(apiProvider, key);
  const evidence = {
    provider: apiProvider,
    planCredits: status.planCredits,
    usedCredits: status.usedCredits,
    remainingCredits: status.remainingCredits,
    availableCredits: state.readings.get(apiProvider)?.available ?? null,
    paceLimitCredits:
      status.paceLimitCredits === null
        ? null
        : Math.round(status.paceLimitCredits),
    reserveCredits: status.reserveCredits,
    burning: status.burning,
    resetsAt: status.resetsAt,
    state: key,
  };
  const emit = (
    previousState: string | null,
    stateStoreError?: string,
  ): void => {
    const detail = {
      ...evidence,
      previousState,
      ...(stateStoreError === undefined ? {} : { stateStoreError }),
    };
    // A plan changing state is routine: the router fails over to the next
    // route on its own. Only the failover itself failing is a warning, and
    // that is logged where the request finds no route.
    if (key === "pace" || key === "open") {
      logger.info("[Quota routes] Plan pace state changed", detail);
    } else {
      logger.info("[Quota routes] Plan quota route state changed", detail);
    }
  };
  void (async (): Promise<void> => {
    try {
      const claim = await claimRouteState(apiProvider, key);
      // First state ever recorded: an open plan is no news.
      if (claim.changed && !(claim.previous === null && status.open)) {
        emit(claim.previous);
      }
    } catch (error) {
      // The store is unreachable: judge by this process, never drop the line.
      if (!(previousInProcess === undefined && status.open)) {
        emit(
          previousInProcess ?? null,
          error instanceof Error ? error.message : String(error),
        );
      }
    }
  })();
}

const gabCreditsSchema = z.object({
  monthly_allotment: z.object({
    total: z.number(),
    used: z.number(),
    remaining: z.number().optional(),
  }),
  purchased: z.object({ available: z.number() }).optional(),
  total_available: z.number().optional(),
});

function refreshStaleQuota(
  apiProvider: ApiProvider,
  logger: EndpointLogger,
  now: number,
): Promise<void> | undefined {
  const apiKey = agentEnv.GAB_AI_API_KEY;
  if (apiProvider !== ApiProvider.GAB_AI || !apiKey) {
    return undefined;
  }
  const reading = state.readings.get(apiProvider);
  if (reading !== undefined && now - reading.readAt < QUOTA_REFRESH_MS) {
    return undefined;
  }
  const previous = refreshes.get(apiProvider);
  if (previous?.pending !== undefined || (previous && now < previous.nextAt)) {
    return previous.pending;
  }
  const refresh: QuotaRefresh = { nextAt: now + QUOTA_REFRESH_MS };
  refreshes.set(apiProvider, refresh);
  refresh.pending = refreshGabQuota(apiKey, logger, refresh).finally(() => {
    delete refresh.pending;
  });
  return refresh.pending;
}

async function refreshGabQuota(
  apiKey: string,
  logger: EndpointLogger,
  refresh: QuotaRefresh,
): Promise<void> {
  const balance = await readGabAccountCredits(logger, apiKey, refresh);
  if (balance) {
    recordQuotaReading(
      ApiProvider.GAB_AI,
      balance.plan,
      Date.now(),
      balance.total,
    );
  }
}

/** Read the balance separately from the available authorization on a 402. */
export async function readGabAccountCredits(
  logger: EndpointLogger,
  apiKey = agentEnv.GAB_AI_API_KEY,
  refresh?: QuotaRefresh,
): Promise<{ plan: number; purchased: number; total: number } | undefined> {
  if (!apiKey) {
    return undefined;
  }
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- external API
    const response = await fetch("https://gab.ai/v1/credits", {
      headers: {
        // eslint-disable-next-line i18next/no-literal-string
        Authorization: `Bearer ${apiKey}`,
      },
    });
    const body = await response.text();
    if (!response.ok) {
      const retryAfter = response.headers.get("retry-after");
      if (refresh && retryAfter !== null) {
        const retryAt = /^\d+$/.test(retryAfter)
          ? Date.now() + Number(retryAfter) * 1000
          : Date.parse(retryAfter);
        if (Number.isFinite(retryAt)) {
          refresh.nextAt = Math.max(refresh.nextAt, retryAt);
        }
      }
      const upstream = summarizeUpstreamError(
        "GabAI",
        response.status,
        response.headers,
        body,
      );
      logger.warn("[Quota routes] Gab credits request failed", {
        status: response.status,
        body: upstream.summary.slice(0, 300),
        upstreamResponseKind: upstream.isHtmlPage ? "edge-html" : "api",
        cfRay: upstream.cfRay,
        providerRequestId: response.headers.get("x-request-id"),
        retryAfter,
      });
      return undefined;
    }
    const parsed = gabCreditsSchema.safeParse(JSON.parse(body));
    if (!parsed.success) {
      logger.warn("[Quota routes] Gab credits answer has an unexpected shape", {
        body: body.slice(0, 300),
      });
      return undefined;
    }
    const { total, used, remaining } = parsed.data.monthly_allotment;
    const plan = remaining ?? Math.max(0, total - used);
    const available = parsed.data.total_available;
    const purchased =
      parsed.data.purchased?.available ??
      Math.max(0, (available ?? plan) - plan);
    return { plan, purchased, total: available ?? plan + purchased };
  } catch (error) {
    logger.warn("[Quota routes] Gab credits request failed", {
      error: error instanceof Error ? error.message : String(error),
    });
    return undefined;
  }
}

/** Test helper: forget every reading. */
export function clearQuotaReadings(): void {
  loggedStates.clear();
  refusedHolds.clear();
  state.readings.clear();
  refreshes.clear();
}
