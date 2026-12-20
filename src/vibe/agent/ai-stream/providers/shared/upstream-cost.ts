/**
 * Real upstream cost reported by OpenAI-compatible providers, surfaced as AI
 * SDK provider metadata in OpenRouter's shape: `{ <key>: { usage: { cost } } }`
 * (key = the ApiProvider value). readStepUpstreamCost reads it from there, so
 * chat turns, /v1 and compacting bill real cost x markup for these providers
 * exactly like OpenRouter.
 *
 * - NanoGPT: `x_nanogpt_pricing.costUsd` (or `usage.cost` in USD) on the
 *   response body and on the last stream chunk.
 * - Venice: `cost.usd` on the response body and on the usage-only stream chunk.
 *   Paid in DIEM, `usd` is 0: no cost is reported then (listed-price fallback).
 * - OpenUncensored: `usage.cost` on the response body or final stream chunk.
 *   Older responses may report the charge in `ou.cost_usd`.
 * - AI/ML API: `meta.usage.usd_spent` on the response body (documented in
 *   their chat-completions schema) and on the usage stream chunk (seen live
 *   2026-12-15: 3 in / 1 out tokens of Gemini 3.1 Flash Lite, $0.0000025).
 *
 * Costs must be finite and positive, except for an explicit OpenUncensored
 * `usage.cost` of zero.
 */

import "server-only";

import type { MetadataExtractor } from "@ai-sdk/openai-compatible";
import { z } from "zod";

import { ApiProvider } from "../../../models/models";

const nanoGptCostSchema = z.object({
  x_nanogpt_pricing: z
    .object({
      costUsd: z.number().nullish(),
      currency: z.string().nullish(),
    })
    .nullish(),
  usage: z
    .object({
      cost: z.number().nullish(),
      currency: z.string().nullish(),
      prompt_tokens: z.number().nullish(),
      completion_tokens: z.number().nullish(),
    })
    .nullish(),
});

const nanoGptReceiptIdSchema = z.object({
  nano_gpt_receipt_id: z
    .string()
    .regex(/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/)
    .nullable(),
});

const nanoGptRouteFailoverSchema = z.object({
  nano_gpt_route_failover: z.string().min(1).max(256),
});

/**
 * "<apiProvider>:<providerModel>" of the route a NanoGPT stream failed over
 * to (tool-call-delta-buffer.ts marker), undefined on every other chunk.
 */
export function readNanoGptRouteFailover(
  body: Parameters<MetadataExtractor["extractMetadata"]>[0]["parsedBody"],
): string | undefined {
  if (
    typeof body !== "object" ||
    body === null ||
    !Object.hasOwn(body, "nano_gpt_route_failover")
  ) {
    return undefined;
  }
  return nanoGptRouteFailoverSchema.safeParse(body).data
    ?.nano_gpt_route_failover;
}

export function readNanoGptStreamReceiptId(
  body: Parameters<MetadataExtractor["extractMetadata"]>[0]["parsedBody"],
): string | null | undefined {
  if (
    typeof body !== "object" ||
    body === null ||
    !Object.hasOwn(body, "nano_gpt_receipt_id")
  ) {
    return undefined;
  }
  const parsed = nanoGptReceiptIdSchema.safeParse(body);
  return parsed.success ? parsed.data.nano_gpt_receipt_id : undefined;
}

/**
 * What a NanoGPT response reported when no positive USD cost arrived: whether
 * a usage / pricing object was seen, the raw cost values (0, negative, other
 * currency) and the token counts it reported, so a "cost missing" row tells
 * a zero-cost answer, a non-USD cost and an absent field apart.
 */
interface NanoGptCostChunkEvidence {
  costUsd: number | null;
  sawUsage: boolean;
  sawPricing: boolean;
  rawPricingCost: number | null;
  rawUsageCost: number | null;
  currency: string | null;
  promptTokens: number | null;
  completionTokens: number | null;
}

const veniceCostSchema = z.object({
  cost: z.object({ usd: z.number().nullish() }).nullish(),
});

const openUncensoredRequestId = z
  .string()
  .regex(/^[a-z0-9_.:-]{1,128}$/i)
  .optional()
  .catch(undefined);
const openUncensoredReceiptSchema = z.object({
  request_id: openUncensoredRequestId,
  error: z
    .object({ request_id: openUncensoredRequestId })
    .optional()
    .catch(undefined),
  usage: z
    .object({
      cost: z.number().nonnegative(),
    })
    .nullish()
    .catch(undefined),
  ou: z
    .object({
      request_id: openUncensoredRequestId,
      cost_usd: z.number().nullish().catch(undefined),
      provider: z
        .string()
        .regex(/^[a-z0-9_.-]{1,64}$/i)
        .optional()
        .catch(undefined),
    })
    .nullish()
    .catch(undefined),
});

