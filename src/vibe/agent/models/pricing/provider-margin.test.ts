/**
 * Max 2026-12-06: always >= 30% net profit on every provider. Fails when a
 * markup, settlement factor, funding factor or new wallet evidence puts any
 * provider below the target. Fix the provider's cost factor in models.ts (or
 * the OpenUncensored settlement factor); never lower the target here.
 */

import { describe, expect, it } from "bun:test";

import { roundPrice } from "@/credits/precision";
import { CREDIT_VALUE_USD } from "@/products/constants";

import { chatModelOptionsPool } from "../../ai-stream/models";
import { ChatModelId } from "../../ai-stream/models-definitions";
import {
  getImageGenRoutes,
  imageGenModelOptions,
} from "../../media/image-generation/models";
import {
  musicGenModelDefinitions,
  musicGenModelOptions,
} from "../../media/music-generation/models";
import { sttModelOptions } from "../../media/speech-to-text/models";
import { ttsModelOptions } from "../../media/text-to-speech/models";
import {
  getVideoGenRoutes,
  videoClipCredits,
  videoGenModelOptions,
} from "../../media/video-generation/models";

import { mediaRefusalQuote } from "./media-refusal";
import {
  ApiProvider,
  calculateCreditCost,
  getModelPrice,
  getFreeTierCreditRatio,
  getProviderFundingFactor,
  getRouteFailedJobFactor,
  isProviderSellable,
  listedTokenRateToCredits,
  providerUsdToCredits,
  upstreamCostToCredits,
} from "../models";
import {
  MEDIA_MODEL_COST_EVIDENCE,
  type MediaModelCostEvidence,
  PAID_NET_CASH_PER_CREDIT_USD,
  PROVIDER_WALLET_EVIDENCE,
  providerNetMargin,
  providersBelowMarginTarget,
  TARGET_NET_MARGIN,
} from "./provider-margin";

/** Allow 1e-4 for rounding at the stated margin floors. */
const MARGIN_SLACK = 1e-4;

const videoRoutes = videoGenModelOptions.flatMap(({ id }) =>
  getVideoGenRoutes(id),
);

/** Credits the live route config charges for one evidence entry. */
function chargedCredits(evidence: MediaModelCostEvidence): number | null {
  const video = videoRoutes.find(
    (option) =>
      option.id === evidence.modelId &&
      option.apiProvider === evidence.apiProvider,
  );
  if (video) {
    return videoClipCredits(video, evidence.units, evidence.resolution);
  }
  const still =
    imageGenModelOptions
      .filter(({ id }) => id === evidence.modelId)
      .flatMap(({ id }) => getImageGenRoutes(id))
      .find((option) => option.apiProvider === evidence.apiProvider) ??
    musicGenModelOptions.find(
      (option) =>
        option.id === evidence.modelId &&
        option.apiProvider === evidence.apiProvider,
    );
  return still ? calculateCreditCost(still, 0, 0) : null;
}

function mediaNetMargin(evidence: MediaModelCostEvidence): number | null {
  const credits = chargedCredits(evidence);
  return credits === null
    ? null
    : 1 - evidence.cashUsd / (credits * PAID_NET_CASH_PER_CREDIT_USD);
}

