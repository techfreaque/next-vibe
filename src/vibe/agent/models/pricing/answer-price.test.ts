import { afterEach, describe, expect, it } from "bun:test";

import { type ChatModelOption, chatModelOptionsPool } from "../../ai-stream/models";
import { calculateCreditCost } from "../models";
import { answerPrice, listedAnswerPrice, setMeasuredAnswers } from "./answer-price";

/**
 * Production ledger, 14 days until 2026-12-31, paid price of an answer with all
 * its steps: model, middle answer, short question. The most used models.
 */
const RECORDED: readonly [id: string, usual: number, short: number][] = [
  ["deepseek-v4.1-flash-1214-uncensored", 0.307, 0.2],
  ["glm-5.3-uncensored", 2.071, 0.9],
  ["kimi-k3", 2.493, 2.311],
  ["kimi-k3.1-pro-obliteratus", 5.562, 4.164],
  ["muse-glimmer-1.5-abliterated", 0.104, 0.075],
  ["gpt-6.1-terra", 1.941, 1.407],
  ["venice-uncensored", 0.394, 0.26],
  ["glm-5.4-uncensored", 3.457, 1.921],
  ["claude-sonnet-5.5", 9.363, 6.481],
  ["gemini-4-neon", 7.684, 6.459],
];

function routeOf(id: string): ChatModelOption {
  const route = chatModelOptionsPool.find(
    (option) => option.id === id && option.adminOnly !== true,
  );
  if (!route) {
    expect.unreachable(`${id} has no route: take it out of the recording`);
  }
  return route;
}

afterEach(() => setMeasuredAnswers(null));

describe("price of an answer", () => {
  it("is the measured one where there is one", () => {
    setMeasuredAnswers({
      models: Object.fromEntries(
        RECORDED.map(([id, usual, short]) => [id, { usual, short }]),
      ),
      scale: {},
    });
    for (const [id, usual, short] of RECORDED) {
      expect(answerPrice(routeOf(id)), id).toBe(usual);
      expect(answerPrice(routeOf(id), "short"), id).toBe(short);
    }
  });

  it("comes close without any data", () => {
    const factors = RECORDED.map(([id, usual]) =>
      Math.abs(Math.log2(answerPrice(routeOf(id)) / usual)),
    ).toSorted((a, b) => a - b);
    // Half of the models within a factor of 1.6, none off by more than 2.5.
    expect(2 ** (factors[factors.length >> 1] ?? 9)).toBeLessThan(1.6);
    expect(2 ** (factors.at(-1) ?? 9)).toBeLessThan(2.5);
  });

  it("moves a model without data by what the others show", () => {
    const route = routeOf("glm-5.3-uncensored");
    setMeasuredAnswers({ models: {}, scale: { usual: 1.5, tools: 2 } });
    expect(answerPrice(route)).toBeCloseTo(listedAnswerPrice(route) * 1.5);
    expect(answerPrice(route, "tools")).toBeCloseTo(
      listedAnswerPrice(route, "tools") * 2,
    );
  });

  it("lets a kind without data follow the model's own usual answer", () => {
    const route = routeOf("glm-5.3-uncensored");
    const usual = listedAnswerPrice(route) * 3;
    setMeasuredAnswers({ models: { [route.id]: { usual } }, scale: {} });
    expect(answerPrice(route, "long")).toBeCloseTo(
      listedAnswerPrice(route, "long") * 3,
    );
  });

  it("never measures a fixed price", () => {
    const route = routeOf("uncensored-lm-v1.2");
    setMeasuredAnswers({ models: { [route.id]: { usual: 1 } }, scale: {} });
    const request = calculateCreditCost(route, 0, 0);
    expect(answerPrice(route)).toBe(request);
    expect(answerPrice(route, "long")).toBe(request);
    expect(answerPrice(route, "tools")).toBe(2 * request);
  });
});
