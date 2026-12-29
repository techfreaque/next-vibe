/**
 * TTS / STT billing: every voice and transcription route bills its OWN
 * provider rate x the standard markup, never the old flat Polly / Whisper
 * constants. Real provider costs win when reported.
 *
 * Provider rates are written out here; the funding fee and the markup come from
 * the price code (retail()), because the markup rises with the price ramp.
 */

import { describe, expect, it } from "bun:test";

import { roundPrice, toLedgerCredits } from "@/credits/precision";

import {
  ApiProvider,
  calculateSttCreditCost,
  calculateTtsCreditCost,
  getModelPrice,
  getModelPriceBasis,
  getProviderFundingFactor,
  getProviderMarkupFactor,
  PRICE_REFERENCE_TTS_CHARS,
  ttsBilledCharacters,
} from "../../models/models";
import sttEndpoints from "../speech-to-text/definition";
import sttHotkeyEndpoints from "../speech-to-text/hotkey/definition";
import {
  buildSttUpstreamCost,
  calculateSttCharge,
  SttModelId,
  sttModelOptions,
} from "../speech-to-text/models";
import ttsEndpoints from "./definition";
import {
  calculateTtsCharge,
  calculateTtsUpstreamCost,
  estimateReadAloudCredits,
  TtsChargeMeter,
  TtsModelId,
  ttsModelOptions,
} from "./models";
import { PRIMARY_VOICE_CLONE_ROUTE } from "./voices/clone-models";

function ttsRate(
  id: TtsModelId,
  apiProvider: ApiProvider,
): { creditCostPerCharacter: number; apiProvider: ApiProvider } {
  const option = ttsModelOptions.find(
    (o) => o.id === id && o.apiProvider === apiProvider,
  );
  expect(option, `${apiProvider} route for ${id}`).toBeDefined();
  return {
    apiProvider,
    creditCostPerCharacter: option?.creditCostPerCharacter ?? Number.NaN,
  };
}

function sttRate(
  id: SttModelId,
  apiProvider: ApiProvider,
): { creditCostPerSecond: number; apiProvider: ApiProvider } {
  const option = sttModelOptions.find(
    (o) => o.id === id && o.apiProvider === apiProvider,
  );
  expect(option, `${apiProvider} route for ${id}`).toBeDefined();
  return {
    apiProvider,
    creditCostPerSecond: option?.creditCostPerSecond ?? Number.NaN,
  };
}

/** What a user pays for this many provider credits, as shown and charged. */
function retail(providerCredits: number, apiProvider: ApiProvider): number {
  return roundPrice(
    providerCredits *
      getProviderFundingFactor(apiProvider) *
      getProviderMarkupFactor(apiProvider),
  );
}