describe("provider net margin guard", () => {
  it("keeps every provider at or above 30% net margin", () => {
    expect(providersBelowMarginTarget()).toEqual([]);
  });

  it("keeps the paid price of every sellable route above the floor on its own tariff", () => {
    const routes = [
      ...chatModelOptionsPool,
      ...imageGenModelOptions.flatMap(({ id }) => getImageGenRoutes(id)),
      ...videoRoutes,
      ...Object.values(musicGenModelDefinitions).flatMap((definition) =>
        definition.providers.filter((route) =>
          isProviderSellable(definition, route),
        ),
      ),
      ...ttsModelOptions,
      ...sttModelOptions,
    ];
    const below = routes.flatMap((route) => {
      const { id, apiProvider, providerModel } = route;
      const cashUsd = Math.max(
        getProviderFundingFactor(apiProvider),
        PROVIDER_WALLET_EVIDENCE[apiProvider]?.cashPerTariffUsd ?? 0,
      );
      const revenueUsd =
        providerUsdToCredits(1, route) * PAID_NET_CASH_PER_CREDIT_USD;
      const netMargin = 1 - cashUsd / revenueUsd;
      return netMargin < TARGET_NET_MARGIN
        ? [{ id, apiProvider, providerModel, netMargin }]
        : [];
    });
    expect(below).toEqual([]);
  });

  it("targets 32% on OpenRouter and 30% on other providers with the standard funding assumptions", () => {
    expect(providerNetMargin(ApiProvider.MODELSLAB)).toBeGreaterThanOrEqual(
      0.3 - MARGIN_SLACK,
    );
    expect(providerNetMargin(ApiProvider.OPENROUTER)).toBeGreaterThanOrEqual(
      0.32 - MARGIN_SLACK,
    );
  });

  it("keeps OpenUncensored above target when requests are charged at the reported cost", () => {
    expect(providerNetMargin(ApiProvider.OPENUNCENSORED)).toBeGreaterThan(
      TARGET_NET_MARGIN,
    );
    expect(
      providerNetMargin(ApiProvider.OPENUNCENSORED),
    ).toBeGreaterThanOrEqual(0.304 - MARGIN_SLACK);
  });

  it("keeps AI/ML API at target: its hand-kept tariff is the real per-job charge", () => {
    expect(providerNetMargin(ApiProvider.AIMLAPI)).toBeGreaterThanOrEqual(
      TARGET_NET_MARGIN - MARGIN_SLACK,
    );
  });

  it("cites a source for every wallet factor", () => {
    for (const evidence of Object.values(PROVIDER_WALLET_EVIDENCE)) {
      expect(evidence.cashPerTariffUsd).toBeGreaterThan(0);
      expect(evidence.source.length).toBeGreaterThan(20);
    }
  });

  it("keeps ModelsLab at target: per-job wallet debits match listed prices", () => {
    expect(providerNetMargin(ApiProvider.MODELSLAB)).toBeGreaterThanOrEqual(
      TARGET_NET_MARGIN - MARGIN_SLACK,
    );
  });
});

