import { describe, expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  ChatModelId,
  chatModelDefinitions,
} from "../../../ai-stream/models-definitions";
import {
  calculateSttCharge,
  SttModelId,
  sttModelOptions,
} from "../../../media/speech-to-text/models";
import { CommercialUse } from "../../commercial-use/enum";
import { ApiProvider, routeRetailCredits } from "../../models";
import { NanoGptPriceFetcher } from "./nano-gpt";

describe("NanoGPT cache tariffs", () => {
  it("converts the per-thousand cache fields independently of the ordinary rates", async () => {
    const id = "TheDrummer/Artemis-v1.1";
    const transport = spyOn(globalThis, "fetch").mockResolvedValueOnce(Response.json({data: [{
      id, pricing: { unit: "per_million_tokens", prompt: 0.1, completion: 0.45,
        firstContextThresholdTokens: 100000, inputPer1kTokensAboveFirstThreshold: 0.001, outputPer1kTokensAboveFirstThreshold: 0.002, cacheReadInputPer1kTokensAboveFirstThreshold: 0.00005, highContextThresholdTokens: 272000, inputPer1kTokensAbove200k: 0.002, outputPer1kTokensAbove200k: 0.004, cacheWriteInputPer1kTokens1hAbove200k: 0.007, cacheReadInputPer1kTokens: 0, cacheWriteInputPer1kTokens: 0.000125, cacheWriteInputPer1kTokens1h: 0.0002 },
    }]})).mockResolvedValueOnce(Response.json({data: []}));
    try {
      const result = await new NanoGptPriceFetcher().fetch(createEndpointLogger(false, defaultLocale));
      const tiers = result.settingsUpdates?.find(update => update.providerModel === id)?.tsLiteral;
      expect(tiers).toContain("minPromptTokens: 100001");
      expect(tiers).toContain("cacheReadTokenCost: 0.05");
      expect(tiers).toContain("minPromptTokens: 272001");
      expect(tiers).toContain("cacheWrite1hTokenCost: 7");
      const rates = Object.fromEntries(result.updates.filter(update => update.providerModel === id).map(update => [update.field, update.value]));
      expect(rates).toMatchObject({inputTokenCost: 0.1, outputTokenCost: 0.45, cacheReadTokenCost: 0, cacheWriteTokenCost: 0.125, cacheWrite1hTokenCost: 0.2});
    } finally {
      transport.mockRestore();
    }
  });
});

describe("NanoGPT input modalities", () => {
  it("verifies the Neon route without replacing the model's full modalities", async () => {
    const id = "google/gemini-4-neon";
    const transport = spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({
        data: [{
          id,
          context_length: 983040,
          pricing: { unit: "per_million_tokens", prompt: 3, completion: 15 },
          architecture: { input_modalities: ["text", "image"], output_modalities: ["text"] },
        }],
      }))
      .mockResolvedValueOnce(Response.json({ data: [] }));
    try {
      const result = await new NanoGptPriceFetcher().fetch(
        createEndpointLogger(false, defaultLocale),
      );
      expect(result.modalityUpdates).toContainEqual(
        expect.objectContaining({
          modelId: "gemini-4-neon",
          inputs: ["text", "image"],
          verifyOnly: true,
        }),
      );
      expect(result.updates.some(
        (update) => update.providerModel === id && update.field === "contextWindow",
      )).toBe(false);
    } finally {
      transport.mockRestore();
    }
  });

  it("keeps a route that rejects images text-only even when NanoGPT lists vision", async () => {
    // Prod 2026-11-30: Artemis is listed text+image, but NanoGPT answered an
    // image turn with "No available route for this model supports non-text
    // media input". A vision flag here skips the gap fill for it.
    const pricing = { unit: "per_million_tokens", prompt: 0.1, completion: 0.45 };
    const architecture = { input_modalities: ["text", "image"], output_modalities: ["text"] };
    const transport = spyOn(globalThis, "fetch").mockResolvedValueOnce(Response.json({data: [
      { id: "TheDrummer/Artemis-v1.1", pricing, architecture },
      { id: "deepseek/deepseek-v4.1-flash-uncensored", pricing, architecture },
      { id: "qwen/qwen3.8-27b-uncensored", pricing, architecture },
    ]})).mockResolvedValueOnce(Response.json({data: []}));
    try {
      const result = await new NanoGptPriceFetcher().fetch(createEndpointLogger(false, defaultLocale));
      const inputsOf = (enumKey: string): string | undefined =>
        result.modalityUpdates?.find((update) => update.enumKey === enumKey)?.inputs.join(",");
      expect(inputsOf("DRUMMER_ARTEMIS_31B") ?? "text").toBe("text");
      expect(inputsOf("QWEN_3_8_27B_UNCENSORED")).toBe("text,image");
      expect(inputsOf("VENICE_DEEPSEEK_V4_1_FLASH_UNCENSORED")).toBeUndefined();
    } finally {
      transport.mockRestore();
    }
  });
});

