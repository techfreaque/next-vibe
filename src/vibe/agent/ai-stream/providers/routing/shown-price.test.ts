import { expect, it } from "bun:test";

import {
  ApiProvider,
  calculateCreditCost,
  type ModelOptionBase,
} from "../../../models/models";
import { paidUsageMargin } from "../../../models/pricing/provider-margin";
import { ChatModelId, chatModelOptionsPool } from "../../models";
import { capAtShownPrice, compareRouteMargin, compareRouteRequestCost, listedTokenCostUsd, keepsMarginAtShownPrice, routingTokens } from "./shown-price";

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

it("ranks the funded route and preserves the quote on the seven billed replacements", () => {
  const routes = chatModelOptionsPool.filter(
    (route) => route.id === ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
  );
  const shown = routes.find((route) => route.apiProvider === ApiProvider.NANO_GPT);
  const ceiling = routes.find((route) => route.apiProvider === ApiProvider.OPENUNCENSORED);
  if (!shown || !ceiling) {
    expect.unreachable("The serving and quoted routes must be in the catalog");
  }
  const inHouse = {
    ...ceiling, inputTokenCost: 0.33, cacheReadTokenCost: 0.015, outputTokenCost: 1.32,
  };
  const receipts = [
    { input: 58_714, cache: 0, output: 347, usd: 0.01983366, credits: 1.271674 },
    { input: 59_241, cache: 59_008, output: 318, usd: 0.00138177, credits: 0.228174 },
    { input: 62_709, cache: 59_520, output: 860, usd: 0.00308037, credits: 0.335594 },
    { input: 68_044, cache: 55_808, output: 350, usd: 0.005337, credits: 0.474315 },
    { input: 29_017, cache: 0, output: 1_506, usd: 0.01156353, credits: 0.734512 },
    { input: 34_046, cache: 28_928, output: 1_023, usd: 0.00347322, credits: 0.286785 },
    { input: 37_602, cache: 30_592, output: 311, usd: 0.0031827, credits: 0.275883 },
  ];
  for (const { input, cache, output, usd, credits } of receipts) {
    const tokens = { ...routingTokens(input), cachedInputTokens: cache, outputTokens: output };
    expect(listedTokenCostUsd(inHouse, tokens)).toBeCloseTo(usd, 8);
    const funded = cache === 59_008;
    expect(compareRouteMargin(shown, tokens)(inHouse, shown)).toBe(funded ? 0 : 1);
    const charge = capAtShownPrice(inHouse, shown, tokens, {
      credits: calculateCreditCost(inHouse, input, output, cache),
      costUsd: usd,
    });
    expect(charge.credits).toBeCloseTo(credits, 6);
    expect(paidUsageMargin(inHouse.apiProvider, credits, usd).shortfallUsd <= 0).toBe(funded);
  }
  expect(paidUsageMargin(inHouse.apiProvider, 3.606937, 0.04785225).revenueUsd).toBeCloseTo(0.03213420, 8);
});
