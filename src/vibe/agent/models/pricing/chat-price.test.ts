import { describe, expect, it } from "bun:test";

import {
  ChatModelId,
  chatModelOptionsPool,
  routeLacksImageInput,
} from "../../ai-stream/models";
import { answerPrice } from "./answer-price";
import { type ChargedTurn, estimateChatCredits } from "./chat-price";
import { calculateCreditCost } from "../models";

const routes = chatModelOptionsPool.filter(
  ({ id }) => id === ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
);
const textOnly = routes.find((route) => routeLacksImageInput(route));
const picture = routes.findLast((route) => !routeLacksImageInput(route));

function turn(
  credits: number,
  tokens: Partial<ChargedTurn> = {},
): ChargedTurn {
  return {
    credits,
    uncachedInputTokens: 3_000,
    cachedInputTokens: 9_000,
    outputTokens: 150,
    promptTokens: 12_000,
    route: textOnly,
    ...tokens,
  };
}

describe("price of the next message in a chat", () => {
  if (!textOnly || !picture) {
    expect.unreachable("A model with both kinds of route is needed");
  }

  it("follows what the last turns really cost, not one outlier", () => {
    const turns = [turn(9), turn(0.2), turn(5), turn(0.22)];
    expect(
      estimateChatCredits(textOnly, { turns, promptTokens: 12_000 }, null).credits,
    ).toBeCloseTo(0.22);
  });

  it("grows with the prompt", () => {
    expect(
      estimateChatCredits(textOnly, { turns: [turn(1)], promptTokens: 18_000 }, null)
        .credits,
    ).toBeCloseTo(1.5);
  });

  it("moves to the rates of the route or model that will answer", () => {
    const last = turn(1);
    const price = (route: typeof textOnly): number =>
      calculateCreditCost(route, 12_000, 150, 9_000);
    expect(
      estimateChatCredits(picture, { turns: [last], promptTokens: 12_000 }, null)
        .credits,
    ).toBeCloseTo(price(picture) / price(textOnly));
  });

  it("ignores failed turns without a charge", () => {
    expect(
      estimateChatCredits(textOnly, {
        turns: [turn(0.3), turn(0)],
        promptTokens: undefined,
      }, null).credits,
    ).toBeCloseTo(0.3);
  });

  it("prices a first message like a usual answer, more for a long prompt", () => {
    const first = estimateChatCredits(textOnly, {
      turns: [],
      promptTokens: undefined,
    }, null);
    expect(first.credits).toBeCloseTo(answerPrice(textOnly, null));
    expect(
      estimateChatCredits(textOnly, { turns: [], promptTokens: 60_000 }, null)
        .credits,
    ).toBeGreaterThan(first.credits);
  });
});
