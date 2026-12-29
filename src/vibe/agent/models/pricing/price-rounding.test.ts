/**
 * What a media price shows is what it charges: one rounding at the source,
 * less than 1 % above the exact price and never below it.
 */
import { describe, expect, it } from "bun:test";

import { roundPrice, toLedgerCredits } from "@/credits/precision";
import { CREDIT_VALUE_USD } from "@/products/constants";

import { imageGenModelOptions } from "../../media/image-generation/models";
import { priceImageGeneration } from "../../media/image-generation/pricing";
import { musicGenModelOptions } from "../../media/music-generation/models";
import {
  resolveSoundEffectSeconds,
  soundEffectCredits,
  soundEffectModels,
  soundEffectProviderCredits,
} from "../../media/sound-effects/models";
import { calculateSttCharge, sttModelOptions } from "../../media/speech-to-text/models";
import {
  calculateTtsCharge,
  TtsChargeMeter,
  ttsModelOptions,
} from "../../media/text-to-speech/models";
import {
  resolveVideoClipSeconds,
  resolveVideoRequest,
  videoGenModelOptions,
} from "../../media/video-generation/models";
import {
  calculateCreditCost,
  calculateSttCreditCost,
  calculateTtsCreditCost,
  chargeForRouteCredits,
  isModelOptionImageBased,
  providerUsdToCredits,
  resolveMediaCharge,
  sttCreditsPerMinute,
} from "../models";

const MAX_UNIT_RISE = 1.01;

function expectFairPrice(price: number, exact: number, label: string): void {
  expect(price, label).toBeGreaterThanOrEqual(exact * (1 - 1e-9));
  expect(price / exact, label).toBeLessThan(MAX_UNIT_RISE);
  expect(roundPrice(price), label).toBe(price);
}

describe("media prices", () => {
  it("round every image and music price up by less than 1 %, and a receipt at list price charges the quote", () => {
    for (const option of [...imageGenModelOptions, ...musicGenModelOptions]) {
      const provider = option.creditCostPerImage ?? option.creditCostPerClip;
      if (provider === undefined) {
        continue;
      }
      const exact = providerUsdToCredits(provider * CREDIT_VALUE_USD, option);
      const quote = calculateCreditCost(option, 0, 0);
      expectFairPrice(quote, exact, option.id);
      expect(
        resolveMediaCharge(provider * CREDIT_VALUE_USD, quote, option).credits,
        option.id,
      ).toBe(quote);
      if (isModelOptionImageBased(option)) {
        const edit = priceImageGeneration(option, "", "", true);
        expect(
          resolveMediaCharge(
            edit.catalogProviderCredits * CREDIT_VALUE_USD,
            edit.creditCost,
            option,
          ).credits,
        ).toBe(edit.creditCost);
      }
    }
  });

  it("prices video at ledger precision, including a receipt at catalog cost", () => {
    for (const option of videoGenModelOptions) {
      const resolutions = [
        undefined,
        ...Object.keys(option.pricingByResolution ?? {}),
      ];
      for (const resolution of resolutions) {
        const provider =
          (resolution ? option.pricingByResolution?.[resolution] : undefined) ??
          option.creditCostPerSecond;
        const label = `${option.id} ${resolution ?? ""}`;
        for (const wanted of [4, 5, 8, 10]) {
          const duration = resolveVideoClipSeconds(option, wanted);
          const quote = resolveVideoRequest(option, { duration, resolution });
          if (quote.durationSeconds === duration && resolution) {
            expect(quote.creditCost, label).toBe(
              toLedgerCredits(
                providerUsdToCredits(
                  provider * duration * CREDIT_VALUE_USD,
                  option,
                ),
              ),
            );
          }
          expect(
            resolveMediaCharge(
              quote.catalogProviderCredits * CREDIT_VALUE_USD,
              quote.creditCost,
              option,
            ).credits,
            label,
          ).toBe(quote.creditCost);
        }
      }
    }
  });

  it("charge the quote when the receipt only rounds up its own unit", () => {
    const quote = toLedgerCredits(providerUsdToCredits(0.42));
    expect(resolveMediaCharge(0.4200005, quote).credits).toBe(quote);
    expect(resolveMediaCharge(0.4205, quote).credits).toBe(
      roundPrice(providerUsdToCredits(0.4205)),
    );
  });

  it("charge a cost that differs from the list price instead of the quote", () => {
    expect(resolveMediaCharge(0.5, 40).credits).toBe(
      roundPrice(providerUsdToCredits(0.5)),
    );
  });

  it("quotes each sound model at every available clip length", () => {
    for (const model of Object.values(soundEffectModels)) {
      for (let seconds = model.minSeconds; seconds <= model.maxSeconds; seconds++) {
        const serverSeconds = resolveSoundEffectSeconds(model, seconds);
        expect(soundEffectCredits(model, seconds), model.id).toBe(
          chargeForRouteCredits(model, soundEffectProviderCredits(model, serverSeconds)),
        );
      }
    }
  });

  it("charge speech at the shown price per 1,000 characters, whole or in pieces", () => {
    for (const option of ttsModelOptions) {
      const per1k = calculateTtsCreditCost(option, 1000);
      const usd = option.creditCostPerCharacter * CREDIT_VALUE_USD;
      expectFairPrice(
        per1k,
        providerUsdToCredits(usd * 1000, option.apiProvider),
        option.id,
      );
      for (const characters of [137, 600, 4321]) {
        const quote = calculateTtsCreditCost(option, characters);
        expect(quote).toBeCloseTo(roundPrice((per1k * characters) / 1000), 5);
        expect(calculateTtsCharge(option, characters, usd * characters)).toBe(
          quote,
        );
        const meter = new TtsChargeMeter();
        let paid = 0;
        for (let left = characters; left > 0; left -= 100) {
          const piece = Math.min(100, left);
          const held = meter.estimateCatalogCharge(option, piece);
          const due = meter.addChunk(option, piece, usd * piece);
          expect(due).toBeLessThanOrEqual(held + 1e-6);
          paid += due;
        }
        expect(paid).toBeCloseTo(quote, 5);
      }
    }
  });

  it("charge transcription at the shown price per minute", () => {
    for (const option of sttModelOptions) {
      const perMinute = sttCreditsPerMinute(option);
      expectFairPrice(
        perMinute,
        providerUsdToCredits(
          option.creditCostPerSecond * 60 * CREDIT_VALUE_USD,
          option.apiProvider,
        ),
        option.id,
      );
      for (const seconds of [0.25, 1.25, 60, 600, 3600]) {
        const quote = calculateSttCreditCost(option, seconds);
        if (option.minimumCreditsPerRequest === undefined && !option.roundUpAudioSeconds) {
          expect(quote).toBe(roundPrice((perMinute * seconds) / 60));
        }
        expect(
          calculateSttCharge(option, [
            { duration: seconds, providerCostUsd: undefined },
          ]).credits,
        ).toBe(quote);
      }
    }
  });
});