const uncensoredAiCostSchema = z.object({
  usage: z
    .object({
      cost: z.number().nullish(),
      currency: z.string().nullish(),
    })
    .nullish(),
  cost: z
    .union([z.number(), z.object({ usd: z.number().nullish() })])
    .nullish(),
});

const aimlApiCostSchema = z.object({
  meta: z
    .object({
      usage: z
        .object({ usd_spent: z.number().nullish() })
        .nullish()
        .catch(undefined),
    })
    .nullish()
    .catch(undefined),
});

function positiveCost(value: number | null | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : null;
}

function isUsd(currency: string | null | undefined): boolean {
  return (
    currency === undefined ||
    currency === null ||
    currency.toUpperCase() === "USD"
  );
}

/** USD a NanoGPT response (body or stream chunk) reports, null when none. */
export function readNanoGptCostUsd(
  body: Parameters<MetadataExtractor["extractMetadata"]>[0]["parsedBody"],
): number | null {
  return readNanoGptCostChunk(body).costUsd;
}

function readNanoGptCostChunk(
  body: Parameters<MetadataExtractor["extractMetadata"]>[0]["parsedBody"],
): NanoGptCostChunkEvidence {
  const parsed = nanoGptCostSchema.safeParse(body);
  if (!parsed.success) {
    return {
      costUsd: null,
      sawUsage: false,
      sawPricing: false,
      rawPricingCost: null,
      rawUsageCost: null,
      currency: null,
      promptTokens: null,
      completionTokens: null,
    };
  }
  const pricing = parsed.data.x_nanogpt_pricing;
  const fromPricing = isUsd(pricing?.currency)
    ? positiveCost(pricing?.costUsd)
    : null;
  const usage = parsed.data.usage;
  return {
    costUsd:
      fromPricing ??
      (isUsd(usage?.currency) ? positiveCost(usage?.cost) : null),
    sawUsage: usage !== null && usage !== undefined,
    sawPricing: pricing !== null && pricing !== undefined,
    rawPricingCost: pricing?.costUsd ?? null,
    rawUsageCost: usage?.cost ?? null,
    currency: pricing?.currency ?? usage?.currency ?? null,
    promptTokens: usage?.prompt_tokens ?? null,
    completionTokens: usage?.completion_tokens ?? null,
  };
}

/** USD a Venice response (body or stream chunk) reports, null when none. */
export function readVeniceCostUsd(
  body: Parameters<MetadataExtractor["extractMetadata"]>[0]["parsedBody"],
): number | null {
  const parsed = veniceCostSchema.safeParse(body);
  return parsed.success ? positiveCost(parsed.data.cost?.usd) : null;
}

/** USD an OpenUncensored response or stream chunk reports, null when none. */
export function readOpenUncensoredCostUsd(
  body: Parameters<MetadataExtractor["extractMetadata"]>[0]["parsedBody"],
): number | null {
  return readOpenUncensoredReceipt(body).cost;
}

/** Retain the serving provider and receipt ID even without a reported charge. */
export function readOpenUncensoredReceipt(
  body: Parameters<MetadataExtractor["extractMetadata"]>[0]["parsedBody"],
): {
  cost: number | null;
  host: string | undefined;
  requestId: string | undefined;
} {
  const parsed = openUncensoredReceiptSchema.safeParse(body);
  if (!parsed.success) {
    return { cost: null, host: undefined, requestId: undefined };
  }
  const { usage, ou, request_id: requestId, error } = parsed.data;
  return {
    cost: usage?.cost ?? positiveCost(ou?.cost_usd),
    host: ou?.provider,
    requestId: ou?.request_id ?? requestId ?? error?.request_id,
  };
}

/** USD an Uncensored.ai response or stream chunk reports, null when none. */
export function readUncensoredAiCostUsd(
  body: Parameters<MetadataExtractor["extractMetadata"]>[0]["parsedBody"],
): number | null {
  const parsed = uncensoredAiCostSchema.safeParse(body);
  if (!parsed.success) {
    return null;
  }
  const usageCost = isUsd(parsed.data.usage?.currency)
    ? positiveCost(parsed.data.usage?.cost)
    : null;
  if (usageCost !== null) {
    return usageCost;
  }
  const direct = parsed.data.cost;
  if (typeof direct === "number") {
    return positiveCost(direct);
  }
  return positiveCost(direct?.usd);
}

/** USD an AI/ML API response or stream chunk reports, null when none. */
export function readAimlApiCostUsd(
  body: Parameters<MetadataExtractor["extractMetadata"]>[0]["parsedBody"],
): number | null {
  const parsed = aimlApiCostSchema.safeParse(body);
  return parsed.success
    ? positiveCost(parsed.data.meta?.usage?.usd_spent)
    : null;
}

/**
 * AI/ML API metadata extractor for the OpenAI-compatible chat model: the
 * real charge of the call (`meta.usage.usd_spent`), from the response body or
 * the last stream chunk carrying it. None reported = listed token price.
 */
