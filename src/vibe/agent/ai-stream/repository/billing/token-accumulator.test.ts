import { toLedgerCredits } from "@/credits/precision";
import type { ProviderMetadata } from "ai";
import { describe, expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  CREDIT_VALUE_USD,
  OPENROUTER_MARKUP_PERCENTAGE,
  STANDARD_MARKUP_PERCENTAGE,
} from "@/products/constants";

import {
  ApiProvider,
  calculateCreditCost,
  calculateTokenCostUsd,
  DEFAULT_ESTIMATED_IMAGE_OUTPUT_TOKENS,
  estimateTurnCredits,
  getEstimatedImageOutputTokens,
  getModelPrice,
  getProviderFundingFactor,
  isModelOptionTokenBased,
  resolveMediaCharge,
  roundMediaCost,
  upstreamCostToCredits,
} from "../../../models/models";
import {
  ChatModelId,
  type ChatModelOption,
  chatModelOptionsPool,
  getChatModelById,
} from "../../models";
import { cutOffPrompt } from "../loop/cut-off-prompt";
import {
  chargeCutOffStep,
  estimateCutOffStepCost,
  producedImageFile,
  readCacheUsage,
  readImageOutputTokens,
  readStepUpstreamCost,
  TokenAccumulator,
  type TokenCounters,
} from "./token-accumulator";

/** A token-priced option with round prices: $2/M in, $10/M out, $0.10/M cache read. */
function pricedModel(maxInputTokenCost?: number): ChatModelOption {
  return {
    ...getChatModelById(ChatModelId.KIMI_K3),
    apiProvider: ApiProvider.OPENROUTER,
    creditCost: calculateCreditCost,
    inputTokenCost: 2,
    maxInputTokenCost,
    outputTokenCost: 10,
    cacheReadTokenCost: 0.1,
    cacheWriteTokenCost: undefined,
  };
}

