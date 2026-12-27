import { describe, expect, it } from "bun:test";

import { ChatMessageRole } from "../../../chat/enum";
import { ChatModelId } from "../../models";
import { cutOffPrompt, measuredPromptOfHistory } from "./cut-off-prompt";

describe("cutOffPrompt", () => {
  it("charges the measured part and the low end of what was added, all from the cache", () => {
    expect(
      cutOffPrompt(12_000, {
        inputTokens: 8_000,
        cachedInputTokens: 5_000,
        estimate: 10_000,
      }),
    ).toEqual({
      charge: { inputTokens: 9_000, cachedInputTokens: 9_000 },
      cost: { inputTokens: 9_600, cachedInputTokens: 5_000 },
    });
  });

  it("follows a prompt a compaction made smaller", () => {
    expect(
      cutOffPrompt(2_000, {
        inputTokens: 80_000,
        cachedInputTokens: 70_000,
        estimate: 100_000,
      }),
    ).toEqual({
      charge: { inputTokens: 1_600, cachedInputTokens: 1_600 },
      cost: { inputTokens: 1_600, cachedInputTokens: 1_600 },
    });
  });

  it("charges the low end and books the likely count when nothing was measured", () => {
    expect(cutOffPrompt(10_000, null)).toEqual({
      charge: { inputTokens: 5_000, cachedInputTokens: 5_000 },
      cost: { inputTokens: 8_000, cachedInputTokens: 0 },
    });
  });
});

describe("measuredPromptOfHistory", () => {
  const model = ChatModelId.GROK_4_7;
  const answer = (
    steps: number,
    answerModel = model,
  ): Parameters<typeof measuredPromptOfHistory>[0][number] => ({
    role: ChatMessageRole.ASSISTANT,
    model: answerModel,
    metadata: {
      promptTokens: 8_000,
      cachedInputTokens: 5_000,
      turnTiming: {
        version: 1,
        totalMs: 1_000,
        phases: {},
        promptEstimate: { tokens: 10_000, uncalibratedTokens: 10_000 },
        steps: Array.from({ length: steps }, (_, index) => ({
          index,
          startedAtMs: 0,
          attempts: [],
        })),
      },
    },
  });

  it("reads the previous one-step answer of the same model", () => {
    expect(
      measuredPromptOfHistory(
        [answer(1), { role: ChatMessageRole.USER, model: null, metadata: {} }],
        model,
      ),
    ).toEqual({
      inputTokens: 8_000,
      cachedInputTokens: 5_000,
      estimate: 10_000,
    });
  });

  it("skips another model, several steps and a cut answer", () => {
    const cut = {
      role: ChatMessageRole.ASSISTANT,
      model,
      metadata: { promptTokens: 8_000 },
    };
    expect(
      [answer(1, ChatModelId.GLM_5_3_UNCENSORED), answer(2), cut].map((last) =>
        measuredPromptOfHistory([answer(1), last], model),
      ),
    ).toEqual([null, null, null]);
  });
});
