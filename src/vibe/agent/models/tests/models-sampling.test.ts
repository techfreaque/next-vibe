/**
 * A chat model runs with the sampling its vendor publishes. A new model without
 * a sourced value or an explicit "none" fails here, so it cannot fall back to
 * our own default unnoticed. Pure catalogue tests, no network.
 */

import { describe, expect, it } from "bun:test";

import { chatModelDefinitions, ChatModelId } from "../../ai-stream/models";
import { chatSamplingParams } from "../../ai-stream/repository/loop/helpers";

describe("vendor sampling", () => {
  it("is looked up for every chat model", () => {
    const gaps = Object.values(ChatModelId).filter((id) => {
      const { sampling } = chatModelDefinitions[id].features;
      return (
        !sampling?.source.startsWith("https://") ||
        !/^20\d\d-\d\d-\d\d$/.test(sampling.checked)
      );
    });
    // A new model needs its vendor's values with source and date, or an
    // explicit NoSampling entry (models/models.ts).
    expect(gaps).toEqual([]);
  });

  it("sends nothing to models that do not accept it", () => {
    expect(
      chatSamplingParams(chatModelDefinitions[ChatModelId.GEMINI_4_NEON].features),
    ).toEqual({});
  });

  it("keeps our own temperature where the vendor names none", () => {
    const { features } = chatModelDefinitions[ChatModelId.UNCENSORED_LM_V1_2];
    expect(chatSamplingParams(features)).toEqual({ temperature: 0.7 });
    expect(chatSamplingParams(features, 0.3)).toEqual({ temperature: 0.3 });
  });

  it("reaches the request", () => {
    const sent = (id: ChatModelId): ReturnType<typeof chatSamplingParams> =>
      chatSamplingParams(chatModelDefinitions[id].features);
    expect(sent(ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED)).toEqual({
      temperature: 1,
      topP: 1,
    });
    expect(sent(ChatModelId.KIMI_K3_1_PRO_OBLITERATUS)).toEqual({
      temperature: 0.95,
      topP: 0.95,
    });
    expect(sent(ChatModelId.VENICE_UNCENSORED)).toEqual({ temperature: 0.15 });
    expect(sent(ChatModelId.GLM_5_3_UNCENSORED)).toEqual({
      temperature: 1,
      topP: 0.95,
    });
  });
});