function freshCounters(): TokenCounters {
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

/** Same prices, served by a provider that returns no reliable real cost. */
function unreportedCostModel(): ChatModelOption {
  return { ...pricedModel(), apiProvider: ApiProvider.UNBOTTLED };
}

/** Same prices, served by NanoGPT / Venice (real cost via provider metadata). */
function costReportingModel(
  apiProvider: ApiProvider.NANO_GPT | ApiProvider.VENICE_AI,
): ChatModelOption {
  return { ...pricedModel(), apiProvider };
}

const logger = createEndpointLogger(false, defaultLocale);

/** OpenRouter step metadata as the provider package exposes it. */
function openRouterMeta(
  cost: number,
  provider = "Parasail",
): {
  openrouter: { provider: string; usage: { cost: number } };
} {
  return { openrouter: { provider, usage: { cost } } };
}

/**
 * Credits for a turn in USD terms: 1 credit = $0.01, funded markup, at ledger precision.
 * Defaults to OpenRouter (1.134 funding, OPENROUTER_MARKUP_PERCENTAGE: Max
 * 2026-12-13 "OR markup 32%", commit 2352ee743a); pass funding 1 for the
 * standard-markup providers.
 */
function expectedCredits(usd: number, funding = 1.134): number {
  const markup =
    funding === 1.134
      ? OPENROUTER_MARKUP_PERCENTAGE
      : STANDARD_MARKUP_PERCENTAGE;
  return toLedgerCredits((usd / CREDIT_VALUE_USD) * funding * (1 + markup));
}

/**
 * Credits for a real upstream (or flat per-request) USD charge at the live
 * markup: provider funding factor, OpenRouter or standard markup, at ledger
 * precision. No provider = funding 1 and the standard markup.
 */
function expectedReceiptCredits(
  usd: number,
  apiProvider?: ApiProvider,
): number {
  const markup =
    apiProvider === ApiProvider.OPENROUTER
      ? OPENROUTER_MARKUP_PERCENTAGE
      : STANDARD_MARKUP_PERCENTAGE;
  const credits =
    (usd / CREDIT_VALUE_USD) *
    getProviderFundingFactor(apiProvider) *
    (1 + markup);
  return toLedgerCredits(credits);
}

/** Flat per-request fee of a fixed-price chat model (0 for token-priced). */
function flatFee(model: ChatModelOption): number {
  return typeof model.creditCost === "number"
    ? expectedReceiptCredits(model.creditCost * CREDIT_VALUE_USD, model.apiProvider)
    : 0;
}

/** Three tool-loop steps: each re-sends the growing prompt, mostly cache hits. */
const FIRST_STEP = {
  inputTokens: 20_000,
  outputTokens: 300,
  cachedInputTokens: 0,
  cacheWriteTokens: 0,
};
const STEPS = [
  FIRST_STEP,
  {
    inputTokens: 22_000,
    outputTokens: 300,
    cachedInputTokens: 20_000,
    cacheWriteTokens: 0,
  },
  {
    inputTokens: 24_000,
    outputTokens: 800,
    cachedInputTokens: 22_000,
    cacheWriteTokens: 0,
  },
];
// uncached: 20000 + 2000 + 2000 = 24000; cached: 42000; output: 1400
const STEPS_USD = (24_000 * 2 + 42_000 * 0.1 + 1_400 * 10) / 1_000_000;

const PROMPT = {
  charge: { inputTokens: 1_000, cachedInputTokens: 0 },
  cost: { inputTokens: 1_000, cachedInputTokens: 0 },
};

describe("calculateCreditCost cache handling", () => {
  it("bills uncached input at the input rate and cache hits at the cache rate", () => {
    // 10k input of which 8k cached, 1k output
    const usd = (2_000 * 2 + 8_000 * 0.1 + 1_000 * 10) / 1_000_000;
    expect(calculateCreditCost(pricedModel(), 10_000, 1_000, 8_000)).toBe(
      expectedCredits(usd),
    );
  });

  it("keeps a listed-rate debit below a hundredth of a credit", () => {
    const charge = calculateCreditCost(pricedModel(), 1, 0);
    expect(charge).toBe(expectedCredits(2 / 1_000_000));
    expect(charge).toBeGreaterThan(0);
    expect(charge).toBeLessThan(0.01);
  });

  it("never bills below zero when cached exceeds the passed input", () => {
    // The old finalize call passed the already-uncached count: 2k "input"
    // with 42k cached went to -40k uncached tokens => negative credits.
    expect(
      calculateCreditCost(pricedModel(), 2_000, 100, 42_000),
    ).toBeGreaterThan(0);
  });
});

describe("TokenAccumulator multi-step billing", () => {
  it("charges one flat fee for every completed request, even without token usage", () => {
    const model = getChatModelById(ChatModelId.UNCENSORED_LM_V1_2);
    const fee = flatFee(model);
    expect(fee).toBeGreaterThan(0);
    const ctx = freshCounters();
    const step = {
      inputTokens: 0,
      outputTokens: 0,
      cachedInputTokens: 0,
      cacheWriteTokens: 0,
    };

    expect(TokenAccumulator.spentCredits(ctx, model)).toBe(0);
    for (const requests of [1, 2, 3]) {
      TokenAccumulator.accumulate(ctx, step);
      expect(TokenAccumulator.spentCredits(ctx, model)).toBeCloseTo(requests * fee, 9);
    }
    const completed = TokenAccumulator.unbilledCompletedSteps(ctx);
    expect(completed).not.toBeNull();
    if (completed) {
      expect(TokenAccumulator.resolveCharge(ctx, model, completed).credits).toBeCloseTo(
        3 * fee,
        9,
      );
    }
    expect(
      TokenAccumulator.chargeSingleCall(model, step, undefined, logger).credits,
    ).toBe(fee);
  });

  it("finalize + full-input call bills every step exactly once", () => {
    const ctx = freshCounters();
    for (const step of STEPS) {
      TokenAccumulator.accumulate(ctx, step);
    }
    const final = TokenAccumulator.finalize(
      ctx,
      {
        inputTokens: 0,
        outputTokens: 0,
        cachedInputTokens: 0,
        imageOutputTokens: 0,
      },
      0,
    );
    expect(final.uncachedInputTokens).toBe(24_000);
    expect(final.cachedInputTokens).toBe(42_000);
    expect(final.outputTokens).toBe(1_400);

    // The way complete() now calls it: full input = uncached + cached.
    const billed = calculateCreditCost(
      pricedModel(),
      final.uncachedInputTokens + final.cachedInputTokens,
      final.outputTokens,
      final.cachedInputTokens,
      final.cacheWriteTokens,
    );
    expect(billed).toBe(expectedCredits(STEPS_USD));

    // The old call (uncached passed as the full input) under-billed by the
    // whole cached volume at the input rate.
    const oldCall = calculateCreditCost(
      pricedModel(),
      final.uncachedInputTokens,
      final.outputTokens,
      final.cachedInputTokens,
      final.cacheWriteTokens,
    );
    expect(oldCall).toBeLessThan(billed);
  });

  it("unbilledCompletedSteps returns the finished steps of an early-ended turn", () => {
    const ctx = freshCounters();
    for (const step of STEPS) {
      TokenAccumulator.accumulate(ctx, step);
    }
    const steps = TokenAccumulator.unbilledCompletedSteps(ctx);
    expect(steps).toEqual({
      inputTokens: 66_000,
      outputTokens: 1_400,
      cachedInputTokens: 42_000,
      cacheWriteTokens: 0,
      imageOutputTokens: 0,
    });
    if (!steps) {
      return;
    }
    expect(
      calculateCreditCost(
        pricedModel(),
        steps.inputTokens,
        steps.outputTokens,
        steps.cachedInputTokens,
        steps.cacheWriteTokens,
      ),
    ).toBe(expectedCredits(STEPS_USD));
  });

  it("unbilledCompletedSteps is null once the turn was billed", () => {
    const ctx = freshCounters();
    TokenAccumulator.accumulate(ctx, FIRST_STEP);
    ctx.tokensBilled = true;
    expect(TokenAccumulator.unbilledCompletedSteps(ctx)).toBeNull();
  });

  it("unbilledCompletedSteps keeps a finished step with empty usage (per-message models)", () => {
    const ctx = freshCounters();
    TokenAccumulator.accumulate(ctx, {
      inputTokens: 0,
      outputTokens: 0,
      cachedInputTokens: 0,
      cacheWriteTokens: 0,
    });
    expect(TokenAccumulator.unbilledCompletedSteps(ctx)).toEqual({
      inputTokens: 0,
      outputTokens: 0,
      cachedInputTokens: 0,
      cacheWriteTokens: 0,
      imageOutputTokens: 0,
    });
  });

  it("unbilledCompletedSteps is null when no step finished", () => {
    expect(TokenAccumulator.unbilledCompletedSteps(freshCounters())).toBeNull();
  });
});

describe("GPT-6.2 Sol long-context fallback pricing", () => {
  it("switches the entire step to the higher tariff at 272,000 input tokens", () => {
    const model = getChatModelById(ChatModelId.GPT_6_2_SOL);
    expect(calculateTokenCostUsd(model, 271999, 100, 1000, 100)).toBeCloseTo(
      (270899 * 2 + 1000 * 0.1 + 100 * 2.5 + 100 * 10) / 1_000_000, 12,
    );
    expect(calculateTokenCostUsd(model, 272000, 100, 1000, 100)).toBeCloseTo(
      (270900 * 4 + 1000 * 0.2 + 100 * 5 + 100 * 15) / 1_000_000, 12,
    );
  });
});

describe("provider cache accounting", () => {
  it("keeps disjoint read, write and ordinary input counts", () => {
    for (const raw of [
      { prompt_tokens_details: { cached_tokens: 300, cache_write_tokens: 200 } },
      { cache_read_input_tokens: 300, cache_creation_input_tokens: 200 },
    ]) {
      expect(readCacheUsage({ raw })).toMatchObject({ cachedInputTokens: 300, cacheWriteTokens: 200 });
    }
    for (const raw of [
      { prompt_tokens_details: { cached_tokens: 300 } },
      { prompt_cache_hit_tokens: 300, prompt_cache_miss_tokens: 700 },
      { cachedContentTokenCount: 300 },
    ]) {
      expect(readCacheUsage({ raw, inputTokenDetails: { cacheReadTokens: 0 } })).toMatchObject({ cachedInputTokens: 300, cacheWriteTokens: 0 });
    }
    const model = { ...pricedModel(), cacheWriteTokenCost: 2.5 };
    expect(calculateTokenCostUsd(model, 1000, 0, 300, 200)).toBeCloseTo((500 * 2 + 300 * 0.1 + 200 * 2.5) / 1e6, 12);
    expect(calculateTokenCostUsd({ ...model, cacheReadTokenCost: 0, cacheWriteTokenCost: 0 }, 1000, 0, 300, 700)).toBe(0);
    expect(calculateTokenCostUsd(pricedModel(), 1000, 0, 300, 200)).toBeCloseTo((700 * 2 + 300 * 0.1) / 1e6, 12);
  });

  it("uses the reported duration split and the requested duration when only total writes arrive", () => {
    expect(readCacheUsage({raw: {cache_creation_input_tokens: 200, cache_creation: {ephemeral_1h_input_tokens: 75}}}, undefined, true).hourWriteTokens).toBe(75);
    expect(readCacheUsage({inputTokenDetails: {cacheWriteTokens: 200}}, undefined, true).hourWriteTokens).toBe(200);
    expect(calculateTokenCostUsd({ ...pricedModel(), cacheWriteTokenCost: 2.5 }, 200, 0, 0, 200, 0, 75)).toBeCloseTo((125 * 2.5 + 75 * 4) / 1e6, 12);
  });

  it("uses the provider cost floor and applies a cache discount only once", () => {
    expect(readStepUpstreamCost({openrouter: {usage: {cost: 0.03, cache_discount: 0.1, costDetails: {upstreamInferenceCost: 0.04}}}}).costUsd).toBe(0.04);
    expect(readStepUpstreamCost({openrouter: {usage: {cost: 0.03, cache_discount: 0.1}}}).costUsd).toBe(0.03);
  });
});

describe("upstreamCostToCredits", () => {
  it("applies markup at ledger precision without a minimum charge", () => {
    expect(upstreamCostToCredits(0.01)).toBe(expectedReceiptCredits(0.01));
    expect(upstreamCostToCredits(0.0123)).toBe(expectedReceiptCredits(0.0123));
    expect(upstreamCostToCredits(0.000001)).toBe(expectedReceiptCredits(0.000001));
    expect(upstreamCostToCredits(0.00000000001)).toBe(0);
    expect(upstreamCostToCredits(1)).toBe(expectedReceiptCredits(1));
  });

  it("charges nothing for zero or invalid cost", () => {
    expect(upstreamCostToCredits(0)).toBe(0);
    expect(upstreamCostToCredits(-1)).toBe(0);
    expect(upstreamCostToCredits(Number.NaN)).toBe(0);
  });
});

describe("roundMediaCost (media + fixed-price charges)", () => {
  it("keeps three significant digits, rounded up", () => {
    expect(roundMediaCost(1.04)).toBe(1.04);
    expect(roundMediaCost(0.000001)).toBe(0.000001);
    expect(roundMediaCost(2.0001)).toBe(2.01);
  });

  it("keeps exact tenths and whole numbers despite float noise", () => {
    expect(roundMediaCost(0.1 + 0.2)).toBe(0.3);
    expect(roundMediaCost(1.3 * 3)).toBe(3.9);
    expect(roundMediaCost(5 * 1.3)).toBe(6.5);
    expect(roundMediaCost(10 * 1.3)).toBe(13);
  });

  it("charges nothing for zero or invalid amounts", () => {
    expect(roundMediaCost(0)).toBe(0);
    expect(Object.is(roundMediaCost(0), -0)).toBe(false);
    expect(roundMediaCost(-1)).toBe(0);
    expect(roundMediaCost(Number.NaN)).toBe(0);
  });
});

describe("readStepUpstreamCost", () => {
  it("reads usage.cost and the serving endpoint", () => {
    expect(readStepUpstreamCost(openRouterMeta(0.0042, "Modal"))).toEqual({
      costUsd: 0.0042,
      metadataProvider: ApiProvider.OPENROUTER,
      provider: "Modal",
      reportedUsage: { cost: 0.0042 },
    });
  });

  it("returns null cost when the step reported none", () => {
    expect(readStepUpstreamCost(undefined)).toEqual({
      costUsd: null,
      provider: null,
      reportedUsage: null,
    });
    expect(
      readStepUpstreamCost({ openrouter: { usage: { promptTokens: 10 } } }),
    ).toEqual({
      costUsd: null,
      metadataProvider: ApiProvider.OPENROUTER,
      provider: null,
      reportedUsage: { promptTokens: 10 },
    });
  });
});

describe("TokenAccumulator actual upstream cost billing", () => {
  /** Run the per-step path the way onStepFinish does. */
  function runSteps(
    ctx: TokenCounters,
    model: ChatModelOption,
    costs: Array<number | null>,
  ): void {
    STEPS.forEach((step, i) => {
      TokenAccumulator.accumulate(ctx, step);
      const cost = costs[i] ?? null;
      TokenAccumulator.recordUpstreamCost(
        ctx,
        model,
        step,
        readStepUpstreamCost(cost === null ? undefined : openRouterMeta(cost)),
        logger,
      );
    });
  }

  it("bills the summed real per-step cost x markup, not the token price", () => {
    const ctx = freshCounters();
    // Routed to an endpoint ~5x pricier than the listed token price.
    runSteps(ctx, pricedModel(), [0.05, 0.03, 0.04]);
    const charge = TokenAccumulator.resolveCharge(ctx, pricedModel(), {
      inputTokens: 66_000,
      outputTokens: 1_400,
      cachedInputTokens: 42_000,
      cacheWriteTokens: 0,
    });
    expect(charge.credits).toBe(expectedReceiptCredits(0.12, ApiProvider.OPENROUTER));
    expect(charge.credits).toBeGreaterThan(expectedCredits(STEPS_USD));
    expect(charge.upstreamCost).toEqual({
      upstreamCostUsd: 0.12,
      fallbackCostUsd: 0,
      upstreamProvider: "Parasail",
      billingBasis: "upstream_cost",
    });
  });

  it("buffers only the unreported step in a mixed OpenRouter charge and logs the estimate", () => {
    const warn = spyOn(logger, "warn");
    const ctx = freshCounters();
    runSteps(ctx, pricedModel(), [0.05, null, 0.04]);
    expect(warn).toHaveBeenCalledTimes(1);
    const step2 = STEPS[1];
    const step2Usd =
      ((step2.inputTokens - step2.cachedInputTokens) * 2 +
        step2.cachedInputTokens * 0.1 +
        step2.outputTokens * 10) /
      1_000_000;
    const fallbackUsd = step2Usd * 1.5;
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("Upstream cost missing for step"),
      expect.objectContaining({
        listedUsd: expect.closeTo(step2Usd, 12),
        fallbackUsd: expect.closeTo(fallbackUsd, 12),
        fallbackMultiplier: 1.5,
      }),
    );
    warn.mockRestore();
    const charge = TokenAccumulator.resolveCharge(ctx, pricedModel(), {
      inputTokens: 66_000,
      outputTokens: 1_400,
      cachedInputTokens: 42_000,
      cacheWriteTokens: 0,
    });
    expect(charge.credits).toBe(upstreamCostToCredits(0.09 + fallbackUsd, ApiProvider.OPENROUTER));
    expect(charge.upstreamCost?.billingBasis).toBe("mixed");
    expect(charge.upstreamCost?.fallbackCostUsd).toBeCloseTo(fallbackUsd, 12);
  });

  it("counts a NanoGPT step billed from its reported tokens instead of warning", () => {
    // Prod 2026-12-06 (BZxNSoLFI23jqxIk): usage arrived, pricing.cost null.
    const model = costReportingModel(ApiProvider.NANO_GPT);
    const step = {
      inputTokens: 56,
      outputTokens: 2_973,
      cachedInputTokens: 0,
      cacheWriteTokens: 0,
    };
    const evidence = (completionTokens: number): ProviderMetadata => ({
      [ApiProvider.NANO_GPT]: {
        missingCostEvidence: {
          currency: "USD",
          sawUsage: true,
          sawPricing: true,
          promptTokens: 56,
          completionTokens,
          rawUsageCost: null,
          rawPricingCost: null,
          responseMode: "body",
        },
      },
    });
    const warn = spyOn(logger, "warn");
    const info = spyOn(logger, "info");
    try {
      const credits = TokenAccumulator.recordUpstreamCost(
        freshCounters(),
        model,
        step,
        readStepUpstreamCost(evidence(2_973)),
        logger,
      );
      expect(credits).toBeGreaterThan(0);
      expect(warn).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.UPSTREAM_COST_FROM_REPORTED_USAGE,
        expect.objectContaining({ outputTokens: 2_973 }),
      );
      // Billed tokens that differ from the reported ones stay a warning.
      TokenAccumulator.recordUpstreamCost(
        freshCounters(),
        model,
        step,
        readStepUpstreamCost(evidence(10)),
        logger,
      );
      // So does a standalone request without any provider usage.
      TokenAccumulator.chargeSingleCall(model, step, undefined, logger, {
        source: "v1/responses",
        clientDisconnected: false,
      });
      expect(warn).toHaveBeenCalledTimes(2);
      expect(warn).toHaveBeenLastCalledWith(
        expect.stringContaining("Upstream cost missing for step"),
        expect.objectContaining({
          streamOutcome: { source: "v1/responses", clientDisconnected: false },
        }),
      );
      // A caller that left before the usage frame is counted (prod 12-17
      // 5JrY5YRoRNj9ON8): we stopped the request, nothing deviated.
      TokenAccumulator.chargeSingleCall(model, step, undefined, logger, {
        source: "v1/responses",
        clientDisconnected: true,
        disconnectSource: "response-body",
      });
      expect(warn).toHaveBeenCalledTimes(2);
      expect(info).toHaveBeenLastCalledWith(
        OperationalOutcome.CLIENT_LEFT_STEP_BILLED_FROM_ESTIMATE,
        expect.objectContaining({
          streamOutcome: {
            source: "v1/responses",
            clientDisconnected: true,
            disconnectSource: "response-body",
          },
        }),
      );
    } finally {
      warn.mockRestore();
      info.mockRestore();
    }
  });

  it("counts NanoGPT replacement receipts once in the OpenUncensored turn meter", () => {
    // Two OpenUncensored requests returned 429 on all attempts. NanoGPT
    // finished both steps and its wire receipts supplied the separate debits.
    const model = chatModelOptionsPool.find(
      (option) =>
        option.id === ChatModelId.GLM_5_3_FLASH_UNCENSORED &&
        option.apiProvider === ApiProvider.OPENUNCENSORED,
    );
    expect(model).toBeDefined();
    if (!model) {
      return;
    }
    const ctx = freshCounters();
    const paidUsd = 0.22804225;
    TokenAccumulator.accumulate(ctx, FIRST_STEP);
    TokenAccumulator.recordUpstreamCost(ctx, model, FIRST_STEP, {
      costUsd: paidUsd,
      provider: "openuncensored",
      reportedUsage: { cost: paidUsd },
    }, logger);
    const upstream = readStepUpstreamCost({
      [ApiProvider.OPENUNCENSORED]: {
        requestId: null,
        routeFailover: "nano-gpt:z-ai/glm-5.3-uncensored",
      },
    });
    expect(upstream.routeFailover).toBe("nano-gpt:z-ai/glm-5.3-uncensored");
    const warn = spyOn(logger, "warn");
    const info = spyOn(logger, "info");
    try {
      const replacementSteps = [
        { inputTokens: 48_392, outputTokens: 27, cachedInputTokens: 0, cacheWriteTokens: 0 },
        { inputTokens: 49_460, outputTokens: 841, cachedInputTokens: 46_080, cacheWriteTokens: 0 },
      ];
      const replacementCredits = expectedReceiptCredits(0.0097, ApiProvider.NANO_GPT) +
        expectedReceiptCredits(0.0045744, ApiProvider.NANO_GPT);
      for (const step of replacementSteps) {
        TokenAccumulator.accumulate(ctx, step);
        TokenAccumulator.recordUpstreamCost(ctx, model, step, upstream, logger);
      }
      expect(TokenAccumulator.spentCredits(ctx, model) + replacementCredits).toBeCloseTo(
        expectedReceiptCredits(paidUsd, ApiProvider.OPENUNCENSORED) + replacementCredits,
        6,
      );
      expect(ctx.upstreamCostMissingSteps).toBe(0);
      expect(warn).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.ROUTE_FAILOVER_STEP_BILLED_ON_WIRE,
        expect.objectContaining({
          routeFailover: "nano-gpt:z-ai/glm-5.3-uncensored",
        }),
      );
    } finally {
      warn.mockRestore();
      info.mockRestore();
    }
  });

  it("keeps a failed NanoGPT attempt out of the charge for a step served by failover", () => {
    // Prod 2026-12-12..14: NanoGPT GLM 5.3 Uncensored reported a malformed
    // tool call on both attempts; OpenUncensored served the request and is
    // billed as its own charge row. The step must not bill its tokens again.
    const model = {
      ...getChatModelById(ChatModelId.GLM_5_3_UNCENSORED),
      apiProvider: ApiProvider.NANO_GPT,
    };
    const route = "openuncensored:glm-5.3-uncensored";
    const unpriced = readStepUpstreamCost({
      [ApiProvider.NANO_GPT]: {
        requestId: "nano-malformed-2",
        routeFailover: route,
        missingCostEvidence: { sawUsage: false },
      },
    });
    expect(unpriced.nanoGptRouteFailover).toBe(route);
    const warn = spyOn(logger, "warn");
    const info = spyOn(logger, "info");
    try {
      const ctx = freshCounters();
      expect(
        TokenAccumulator.recordUpstreamCost(ctx, model, FIRST_STEP, unpriced, logger),
      ).toBe(0);
      expect(warn).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.ROUTE_FAILOVER_STEP_BILLED_ON_WIRE,
        expect.objectContaining({ routeFailover: route }),
      );
      // The listed token price never applies to the served tokens.
      expect(
        TokenAccumulator.resolveCharge(ctx, model, FIRST_STEP).credits,
      ).toBe(0);

      // The failed attempt's receipt is recorded as supplier cost outside the customer charge.
      const receipted = freshCounters();
      TokenAccumulator.recordUpstreamCost(
        receipted,
        model,
        FIRST_STEP,
        readStepUpstreamCost({
          [ApiProvider.NANO_GPT]: { routeFailover: route, usage: { cost: 0.0004 } },
        }),
        logger,
      );
      expect(
        TokenAccumulator.resolveCharge(receipted, model, FIRST_STEP),
      ).toMatchObject({
        credits: 0,
        upstreamCost: { upstreamCostUsd: 0, fallbackCostUsd: 0 },
      });
      expect(info).toHaveBeenLastCalledWith(
        OperationalOutcome.ROUTE_FAILOVER_STEP_BILLED_ON_WIRE,
        expect.objectContaining({ routeFailover: route, failedAttemptCostUsd: 0.0004 }),
      );
    } finally {
      warn.mockRestore();
      info.mockRestore();
    }
  });

  it("keeps the listed tariff when OpenRouter picks a dearer host", () => {
    const model = pricedModel();
    const shown = STEPS.map((step) => calculateCreditCost(model, step.inputTokens, step.outputTokens, step.cachedInputTokens));
    const listedUsd = STEPS.map((step) => calculateTokenCostUsd(model, step.inputTokens, step.outputTokens, step.cachedInputTokens));
    const ctx: TokenCounters = { ...freshCounters(), shownPrice: model };
    const reported = listedUsd.map((usd, index) => usd * ([0.5, 1.5, 4][index] ?? 0));
    runSteps(ctx, model, reported);
    const charge = TokenAccumulator.resolveCharge(ctx, model, FIRST_STEP);
    expect(charge.credits).toBeCloseTo(
      upstreamCostToCredits(reported[0] ?? 0, model) + (shown[1] ?? 0) + (shown[2] ?? 0),
      5,
    );
    expect(charge.upstreamCost?.upstreamCostUsd).toBeCloseTo(reported.reduce((sum, usd) => sum + usd, 0), 10);
    expect(charge.upstreamCost?.shownPriceCarriedUsd).toBeGreaterThan(0);
  });

  it.each([
    { route: "Kimi K3 on its listed host", id: ChatModelId.KIMI_K3, host: "Wafer" },
    { route: "Kimi K3 on another host", id: ChatModelId.KIMI_K3, host: "Io Net" },
    { route: "a model without a listed host", id: ChatModelId.DEEPSEEK_V4_1_FLASH_1214, host: "Morph" },
  ])("charges at most the shown price: $route", ({ id, host }) => {
    const model = getChatModelById(id);
    expect(model.apiProvider).toBe(ApiProvider.OPENROUTER);
    const tokens = { inputTokens: 7981, outputTokens: 1083, cachedInputTokens: 128, cacheWriteTokens: 0 };
    const shown = calculateCreditCost(model, 7981, 1083, 128);
    const listedUsd = calculateTokenCostUsd(model, 7981, 1083, 128);
    for (const factor of [0.5, 3]) {
      const usd = listedUsd * factor;
      const metadata = openRouterMeta(usd, host);
      const counters = { ...freshCounters(), shownPrice: model };
      TokenAccumulator.accumulate(counters, tokens);
      TokenAccumulator.recordUpstreamCost(counters, model, tokens, readStepUpstreamCost(metadata), logger);
      const settled = TokenAccumulator.resolveCharge(counters, model, tokens);
      expect(settled.credits).toBeCloseTo(factor < 1 ? upstreamCostToCredits(usd, model) : shown, 5);
      expect(settled.upstreamCost?.upstreamCostUsd).toBeCloseTo(usd, 10);
      expect(Boolean(settled.upstreamCost?.shownPriceCarriedUsd)).toBe(factor > 1);
      expect(
        TokenAccumulator.chargeSingleCall(model, tokens, metadata, logger, undefined, model).credits,
      ).toBeCloseTo(settled.credits, 5);
    }
  });

  it("keeps the existing cutoff price for a stopped Wafer answer in chat and the single-call API", () => {
    const model = getChatModelById(ChatModelId.KIMI_K3);
    const estimate = estimateCutOffStepCost(model, cutOffPrompt(3159), 120, 0);
    const receipt = {
      costUsd: 0.001198284,
      nativePromptTokens: 3159,
      nativeCompletionTokens: 34,
      nativeCachedTokens: 0,
      upstreamProvider: "Wafer",
    };
    const charged = chargeCutOffStep(model, estimate, receipt, model);
    expect(charged).toEqual(chargeCutOffStep(model, estimate, receipt));
    expect(charged.credits).toBe(calculateCreditCost(model, 3159, 34));
  });

  it("uses the reported price of a flat request and the flat fee for missing cost", () => {
    const flat = getChatModelById(ChatModelId.UNCENSORED_LM_V1_2);
    expect(typeof flat.creditCost).toBe("number");
    if (isModelOptionTokenBased(flat)) {
      return;
    }
    const model: ChatModelOption = {
      ...flat,
      apiProvider: ApiProvider.OPENROUTER,
      creditCost: 5,
    };
    const ctx = freshCounters();
    runSteps(ctx, model, [0.02, null, 0]);
    const charge = TokenAccumulator.resolveCharge(ctx, model, FIRST_STEP);
    // $0.02 reported + one $0.05 flat fee for the step without a cost.
    expect(charge.credits).toBe(expectedReceiptCredits(0.07, ApiProvider.OPENROUTER));
    expect(charge.upstreamCost).toEqual({
      upstreamCostUsd: 0.02,
      fallbackCostUsd: 0.05,
      upstreamProvider: "Parasail",
      billingBasis: "mixed",
    });
  });

  it("names the interrupted UncensoredAI step and records null cost as absent", () => {
    const model = getChatModelById(ChatModelId.UNCENSORED_LM_V1_2);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    try {
      TokenAccumulator.recordUpstreamCost(
        freshCounters(),
        model,
        {
          inputTokens: 0,
          outputTokens: 0,
          cachedInputTokens: 0,
          cacheWriteTokens: 0,
        },
        readStepUpstreamCost({
          [ApiProvider.UNCENSORED_AI]: {
            proxyRequestId: "fixture-proxy-req-1",
            edgeRayId: "1234567890abcdef-AMS",
            usage: {
              cost: null,
              costBasis: "stream-error-flat-estimate",
              estimatedCost: 0.05,
              estimatedOutput: true,
              finishReason: "error",
            },
          },
        }),
        logger,
        {
          finishReason: "error",
          providerRequestId: "chatcmpl-fixture-1",
          deliveredText: true,
          deliveredToolCalls: 0,
          deliveredFiles: 0,
        },
      );
      expect(warn).toHaveBeenCalledWith(
        "[AI Stream] UncensoredAI interrupted stream did not report cost - billing flat estimate",
        expect.objectContaining({
          emptyStep: false,
          proxyRequestId: "fixture-proxy-req-1",
          edgeRayId: "1234567890abcdef-AMS",
          fallbackRateEvidence: expect.objectContaining({
            basis: "flat",
            reportedCostPresent: false,
          }),
        }),
      );
    } finally {
      warn.mockRestore();
    }
  });

  it("logs zero-billed error steps without usage at info instead of a fallback-billing warning", () => {
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    try {
      const ctx = freshCounters();
      const credits = TokenAccumulator.recordUpstreamCost(
        ctx,
        {
          ...getChatModelById(ChatModelId.GLM_5_3_UNCENSORED),
          apiProvider: ApiProvider.NANO_GPT,
          providerModel: "z-ai/glm-5.3-uncensored",
          creditCost: calculateCreditCost,
          inputTokenCost: 0.55,
          outputTokenCost: 1.4,
        },
        {
          inputTokens: 0,
          outputTokens: 0,
          cachedInputTokens: 0,
          cacheWriteTokens: 0,
        },
        readStepUpstreamCost({
          [ApiProvider.NANO_GPT]: {
            chunkCount: 1,
            sawUsage: false,
            sawPricing: false,
          },
        }),
        logger,
        {
          finishReason: "error",
          providerRequestId: "req_fixture-failed-step",
          deliveredText: true,
          deliveredToolCalls: 0,
          deliveredFiles: 0,
        },
      );
      expect(credits).toBe(0);
      expect(ctx.upstreamCostMissingSteps).toBe(0);
      expect(warn).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        "[AI Stream] Failed step reported no usage - not billed",
        expect.objectContaining({
          fallbackUsd: 0,
          upstreamCostEvidence: "usage-missing",
        }),
      );
    } finally {
      warn.mockRestore();
      info.mockRestore();
    }
  });

  it("uses the buffered OpenRouter price when no step reported a cost", () => {
    const warn = spyOn(logger, "warn");
    const ctx = freshCounters();
    runSteps(ctx, pricedModel(), [null, null, null]);
    expect(warn).toHaveBeenCalledTimes(3);
    warn.mockRestore();
    const charge = TokenAccumulator.resolveCharge(ctx, pricedModel(), {
      inputTokens: 66_000,
      outputTokens: 1_400,
      cachedInputTokens: 42_000,
      cacheWriteTokens: 0,
    });
    expect(charge.credits).toBe(upstreamCostToCredits(STEPS_USD * 1.5, ApiProvider.OPENROUTER));
    expect(charge.upstreamCost).toEqual({
      upstreamCostUsd: 0,
      fallbackCostUsd: STEPS_USD * 1.5,
      upstreamProvider: null,
      billingBasis: "token_price",
    });
  });

  it("uses the observed route ceiling when the price buffer is too small", () => {
    const model = pricedModel(10);
    const charge = TokenAccumulator.chargeSingleCall(
      model,
      FIRST_STEP,
      undefined,
      logger,
    );
    expect(charge.credits).toBe(
      upstreamCostToCredits((20_000 * 10 + 300 * 10) / 1_000_000, ApiProvider.OPENROUTER),
    );
  });

  it("ignores reported cost for providers without a reliable cost", () => {
    const warn = spyOn(logger, "warn");
    const ctx = freshCounters();
    runSteps(ctx, unreportedCostModel(), [0.05, 0.03, 0.04]);
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
    expect(ctx.upstreamCostSteps).toBe(0);
    const charge = TokenAccumulator.resolveCharge(ctx, unreportedCostModel(), {
      inputTokens: 66_000,
      outputTokens: 1_400,
      cachedInputTokens: 42_000,
      cacheWriteTokens: 0,
    });
    expect(charge.credits).toBe(expectedCredits(STEPS_USD, 1));
    expect(charge.upstreamCost).toBeUndefined();
  });

  it("early-ended turn bills the finished steps' real cost exactly once", () => {
    const ctx = freshCounters();
    // Two steps finished, then endLoop / user stop ended the turn.
    STEPS.slice(0, 2).forEach((step, i) => {
      TokenAccumulator.accumulate(ctx, step);
      TokenAccumulator.recordUpstreamCost(
        ctx,
        pricedModel(),
        step,
        readStepUpstreamCost(openRouterMeta(i === 0 ? 0.02 : 0.011)),
        logger,
      );
    });
    // What billCompletedSteps does.
    const steps = TokenAccumulator.unbilledCompletedSteps(ctx);
    expect(steps).not.toBeNull();
    if (!steps) {
      return;
    }
    ctx.tokensBilled = true;
    const charge = TokenAccumulator.resolveCharge(ctx, pricedModel(), steps);
    expect(charge.credits).toBe(expectedReceiptCredits(0.031, ApiProvider.OPENROUTER));
    expect(charge.upstreamCost?.upstreamCostUsd).toBeCloseTo(0.031, 12);
    // A second early-end path (or complete()) finds nothing left to bill.
    expect(TokenAccumulator.unbilledCompletedSteps(ctx)).toBeNull();
  });

  it("chargeSingleCall bills a standalone call (compacting) by real cost", () => {
    const charge = TokenAccumulator.chargeSingleCall(
      pricedModel(),
      FIRST_STEP,
      openRouterMeta(0.02),
      logger,
    );
    expect(charge.credits).toBe(expectedReceiptCredits(0.02, ApiProvider.OPENROUTER));
    expect(charge.upstreamCost?.billingBasis).toBe("upstream_cost");
  });
});