function costExtractor(
  provider: ApiProvider.AIMLAPI | ApiProvider.VENICE_AI,
  readCost: typeof readAimlApiCostUsd,
): MetadataExtractor {
  return {
    extractMetadata: ({ parsedBody }) =>
      Promise.resolve(upstreamCostMetadata(provider, readCost(parsedBody))),
    createStreamExtractor: () => {
      let costUsd: number | null = null;
      return {
        processChunk: (parsedChunk): void => {
          costUsd = readCost(parsedChunk) ?? costUsd;
        },
        buildMetadata: () => upstreamCostMetadata(provider, costUsd),
      };
    },
  };
}

export const aimlApiCostExtractor = costExtractor(
  ApiProvider.AIMLAPI,
  readAimlApiCostUsd,
);
export const veniceCostExtractor = costExtractor(
  ApiProvider.VENICE_AI,
  readVeniceCostUsd,
);

/** Provider metadata carrying a real upstream cost (undefined when none). */
export function upstreamCostMetadata(
  provider:
    | ApiProvider.NANO_GPT
    | ApiProvider.VENICE_AI
    | ApiProvider.UNCENSORED_AI
    | ApiProvider.AIMLAPI,
  costUsd: number | null,
): { [key: string]: { usage: { cost: number } } } | undefined {
  return costUsd === null
    ? undefined
    : { [provider]: { usage: { cost: costUsd } } };
}

/**
 * NanoGPT metadata extractor for the OpenAI-compatible chat model: the cost
 * of the call, from the response body or the last stream chunk carrying it.
 */
export const nanoGptCostExtractor: MetadataExtractor = {
  extractMetadata: ({ parsedBody }) => {
    const { costUsd, currency, ...evidence } = readNanoGptCostChunk(parsedBody);
    return Promise.resolve(
      upstreamCostMetadata(ApiProvider.NANO_GPT, costUsd) ?? {
        [ApiProvider.NANO_GPT]: {
          missingCostEvidence: {
            ...evidence,
            responseMode: "body",
            currency:
              currency === null ? null : isUsd(currency) ? "USD" : "non-USD",
          },
        },
      },
    );
  },
  createStreamExtractor: () => {
    let costUsd: number | null = null;
    let requestId: string | null | undefined;
    let sawUsage = false;
    let sawPricing = false;
    let rawPricingCost: number | null = null;
    let rawUsageCost: number | null = null;
    let currency: string | null = null;
    let promptTokens: number | null = null;
    let completionTokens: number | null = null;
    let chunkCount = 0;
    let routeFailover: string | null = null;
    return {
      processChunk: (parsedChunk): void => {
        if (routeFailover !== null) {
          // The next route's chunks: its request is settled as its own
          // charge row (route-failover.ts), never as this NanoGPT call.
          return;
        }
        const failoverRoute = readNanoGptRouteFailover(parsedChunk);
        if (failoverRoute !== undefined) {
          routeFailover = failoverRoute;
          return;
        }
        const receiptId = readNanoGptStreamReceiptId(parsedChunk);
        if (receiptId !== undefined) {
          requestId = receiptId;
          costUsd = null;
          sawUsage = false;
          sawPricing = false;
          rawPricingCost = null;
          rawUsageCost = null;
          currency = null;
          promptTokens = null;
          completionTokens = null;
          chunkCount = 0;
          // The buffer emits a standalone announcement with only these two
          // fields. A receipt alongside provider data still carries evidence.
          if (
            typeof parsedChunk === "object" &&
            parsedChunk !== null &&
            Object.keys(parsedChunk).length === 2 &&
            "choices" in parsedChunk &&
            Array.isArray(parsedChunk.choices) &&
            parsedChunk.choices.length === 0
          ) {
            return;
          }
        }
        chunkCount += 1;
        const evidence = readNanoGptCostChunk(parsedChunk);
        costUsd = evidence.costUsd ?? costUsd;
        sawUsage ||= evidence.sawUsage;
        sawPricing ||= evidence.sawPricing;
        rawPricingCost = evidence.rawPricingCost ?? rawPricingCost;
        rawUsageCost = evidence.rawUsageCost ?? rawUsageCost;
        currency = evidence.currency ?? currency;
        promptTokens = evidence.promptTokens ?? promptTokens;
        completionTokens = evidence.completionTokens ?? completionTokens;
      },
      buildMetadata: () => {
        return {
          [ApiProvider.NANO_GPT]: {
            ...(requestId !== undefined ? { requestId } : {}),
            ...(routeFailover !== null ? { routeFailover } : {}),
            ...(costUsd !== null
              ? { usage: { cost: costUsd } }
              : {
                  missingCostEvidence: {
                    sawUsage,
                    sawPricing,
                    rawPricingCost,
                    rawUsageCost,
                    currency,
                    promptTokens,
                    completionTokens,
                    chunkCount,
                  },
                }),
          },
        };
      },
    };
  },
};
