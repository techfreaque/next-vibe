import { describe, expect, it } from "bun:test";
import {
  CREDIT_VALUE_USD,
  OPENROUTER_MARKUP_PERCENTAGE,
  STANDARD_MARKUP_PERCENTAGE,
} from "@/products/constants";
import { ProductIds, productsRepository } from "@/products/repository-client";
import { chatModelOptionsPool } from "next-vibe/agent/ai-stream/models";
import { ChatModelId } from "next-vibe/agent/ai-stream/models-definitions";
import {
  ApiProvider,
  calculateCreditCost,
  estimateTurnCredits,
  getProviderFundingFactor,
  getProviderSettlementFactor,
  listedTokenRateToCredits,
  upstreamCostToCredits,
} from "next-vibe/agent/models/models";

import { chatTokenPricing } from "./chat-pricing";

/**
 * Credits per $1 of list price at the standard markup, from the constants the
 * price ramp rewrites. NanoGPT and OpenUncensored carry no funding fee.
 */
const STANDARD_CREDITS_PER_USD =
  (1 + STANDARD_MARKUP_PERCENTAGE) / CREDIT_VALUE_USD;

describe("fee-adjusted chat rates", () => {
  it("redeems a USD credit pack at the same per-token price that v1 publishes and bills", () => {
    const pack = productsRepository.getProduct(ProductIds.CREDIT_PACK, "en-US", "one_time");
    const option = { apiProvider: ApiProvider.NANO_GPT, inputTokenCost: 1, outputTokenCost: 2 };
    const rate = chatTokenPricing(option, null).input_credits_per_million_tokens;
    expect(pack.price / pack.credits).toBe(CREDIT_VALUE_USD);
    expect((rate ?? 0) * (pack.price / pack.credits)).toBeCloseTo(
      1 + STANDARD_MARKUP_PERCENTAGE,
      8,
    );
    expect(calculateCreditCost(option, 1_000_000, 0)).toBe(
      Number(STANDARD_CREDITS_PER_USD.toFixed(6)),
    );
  });

  it("quotes the cost of funding OpenRouter in each tier", () => {
    const option = {
      apiProvider: ApiProvider.OPENROUTER,
      inputTokenCost: 1,
      cacheReadTokenCost: 0.1,
      outputTokenCost: 2,
      pricingTiers: [{ minPromptTokens: 1_000_000, inputTokenCost: 2 }],
    };
    // Funding fee x the OpenRouter markup (which carries the failed-attempt
    // buffer), per $1 of list price, in credits.
    const perUsd =
      (getProviderFundingFactor(ApiProvider.OPENROUTER) *
        (1 + OPENROUTER_MARKUP_PERCENTAGE)) /
      CREDIT_VALUE_USD;
    const pricing = chatTokenPricing(option, null);
    expect(pricing.input_credits_per_million_tokens).toBeCloseTo(perUsd, 6);
    expect(pricing.cache_read_credits_per_million_tokens).toBeCloseTo(
      perUsd * 0.1,
      6,
    );
    expect(pricing.tiers?.[0]?.input_credits_per_million_tokens).toBeCloseTo(
      perUsd * 2,
      6,
    );
    expect(calculateCreditCost(option, 1_000_000, 0)).toBe(
      Number((perUsd * 2).toFixed(6)),
    );
    expect(upstreamCostToCredits(1, option.apiProvider)).toBe(
      Number(perUsd.toFixed(6)),
    );
  });

  it("lists OpenUncensored at the reported cost and keeps its settlement factor for holds", () => {
    const option = {
      apiProvider: ApiProvider.OPENUNCENSORED,
      inputTokenCost: 1,
      outputTokenCost: 2,
    };
    const settlement = getProviderSettlementFactor(ApiProvider.OPENUNCENSORED);
    expect(settlement).toBeGreaterThan(1);
    const pricing = chatTokenPricing(option, null);
    expect(pricing.input_credits_per_million_tokens).toBeCloseTo(
      STANDARD_CREDITS_PER_USD,
      6,
    );
    expect(estimateTurnCredits(option, 1_000_000, 0)).toBe(
      Number(STANDARD_CREDITS_PER_USD.toFixed(6)),
    );
    expect(calculateCreditCost(option, 1_000_000, 0)).toBe(
      Number((STANDARD_CREDITS_PER_USD * settlement).toFixed(6)),
    );
    // A reported provider charge is already settled: no factor on top.
    expect(upstreamCostToCredits(1, option.apiProvider)).toBe(
      Number(STANDARD_CREDITS_PER_USD.toFixed(6)),
    );
  });

  it("publishes the tariff of each serving route", () => {
    const glm = chatModelOptionsPool.filter((o) => o.id === ChatModelId.GLM_5_3_UNCENSORED);
    const servedFirst = glm.find((o) => o.apiProvider === ApiProvider.OPENUNCENSORED);
    const nano = glm.find((o) => o.apiProvider === ApiProvider.NANO_GPT);
    expect(servedFirst).toBeDefined();
    expect(nano).toBeDefined();
    if (servedFirst && nano) {
      expect(chatTokenPricing(servedFirst, null)).not.toEqual(chatTokenPricing(nano, null));
      expect(chatTokenPricing(servedFirst, null).input_credits_per_million_tokens).toBe(
        listedTokenRateToCredits(servedFirst.inputTokenCost ?? 0, servedFirst),
      );
    }
  });
});