/** OpenRouter raw usage of a live nano-banana-2.1 image turn (2026-11-15). */
const IMAGE_TURN_RAW_USAGE = {
  prompt_tokens: 10,
  completion_tokens: 1_343,
  total_tokens: 1_353,
  cost: 0.0352875,
  completion_tokens_details: {
    reasoning_tokens: 0,
    image_tokens: 1_120,
    audio_tokens: 0,
  },
};

describe("image output tokens", () => {
  /** Nano Banana 2.1 prices: $1.5/M in, $7.5/M text out, $30/M image out. */
  function imageModel(): ChatModelOption {
    return {
      ...getChatModelById(ChatModelId.GEMINI_NANO_BANANA_2_1),
      apiProvider: ApiProvider.OPENROUTER,
      creditCost: calculateCreditCost,
      inputTokenCost: 1.5,
      outputTokenCost: 7.5,
      cacheReadTokenCost: undefined,
      cacheWriteTokenCost: undefined,
      imageOutputTokenCost: 30,
    };
  }
  const IMAGE_STEP = {
    inputTokens: 10,
    outputTokens: 1_343,
    cachedInputTokens: 0,
    cacheWriteTokens: 0,
    imageOutputTokens: 1_120,
  };
  // 10 x 1.5 + 223 text x 7.5 + 1120 image x 30 = OpenRouter's reported cost
  const IMAGE_STEP_USD = (10 * 1.5 + 223 * 7.5 + 1_120 * 30) / 1_000_000;

  it("reads image_tokens from the raw provider usage", () => {
    expect(
      readImageOutputTokens(
        { outputTokens: 1_343, raw: IMAGE_TURN_RAW_USAGE },
        true,
      ),
    ).toBe(1_120);
    // No image in the step and no split reported: none.
    expect(readImageOutputTokens({ outputTokens: 500 }, false)).toBe(0);
    // Clamped to the step's output tokens.
    expect(
      readImageOutputTokens(
        {
          outputTokens: 100,
          raw: { completion_tokens_details: { image_tokens: 1_120 } },
        },
        true,
      ),
    ).toBe(100);
  });

  it("bills ALL output at the image rate when an image step reports no split", () => {
    expect(readImageOutputTokens({ outputTokens: 1_343 }, true)).toBe(1_343);
    expect(
      readImageOutputTokens(
        { outputTokens: 1_343, raw: { completion_tokens_details: null } },
        true,
      ),
    ).toBe(1_343);
  });

  it("detects image files of a step", () => {
    expect(producedImageFile([{ mediaType: "image/png" }])).toBe(true);
    expect(producedImageFile([{ mediaType: "audio/mpeg" }])).toBe(false);
    expect(producedImageFile([])).toBe(false);
    expect(producedImageFile(undefined)).toBe(false);
  });

  it("calculateCreditCost prices image tokens at imageOutputTokenCost", () => {
    const credits = calculateCreditCost(imageModel(), 10, 1_343, 0, 0, 1_120);
    expect(credits).toBe(expectedCredits(IMAGE_STEP_USD));
    // Matches the cost OpenRouter reported for the same turn.
    expect(IMAGE_STEP_USD).toBeCloseTo(IMAGE_TURN_RAW_USAGE.cost, 9);
    // The old text-rate price was ~3x under the real cost.
    const textRate = calculateCreditCost(imageModel(), 10, 1_343);
    expect(credits).toBeGreaterThan(textRate * 3);
  });

  it("models without imageOutputTokenCost keep the text rate for image tokens", () => {
    expect(calculateCreditCost(pricedModel(), 10_000, 1_000, 0, 0, 800)).toBe(
      calculateCreditCost(pricedModel(), 10_000, 1_000),
    );
  });

  it("missing upstream cost on an image step falls back at the image rate", () => {
    const warn = spyOn(logger, "warn");
    const ctx = freshCounters();
    TokenAccumulator.accumulate(ctx, IMAGE_STEP);
    TokenAccumulator.recordUpstreamCost(
      ctx,
      imageModel(),
      IMAGE_STEP,
      readStepUpstreamCost(undefined),
      logger,
    );
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
    expect(ctx.upstreamFallbackCostUsd).toBeCloseTo(IMAGE_STEP_USD * 1.5, 12);
    expect(ctx.tokenImageOutput).toBe(1_120);

    // No step reported a cost: the token-price branch, image rate included.
    const steps = TokenAccumulator.unbilledCompletedSteps(ctx);
    expect(steps?.imageOutputTokens).toBe(1_120);
    if (!steps) {
      return;
    }
    const charge = TokenAccumulator.resolveCharge(ctx, imageModel(), steps);
    expect(charge.credits).toBe(upstreamCostToCredits(IMAGE_STEP_USD * 1.5, ApiProvider.OPENROUTER));
    expect(charge.upstreamCost).toEqual({
      upstreamCostUsd: 0,
      fallbackCostUsd: IMAGE_STEP_USD * 1.5,
      upstreamProvider: null,
      billingBasis: "token_price",
    });
  });

  it("mixed turn adds the image-rate fallback to the reported costs", () => {
    const ctx = freshCounters();
    TokenAccumulator.accumulate(ctx, IMAGE_STEP);
    TokenAccumulator.recordUpstreamCost(
      ctx,
      imageModel(),
      IMAGE_STEP,
      readStepUpstreamCost(openRouterMeta(0.0352875, "Google AI Studio")),
      logger,
    );
    const warn = spyOn(logger, "warn");
    TokenAccumulator.accumulate(ctx, IMAGE_STEP);
    TokenAccumulator.recordUpstreamCost(
      ctx,
      imageModel(),
      IMAGE_STEP,
      readStepUpstreamCost(undefined),
      logger,
    );
    warn.mockRestore();
    const charge = TokenAccumulator.resolveCharge(ctx, imageModel(), {
      inputTokens: 20,
      outputTokens: 2_686,
      cachedInputTokens: 0,
      cacheWriteTokens: 0,
      imageOutputTokens: 2_240,
    });
    expect(charge.upstreamCost?.billingBasis).toBe("mixed");
    expect(charge.credits).toBe(
      upstreamCostToCredits(0.0352875 + IMAGE_STEP_USD * 1.5, ApiProvider.OPENROUTER),
    );
  });

  it("finalize carries the SDK image tokens for tool-less single-step turns", () => {
    const final = TokenAccumulator.finalize(
      freshCounters(),
      {
        inputTokens: 10,
        outputTokens: 1_343,
        cachedInputTokens: 0,
        imageOutputTokens: 1_120,
      },
      0,
    );
    expect(final.imageOutputTokens).toBe(1_120);
  });

  it("every image-output OpenRouter chat model has an image token price", () => {
    for (const id of Object.values(ChatModelId)) {
      const model = getChatModelById(id);
      if (
        model.apiProvider === ApiProvider.OPENROUTER &&
        typeof model.creditCost === "function" &&
        model.outputs.includes("image")
      ) {
        expect({
          id,
          imageOutputTokenCost:
            "imageOutputTokenCost" in model
              ? model.imageOutputTokenCost
              : undefined,
        }).toEqual({ id, imageOutputTokenCost: expect.any(Number) });
      }
    }
  });

  it("price display estimates one image per turn at the image rate", () => {
    const model = imageModel();
    expect(getEstimatedImageOutputTokens(model)).toBe(
      DEFAULT_ESTIMATED_IMAGE_OUTPUT_TOKENS,
    );
    // Normal chat (16k in, 1.5k text out) plus one image's tokens.
    expect(estimateTurnCredits(model, 16_000, 1_500)).toBe(
      expectedCredits(
        (16_000 * 1.5 +
          1_500 * 7.5 +
          DEFAULT_ESTIMATED_IMAGE_OUTPUT_TOKENS * 30) /
          1_000_000,
      ),
    );
    // getModelPrice uses the same estimate (5k in, 1.5k text out).
    expect(getModelPrice(model)).toBe(estimateTurnCredits(model, 5_000, 1_500));
    // The old text-only price showed well under half of it.
    expect(getModelPrice(model)).toBeGreaterThan(
      calculateCreditCost(model, 5_000, 1_500) * 2,
    );
    // A per-model estimate overrides the default.
    expect(
      estimateTurnCredits(
        { ...model, estimatedImageOutputTokens: 2_000 },
        16_000,
        1_500,
      ),
    ).toBe(calculateCreditCost(model, 16_000, 3_500, 0, 0, 2_000));
  });

  it("price display of text-only models is unchanged", () => {
    expect(getEstimatedImageOutputTokens(pricedModel())).toBe(0);
    expect(estimateTurnCredits(pricedModel(), 16_000, 1_500)).toBe(
      calculateCreditCost(pricedModel(), 16_000, 1_500),
    );
    expect(getModelPrice(pricedModel())).toBe(
      calculateCreditCost(pricedModel(), 5_000, 1_500),
    );
  });

  it("every image-output chat model shows a price above its text-only price", () => {
    for (const id of Object.values(ChatModelId)) {
      const model = getChatModelById(id);
      if (
        !("imageOutputTokenCost" in model) ||
        model.imageOutputTokenCost === undefined
      ) {
        continue;
      }
      expect({
        id,
        image: getModelPrice(model) > calculateCreditCost(model, 5_000, 1_500),
      }).toEqual({ id, image: true });
    }
  });

  it("cut-off step bills delivered images at the image rate", () => {
    const model = imageModel();
    const estimate = estimateCutOffStepCost(model, PROMPT, 700, 1);
    expect(estimate.imageOutputTokens).toBe(
      DEFAULT_ESTIMATED_IMAGE_OUTPUT_TOKENS,
    );
    expect(estimate.completionTokens).toBe(
      200 + DEFAULT_ESTIMATED_IMAGE_OUTPUT_TOKENS,
    );
    expect(estimate.credits).toBe(
      upstreamCostToCredits(
        (1_000 * 1.5 + 116 * 7.5 + DEFAULT_ESTIMATED_IMAGE_OUTPUT_TOKENS * 30) /
          1_000_000,
        ApiProvider.OPENROUTER,
      ),
    );
    // Two images, no text (image-only step): both billed.
    const two = estimateCutOffStepCost(model, PROMPT, 0, 2);
    expect(two.imageOutputTokens).toBe(
      2 * DEFAULT_ESTIMATED_IMAGE_OUTPUT_TOKENS,
    );
    expect(two.credits).toBe(
      upstreamCostToCredits(
        (1_000 * 1.5 + 2 * DEFAULT_ESTIMATED_IMAGE_OUTPUT_TOKENS * 30) /
          1_000_000,
        ApiProvider.OPENROUTER,
      ),
    );
  });

  it("cut-off step charges and books the listed price", () => {
    const estimate = estimateCutOffStepCost(imageModel(), PROMPT, 700, 0);
    expect(estimate).toMatchObject({
      credits: upstreamCostToCredits(0.00237, ApiProvider.OPENROUTER),
      estimatedUsd: expect.closeTo(0.003, 9),
      completionTokens: 200,
      imageOutputTokens: 0,
    });
  });
});

