/**
 * A chat model runs with the sampling its vendor publishes. A model without a
 * published value is listed here by name, so a new model cannot fall back to
 * our own default unnoticed. Pure catalogue tests, no network.
 */

import { describe, expect, it } from "bun:test";

import { chatModelDefinitions, ChatModelId } from "./models";
import { chatSamplingParams } from "./repository/loop/helpers";

/** Open-weight makers whose cards or generation configs name the sampling. */
const PUBLISHING_MAKERS = new Set([
  "zAi",
  "deepSeek",
  "moonshotAI",
  "miniMax",
  "xiaomi",
  "tencent",
  "alibaba",
]);

/** Their models without a published value: closed weights or a silent card. */
const UNPUBLISHED = [
  ChatModelId.GLM_5_TURBO,
  ChatModelId.GLM_4_5_AIR,
  ChatModelId.GLM_4_5V,
  ChatModelId.MINIMAX_M4,
  ChatModelId.QWEN_3_6_PLUS_UNCENSORED,
  ChatModelId.QWEN_3_7_FLASH,
  ChatModelId.QWEN_3_8_MAX,
  ChatModelId.QWEN_3_8_FLASH,
  ChatModelId.QWEN_4_MAX,
  ChatModelId.QWEN_FLASH,
  ChatModelId.DEEPSEEK_V4_PRO_QWEN_3_5_9B_HERETIC,
];

describe("vendor sampling", () => {
  it("is set for every model whose maker publishes it", () => {
    const missing = Object.values(ChatModelId).filter((id) => {
      const model = chatModelDefinitions[id];
      return PUBLISHING_MAKERS.has(model.by) && !model.features.sampling;
    });
    expect(missing.toSorted()).toEqual(UNPUBLISHED.toSorted());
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
    expect(sent(ChatModelId.GLM_5_3_UNCENSORED)).toEqual({
      temperature: 1,
      topP: 0.95,
    });
  });
});
