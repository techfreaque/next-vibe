/**
 * Per-step token accounting for the StreamLoop.
 *
 * Stateless: the running counters live on the ToolExecutionContextImpl (core state);
 * these static ops read/write them so multi-step billing stays accurate
 * without a per-loop instance.
 */

import "server-only";

import type { JSONValue, ProviderMetadata } from "ai";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { UsageUpstreamCost } from "@/credits/db";
import { toLedgerCredits } from "@/credits/precision";
import { CREDIT_VALUE_USD } from "@/products/constants";

import {
  ApiProvider,
  calculateCreditCost,
  DEFAULT_ESTIMATED_IMAGE_OUTPUT_TOKENS,
  listedCostToCredits,
  type ModelOptionTokenBased,
  upstreamCostToCredits,
} from "../../../models/models";
import { mediaRefusalCredits } from "../../../models/pricing/media-refusal";
import { activeTokenRates } from "../../../models/pricing/token-tariffs";
import type { ChatModelOption } from "../../models";
import { OPENROUTER_TOKEN_FALLBACK_MULTIPLIER } from "../../providers/openrouter/pricing";
import {
  capAtShownPrice,
  listedTokenCostUsd as tokenCostUsd,
  type PricedTokens,
} from "../../providers/routing/shown-price";
import type { CutOffPrompt } from "../loop/cut-off-prompt";
import type { ToolExecutionContextImpl } from "../run-state/stream";
import {
  chargedOutputTokens,
  estimateCompletionTokens,
} from "./token-estimator";

/** The per-step token counters these ops read and write on the stream context. */
export type TokenCounters = Pick<
  ToolExecutionContextImpl,
  | "tokenUncachedInput"
  | "tokenCachedInput"
  | "tokenCacheWrite"
  | "tokenOutput"
  | "tokenImageOutput"
  | "tokenLastInput"
  | "tokensBilled"
  | "gabPaidRefusal"
  | "gabQuotaCredits"
  | "tokenStepCount"
  | "upstreamCostUsd"
  | "upstreamFallbackCostUsd"
  | "upstreamCostSteps"
  | "upstreamCostMissingSteps"
  | "upstreamProvider"
  | "shownPrice"
  | "shownPriceWaivedCredits"
  | "shownPriceCarriedUsd"
>;

/** How a standalone stream reached billing when usage can be incomplete. */
export type CostStreamOutcome = {
  source: string;
  clientDisconnected: boolean;
  disconnectSource?: "request-signal" | "response-body";
  failureSource?: "error-event" | "exception";
  finishReason?: string;
  providerCut?: boolean;
};

/** One finished step's token usage (full input, cached part included). */
export interface StepTokens {
  inputTokens: number;
  outputTokens: number;
  cachedInputTokens: number;
  cacheWriteTokens: number;
  hourWriteTokens?: number;
  requestStartedAt?: number;
  promptCountKnown?: boolean;
  /** IMAGE part of outputTokens (image-output models). Billed at the model's
   *  imageOutputTokenCost in the token-price fallback. Absent = 0. */
  imageOutputTokens?: number;
}

/** The real upstream cost one step reported, read from provider metadata. */
export interface StepUpstreamCost {
  gabCreditsUsed?: number;
  /** USD, null when the step reported none. */
  costUsd: number | null;
  /** Upstream endpoint that served the step, when reported. */
  provider: string | null;
  /** The provider-metadata usage object as reported (null when absent), for
   *  logging a missing cost. */
  reportedUsage: JSONValue | null;
  /** A tracked earlier attempt of this request ran on a different host. */
  switchedHost?: boolean;
  /** Upstream fields the NanoGPT adapter saw without a billable cost. */
  nanoGptCostEvidence?: JSONValue;
  /** Provider key carrying this usage, which may differ from the initial route. */
  metadataProvider?: ApiProvider;
  /** Proxy request ID from response headers (e.g. Supabase sb-request-id). */
  proxyRequestId?: string;
  /** Edge ray ID from response headers (e.g. cf-ray). */
  edgeRayId?: string;
  /**
   * "<apiProvider>:<providerModel>" of the next route when an OpenUncensored
   * request was failed over to it (route-failover.ts). That request is
   * settled from the wire as its own charge row, so the step carries no
   * OpenUncensored usage by design.
   */
  routeFailover?: string;
  /**
   * "<apiProvider>:<providerModel>" of the next route when a NanoGPT request
   * was failed over to it mid-stream (malformed tool call on both attempts).
   * That request is its own charge row (route-failover.ts); the step bills
   * only what NanoGPT reported for its own attempt.
   */
  nanoGptRouteFailover?: string;
}

/** What a turn (or a set of finished steps) is charged. */
export interface TurnCharge {
  credits: number;
  /** Set when the charge is based on the real upstream cost. */
  upstreamCost: UsageUpstreamCost | undefined;
}

/**
 * Providers that report the real charge of a call:
 * OpenRouter (`usage.cost`; it load-balances a model across endpoints up to
 * ~5x pricier than the cheapest one we list), NanoGPT (`usage.cost` /
 * `x_nanogpt_pricing`), Venice (`cost.usd`), OpenUncensored (reported
 * `ou.cost_usd` or final usage at the serving host's tariff), Uncensored.ai
 * (reported cost if present, otherwise its verified flat request / token
 * tariff) and AI/ML API (`meta.usage.usd_spent`). Providers surface it as
 * metadata `{ <apiProvider>: { usage: { cost } } }`.
 * Native agent turns are NOT here: they bill their metered requests at the
 * token price list (core/native-run-meter.ts); the CLI's own cost is evidence.
 */
const UPSTREAM_COST_PROVIDERS: ReadonlySet<ApiProvider> = new Set([
  ApiProvider.OPENROUTER,
  ApiProvider.NANO_GPT,
  ApiProvider.VENICE_AI,
  ApiProvider.OPENUNCENSORED,
  ApiProvider.UNCENSORED_AI,
  ApiProvider.AIMLAPI,
]);

/** Model shapes the actual-cost rules bill (chat + vision bridge models). */
export type UpstreamBilledModel = ChatModelOption | ModelOptionTokenBased;

