/**
 * Embedding billing: real upstream cost x OpenRouter funding x
 * (1 + OPENROUTER_MARKUP_PERCENTAGE),
 * kept at ledger precision (6 decimals), instead of a flat 0.01 credit per call.
 *
 * - embeddingCreditsForCost: markup, ledger precision, zero/invalid cost
 * - embedTextWithCost: sums OpenRouter's `usage.cost` across chunk requests,
 *   falls back to the listed bge-m3 price when a response carries no cost
 *   (mocked fetch, no network)
 */

import { describe, expect, it } from "vitest";

import {
  CREDIT_VALUE_USD,
  OPENROUTER_MARKUP_PERCENTAGE,
} from "@/products/constants";

import { ApiProvider, getProviderFundingFactor } from "../../models/models";
import { EMBEDDING_CHUNK_TOKEN_BUDGET } from "./chunking";
import {
  EMBEDDING_DIMENSIONS,
  EMBEDDING_USD_PER_MILLION_TOKENS,
  embeddingCreditsForCost,
  embeddingUpstreamCost,
  embedTextWithCost,
} from "./service";

/** Embeddings run on OpenRouter: its funding factor and markup. */
const FUNDED_MARKUP =
  getProviderFundingFactor(ApiProvider.OPENROUTER) *
  (1 + OPENROUTER_MARKUP_PERCENTAGE);

/** What the ledger books for an upstream cost: six decimals. */
function ledgerCredits(costUsd: number): number {
  return Number(((costUsd / CREDIT_VALUE_USD) * FUNDED_MARKUP).toFixed(6));
}

function mockFetch(
  usage: { prompt_tokens?: number; cost?: number } | undefined,
): { fetchImpl: typeof globalThis.fetch; calls: () => number } {
  let count = 0;
  const handler = async (): Promise<Response> => {
    count += 1;
    return Response.json({
      data: [
        {
          embedding: Array.from({ length: EMBEDDING_DIMENSIONS }, (_, i) =>
            i === count % EMBEDDING_DIMENSIONS ? 1 : 0,
          ),
          index: 0,
        },
      ],
      usage,
    });
  };
  return {
    fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
    calls: () => count,
  };
}

describe("embeddingCreditsForCost", () => {
  it("bills nothing for zero or invalid cost", () => {
    expect(embeddingCreditsForCost(0)).toBe(0);
    expect(embeddingCreditsForCost(-1)).toBe(0);
    expect(embeddingCreditsForCost(Number.NaN)).toBe(0);
    expect(embeddingCreditsForCost(Number.POSITIVE_INFINITY)).toBe(0);
  });

  it("bills a tiny real cost as what it is, not as a 0.01-credit step", () => {
    // 161 tokens of bge-m3, as OpenRouter reported it.
    const billed = embeddingCreditsForCost(1.61e-6);
    expect(billed).toBe(ledgerCredits(1.61e-6));
    expect(billed).toBeGreaterThan(0);
    expect(billed).toBeLessThan(0.01);
  });

  it("applies the OpenRouter markup on larger costs", () => {
    const costUsd = 0.0013; // ~130k tokens: a long multi-chunk document
    expect(embeddingCreditsForCost(costUsd)).toBe(ledgerCredits(costUsd));
  });

  it("keeps an exact amount free of float noise", () => {
    // 0.03 credits after markup exactly
    const costUsd = (0.03 * CREDIT_VALUE_USD) / FUNDED_MARKUP;
    expect(embeddingCreditsForCost(costUsd)).toBe(0.03);
  });
});

describe("embedTextWithCost", () => {
  it("returns the provider-reported cost", async () => {
    const { fetchImpl } = mockFetch({ prompt_tokens: 161, cost: 1.61e-6 });
    const result = await embedTextWithCost("key", "a short note", fetchImpl);
    expect(result?.costUsd).toBeCloseTo(1.61e-6, 12);
    expect(result?.reportedCostUsd).toBeCloseTo(1.61e-6, 12);
    expect(result?.fallbackCostUsd).toBe(0);
    expect(result?.embedding.length).toBe(EMBEDDING_DIMENSIONS);
    expect(result ? embeddingUpstreamCost(result) : undefined).toEqual({
      upstreamCostUsd: result?.reportedCostUsd,
      fallbackCostUsd: 0,
      upstreamProvider: null,
      billingBasis: "upstream_cost",
    });
  });

  it("sums the cost of every chunk request", async () => {
    const { fetchImpl, calls } = mockFetch({ cost: 2e-6 });
    // Well over one chunk budget of plain ASCII
    const text = "word ".repeat(EMBEDDING_CHUNK_TOKEN_BUDGET * 3);
    const result = await embedTextWithCost("key", text, fetchImpl);
    expect(calls()).toBeGreaterThan(1);
    expect(result?.costUsd).toBeCloseTo(2e-6 * calls(), 12);
    expect(result?.reportedCostUsd).toBeCloseTo(2e-6 * calls(), 12);
    expect(result?.fallbackCostUsd).toBe(0);
  });

  it("falls back to the listed price when no cost is reported", async () => {
    const { fetchImpl } = mockFetch({ prompt_tokens: 1000 });
    const result = await embedTextWithCost("key", "a short note", fetchImpl);
    const expected = (1000 * EMBEDDING_USD_PER_MILLION_TOKENS) / 1_000_000;
    expect(result?.costUsd).toBeCloseTo(expected, 12);
    expect(result?.reportedCostUsd).toBe(0);
    expect(result?.fallbackCostUsd).toBeCloseTo(expected, 12);
    expect(embeddingCreditsForCost(result?.costUsd ?? 0)).toBe(
      ledgerCredits(expected),
    );
    expect(result ? embeddingUpstreamCost(result) : undefined).toEqual({
      upstreamCostUsd: 0,
      fallbackCostUsd: expected,
      upstreamProvider: null,
      billingBasis: "token_price",
    });
  });

  it("records mixed billingBasis when some chunks report cost and others fall back", () => {
    expect(
      embeddingUpstreamCost({
        reportedCostUsd: 0.0002,
        fallbackCostUsd: 0.0001,
      }),
    ).toEqual({
      upstreamCostUsd: 0.0002,
      fallbackCostUsd: 0.0001,
      upstreamProvider: null,
      billingBasis: "mixed",
    });
    expect(
      embeddingUpstreamCost({ reportedCostUsd: 0, fallbackCostUsd: 0 }),
    ).toBeUndefined();
  });

  it("never reports zero cost for a successful call", async () => {
    const { fetchImpl } = mockFetch(undefined);
    const result = await embedTextWithCost("key", "a short note", fetchImpl);
    expect(result?.costUsd).toBeGreaterThan(0);
    expect(result?.fallbackCostUsd).toBeGreaterThan(0);
  });
});
