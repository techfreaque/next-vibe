import { describe, expect, it } from "bun:test";

import { ChatModelId } from "../ai-stream/models";
import type { AgentEnvAvailability } from "../availability/env-availability";
import { ApiProvider } from "../models/models";
import { listBenchmarkModels } from "./models";

/** Production-like: direct/aggregator keys set, no unbottled inference relay. */
const prodLike: AgentEnvAvailability = {
  openRouter: true,
  claudeCode: false,
  voice: true,
  braveSearch: false,
  mojeekSearch: false,
  yepSearch: false,
  kagiSearch: false,
  anySearch: false,
  uncensoredAI: true,
  freedomGPT: false,
  gabAI: true,
  veniceAI: true,
  nanoGPT: true,
  openUncensored: true,
  aimlApi: true,
  scrappey: false,
  openAiImages: true,
  openAiStt: true,
  replicate: true,
  falAi: true,
  modelsLab: true,
  edenAiStt: false,
  deepgram: false,
  openAiTts: true,
  edenAiTts: false,
  elevenlabs: false,
  unbottledSystem: false,
  unbottledForce: false,
};

describe("listBenchmarkModels", () => {
  it("excludes UNBOTTLED-only models when no unbottled connection is active", () => {
    const ids = new Set(listBenchmarkModels(prodLike).map((m) => m.id));
    expect(ids.size).toBeGreaterThan(0);
    expect(ids.has(ChatModelId.GEMINI_3_PRO_IMAGE_PREVIEW)).toBe(false);
    expect(ids.has(ChatModelId.GEMINI_NANO_BANANA_2_1)).toBe(false);
  });

  it("includes UNBOTTLED-only models when connected to unbottled inference", () => {
    const connected: AgentEnvAvailability = {
      ...prodLike,
      unbottledSystem: true,
    };
    const ids = new Set(listBenchmarkModels(connected).map((m) => m.id));
    expect(ids.has(ChatModelId.GEMINI_3_PRO_IMAGE_PREVIEW)).toBe(true);
    expect(ids.has(ChatModelId.GEMINI_NANO_BANANA_2_1)).toBe(true);
  });

  it("keeps models with a transient route hold in the benchmark set", () => {
    const base = listBenchmarkModels(prodLike);
    const held: AgentEnvAvailability = {
      ...prodLike,
      heldRoutes: [
        {
          apiProvider: ApiProvider.NANO_GPT,
          providerModel: "anthropic/claude-opus-4.8",
          until: Date.now() + 60_000,
          code: "provider_temporarily_unavailable",
        },
      ],
    };
    const withHold = listBenchmarkModels(held);
    expect(withHold.map((m) => m.id)).toEqual(base.map((m) => m.id));
  });
});