/**
 * Models billed by the provider's REAL per-step cost x markup instead of the
 * listed price when the provider reports one (see UPSTREAM_COST_PROVIDERS).
 */
export function billsUpstreamCost(
  modelConfig: Pick<ChatModelOption, "apiProvider">,
): boolean {
  return UPSTREAM_COST_PROVIDERS.has(modelConfig.apiProvider);
}

/**
 * IMAGE output tokens of one step. OpenRouter reports them in the raw usage
 * (`completion_tokens_details.image_tokens`), which the provider package
 * passes through as `usage.raw` but does not map. When the provider gives no
 * split but the step produced an image, ALL its output tokens count as image
 * tokens: the image rate is 4-20x the text rate, so this never bills under
 * the real cost. Clamped to outputTokens.
 */
export function readImageOutputTokens(
  usage: { outputTokens?: number; raw?: JSONValue },
  producedImage: boolean,
): number {
  const outputTokens = Math.max(0, usage.outputTokens ?? 0);
  const raw = usage.raw;
  if (isJsonRecord(raw)) {
    const details = raw.completion_tokens_details;
    if (isJsonRecord(details)) {
      const imageTokens = details.image_tokens;
      if (
        typeof imageTokens === "number" &&
        Number.isFinite(imageTokens) &&
        imageTokens >= 0
      ) {
        return Math.min(imageTokens, outputTokens);
      }
    }
  }
  return producedImage ? outputTokens : 0;
}

const count = (value: JSONValue | undefined): number | undefined =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 0
    ? value
    : undefined;

/** Cache splits can be absent in SDK mappings even when present on the wire. */
export function readCacheUsage(
  usage: {
    inputTokenDetails?: { cacheReadTokens?: number; cacheWriteTokens?: number };
    cachedInputTokens?: number;
    raw?: JSONValue;
  },
  providerMetadata?: ProviderMetadata,
  hourCacheRequested = false,
): {
  cachedInputTokens: number;
  cacheWriteTokens: number;
  hourWriteTokens: number;
} {
  const raw = isJsonRecord(usage.raw) ? usage.raw : {};
  const details = isJsonRecord(raw.prompt_tokens_details)
    ? raw.prompt_tokens_details
    : {};
  const cacheWriteTokens =
    count(details.cache_write_tokens) ??
    count(raw.cache_creation_input_tokens) ??
    count(providerMetadata?.["claude-code"]?.cacheWriteTokens) ??
    usage.inputTokenDetails?.cacheWriteTokens ??
    0;
  const breakdown = isJsonRecord(raw.cache_creation) ? raw.cache_creation : {};
  const hourWriteTokens =
    count(breakdown.ephemeral_1h_input_tokens) ??
    count(providerMetadata?.["claude-code"]?.hourWriteTokens) ??
    (hourCacheRequested ? cacheWriteTokens : 0);
  return {
    cachedInputTokens:
      count(details.cached_tokens) ??
      count(raw.cache_read_input_tokens) ??
      count(raw.prompt_cache_hit_tokens) ??
      count(raw.cachedContentTokenCount) ??
      usage.inputTokenDetails?.cacheReadTokens ??
      usage.cachedInputTokens ??
      0,
    cacheWriteTokens,
    hourWriteTokens,
  };
}

