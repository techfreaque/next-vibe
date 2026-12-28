import { describe, expect, it } from "bun:test";

import { DEFAULT_CHAT_MODEL_ID } from "next-vibe/agent/ai-stream/constants";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";

import { type AnswerAverages, averageUses } from "@/credits/answer-averages";
import { getSubscriptionTiers } from "@/products/repository-client";

import { getCreditExamples } from "./credit-examples";

const AVERAGES: AnswerAverages = {
  [DEFAULT_CHAT_MODEL_ID]: 28.1,
  [ChatModelId.UNCENSORED_LM_V1_2]: 9.79,
  [ChatModelId.GLM_5_3_UNCENSORED]: 10.62,
};

describe("pricing credit examples", () => {
  it("counts with what answers really cost, the default model first", () => {
    const examples = getCreditExamples(800, AVERAGES);
    expect(examples[0]?.modelId).toBe(DEFAULT_CHAT_MODEL_ID);
    expect(examples[0]?.messages).toBe(25);
    expect(examples).toHaveLength(3);
    for (const { modelId, creditsPerMessage, messages } of examples) {
      expect(AVERAGES[modelId]).toBe(creditsPerMessage);
      expect(messages).toBe(averageUses(800, creditsPerMessage));
    }
  });

  it("names no number without a measured average", () => {
    expect(getCreditExamples(800, null)).toEqual([]);
    expect(getCreditExamples(800, {})).toEqual([]);
    expect(
      getCreditExamples(800, { [ChatModelId.UNCENSORED_LM_V1_2]: 9.79 }).map(
        ({ modelId }) => modelId,
      ),
    ).toEqual([ChatModelId.UNCENSORED_LM_V1_2]);
  });

  it("gives every live tier more answers than the tier below it", () => {
    const tiers = getSubscriptionTiers("en-US");
    for (let i = 1; i < tiers.length; i++) {
      const lower = getCreditExamples(tiers[i - 1]!.credits, AVERAGES);
      const higher = getCreditExamples(tiers[i]!.credits, AVERAGES);
      lower.forEach((example, index) => {
        expect(higher[index]!.messages).toBeGreaterThan(example.messages);
      });
    }
  });
});