describe("chargeCutOffStep", () => {
  const model = pricedModel();
  // 10,000 cached tokens and 600 chars streamed: $0.001 + 100 x $10/M.
  const estimate = estimateCutOffStepCost(
    model,
    {
      charge: { inputTokens: 10_000, cachedInputTokens: 10_000 },
      cost: { inputTokens: 12_000, cachedInputTokens: 8_000 },
    },
    600,
    0,
  );
  const priced = (usd: number): number =>
    upstreamCostToCredits(usd, ApiProvider.OPENROUTER);
  const noCounts = { nativePromptTokens: null, nativeCompletionTokens: null };

  it("passes a receipt below the cap on unchanged", () => {
    expect(
      chargeCutOffStep(model, estimate, { costUsd: 0.0015, ...noCounts }),
    ).toEqual({ credits: priced(0.0015), carriedUsd: 0 });
  });

  it("carries what a provider bills without the cache discount or generates past the stop", () => {
    const charge = chargeCutOffStep(model, estimate, {
      costUsd: 0.03,
      ...noCounts,
    });
    expect(charge.credits).toBeCloseTo(priced(0.002), 6);
    expect(charge.carriedUsd).toBeCloseTo(0.028, 9);
  });

  it("takes the prompt from a receipt that counts it, and only the streamed text", () => {
    // 4,000 fresh + 6,000 cached prompt tokens = $0.0086. 5,000 tokens were
    // billed, 600 chars were streamed: at most 172 of them are charged.
    const charge = chargeCutOffStep(model, estimate, {
      costUsd: 0.0586,
      nativePromptTokens: 10_000,
      nativeCachedTokens: 6_000,
      nativeCompletionTokens: 5_000,
    });
    expect(charge.credits).toBeCloseTo(priced(0.0086 + 0.00172), 6);
    expect(charge.carriedUsd).toBeCloseTo(0.05 - 0.00172, 9);
  });

  it("charges a clean receipt with its own counts in full", () => {
    expect(
      chargeCutOffStep(model, estimate, {
        costUsd: 0.0096,
        nativePromptTokens: 10_000,
        nativeCachedTokens: 6_000,
        nativeCompletionTokens: 100,
      }),
    ).toEqual({ credits: priced(0.0096), carriedUsd: 0 });
  });

  it("counts what an estimate leaves to us", () => {
    const charge = chargeCutOffStep(model, estimate, null);
    expect(charge.credits).toBe(estimate.credits);
    expect(charge.carriedUsd).toBeCloseTo(
      estimate.estimatedUsd - estimate.chargedUsd,
      9,
    );
    expect(charge.carriedUsd).toBeGreaterThan(0);
  });

  it("never touches a flat price", () => {
    const flat = getChatModelById(ChatModelId.GAB_AI_ARYA);
    expect(
      chargeCutOffStep(flat, estimate, { costUsd: 9, ...noCounts }),
    ).toEqual({ credits: estimate.credits, carriedUsd: 0 });
  });
});