describe("NanoGPT chat model net margin", () => {
  it("covers Sonnet's remaining failed attempts after removing speculative summary spend", () => {
    const sonnet = chatModelOptionsPool.find(
      (option) =>
        option.id === ChatModelId.CLAUDE_SONNET_5_5 &&
        option.apiProvider === ApiProvider.NANO_GPT,
    );
    expect(sonnet).toBeDefined();
    if (!sonnet) {
      return;
    }

    // Attribute both Dec 24 attempts with no customer debit to paid usage.
    const paidUsd = 1.0478942;
    const remainingAbsorbedUsd = 0.086588 + 0.103882;
    const credits = upstreamCostToCredits(paidUsd, sonnet);
    const netMargin =
      1 -
      (paidUsd + remainingAbsorbedUsd) /
        (credits * PAID_NET_CASH_PER_CREDIT_USD);
    expect(netMargin).toBeGreaterThanOrEqual(TARGET_NET_MARGIN);

    // The fallback prices all output, cache reads and both write durations.
    const tariffUsd =
      (5_000 * 2 + 2_000 * 10 + 2_000 * 0.1 + 2_000 * 2.5 + 1_000 * 4) /
      1_000_000;
    expect(
      calculateCreditCost(sonnet, 10_000, 2_000, 2_000, 3_000, 0, 1_000),
    ).toBe(upstreamCostToCredits(tariffUsd, sonnet));
  });

  it("keeps Neon above target when compaction runs only on demand", () => {
    const neon = chatModelOptionsPool.find(
      (option) =>
        option.id === ChatModelId.GEMINI_4_NEON &&
        option.apiProvider === ApiProvider.NANO_GPT,
    );
    expect(neon && getRouteFailedJobFactor(neon)).toBe(1.15);

    // December 25 UTC: keep the cash yield from the same period as the
    // recorded wallet debits so this comparison measures the summary cost.
    const observedCredits = 194.898518;
    const observedNetCashPerCreditUsd = 0.008909;
    const revenue = observedCredits * observedNetCashPerCreditUsd;
    const deliveredUsd = 1.15887645;
    const unusedSummaryUsd = 0.089331;
    expect(1 - (deliveredUsd + unusedSummaryUsd) / revenue).toBeLessThan(
      TARGET_NET_MARGIN,
    );
    expect(1 - deliveredUsd / revenue).toBeGreaterThanOrEqual(
      TARGET_NET_MARGIN,
    );
  });

  it("covers Terra's billed refusals on both reported and catalog-priced usage", () => {
    const terra = chatModelOptionsPool.find(
      (option) =>
        option.id === ChatModelId.GPT_6_1_TERRA &&
        option.apiProvider === ApiProvider.NANO_GPT,
    );
    expect(terra).toBeDefined();
    if (!terra) {
      return;
    }

    // 272K+ context rates: 200K fresh, 50K cache reads, 50K writes, 2K output.
    const tariffUsd =
      (200_000 * 2 + 50_000 * 0.1 + 50_000 * 2.5 + 2_000 * 7.5) / 1_000_000;
    expect(calculateCreditCost(terra, 300_000, 2_000, 50_000, 50_000)).toBe(
      upstreamCostToCredits(tariffUsd, terra),
    );

    // December 25 UTC: charge successful usage and keep the refusal cost absorbed.
    const nonFreeUsd = 0.3962244;
    const freeUsd = 0.2709736;
    const absorbedUsd = 0.03800285;
    const freeRatio = getFreeTierCreditRatio(ApiProvider.NANO_GPT);
    const credits =
      upstreamCostToCredits(nonFreeUsd, terra) +
      upstreamCostToCredits(freeUsd, terra) * freeRatio;
    const cash = nonFreeUsd + freeUsd + absorbedUsd;
    expect(
      1 - cash / (credits * PAID_NET_CASH_PER_CREDIT_USD),
    ).toBeGreaterThanOrEqual(TARGET_NET_MARGIN);

    // Even attributing all of the refusals to subscription-funded usage.
    const paidUsd = 0.18511765;
    const paidRevenue =
      upstreamCostToCredits(paidUsd, terra) * PAID_NET_CASH_PER_CREDIT_USD;
    expect(1 - (paidUsd + absorbedUsd) / paidRevenue).toBeGreaterThanOrEqual(
      TARGET_NET_MARGIN,
    );

    const failover = chatModelOptionsPool.find(
      (option) =>
        option.id === ChatModelId.GPT_6_1_TERRA &&
        option.apiProvider === ApiProvider.AIMLAPI,
    );
    expect(failover && getRouteFailedJobFactor(failover)).toBe(1);
  });
});