describe("NanoGPT output limits", () => {
  it("lists MiniMax M4 with the limit its host takes, in the reader and in the catalog", async () => {
    const pricing = { unit: "per_million_tokens", prompt: 0.8, completion: 3.1 };
    const listed = { "minimax/minimax-m4": 524_288, "tencent/hy4": 65_536 };
    const transport = spyOn(globalThis, "fetch").mockResolvedValueOnce(Response.json({
      data: Object.entries(listed).map(([id, max_output_tokens]) => ({ id, pricing, max_output_tokens })),
    })).mockResolvedValueOnce(Response.json({ data: [] }));
    try {
      const result = await new NanoGptPriceFetcher().fetch(createEndpointLogger(false, defaultLocale));
      const limitOf = (id: string): number | undefined =>
        result.updates.find((update) => update.providerModel === id && update.field === "maxOutputTokens")?.value;
      expect(limitOf("minimax/minimax-m4")).toBe(262_144);
      expect(limitOf("tencent/hy4")).toBe(65_536);
      const route = chatModelDefinitions[ChatModelId.MINIMAX_M4].providers.find(
        (provider) => provider.apiProvider === ApiProvider.NANO_GPT,
      );
      expect(route).toMatchObject({ maxOutputTokens: 262_144 });
    } finally {
      transport.mockRestore();
    }
  });
});

describe("NanoGPT speech prices", () => {
  it("refreshes the Qwen3 flat whole-second tariff and rounds fallback billing", async () => {
    const id = "qwen/qwen3-asr-0.6b";
    const transport = spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ data: [] }))
      .mockResolvedValueOnce(
        Response.json({
          data: [
            {
              id,
              pricing: {
                per_minute: 0.0001998,
                per_second: 0.00000333,
                billing_increment_seconds: 1,
                rounding: "ceil",
                currency: "USD",
              },
            },
          ],
        }),
      );
    try {
      const result = await new NanoGptPriceFetcher().fetch(
        createEndpointLogger(false, defaultLocale),
      );
      const route = sttModelOptions.find(
        (option) =>
          option.id === SttModelId.QWEN3_ASR_0_6B &&
          option.apiProvider === ApiProvider.NANO_GPT,
      );
      expect(route?.providerModel).toBe(id);
      expect(route?.commercialUse?.status).toBe(CommercialUse.ALLOWED);
      expect(result.updates).toContainEqual(
        expect.objectContaining({
          modelId: SttModelId.QWEN3_ASR_0_6B,
          field: "creditCostPerSecond",
          value: route?.creditCostPerSecond,
        }),
      );
      expect(route?.creditCostPerSecond).toBe(0.000333);
      if (route) {
        // Just past a whole second: the provider bills the next whole one.
        const seconds = 20.0001;
        const chunks = [{ duration: seconds, providerCostUsd: undefined }];
        const retail = (billedSeconds: number): number =>
          routeRetailCredits(route, billedSeconds * route.creditCostPerSecond);
        expect(calculateSttCharge(route, chunks).credits).toBeCloseTo(
          retail(21),
          6,
        );
        expect(
          calculateSttCharge({ ...route, roundUpAudioSeconds: false }, chunks)
            .credits,
        ).toBeCloseTo(retail(seconds), 6);
      }
    } finally {
      transport.mockRestore();
    }
  });
});