describe("TokenAccumulator.spentCredits (mid-turn balance check)", () => {
  it("is 0 before any step and grows with each finished step", () => {
    const model = pricedModel();
    const ctx = freshCounters();
    expect(TokenAccumulator.spentCredits(ctx, model)).toBe(0);
    const step = {
      inputTokens: 100_000,
      outputTokens: 10_000,
      cachedInputTokens: 0,
      cacheWriteTokens: 0,
    };
    TokenAccumulator.accumulate(ctx, step);
    TokenAccumulator.recordUpstreamCost(
      ctx,
      model,
      step,
      { costUsd: 0.3, provider: "x", reportedUsage: null },
      logger,
    );
    const afterOne = TokenAccumulator.spentCredits(ctx, model);
    expect(afterOne).toBe(upstreamCostToCredits(0.3, ApiProvider.OPENROUTER));
    TokenAccumulator.accumulate(ctx, step);
    TokenAccumulator.recordUpstreamCost(
      ctx,
      model,
      step,
      { costUsd: 0.3, provider: "x", reportedUsage: null },
      logger,
    );
    expect(TokenAccumulator.spentCredits(ctx, model)).toBe(
      upstreamCostToCredits(0.6, ApiProvider.OPENROUTER),
    );
  });
});

describe("real upstream cost of NanoGPT / Venice chat", () => {
  for (const apiProvider of [
    ApiProvider.NANO_GPT,
    ApiProvider.VENICE_AI,
  ] as const) {
    it(`${apiProvider}: reads the cost from its provider-metadata key`, () => {
      expect(
        readStepUpstreamCost({ [apiProvider]: { usage: { cost: 0.0123 } } }),
      ).toEqual({
        costUsd: 0.0123,
        metadataProvider: apiProvider,
        provider: null,
        reportedUsage: { cost: 0.0123 },
      });
    });

    it(`${apiProvider}: bills the summed real cost x markup`, () => {
      const model = costReportingModel(apiProvider);
      const ctx = freshCounters();
      [0.05, 0.03, 0.04].forEach((cost, i) => {
        const step = STEPS[i];
        TokenAccumulator.accumulate(ctx, step);
        TokenAccumulator.recordUpstreamCost(
          ctx,
          model,
          step,
          readStepUpstreamCost({ [apiProvider]: { usage: { cost } } }),
          logger,
        );
      });
      const charge = TokenAccumulator.resolveCharge(ctx, model, {
        inputTokens: 66_000,
        outputTokens: 1_400,
        cachedInputTokens: 42_000,
        cacheWriteTokens: 0,
      });
      expect(charge.credits).toBe(
        upstreamCostToCredits(0.05 + 0.03 + 0.04, apiProvider),
      );
      expect(charge.upstreamCost?.billingBasis).toBe("upstream_cost");
    });

    it(`${apiProvider}: a call without cost bills the listed price and warns`, () => {
      const warn = spyOn(logger, "warn");
      const model = costReportingModel(apiProvider);
      const tokens = {
        inputTokens: 100_000,
        outputTokens: 10_000,
        cachedInputTokens: 0,
        cacheWriteTokens: 0,
      };
      const charge = TokenAccumulator.chargeSingleCall(
        model,
        tokens,
        undefined,
        logger,
      );
      expect(warn).toHaveBeenCalledTimes(1);
      warn.mockRestore();
      expect(charge.upstreamCost).toEqual({
        upstreamCostUsd: 0,
        fallbackCostUsd: 0.3,
        upstreamProvider: null,
        billingBasis: "token_price",
      });
      expect(charge.credits).toBe(calculateCreditCost(model, 100_000, 10_000));
    });
  }

  it("prefers OpenRouter's cost when several keys are present", () => {
    expect(
      readStepUpstreamCost({
        openrouter: { provider: "Modal", usage: { cost: 0.02 } },
        [ApiProvider.NANO_GPT]: { usage: { cost: 0.5 } },
      }).costUsd,
    ).toBe(0.02);
  });

  it("records fallbackCostUsd for flat-rate providers and $0 variable cost for Gab flat plan", () => {
    const emptyTokens = {
      inputTokens: 0,
      outputTokens: 0,
      cachedInputTokens: 0,
      cacheWriteTokens: 0,
    };
    const freedomModel = getChatModelById(ChatModelId.FREEDOMGPT_LIBERTY);
    const freedomCharge = TokenAccumulator.resolveCharge(
      freshCounters(),
      freedomModel,
      emptyTokens,
    );
    expect(freedomCharge.credits).toBe(
      expectedReceiptCredits(0.08, freedomModel.apiProvider),
    );
    expect(freedomCharge.upstreamCost).toEqual({
      upstreamCostUsd: 0,
      fallbackCostUsd: 0.08,
      upstreamProvider: null,
      billingBasis: "token_price",
    });

    const gabModel = getChatModelById(ChatModelId.GAB_AI_ARYA);
    const gabCharge = TokenAccumulator.resolveCharge(
      freshCounters(),
      gabModel,
      emptyTokens,
    );
    expect(gabCharge.credits).toBe(flatFee(gabModel));
    expect(gabCharge.credits).toBeGreaterThan(0);
    expect(gabCharge.upstreamCost).toEqual({
      upstreamCostUsd: 0,
      fallbackCostUsd: 0,
      upstreamProvider: null,
      billingBasis: "token_price",
    });

    const cutOffFlat = estimateCutOffStepCost(freedomModel, PROMPT, 700, 0);
    expect(cutOffFlat.credits).toBe(freedomCharge.credits);
    expect(cutOffFlat.estimatedUsd).toBe(0.08);
    expect(estimateCutOffStepCost(gabModel, PROMPT, 700, 0).estimatedUsd).toBe(
      0,
    );
  });

  it("records reported Gab quota per step with the existing customer price and zero cash cost", () => {
    const model = getChatModelById(ChatModelId.GAB_AI_ARYA);
    const counters = freshCounters();
    const tokens = { inputTokens: 50, outputTokens: 12, cachedInputTokens: 0, cacheWriteTokens: 0 };
    for (const creditsUsed of [0.275, 0, 0.125]) {
      TokenAccumulator.accumulate(counters, tokens);
      TokenAccumulator.recordUpstreamCost(
        counters, model, tokens, readStepUpstreamCost({ [ApiProvider.GAB_AI]: { creditsUsed } }), logger,
      );
    }
    const charge = TokenAccumulator.resolveCharge(counters, model, tokens);
    expect(charge.credits).toBeCloseTo(flatFee(model) * 3);
    expect(charge.upstreamCost).toMatchObject({
      upstreamCostUsd: 0,
      fallbackCostUsd: 0,
      gabQuotaCredits: [0.275, 0, 0.125],
    });
  });

  it("adds only an explicitly billed Gab refusal to prior successful steps", () => {
    const gabModel = getChatModelById(ChatModelId.GAB_AI_ARYA);
    const counters = freshCounters();
    const emptyTokens = { inputTokens: 0, outputTokens: 0, cachedInputTokens: 0, cacheWriteTokens: 0 };
    expect(TokenAccumulator.recordGabRefusal(counters, { completion_tokens: 20 })).toBe(false);
    expect(TokenAccumulator.recordGabRefusal(counters, { cost: 0 })).toBe(false);
    expect(counters.tokenStepCount).toBe(0);
    expect(TokenAccumulator.recordGabRefusal(counters, { cost: 0.002 })).toBe(true);
    const refused = TokenAccumulator.resolveCharge(counters, gabModel, emptyTokens);
    expect(refused.credits).toBeGreaterThan(0);
    expect(refused.credits).toBeLessThan(flatFee(gabModel));
    expect(refused.upstreamCost?.upstreamCostUsd).toBe(0.002);
    TokenAccumulator.accumulate(counters, emptyTokens);
    expect(TokenAccumulator.resolveCharge(counters, gabModel, emptyTokens).credits).toBeCloseTo(flatFee(gabModel) + refused.credits, 9);
  });

  it("records fallbackCostUsd for direct non-invoice token providers such as NanoGPT", () => {
    const directModel: ChatModelOption = {
      ...pricedModel(),
      apiProvider: ApiProvider.NANO_GPT,
    };
    const tokens = {
      inputTokens: 66_000,
      outputTokens: 1_400,
      cachedInputTokens: 42_000,
      cacheWriteTokens: 0,
    };
    const charge = TokenAccumulator.chargeSingleCall(
      directModel,
      tokens,
      undefined,
      logger,
    );
    expect(charge.credits).toBe(expectedCredits(STEPS_USD, 1));
    expect(charge.upstreamCost).toMatchObject({
      upstreamCostUsd: 0,
      upstreamProvider: null,
      billingBasis: "token_price",
    });
    expect(charge.upstreamCost?.fallbackCostUsd).toBeCloseTo(STEPS_USD, 12);
  });
});