describe("TTS charge per voice", () => {
  it("bills an ElevenLabs voice at its own rate (8 provider credits per 1k chars)", () => {
    const rate = ttsRate(TtsModelId.ELEVENLABS_RACHEL, ApiProvider.ELEVENLABS);
    expect(rate.creditCostPerCharacter).toBe(0.008);
    expect(calculateTtsCharge(rate, 1000, undefined)).toBeCloseTo(
      retail(8, rate.apiProvider),
      5,
    );
  });

  it("bills the same ElevenLabs voice on v4 Turbo at half the v4 rate", () => {
    const v4 = ttsModelOptions.find(
      (o) =>
        o.id === TtsModelId.ELEVENLABS_RACHEL &&
        o.apiProvider === ApiProvider.ELEVENLABS,
    );
    const turbo = ttsModelOptions.find(
      (o) =>
        o.id === TtsModelId.ELEVENLABS_RACHEL_TURBO &&
        o.apiProvider === ApiProvider.ELEVENLABS,
    );
    expect(v4?.providerModel).toBe("eleven_v4:21m00Tcm4TlvDq8ikWAM");
    expect(turbo?.providerModel).toBe("eleven_v4_turbo:21m00Tcm4TlvDq8ikWAM");
    const rate = ttsRate(
      TtsModelId.ELEVENLABS_RACHEL_TURBO,
      ApiProvider.ELEVENLABS,
    );
    expect(rate.creditCostPerCharacter).toBe(0.004);
    expect(calculateTtsCharge(rate, 1000, undefined)).toBeCloseTo(
      retail(4, rate.apiProvider),
      5,
    );
  });

  it("bills a cheap Kokoro voice at its own rate", () => {
    const rate = ttsRate(TtsModelId.KOKORO_BELLA, ApiProvider.NANO_GPT);
    expect(calculateTtsCharge(rate, 1000, undefined)).toBeCloseTo(
      retail(0.17, rate.apiProvider),
      5,
    );
  });

  it("bills the default OpenAI voice at its own rate", () => {
    const rate = ttsRate(TtsModelId.OPENAI_NOVA, ApiProvider.OPENAI_TTS);
    expect(calculateTtsCharge(rate, 1000, undefined)).toBeCloseTo(
      retail(1.5, rate.apiProvider),
      5,
    );
  });

  it("prefers the provider's real cost (Eden AI) over the list rate", () => {
    const rate = ttsRate(TtsModelId.OPENAI_NOVA, ApiProvider.EDEN_AI_TTS);
    expect(calculateTtsCharge(rate, 1000, 0.016)).toBeCloseTo(
      retail(1.6, rate.apiProvider),
      5,
    );
    // Zero or missing cost falls back to the per-character rate.
    expect(calculateTtsCharge(rate, 1000, 0)).toBeCloseTo(
      retail(1.6, rate.apiProvider),
      5,
    );
  });

  it("never bills zero characters", () => {
    const rate = ttsRate(TtsModelId.OPENAI_NOVA, ApiProvider.OPENAI_TTS);
    expect(calculateTtsCharge(rate, 0, undefined)).toBe(0);
  });
});

describe("displayed TTS price equals the TTS charge", () => {
  it("models-tool price is the charge for its stated characters, and per-1k is the 1,000-character charge", () => {
    expect(ttsModelOptions.length).toBeGreaterThan(0);
    for (const option of ttsModelOptions) {
      const basis = getModelPriceBasis(option);
      expect(basis.unit, option.id).toBe("characters");
      if (basis.unit !== "characters") {
        continue;
      }
      expect(basis.amount).toBe(PRICE_REFERENCE_TTS_CHARS);
      expect(getModelPrice(option), option.id).toBe(
        calculateTtsCharge(option, basis.amount, undefined),
      );
      expect(basis.per1kCharacters, option.id).toBe(
        calculateTtsCharge(option, 1000, undefined),
      );
    }
  });

  it("a long ElevenLabs v3 clip bills its characters at the displayed per-1k rate", () => {
    const option = ttsModelOptions.find(
      (o) => o.id === TtsModelId.ELEVENLABS_JESSICA_V3,
    );
    expect(option).toBeDefined();
    if (!option) {
      return;
    }
    const basis = getModelPriceBasis(option);
    const per1k =
      basis.unit === "characters" ? basis.per1kCharacters : Number.NaN;
    const charge = calculateTtsCharge(option, 3791, undefined);
    // Each charge rounds up to 0.1 credit once; the per-1k rate rounds too.
    expect(Math.abs(charge - (per1k * 3791) / 1000)).toBeLessThan(0.5);
    // The 600-character list price is NOT the 1,000-character price.
    expect(getModelPrice(option)).toBeLessThan(per1k);
  });
});

describe("streamed TTS (call mode) bills the total once, not per chunk", () => {
  it("sums to the single-request charge, no per-chunk round-up and no double charge", () => {
    const rate = ttsRate(TtsModelId.KOKORO_BELLA, ApiProvider.NANO_GPT);
    const meter = new TtsChargeMeter();
    let deducted = 0;
    // 20 chunks of 50 chars = 1000 chars
    for (let i = 0; i < 20; i++) {
      deducted += meter.addChunk(rate, 50, undefined);
    }
    expect(deducted).toBeCloseTo(calculateTtsCharge(rate, 1000, undefined), 5);
    expect(meter.total).toBe(calculateTtsCharge(rate, 1000, undefined));
  });

  it("mixes real-cost and rate chunks", () => {
    const rate = ttsRate(TtsModelId.OPENAI_NOVA, ApiProvider.EDEN_AI_TTS);
    const meter = new TtsChargeMeter();
    const a = meter.addChunk(rate, 500, 0.008);
    const b = meter.addChunk(rate, 500, undefined);
    expect(a + b).toBeCloseTo(retail(1.6, rate.apiProvider), 5);
  });
});