describe("media model net margin guard", () => {
  it("prices every measured media model from a live route", () => {
    for (const evidence of MEDIA_MODEL_COST_EVIDENCE) {
      expect({
        modelId: evidence.modelId,
        credits: chargedCredits(evidence),
      }).not.toEqual({ modelId: evidence.modelId, credits: null });
      expect(evidence.source.length).toBeGreaterThan(20);
    }
  });

  it("keeps every measured media model at or above 30% net margin", () => {
    const below = MEDIA_MODEL_COST_EVIDENCE.map((evidence) => ({
      modelId: evidence.modelId,
      apiProvider: evidence.apiProvider,
      netMargin: mediaNetMargin(evidence),
    })).filter(
      ({ netMargin }) => netMargin === null || netMargin < TARGET_NET_MARGIN,
    );
    expect(below).toEqual([]);
  });

  it("quotes Grok video refusals at the provider rate and removes the surcharge from delivered clips", () => {
    const lite = videoGenModelOptions.find(
      (option) =>
        option.id === "grok-imagine-video-1.5-lite" &&
        option.apiProvider === ApiProvider.OPENROUTER,
    );
    expect(lite && getRouteFailedJobFactor(lite)).toBe(1);
    // A refusal recovers the funded provider charge of the default clip
    // (5 s x 3 credits/s) at the net cash rate, rounded like a price.
    const refusalUsd =
      (lite?.creditCostPerSecond ?? 0) *
      (lite?.defaultDurationSeconds ?? 0) *
      CREDIT_VALUE_USD *
      getProviderFundingFactor(ApiProvider.OPENROUTER);
    expect(refusalUsd).toBeGreaterThan(0);
    expect(lite && mediaRefusalQuote(lite)).toEqual({
      provider: "xAI",
      credits: roundPrice(refusalUsd / PAID_NET_CASH_PER_CREDIT_USD),
    });
    // Seedance rejections are not billed by OpenRouter: no surcharge.
    const seedance = videoGenModelOptions.find(
      (option) =>
        option.providerModel === "bytedance/seedance-2.0" &&
        option.apiProvider === ApiProvider.OPENROUTER,
    );
    expect(seedance && getRouteFailedJobFactor(seedance)).toBe(1);
    expect(seedance && mediaRefusalQuote(seedance)).toBeUndefined();
  });

  it("covers the billed Grok 4.7 attempts measured on December 12 UTC", () => {
    const grok = chatModelOptionsPool.find(
      (option) =>
        option.id === ChatModelId.GROK_4_7 &&
        option.apiProvider === ApiProvider.OPENROUTER,
    );
    expect(grok).toBeDefined();
    if (!grok) {
      return;
    }
    expect(getRouteFailedJobFactor(grok)).toBe(1.27);
    // Reported cost and listed rates carry the factor; the bare provider does not.
    expect(upstreamCostToCredits(1, grok)).toBeCloseTo(
      upstreamCostToCredits(1, ApiProvider.OPENROUTER) * 1.27,
      0,
    );
    expect(listedTokenRateToCredits(2, grok)).toBeCloseTo(
      listedTokenRateToCredits(2, ApiProvider.OPENROUTER) * 1.27,
      6,
    );
    const cashPerLedgerUsd =
      (PROVIDER_WALLET_EVIDENCE[ApiProvider.OPENROUTER]?.cashPerTariffUsd ??
        1) *
      (3.5071835 / 2.7995315);
    const revenuePerLedgerUsd =
      (upstreamCostToCredits(100, grok) / 100) * PAID_NET_CASH_PER_CREDIT_USD;
    expect(1 - cashPerLedgerUsd / revenuePerLedgerUsd).toBeGreaterThanOrEqual(
      TARGET_NET_MARGIN,
    );
    // Other OpenRouter chat routes keep the bare provider price.
    const kimi = chatModelOptionsPool.find(
      (option) =>
        option.id === ChatModelId.KIMI_K3 &&
        option.apiProvider === ApiProvider.OPENROUTER,
    );
    expect(kimi && getRouteFailedJobFactor(kimi)).toBe(1);
  });

  it("uses the same Grok retail price in the catalog and at checkout", () => {
    const lite = videoGenModelOptions.find(
      (option) =>
        option.id === "grok-imagine-video-1.5-lite" &&
        option.apiProvider === ApiProvider.OPENROUTER,
    );
    expect(lite).toBeDefined();
    if (lite?.defaultDurationSeconds !== undefined) {
      // Model pages, the selector and blog tables read getModelPrice; the
      // pre-flight and the charge read videoClipCredits. They must agree.
      expect(getModelPrice(lite)).toBe(
        videoClipCredits(lite, lite.defaultDurationSeconds, undefined),
      );
    }
  });
});

describe("chat route paid margin after unsuccessful attempts", () => {
  // December 19–26 UTC: allocate route overhead in proportion to delivered
  // provider cost at the cash yield of the price step under test.
  it.each([
    [ChatModelId.GEMINI_4_NEON, ApiProvider.NANO_GPT, 4.75183, 0.568137],
    [ChatModelId.QWEN4_DEALIGNAI, ApiProvider.NANO_GPT, 0.647606, 0.07679013],
    [ChatModelId.QWEN_3_8_FLASH, ApiProvider.OPENROUTER, 0.545893, 0.072404716],
    [
      ChatModelId.ABLITERATED_LARGE_FLASH_V2,
      ApiProvider.VENICE_AI,
      0.789674,
      0.20415475,
    ],
  ] as const)(
    "covers absorbed costs for %s on %s",
    (modelId, provider, delivered, absorbed) => {
      const route = chatModelOptionsPool.find(
        (option) => option.id === modelId && option.apiProvider === provider,
      );
      expect(route).toBeDefined();
      if (!route) {
        return;
      }
      const cash = (delivered + absorbed) * getProviderFundingFactor(provider);
      const revenue =
        upstreamCostToCredits(delivered, route) * PAID_NET_CASH_PER_CREDIT_USD;
      expect(1 - cash / revenue).toBeGreaterThanOrEqual(TARGET_NET_MARGIN);
    },
  );
});