describe("resolveMediaCharge (image / video / music)", () => {
  it("bills a reported real cost that differs from the list, rounded like a price", () => {
    expect(resolveMediaCharge(0.014, 4, ApiProvider.OPENROUTER)).toEqual({
      credits: roundMediaCost(expectedReceiptCredits(0.014, ApiProvider.OPENROUTER)),
      fromUpstreamCost: true,
    });
    expect(resolveMediaCharge(0.5, 40)).toEqual({
      credits: roundMediaCost(expectedReceiptCredits(0.5)),
      fromUpstreamCost: true,
    });
  });

  it("falls back to the listed price for a missing, zero or invalid cost", () => {
    for (const cost of [undefined, 0, -1, Number.NaN, Infinity]) {
      expect(resolveMediaCharge(cost, 4)).toEqual({
        credits: 4,
        fromUpstreamCost: false,
      });
    }
  });
});

describe("pricing the serving route", () => {
  const glmRoute = (apiProvider: ApiProvider): ChatModelOption => {
    const option = chatModelOptionsPool.find(
      (candidate) =>
        candidate.id === ChatModelId.GLM_5_3_UNCENSORED &&
        candidate.apiProvider === apiProvider,
    );
    if (!option) {
      return expect.unreachable(`missing GLM 5.3 Uncensored ${apiProvider}`);
    }
    return option;
  };
  const tokens = {
    inputTokens: 40_000,
    outputTokens: 12_000,
    cachedInputTokens: 10_000,
    cacheWriteTokens: 0,
  };

  it("prices an OpenUncensored step at its wire receipt, the basis its settlement bills", () => {
    // Every OpenUncensored request settles on takeOpenUncensoredCharge (its
    // receipt), so the live meter and the turn credit limit price it the
    // same way (prod 2026-12-19 T-159: the meter said 52.7 at the NanoGPT
    // tariff while the ledger charged 33.6).
    const ou = glmRoute(ApiProvider.OPENUNCENSORED);
    const ctx: TokenCounters = {
      ...TokenAccumulator.emptyCounters(),
      tokenStepCount: 1,
      upstreamCostUsd: 0.06,
      upstreamCostSteps: 1,
    };
    const charge = TokenAccumulator.resolveCharge(ctx, ou, tokens);
    expect(charge.credits).toBe(upstreamCostToCredits(0.06, ou));
    expect(charge.upstreamCost).toMatchObject({
      upstreamCostUsd: 0.06,
      billingBasis: "upstream_cost",
    });
  });

  it("leaves the NanoGPT route on its own measured cost", () => {
    const nano = glmRoute(ApiProvider.NANO_GPT);
    const ctx: TokenCounters = {
      ...TokenAccumulator.emptyCounters(),
      tokenStepCount: 1,
      upstreamCostUsd: 0.03,
      upstreamCostSteps: 1,
    };
    expect(TokenAccumulator.resolveCharge(ctx, nano, tokens).credits).toBe(
      upstreamCostToCredits(0.03, nano),
    );
  });
});