describe("read-aloud price hint", () => {
  it("prices each player chunk at the voice's rate", () => {
    const sentence = "This sentence is exactly long enough to matter here. ";
    const text = sentence.repeat(40);
    const eleven = estimateReadAloudCredits(text, TtsModelId.ELEVENLABS_RACHEL);
    const kokoro = estimateReadAloudCredits(text, TtsModelId.KOKORO_BELLA);
    expect(eleven).toBeGreaterThan(kokoro * 20);
    expect(estimateReadAloudCredits("", TtsModelId.OPENAI_NOVA)).toBe(0);
  });
});

describe("STT charge per model", () => {
  it("bills Whisper (OpenAI) 60 s at its own rate", () => {
    const rate = sttRate(SttModelId.OPENAI_WHISPER, ApiProvider.OPENAI_STT);
    expect(
      calculateSttCharge(rate, [{ duration: 60, providerCostUsd: undefined }])
        .credits,
    ).toBeCloseTo(retail(0.6, rate.apiProvider), 5);
  });

  it("bills Whisper Large V3 (NanoGPT) at its cheap rate, not the flat Whisper rate", () => {
    const rate = sttRate(SttModelId.WHISPER_LARGE_V3, ApiProvider.NANO_GPT);
    expect(
      calculateSttCharge(rate, [{ duration: 60, providerCostUsd: undefined }])
        .credits,
    ).toBeCloseTo(retail(60 * rate.creditCostPerSecond, rate.apiProvider), 5);
  });

  it("bills Nemotron ASR above its upstream cost", () => {
    const rate = sttRate(SttModelId.NEMOTRON_ASR, ApiProvider.NANO_GPT);
    const { credits } = calculateSttCharge(rate, [
      { duration: 60, providerCostUsd: undefined },
    ]);
    expect(credits).toBeCloseTo(
      retail(60 * rate.creditCostPerSecond, rate.apiProvider),
      5,
    );
    expect(credits).toBeGreaterThan(60 * rate.creditCostPerSecond);
  });

  it("reserves NanoGPT Whisper's $0.001 request floor, so a short clip's real cost fits its hold", () => {
    const route = sttModelOptions.find(
      (o) =>
        o.id === SttModelId.WHISPER_LARGE_V3 &&
        o.apiProvider === ApiProvider.NANO_GPT,
    );
    expect(route?.minimumCreditsPerRequest).toBe(0.1);
    if (route) {
      // Prod 2026-12-18: a 15.4 s clip reserved 0.1 credits, NanoGPT billed $0.001, more than the hold.
      const reserved = calculateSttCharge(route, [
        { duration: 15.4, providerCostUsd: undefined },
      ]).credits;
      const settled = calculateSttCharge(route, [
        { duration: 15.4, providerCostUsd: 0.001 },
      ]).credits;
      const floor = retail(0.1, route.apiProvider);
      expect(reserved).toBeCloseTo(floor, 5);
      expect(settled).toBeLessThanOrEqual(reserved);
      expect(calculateSttCreditCost(route, 15.4)).toBeCloseTo(floor, 5);
      expect(calculateSttCreditCost(route, 0)).toBe(0);
    }
  });

  it("prefers the provider's real cost (NanoGPT usage.cost, Eden AI cost)", () => {
    const rate = sttRate(SttModelId.WHISPER_LARGE_V3, ApiProvider.NANO_GPT);
    const charge = calculateSttCharge(rate, [
      { duration: 30, providerCostUsd: 0.001 },
    ]);
    expect(charge.credits).toBeCloseTo(retail(0.1, rate.apiProvider), 5);
    expect(charge.providerCostChunks).toBe(1);
  });

  it("adds chunks once and charges a 1 s minimum when the provider reports nothing", () => {
    const rate = sttRate(SttModelId.OPENAI_WHISPER, ApiProvider.OPENAI_STT);
    const charge = calculateSttCharge(rate, [
      { duration: 30, providerCostUsd: undefined },
      { duration: 30, providerCostUsd: undefined },
      { duration: 0, providerCostUsd: undefined },
    ]);
    expect(charge.credits).toBeCloseTo(
      retail(61 * rate.creditCostPerSecond, rate.apiProvider),
      5,
    );
    expect(charge.minimumChunks).toBe(1);
  });
});