function isJsonRecord(
  value: JSONValue | undefined,
): value is { readonly [key: string]: JSONValue | undefined } {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** True when any generated file of the step is an image. */
export function producedImageFile(
  files: ReadonlyArray<{ mediaType: string }> | undefined,
): boolean {
  return files?.some((file) => file.mediaType.startsWith("image/")) ?? false;
}

/** Estimated charge of a step cut off before the provider reported usage. */
export interface CutOffStepEstimate {
  credits: number;
  /** Provider price of what `credits` covers, before the markup. */
  chargedUsd: number;
  /** The tokens `chargedUsd` prices. */
  chargedTokens?: PricedTokens;
  /** Likeliest provider cost (listed or flat tariff; 0 for flat-plan Gab). */
  estimatedUsd: number;
  /** Text estimate + the estimated image tokens. */
  completionTokens: number;
  /** IMAGE part of completionTokens. */
  imageOutputTokens: number;
  requestStartedAt?: number;
}

interface OpenRouterFallbackPrice {
  listedUsd: number;
  fallbackUsd: number;
  fallbackMultiplier: number;
  maxInputTokenCost: number | undefined;
}

function openRouterFallbackPrice(
  model: UpstreamBilledModel,
  step: StepTokens,
  listedUsd: number,
): OpenRouterFallbackPrice | undefined {
  if (
    model.apiProvider !== ApiProvider.OPENROUTER ||
    typeof model.creditCost === "number"
  ) {
    return undefined;
  }
  const rates = activeTokenRates(
    model,
    step.promptCountKnown === false ? undefined : step.inputTokens,
    step.requestStartedAt,
  );
  const listedInput = rates.inputTokenCost ?? 0;
  const inputPremium = Math.max(
    0,
    (model.maxInputTokenCost ?? 0) - listedInput,
  );
  const uncachedInput = Math.max(
    0,
    step.inputTokens - step.cachedInputTokens - step.cacheWriteTokens,
  );
  return {
    listedUsd,
    fallbackUsd: Math.max(
      listedUsd * OPENROUTER_TOKEN_FALLBACK_MULTIPLIER,
      listedUsd + (uncachedInput * inputPremium) / 1_000_000,
    ),
    fallbackMultiplier: OPENROUTER_TOKEN_FALLBACK_MULTIPLIER,
    maxInputTokenCost: model.maxInputTokenCost,
  };
}

/**
 * Credits for an in-flight step that was cut off (user stop, disconnect):
 * no usage arrives, so the prompt (cut-off-prompt.ts) and the streamed text
 * are estimated. `credits` is the low end, with the cache discount and at the
 * listed price, never above `estimatedUsd` x markup; `estimatedUsd` is the
 * likeliest provider cost and goes to the books. `credits` also caps a
 * provider receipt (chargeCutOffStep). Images the step already
 * delivered never show up in the text, so each adds the model's estimated
 * image tokens, priced at its imageOutputTokenCost (models without one fall
 * back to the output rate).
 */
export function estimateCutOffStepCost(
  modelConfig: ChatModelOption,
  prompt: CutOffPrompt,
  outputChars: number,
  imageCount: number,
  requestStartedAt?: number,
): CutOffStepEstimate {
  const imageOutputTokens =
    Math.max(0, imageCount) *
    (modelConfig.estimatedImageOutputTokens ??
      DEFAULT_ESTIMATED_IMAGE_OUTPUT_TOKENS);
  const completionTokens =
    estimateCompletionTokens(outputChars) + imageOutputTokens;
  const shared = {
    cacheWriteTokens: 0,
    imageOutputTokens,
    requestStartedAt,
  };
  const step = {
    ...prompt.cost,
    ...shared,
    outputTokens: completionTokens,
  };
  const listedUsd = tokenCostUsd(modelConfig, step);
  // The listed price, without the worst-case endpoint premium of a step whose
  // invoice is missing: five cut OpenRouter steps of 2026-12 had been booked
  // at $0.42 with it and cost $0.06.
  const estimatedUsd =
    typeof modelConfig.creditCost === "number"
      ? modelConfig.apiProvider === ApiProvider.GAB_AI
        ? 0
        : modelConfig.creditCost * CREDIT_VALUE_USD
      : listedUsd;
  const chargedTokens = {
    ...prompt.charge,
    ...shared,
    outputTokens: chargedOutputTokens(outputChars) + imageOutputTokens,
  };
  const chargedUsd = Math.min(
    listedUsd,
    tokenCostUsd(modelConfig, chargedTokens),
  );
  return {
    credits:
      typeof modelConfig.creditCost === "number"
        ? calculateCreditCost(modelConfig, 0, 0)
        : listedCostToCredits(chargedUsd, modelConfig),
    chargedUsd,
    chargedTokens,
    estimatedUsd,
    completionTokens,
    imageOutputTokens,
    requestStartedAt,
  };
}

/** What a provider's own record says about a request that was cut off. */
export interface CutOffReceipt {
  costUsd: number;
  nativePromptTokens: number | null;
  nativeCompletionTokens: number | null;
  nativeCachedTokens?: number | null;
  upstreamProvider?: string | null;
}

/**
 * What the person pays for a request that was cut off, and what we carry.
 * One rule for chat, sub-agents and /v1: the provider's receipt, but never
 * more than the measured prompt plus the text streamed until the stop costs
 * at the normal price. The prompt is the receipt's own count where it has one
 * (OpenRouter), else the low end of cut-off-prompt.ts. A provider can bill a
 * stopped request without its cache discount or go on generating; that
 * difference is ours, stays in the booked cost and is counted
 * (`cutOffCarriedUsd`, margin guard). Like a finished step it costs at most
 * the shown price (`shownPriceCarriedUsd`).
 */
export function chargeCutOffStep(
  modelConfig: ChatModelOption,
  estimate: CutOffStepEstimate,
  receipt: CutOffReceipt | null,
  shownPrice?: ChatModelOption,
  switchedHost?: boolean,
): { credits: number; carriedUsd: number; shownPriceCarriedUsd?: number } {
  const atShownPrice = (
    tokens: PricedTokens | undefined,
    credits: number,
    costUsd: number,
  ): { credits: number; shownPriceCarriedUsd?: number } => {
    const capped = capAtShownPrice(modelConfig, shownPrice, tokens, {
      credits,
      costUsd,
      servingHost: receipt?.upstreamProvider,
      switchedHost,
    });
    return {
      credits: capped.credits,
      ...(capped.carriedUsd > 0 && { shownPriceCarriedUsd: capped.carriedUsd }),
    };
  };
  if (typeof modelConfig.creditCost === "number") {
    return {
      credits: estimate.credits,
      carriedUsd: 0,
    };
  }
  if (receipt === null) {
    return {
      ...atShownPrice(
        estimate.chargedTokens,
        estimate.credits,
        estimate.chargedUsd,
      ),
      carriedUsd: Math.max(0, estimate.estimatedUsd - estimate.chargedUsd),
    };
  }
  const promptTokens = receipt.nativePromptTokens ?? 0;
  const paidTokens =
    promptTokens > 0
      ? {
          inputTokens: promptTokens,
          cachedInputTokens: Math.min(
            promptTokens,
            receipt.nativeCachedTokens ?? promptTokens,
          ),
          cacheWriteTokens: 0,
          outputTokens: Math.min(
            receipt.nativeCompletionTokens ?? estimate.completionTokens,
            estimate.completionTokens,
          ),
          imageOutputTokens: estimate.imageOutputTokens,
          requestStartedAt: estimate.requestStartedAt,
        }
      : estimate.chargedTokens;
  const capUsd =
    promptTokens > 0 && paidTokens
      ? tokenCostUsd(modelConfig, paidTokens)
      : estimate.chargedUsd;
  return {
    ...atShownPrice(
      paidTokens,
      Math.min(
        upstreamCostToCredits(receipt.costUsd, modelConfig),
        listedCostToCredits(capUsd, modelConfig),
      ),
      Math.min(receipt.costUsd, capUsd),
    ),
    carriedUsd: Math.max(0, receipt.costUsd - capUsd),
  };
}

/**
 * A step's real upstream cost and endpoint. Prefer the serving route's
 * metadata when a failover leaves multiple providers on the same step.
 */
export function readStepUpstreamCost(
  providerMetadata: ProviderMetadata | undefined,
  servingProvider?: ApiProvider,
): StepUpstreamCost {
  const gabCreditsUsed = providerMetadata?.[ApiProvider.GAB_AI]?.creditsUsed;
  const gabQuota =
    typeof gabCreditsUsed === "number" &&
    Number.isFinite(gabCreditsUsed) &&
    gabCreditsUsed >= 0
      ? { gabCreditsUsed }
      : {};
  const costKey =
    servingProvider !== undefined &&
    UPSTREAM_COST_PROVIDERS.has(servingProvider) &&
    providerMetadata?.[servingProvider]?.usage !== undefined
      ? servingProvider
      : [...UPSTREAM_COST_PROVIDERS].find(
          (key) => providerMetadata?.[key]?.usage !== undefined,
        );
  const entry = costKey ? providerMetadata?.[costKey] : undefined;
  const provider =
    typeof entry?.provider === "string" && entry.provider !== ""
      ? entry.provider
      : null;
  const proxyRequestId =
    typeof entry?.proxyRequestId === "string" && entry.proxyRequestId !== ""
      ? entry.proxyRequestId
      : undefined;
  const edgeRayId =
    typeof entry?.edgeRayId === "string" && entry.edgeRayId !== ""
      ? entry.edgeRayId
      : undefined;
  const usage = entry?.usage;
  const reportedUsage = usage ?? null;
  const nanoGptRouteFailover =
    providerMetadata?.[ApiProvider.NANO_GPT]?.routeFailover;
  const routeFailover =
    providerMetadata?.[ApiProvider.OPENUNCENSORED]?.routeFailover;
  const failedOver = {
    ...(typeof nanoGptRouteFailover === "string" && nanoGptRouteFailover !== ""
      ? { nanoGptRouteFailover }
      : {}),
    ...(typeof routeFailover === "string" && routeFailover !== ""
      ? { routeFailover }
      : {}),
  };
  if (!isJsonRecord(usage)) {
    const nanoGptCostEvidence =
      providerMetadata?.[ApiProvider.NANO_GPT]?.missingCostEvidence;
    return {
      ...gabQuota,
      costUsd: null,
      provider,
      reportedUsage,
      ...(nanoGptCostEvidence === undefined ? {} : { nanoGptCostEvidence }),
      ...failedOver,
    };
  }
  const upstream = isJsonRecord(usage.costDetails)
    ? usage.costDetails.upstreamInferenceCost
    : undefined;
  const costs = [usage.cost, upstream].filter(
    (value): value is number =>
      typeof value === "number" && Number.isFinite(value) && value >= 0,
  );
  return {
    ...gabQuota,
    costUsd: costs.length ? Math.max(...costs) : null,
    provider,
    reportedUsage,
    ...(proxyRequestId ? { proxyRequestId } : {}),
    ...(edgeRayId ? { edgeRayId } : {}),
    ...(costKey !== undefined ? { metadataProvider: costKey } : {}),
    ...failedOver,
  };
}

/**
 * A step's counters without the tokens a mid-stream route failover served:
 * those are carried by the failover request's own charge row.
 */
export function withoutFailoverTokens(step: StepTokens): StepTokens {
  return {
    ...step,
    inputTokens: 0,
    outputTokens: 0,
    cachedInputTokens: 0,
    cacheWriteTokens: 0,
    hourWriteTokens: 0,
    imageOutputTokens: 0,
  };
}

/** Billable token totals in the shape calculateCreditCost expects.
 *  inputTokens is the FULL input: calculateCreditCost subtracts cached itself. */
export type BillableTokens = StepTokens;

/** Accumulates per-step token counts for accurate multi-step credit billing. */
export class TokenAccumulator {
  static recordGabRefusal(
    ctx: TokenCounters,
    usage: JSONValue | undefined,
  ): boolean {
    const usd = isJsonRecord(usage) ? usage.cost : undefined;
    if (typeof usd !== "number" || !Number.isFinite(usd) || usd <= 0) {
      return false;
    }
    ctx.tokenStepCount += 1;
    ctx.gabPaidRefusal = {
      usd: (ctx.gabPaidRefusal?.usd ?? 0) + usd,
      steps: (ctx.gabPaidRefusal?.steps ?? 0) + 1,
    };
    return true;
  }

  static accumulate(ctx: TokenCounters, step: StepTokens): void {
    ctx.tokenStepCount += 1;
    if (step.inputTokens > 0) {
      ctx.tokenLastInput = step.inputTokens;
    }
    // Sum uncached input across steps (not raw inputTokens) to avoid counting
    // cached history multiple times — each step re-sends the full prompt.
    ctx.tokenUncachedInput += Math.max(
      0,
      step.inputTokens - step.cachedInputTokens,
    );
    ctx.tokenCachedInput += step.cachedInputTokens;
    ctx.tokenCacheWrite += step.cacheWriteTokens;
    ctx.tokenOutput += step.outputTokens;
    ctx.tokenImageOutput += step.imageOutputTokens ?? 0;
  }

  /**
   * The turn's totals: its billed steps, or what the SDK measured when none
   * was billed (shown on the message, never charged).
   */
  static finalize(
    ctx: TokenCounters,
    sdk: {
      inputTokens: number;
      outputTokens: number;
      cachedInputTokens: number;
      imageOutputTokens: number;
    },
    providerCacheWriteTokens: number,
  ): {
    inputTokens: number;
    outputTokens: number;
    cachedInputTokens: number;
    uncachedInputTokens: number;
    cacheWriteTokens: number;
    imageOutputTokens: number;
  } {
    // A billed step that reported zero usage (flat-priced providers) still
    // counts as step data: the SDK aggregate would also carry the tokens of
    // empty steps that are deliberately left unbilled.
    const noStepData =
      ctx.tokenStepCount === 0 &&
      ctx.tokenLastInput === 0 &&
      ctx.tokenOutput === 0;
    const cacheWriteTokens =
      ctx.tokenCacheWrite > 0 ? ctx.tokenCacheWrite : providerCacheWriteTokens;
    return noStepData
      ? {
          inputTokens: sdk.inputTokens,
          outputTokens: sdk.outputTokens,
          cachedInputTokens: sdk.cachedInputTokens,
          uncachedInputTokens: Math.max(
            0,
            sdk.inputTokens - sdk.cachedInputTokens,
          ),
          cacheWriteTokens,
          imageOutputTokens: sdk.imageOutputTokens,
        }
      : {
          inputTokens: ctx.tokenLastInput,
          outputTokens: ctx.tokenOutput,
          cachedInputTokens: ctx.tokenCachedInput,
          uncachedInputTokens: ctx.tokenUncachedInput,
          cacheWriteTokens,
          imageOutputTokens: ctx.tokenImageOutput,
        };
  }

  /**
   * Record one finished step's cost and what the person pays for it: never
   * more than the price shown for the model, whichever host served the step
   * (shown-price.ts). Returns the step's credit cost when invoice or tariff
   * accounting applies, for the live usage event.
   */
  static recordUpstreamCost(
    ...args: Parameters<typeof TokenAccumulator.recordStepCost>
  ): number | undefined {
    const [ctx, modelConfig, step, upstream] = args;
    const costBefore = ctx.upstreamCostUsd + ctx.upstreamFallbackCostUsd;
    const recordedCredits = TokenAccumulator.recordStepCost(...args);
    if (
      !ctx.shownPrice ||
      typeof modelConfig.creditCost === "number" ||
      modelConfig.apiProvider === ApiProvider.UNBOTTLED
    ) {
      return recordedCredits;
    }
    const costUsd =
      recordedCredits === undefined
        ? tokenCostUsd(modelConfig, step)
        : ctx.upstreamCostUsd + ctx.upstreamFallbackCostUsd - costBefore;
    const credits =
      recordedCredits ?? listedCostToCredits(costUsd, modelConfig);
    const charge = capAtShownPrice(modelConfig, ctx.shownPrice, step, {
      credits,
      costUsd,
      servingHost: upstream.provider,
      switchedHost: upstream.switchedHost,
    });
    if (charge.credits < credits) {
      ctx.shownPriceWaivedCredits =
        (ctx.shownPriceWaivedCredits ?? 0) + credits - charge.credits;
      ctx.shownPriceCarriedUsd =
        (ctx.shownPriceCarriedUsd ?? 0) + charge.carriedUsd;
    }
    return charge.credits < credits ? charge.credits : recordedCredits;
  }

  /**
   * Record one finished step's REAL upstream cost (actual-cost models only).
   * A step without a reported cost (stream cut, provider omitted it) falls
   * back to an estimate and logs a warning. Returns the step's credits at
   * the serving route's price.
   */
  private static recordStepCost(
    ctx: TokenCounters,
    modelConfig: UpstreamBilledModel,
    step: StepTokens,
    upstream: StepUpstreamCost,
    logger: EndpointLogger,
    completedStep?: {
      finishReason: string | null;
      providerRequestId: string | null;
      deliveredText: boolean;
      deliveredToolCalls: number;
      deliveredFiles: number;
    },
    streamOutcome?: CostStreamOutcome,
  ): number | undefined {
    if (
      modelConfig.apiProvider === ApiProvider.GAB_AI &&
      upstream.gabCreditsUsed !== undefined
    ) {
      (ctx.gabQuotaCredits ??= []).push(upstream.gabCreditsUsed);
    }
    const usesInvoice = billsUpstreamCost(modelConfig);
    if (
      !usesInvoice &&
      !modelConfig.pricingTiers?.length &&
      !modelConfig.longContextPricing
    ) {
      return undefined;
    }
    const routeFailover =
      upstream.nanoGptRouteFailover ?? upstream.routeFailover;
    if (usesInvoice && routeFailover !== undefined) {
      // The replacement is metered separately from its wire receipt. Pricing
      // the SDK step on the original route counted both prices toward the
      // limit even though the OpenUncensored attempts returned only HTTP 429.
      ctx.upstreamCostSteps += 1;
      logger.info(OperationalOutcome.ROUTE_FAILOVER_STEP_BILLED_ON_WIRE, {
        model: modelConfig.id,
        apiProvider: modelConfig.apiProvider,
        providerModel: modelConfig.providerModel,
        routeFailover,
        failedAttemptCostUsd: upstream.costUsd,
        nanoGptCostEvidence: upstream.nanoGptCostEvidence,
        ...step,
        finishReason: completedStep?.finishReason ?? null,
        providerRequestId: completedStep?.providerRequestId ?? null,
      });
      return 0;
    }
    if (usesInvoice && upstream.costUsd !== null) {
      ctx.upstreamCostUsd += upstream.costUsd;
      ctx.upstreamCostSteps += 1;
      if (upstream.provider) {
        ctx.upstreamProvider = upstream.provider;
      }
      return upstreamCostToCredits(upstream.costUsd, modelConfig);
    }
    const usage = isJsonRecord(upstream.reportedUsage)
      ? upstream.reportedUsage
      : undefined;
    const estimatedCost = usage?.estimatedCost;
    const providerEstimate =
      (upstream.metadataProvider === ApiProvider.OPENUNCENSORED ||
        upstream.metadataProvider === ApiProvider.UNCENSORED_AI) &&
      typeof estimatedCost === "number" &&
      Number.isFinite(estimatedCost) &&
      estimatedCost >= 0
        ? estimatedCost
        : undefined;
    const flatCost = modelConfig.creditCost;
    const listedUsd =
      typeof flatCost === "number"
        ? flatCost * CREDIT_VALUE_USD
        : (providerEstimate ?? tokenCostUsd(modelConfig, step));
    const fallbackPricing = openRouterFallbackPrice(
      modelConfig,
      step,
      listedUsd,
    );
    const fallbackUsd = fallbackPricing?.fallbackUsd ?? listedUsd;
    const credits =
      typeof flatCost === "number"
        ? calculateCreditCost(modelConfig, 0, 0)
        : fallbackPricing
          ? upstreamCostToCredits(fallbackUsd, modelConfig)
          : listedCostToCredits(fallbackUsd, modelConfig);
    const unbilledFailedStep =
      completedStep?.finishReason === "error" &&
      upstream.reportedUsage === null &&
      step.inputTokens === 0 &&
      step.outputTokens === 0 &&
      fallbackUsd === 0 &&
      credits === 0;
    ctx.upstreamFallbackCostUsd += fallbackUsd;
    if (!unbilledFailedStep) {
      ctx.upstreamCostMissingSteps += 1;
    }
    if (!usesInvoice) {
      return credits;
    }
    const hostPriceStatus = usage?.hostPriceStatus;
    const missingHost =
      typeof usage?.missingHost === "string"
        ? usage.missingHost
        : (upstream.provider ?? null);
    const upstreamCostEvidence =
      usage?.estimatedOutput === true && usage?.finishReason === "error"
        ? "stream-error-output-estimated"
        : usage?.estimatedOutput === true
          ? "output-usage-estimated"
          : usage?.usageReported === true && usage.usageComplete === false
            ? "usage-incomplete"
            : typeof hostPriceStatus === "string" && hostPriceStatus !== "found"
              ? hostPriceStatus
              : upstream.reportedUsage === null
                ? "usage-missing"
                : usage?.cost === null
                  ? "cost-null"
                  : usage && "cost" in usage
                    ? "cost-invalid"
                    : "cost-field-missing";
    const isOpenUncensoredEstimate =
      upstream.metadataProvider === ApiProvider.OPENUNCENSORED &&
      providerEstimate !== undefined;
    const isUncensoredAiInterruptedEstimate =
      upstream.metadataProvider === ApiProvider.UNCENSORED_AI &&
      usage?.costBasis === "stream-error-flat-estimate";
    const billingWarning = isOpenUncensoredEstimate
      ? usage?.usageComplete === false
        ? "[AI Stream] OpenUncensored token usage incomplete - billing estimated usage"
        : "[AI Stream] OpenUncensored host tariff unavailable - billing listed route"
      : isUncensoredAiInterruptedEstimate
        ? "[AI Stream] UncensoredAI interrupted stream did not report cost - billing flat estimate"
        : "[AI Stream] Upstream cost missing for step - billing fallback price";
    // NanoGPT reported the step's token usage but no dollar cost (prod
    // 2026-12-05/06: pricing.cost null, or no pricing object, with prompt and
    // completion tokens present). The charge is those reported tokens at the
    // model's listed token rates: a complete charge, not a missing one. Only
    // a step without provider usage, or whose billed tokens differ from the
    // reported ones, stays a warning.
    const nanoGptEvidence = isJsonRecord(upstream.nanoGptCostEvidence)
      ? upstream.nanoGptCostEvidence
      : undefined;
    const billedFromReportedUsage =
      !isOpenUncensoredEstimate &&
      typeof flatCost !== "number" &&
      fallbackPricing === undefined &&
      providerEstimate === undefined &&
      nanoGptEvidence?.sawUsage === true &&
      step.outputTokens > 0 &&
      nanoGptEvidence.promptTokens === step.inputTokens &&
      nanoGptEvidence.completionTokens === step.outputTokens;
    const billingEvidence = {
      model: modelConfig.id,
      apiProvider: modelConfig.apiProvider,
      providerModel: modelConfig.providerModel,
      upstreamProvider: upstream.provider,
      missingHost,
      metadataProvider: upstream.metadataProvider,
      ...step,
      ...fallbackPricing,
      fallbackUsd,
      // What the provider DID report, so the next missing cost is diagnosable.
      reportedUsage: upstream.reportedUsage,
      nanoGptCostEvidence: upstream.nanoGptCostEvidence,
      upstreamCostEvidence,
      completedStep,
      ...(streamOutcome && { streamOutcome }),
      ...(upstream.proxyRequestId
        ? { proxyRequestId: upstream.proxyRequestId }
        : {}),
      ...(upstream.edgeRayId ? { edgeRayId: upstream.edgeRayId } : {}),
      fallbackRateEvidence: {
        credits,
        basis:
          typeof flatCost === "number"
            ? "flat"
            : fallbackPricing
              ? "openrouter"
              : providerEstimate === undefined
                ? "listed"
                : "provider-estimate",
        baseUsd: listedUsd,
        reportedCostPresent:
          typeof usage?.cost === "number" &&
          Number.isFinite(usage.cost) &&
          usage.cost >= 0,
      },
      // No tokens and no delivered output = the step failed upstream before output.
      emptyStep:
        step.inputTokens === 0 &&
        step.outputTokens === 0 &&
        !(typeof usage?.outputTokens === "number" && usage.outputTokens > 0) &&
        !completedStep?.deliveredText &&
        (completedStep?.deliveredToolCalls ?? 0) === 0 &&
        (completedStep?.deliveredFiles ?? 0) === 0,
    };
    // The step ended with finishReason=error and the provider's own error
    // part (logged by the stream-level error logs): no usage frame can follow,
    // the route's tariff priced what streamed. Same estimate as always; only
    // the level changes. A step that ended normally but lacks usage stays a
    // warning.
    const providerFailedStep =
      isOpenUncensoredEstimate &&
      usage?.usageComplete === false &&
      usage.finishReason === "error" &&
      usage.providerEndedWithError === true &&
      hostPriceStatus === "found";
    if (billedFromReportedUsage) {
      logger.info(
        OperationalOutcome.UPSTREAM_COST_FROM_REPORTED_USAGE,
        billingEvidence,
      );
    } else if (providerFailedStep) {
      logger.info(
        OperationalOutcome.OPENUNCENSORED_FAILED_STEP_ESTIMATE,
        billingEvidence,
      );
    } else if (
      // Prod 2026-12-17 15:41 5JrY5YRoRNj9ON8: a /v1 caller left a Venice
      // stream; we stopped the request before the provider's usage frame.
      streamOutcome?.clientDisconnected === true &&
      streamOutcome.providerCut !== true &&
      upstream.reportedUsage === null &&
      typeof flatCost !== "number" &&
      providerEstimate === undefined
    ) {
      logger.info(
        OperationalOutcome.CLIENT_LEFT_STEP_BILLED_FROM_ESTIMATE,
        billingEvidence,
      );
    } else if (unbilledFailedStep) {
      logger.info(
        "[AI Stream] Failed step reported no usage - not billed",
        billingEvidence,
      );
    } else {
      logger.warn(billingWarning, billingEvidence);
    }
    return credits;
  }

  /** What the finished steps are charged, at most at the shown price. */
  static resolveCharge(
    ctx: TokenCounters,
    modelConfig: UpstreamBilledModel,
    tokens: StepTokens,
  ): TurnCharge {
    const charge = TokenAccumulator.resolveRouteCharge(
      ctx,
      modelConfig,
      tokens,
    );
    const { upstreamCost } = charge;
    const waived = ctx.shownPriceWaivedCredits ?? 0;
    const carriedUsd = ctx.shownPriceCarriedUsd ?? 0;
    return waived === 0
      ? charge
      : {
          credits: toLedgerCredits(Math.max(0, charge.credits - waived)),
          upstreamCost: upstreamCost && {
            ...upstreamCost,
            ...(carriedUsd > 0 && { shownPriceCarriedUsd: carriedUsd }),
          },
        };
  }

  /**
   * What the accumulated finished steps cost at the serving route's price.
   * Actual-cost models with
   * at least one costed step: (real cost + fallback token cost of uncosted
   * steps) x markup at ledger precision. Everything else (other providers,
   * or no step reported a cost at all): fallback token rates or one flat
   * charge per finished request.
   */
  private static resolveRouteCharge(
    ctx: TokenCounters,
    modelConfig: UpstreamBilledModel,
    tokens: StepTokens,
  ): TurnCharge {
    const gabQuota =
      modelConfig.apiProvider === ApiProvider.GAB_AI &&
      ctx.gabQuotaCredits?.length
        ? { gabQuotaCredits: [...ctx.gabQuotaCredits] }
        : {};
    if (ctx.gabPaidRefusal && modelConfig.apiProvider === ApiProvider.GAB_AI) {
      const { usd, steps } = ctx.gabPaidRefusal;
      const regularSteps = ctx.tokenStepCount - steps;
      const regular =
        regularSteps > 0
          ? TokenAccumulator.resolveRouteCharge(
              {
                ...ctx,
                tokenStepCount: regularSteps,
                gabPaidRefusal: undefined,
              },
              modelConfig,
              tokens,
            )
          : { credits: 0, upstreamCost: undefined };
      return {
        credits: regular.credits + mediaRefusalCredits(usd, ApiProvider.GAB_AI),
        upstreamCost: {
          ...gabQuota,
          upstreamCostUsd: usd,
          fallbackCostUsd: regular.upstreamCost?.fallbackCostUsd ?? 0,
          upstreamProvider: null,
          billingBasis: regularSteps > 0 ? "mixed" : "upstream_cost",
        },
      };
    }
    if (billsUpstreamCost(modelConfig) && ctx.upstreamCostSteps > 0) {
      return {
        credits: upstreamCostToCredits(
          ctx.upstreamCostUsd + ctx.upstreamFallbackCostUsd,
          modelConfig,
        ),
        upstreamCost: {
          upstreamCostUsd: ctx.upstreamCostUsd,
          fallbackCostUsd: ctx.upstreamFallbackCostUsd,
          upstreamProvider: ctx.upstreamProvider,
          billingBasis:
            ctx.upstreamCostMissingSteps > 0 ? "mixed" : "upstream_cost",
        },
      };
    }
    if (typeof modelConfig.creditCost === "number") {
      // Standalone calls and streams without tools resolve one request
      // without running the step accumulator.
      const requestCount = Math.max(1, ctx.tokenStepCount);
      const fallbackCostUsd =
        modelConfig.apiProvider === ApiProvider.GAB_AI
          ? 0
          : ctx.upstreamCostMissingSteps > 0
            ? ctx.upstreamFallbackCostUsd
            : modelConfig.creditCost * CREDIT_VALUE_USD * requestCount;
      return {
        credits: calculateCreditCost(modelConfig, 0, 0) * requestCount,
        upstreamCost:
          modelConfig.apiProvider === ApiProvider.UNBOTTLED
            ? undefined
            : {
                ...gabQuota,
                upstreamCostUsd: 0,
                fallbackCostUsd,
                upstreamProvider: null,
                billingBasis: "token_price",
              },
      };
    }
    if (ctx.upstreamCostMissingSteps > 0) {
      // Tier thresholds and one-hour writes belong to individual calls.
      return {
        credits:
          modelConfig.apiProvider === ApiProvider.OPENROUTER
            ? upstreamCostToCredits(ctx.upstreamFallbackCostUsd, modelConfig)
            : listedCostToCredits(ctx.upstreamFallbackCostUsd, modelConfig),
        upstreamCost:
          modelConfig.apiProvider === ApiProvider.UNBOTTLED
            ? undefined
            : {
                ...gabQuota,
                upstreamCostUsd: 0,
                // Gab plan routes: the flat plan fee is the cost.
                fallbackCostUsd:
                  modelConfig.apiProvider === ApiProvider.GAB_AI
                    ? 0
                    : ctx.upstreamFallbackCostUsd,
                upstreamProvider: null,
                billingBasis: "token_price",
              },
      };
    }
    const credits = calculateCreditCost(
      modelConfig,
      tokens.inputTokens,
      tokens.outputTokens,
      tokens.cachedInputTokens,
      tokens.cacheWriteTokens,
      tokens.imageOutputTokens ?? 0,
      tokens.hourWriteTokens ?? 0,
      tokens.requestStartedAt,
      tokens.promptCountKnown,
    );
    // Gab plan routes (Gab Plus): the flat monthly plan fee is their cost
    // (finance fixedMonthlyCostUsd.gab); a call adds none, like Gab AI Arya.
    const fallbackCostUsd =
      modelConfig.apiProvider === ApiProvider.UNBOTTLED ||
      modelConfig.apiProvider === ApiProvider.GAB_AI
        ? 0
        : tokenCostUsd(modelConfig, tokens);
    return {
      credits,
      upstreamCost:
        modelConfig.apiProvider === ApiProvider.UNBOTTLED
          ? undefined
          : modelConfig.apiProvider === ApiProvider.GAB_AI
            ? {
                ...gabQuota,
                upstreamCostUsd: 0,
                fallbackCostUsd: 0,
                upstreamProvider: null,
                billingBasis: "token_price",
              }
            : !(fallbackCostUsd > 0)
              ? undefined
              : {
                  upstreamCostUsd: 0,
                  fallbackCostUsd,
                  upstreamProvider: null,
                  billingBasis: "token_price",
                },
    };
  }

  /**
   * Credits the finished steps of this turn will be charged (not yet
   * deducted: model usage is billed once at turn end). 0 before any step or
   * recorded receipt.
   */
  static spentCredits(
    ctx: TokenCounters,
    modelConfig: ChatModelOption,
  ): number {
    if (ctx.tokenStepCount === 0 && ctx.upstreamCostSteps === 0) {
      return 0;
    }
    return TokenAccumulator.resolveCharge(ctx, modelConfig, {
      inputTokens: ctx.tokenUncachedInput + ctx.tokenCachedInput,
      outputTokens: ctx.tokenOutput,
      cachedInputTokens: ctx.tokenCachedInput,
      cacheWriteTokens: ctx.tokenCacheWrite,
      imageOutputTokens: ctx.tokenImageOutput,
    }).credits;
  }

  /**
   * Charge for ONE standalone model call outside the turn loop (compacting,
   * /v1, describe-image/video): same actual-cost rules, with throwaway counters.
   */
  static chargeSingleCall(
    modelConfig: UpstreamBilledModel,
    tokens: StepTokens,
    providerMetadata: ProviderMetadata | undefined,
    logger: EndpointLogger,
    streamOutcome?: CostStreamOutcome,
    shownPrice?: ChatModelOption,
  ): TurnCharge {
    const counters = TokenAccumulator.emptyCounters();
    counters.shownPrice = shownPrice;
    TokenAccumulator.recordUpstreamCost(
      counters,
      modelConfig,
      tokens,
      {
        ...readStepUpstreamCost(providerMetadata),
        switchedHost: shownPrice !== undefined,
      },
      logger,
      undefined,
      streamOutcome,
    );
    return TokenAccumulator.resolveCharge(counters, modelConfig, tokens);
  }

  /** Counters of a turn that has not finished a step yet. */
  static emptyCounters(): TokenCounters {
    return {
      tokenUncachedInput: 0,
      tokenCachedInput: 0,
      tokenCacheWrite: 0,
      tokenOutput: 0,
      tokenImageOutput: 0,
      tokenLastInput: 0,
      tokensBilled: false,
      tokenStepCount: 0,
      upstreamCostUsd: 0,
      upstreamFallbackCostUsd: 0,
      upstreamCostSteps: 0,
      upstreamCostMissingSteps: 0,
      upstreamProvider: null,
    };
  }

  /** A copy of the turn's counters as they are now. */
  static snapshot(ctx: TokenCounters): TokenCounters {
    return {
      tokenUncachedInput: ctx.tokenUncachedInput,
      tokenCachedInput: ctx.tokenCachedInput,
      tokenCacheWrite: ctx.tokenCacheWrite,
      tokenOutput: ctx.tokenOutput,
      tokenImageOutput: ctx.tokenImageOutput,
      tokenLastInput: ctx.tokenLastInput,
      tokensBilled: ctx.tokensBilled,
      ...(ctx.gabPaidRefusal
        ? { gabPaidRefusal: { ...ctx.gabPaidRefusal } }
        : {}),
      gabQuotaCredits: ctx.gabQuotaCredits && [...ctx.gabQuotaCredits],
      tokenStepCount: ctx.tokenStepCount,
      upstreamCostUsd: ctx.upstreamCostUsd,
      upstreamFallbackCostUsd: ctx.upstreamFallbackCostUsd,
      upstreamCostSteps: ctx.upstreamCostSteps,
      upstreamCostMissingSteps: ctx.upstreamCostMissingSteps,
      upstreamProvider: ctx.upstreamProvider,
      shownPriceWaivedCredits: ctx.shownPriceWaivedCredits,
      shownPriceCarriedUsd: ctx.shownPriceCarriedUsd,
    };
  }

  /**
   * The counters of the steps that finished after `base`, an earlier
   * snapshot of the same turn: what one route served between two switches.
   */
  static since(ctx: TokenCounters, base: TokenCounters): TokenCounters {
    const gabSteps =
      (ctx.gabPaidRefusal?.steps ?? 0) - (base.gabPaidRefusal?.steps ?? 0);
    return {
      tokenUncachedInput: ctx.tokenUncachedInput - base.tokenUncachedInput,
      tokenCachedInput: ctx.tokenCachedInput - base.tokenCachedInput,
      tokenCacheWrite: ctx.tokenCacheWrite - base.tokenCacheWrite,
      tokenOutput: ctx.tokenOutput - base.tokenOutput,
      tokenImageOutput: ctx.tokenImageOutput - base.tokenImageOutput,
      tokenLastInput: ctx.tokenLastInput,
      tokensBilled: ctx.tokensBilled,
      ...(gabSteps > 0
        ? {
            gabPaidRefusal: {
              usd:
                (ctx.gabPaidRefusal?.usd ?? 0) -
                (base.gabPaidRefusal?.usd ?? 0),
              steps: gabSteps,
            },
          }
        : {}),
      gabQuotaCredits: ctx.gabQuotaCredits?.slice(
        base.gabQuotaCredits?.length ?? 0,
      ),
      tokenStepCount: ctx.tokenStepCount - base.tokenStepCount,
      upstreamCostUsd: ctx.upstreamCostUsd - base.upstreamCostUsd,
      upstreamFallbackCostUsd:
        ctx.upstreamFallbackCostUsd - base.upstreamFallbackCostUsd,
      upstreamCostSteps: ctx.upstreamCostSteps - base.upstreamCostSteps,
      upstreamCostMissingSteps:
        ctx.upstreamCostMissingSteps - base.upstreamCostMissingSteps,
      upstreamProvider: ctx.upstreamProvider,
      shownPriceWaivedCredits:
        (ctx.shownPriceWaivedCredits ?? 0) -
        (base.shownPriceWaivedCredits ?? 0),
      shownPriceCarriedUsd:
        (ctx.shownPriceCarriedUsd ?? 0) - (base.shownPriceCarriedUsd ?? 0),
    };
  }

  /** Billable token totals of a set of counters (finished steps only). */
  static billableTokens(ctx: TokenCounters): BillableTokens {
    return {
      inputTokens: ctx.tokenUncachedInput + ctx.tokenCachedInput,
      outputTokens: ctx.tokenOutput,
      cachedInputTokens: ctx.tokenCachedInput,
      cacheWriteTokens: ctx.tokenCacheWrite,
      imageOutputTokens: ctx.tokenImageOutput,
    };
  }

  /**
   * Billable totals of the steps that already FINISHED, for a turn that ends
   * without complete(): endLoop / approve / wait park-aborts, user stop,
   * client disconnect, superseded, provider error. Those paths used to drop
   * every finished step on the floor (a new thread's first turn ends with
   * rename-thread + endLoop, so it was never billed). null when no step
   * finished or the turn was already billed. Token counts can be all zero for
   * flat-priced requests; resolveCharge still charges them.
   */
  static unbilledCompletedSteps(ctx: TokenCounters): BillableTokens | null {
    if (ctx.tokensBilled) {
      return null;
    }
    if (ctx.tokenStepCount === 0) {
      return null;
    }
    return TokenAccumulator.billableTokens(ctx);
  }
}
