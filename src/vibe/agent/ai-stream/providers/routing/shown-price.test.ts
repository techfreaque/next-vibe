import { expect, it } from "bun:test";

import {
  ApiProvider,
  calculateCreditCost,
  type ModelOptionBase,
} from "../../../models/models";
import { chatModelOptionsPool } from "../../models";
import { compareRouteRequestCost, keepsMarginAtShownPrice, routingTokens } from "./shown-price";

const nano = chatModelOptionsPool.find(
  (option) =>
    option.apiProvider === ApiProvider.NANO_GPT &&
    option.creditCost === calculateCreditCost,
);

it.each([
  { factor: 1, keeps: true },
  { factor: 0.5, keeps: true },
  { factor: 1.05, keeps: true },
  { factor: 1.2, keeps: false },
  { factor: 3, keeps: false },
])(
  "a next route at $factor x the shown price keeps our margin: $keeps",
  ({ factor, keeps }) => {
    if (!nano) {
      expect.unreachable("NanoGPT needs a token-priced chat route");
    }
    const shown: ModelOptionBase = {
      ...nano,
      inputTokenCost: 1,
      outputTokenCost: 4,
    };
    const next: ModelOptionBase = {
      ...shown,
      apiProvider: ApiProvider.AIMLAPI,
      inputTokenCost: factor,
      outputTokenCost: 4 * factor,
    };
    expect(keepsMarginAtShownPrice(next, shown)).toBe(keeps);
  },
);

it("ranks the funded cost of the request and applies the same token mix to its margin", () => {
  if (!nano) {
    expect.unreachable("NanoGPT needs a token-priced chat route");
  }
  const inputCheap = { ...nano, inputTokenCost: 0.1, outputTokenCost: 4 };
  const outputCheap = { ...nano, inputTokenCost: 0.4, outputTokenCost: 0.4 };
  const short = routingTokens(1_000);
  const long = routingTokens(100_000);
  expect(compareRouteRequestCost(short)(inputCheap, outputCheap)).toBeGreaterThan(0);
  expect(compareRouteRequestCost(long)(inputCheap, outputCheap)).toBeLessThan(0);
  expect(keepsMarginAtShownPrice(inputCheap, outputCheap, short)).toBe(false);
  expect(keepsMarginAtShownPrice(inputCheap, outputCheap, long)).toBe(true);
});