describe("OpenRouter audio funding", () => {
  it("reserves each streamed chunk at the same cumulative precision used to settle it", () => {
    const voice = PRIMARY_VOICE_CLONE_ROUTE;
    const meter = new TtsChargeMeter();
    const singleChunk = calculateTtsCreditCost(voice, 3);

    expect(meter.estimateCatalogCharge(voice, 3)).toBe(singleChunk);
    expect(meter.addChunk(voice, 3, undefined)).toBe(singleChunk);

    const secondHold = meter.estimateCatalogCharge(voice, 3);
    const combined = calculateTtsCreditCost(voice, 6);
    expect(combined).toBe(
      roundPrice(6 * retail(voice.creditCostPerCharacter, voice.apiProvider)),
    );
    expect(combined).toBeGreaterThan(singleChunk);
    expect(secondHold).toBe(toLedgerCredits(combined - singleChunk));
    expect(meter.estimateCatalogCharge(voice, 3)).toBe(secondHold);
    expect(meter.addChunk(voice, 3, undefined)).toBe(secondHold);
    expect(meter.total).toBe(combined);
  });

  it("includes the 1.134 funding factor in quotes and settled TTS and STT", () => {
    expect(getProviderFundingFactor(ApiProvider.OPENROUTER)).toBe(1.134);
    // 1 provider credit in every case below.
    const price = retail(1, ApiProvider.OPENROUTER);
    const voice = {
      apiProvider: ApiProvider.OPENROUTER,
      creditCostPerCharacter: 0.001,
    };
    const transcription = {
      apiProvider: ApiProvider.OPENROUTER,
      creditCostPerSecond: 0.01,
    };
    const meter = new TtsChargeMeter();
    meter.addChunk(voice, 500, undefined);
    meter.addChunk(voice, 500, 0.005);
    expect(calculateTtsCreditCost(voice, 1000)).toBeCloseTo(price, 5);
    expect(calculateTtsCharge(voice, 1000, 0.01)).toBeCloseTo(price, 5);
    expect(meter.total).toBeCloseTo(price, 5);
    // Transcription is priced per minute: 100 s at the rounded minute rate.
    const minute = retail(0.6, ApiProvider.OPENROUTER);
    const audioPrice = roundPrice((minute * 100) / 60);
    expect(calculateSttCreditCost(transcription, 100)).toBe(audioPrice);
    expect(
      calculateSttCharge(transcription, [
        { duration: 100, providerCostUsd: 0.01 },
      ]).credits,
    ).toBe(audioPrice);
  });
});

describe("no double charge", () => {
  it("TTS, STT and the STT hotkey carry no endpoint-level credits on top of the per-model charge", () => {
    expect(ttsEndpoints.POST.credits).toBeUndefined();
    expect(sttEndpoints.POST.credits).toBeUndefined();
    expect(sttHotkeyEndpoints.POST.credits).toBeUndefined();
  });
});

describe("TTS and STT upstream cost recording", () => {
  it("bills a verified OpenRouter receipt and prices only the unverified chunks", () => {
    const voice = {
      apiProvider: ApiProvider.OPENROUTER,
      creditCostPerCharacter: 0.0022,
    };
    const meter = new TtsChargeMeter();
    expect(calculateTtsCharge(voice, 1000, 0)).toBe(0);
    // $0.015 receipt + 100 unverified characters x 0.0022 credits.
    const price = retail(1.5 + 0.22, voice.apiProvider);
    expect(calculateTtsCharge(voice, 1000, 0.015, 100)).toBeCloseTo(price, 5);
    expect(meter.addChunk(voice, 1000, 0.015, 100)).toBeCloseTo(price, 5);
    const cost = meter.consumePendingCost(voice.apiProvider);
    expect(cost?.upstreamCostUsd).toBe(0.015);
    expect(cost?.fallbackCostUsd).toBeCloseTo(0.0022, 9);
    expect(cost?.billingBasis).toBe("mixed");
  });

  it("records provider-reported cost as upstream_cost and list-rate TTS as token_price fallback", () => {
    const edenCost = calculateTtsUpstreamCost(
      { creditCostPerCharacter: 0.0016, apiProvider: ApiProvider.EDEN_AI_TTS },
      1000,
      0.016,
    );
    expect(edenCost).toEqual({
      upstreamCostUsd: 0.016,
      fallbackCostUsd: 0,
      upstreamProvider: null,
      billingBasis: "upstream_cost",
    });

    const fallbackCost = calculateTtsUpstreamCost(
      { creditCostPerCharacter: 0.0016, apiProvider: ApiProvider.EDEN_AI_TTS },
      1000,
      undefined,
    );
    expect(fallbackCost?.upstreamCostUsd).toBe(0);
    expect(fallbackCost?.fallbackCostUsd).toBeCloseTo(0.016, 12);
    expect(fallbackCost?.billingBasis).toBe("token_price");

    expect(
      calculateTtsUpstreamCost(
        { creditCostPerCharacter: 0.0016, apiProvider: ApiProvider.UNBOTTLED },
        1000,
        undefined,
      ),
    ).toBeUndefined();
  });

  it("carries pending chunk cost across 0-credit streamed TTS chunks and drains on debit", () => {
    const rate = ttsRate(TtsModelId.KOKORO_BELLA, ApiProvider.NANO_GPT);
    const meter = new TtsChargeMeter();
    let totalFallbackUsd = 0;
    for (let i = 0; i < 20; i++) {
      const due = meter.addChunk(rate, 50, undefined);
      if (due > 0) {
        const cost = meter.consumePendingCost(ApiProvider.NANO_GPT);
        expect(cost?.billingBasis).toBe("token_price");
        totalFallbackUsd += cost?.fallbackCostUsd ?? 0;
      }
    }
    // Drain any final fractional carryover for conservation check
    const tail = meter.consumePendingCost(ApiProvider.NANO_GPT);
    totalFallbackUsd += tail?.fallbackCostUsd ?? 0;
    // 1000 chars x 0.00017 credits/char x $0.01/credit = $0.0017
    expect(totalFallbackUsd).toBeCloseTo(0.0017, 12);
  });

  it("separates reported upstreamCostUsd and listed fallbackCostUsd in STT charges", () => {
    const rate = sttRate(SttModelId.OPENAI_WHISPER, ApiProvider.OPENAI_STT);
    const mixed = calculateSttCharge(rate, [
      { duration: 30, providerCostUsd: 0.002 },
      { duration: 30, providerCostUsd: undefined },
    ]);
    expect(mixed.upstreamCostUsd).toBeCloseTo(0.002, 12);
    expect(mixed.fallbackCostUsd).toBeCloseTo(0.003, 12);
    const meta = buildSttUpstreamCost(ApiProvider.EDEN_AI_STT, mixed);
    expect(meta?.billingBasis).toBe("mixed");
    expect(meta?.upstreamCostUsd).toBeCloseTo(0.002, 12);
    expect(meta?.fallbackCostUsd).toBeCloseTo(0.003, 12);
    expect(buildSttUpstreamCost(ApiProvider.UNBOTTLED, mixed)).toBeUndefined();
  });
});

describe("TTS billed characters", () => {
  it("counts Han ideographs twice for MiniMax speech, everything else once", () => {
    const minimax = {
      providerModel: "minimax/speech-2.8-hd:English_radiant_girl",
    };
    const eleven = { providerModel: "elevenlabs/eleven-v4:river" };
    // OpenRouter receipts 12-19: these billed 22, 10, 37 and 38 characters.
    expect(ttsBilledCharacters(minimax, "你好，这是一个语音测试。")).toBe(22);
    expect(ttsBilledCharacters(minimax, "こんにちはありがとう")).toBe(10);
    expect(
      ttsBilledCharacters(minimax, "Grüße aus Köln, schön dass Sie hören."),
    ).toBe(37);
    expect(
      ttsBilledCharacters(minimax, "Привет, это короткий тест модели речи."),
    ).toBe(38);
    expect(ttsBilledCharacters(eleven, "你好，这是一个语音测试。")).toBe(12);
  });
});
