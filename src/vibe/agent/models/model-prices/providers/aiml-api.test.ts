import { afterEach, expect, it, spyOn } from "bun:test";
import type { JSONValue } from "ai";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { chatModelDefinitions } from "../../../ai-stream/models";
import { ApiProvider } from "../../models";
import { AimlApiPriceFetcher } from "./aiml-api";
import type { ProviderPriceResult } from "./base";

const logger = createEndpointLogger(false, defaultLocale);
const [route] = Object.values(chatModelDefinitions).flatMap(({ providers }) =>
  providers.filter(({ apiProvider }) => apiProvider === ApiProvider.AIMLAPI),
);

const token = (origin: string, price: number, phase = "inference"): JSONValue => ({
  name: "token",
  content: "text",
  origin,
  phase,
  price,
  per: 1_000_000,
});

/** One entry of the list, in the shape captured on 2026-12-29. */
function entry(changes: { [key: string]: JSONValue }): JSONValue {
  return {
    id: route?.providerModel ?? "",
    type: "openai/chat-completions",
    aliases: [],
    pricing: {
      currency: "USD",
      units: [
        token("provided", 0.525),
        token("cached", 0.16625),
        token("generated", 1.5),
        token("generated", 1.75, "reasoning"),
        { name: "token", content: "audio", origin: "provided", price: 9, per: 1_000_000 },
        { name: "call", content: "structured", origin: "generated", price: 0.01, per: 1 },
      ],
      thresholds: [
        { from: 0, units: [token("provided", 0.525), token("generated", 1.75)] },
        { from: 272_000, units: [token("provided", 1.05), token("generated", 2.625)] },
      ],
    },
    ...changes,
  };
}

const fetchSpy = spyOn(globalThis, "fetch");
afterEach(() => {
  fetchSpy.mockReset();
});

async function read(...data: JSONValue[]): Promise<{
  result: ProviderPriceResult;
  price: (field: string) => number | undefined;
}> {
  fetchSpy.mockResolvedValue(Response.json({ data }));
  const result = await new AimlApiPriceFetcher().fetch(logger);
  return {
    result,
    price: (field) =>
      result.updates.find(
        (update) =>
          update.providerModel === route?.providerModel &&
          update.field === field,
      )?.value,
  };
}

it("reads the text token prices and the long-context tier of a chat model", async () => {
  const { result, price } = await read(
    // The same model through another API format, and one that is not ours.
    entry({ type: "anthropic/messages", pricing: null }),
    entry({}),
    entry({ id: "someone/else" }),
  );
  expect(price("inputTokenCost")).toBe(0.525);
  expect(price("cacheReadTokenCost")).toBe(0.16625);
  // Thinking is billed as output, so the dearer of the two counts.
  expect(price("outputTokenCost")).toBe(1.75);
  const tiers = result.settingsUpdates?.find(
    ({ field, providerModel }) =>
      field === "pricingTiers" && providerModel === route?.providerModel,
  );
  expect(tiers?.tsLiteral).toContain("minPromptTokens: 272000");
  expect(tiers?.tsLiteral).not.toContain("minPromptTokens: 0");
  // The list does not say what a model reads, so it must not change that.
  expect(result.modalityUpdates).toEqual([]);
});

it("takes the price a schedule sets from a date on once it starts before the next run", async () => {
  // The list kept the 30 % discount in its units after it ended (prod Zy885IWB).
  const day = 24 * 60 * 60 * 1000;
  const from = (days: number): string => new Date(Date.now() + days * day).toISOString();
  const rule = (when: { [key: string]: JSONValue }, input: number): JSONValue => ({
    id: "rule",
    when,
    units: [token("provided", input), token("cached", 0.2375), token("generated", 2.5)],
    thresholds: [],
  });
  const scheduled = (...rules: JSONValue[]): JSONValue =>
    entry({
      pricing: {
        currency: "USD",
        units: [token("provided", 0.525), token("generated", 1.75)],
        schedule: { rules },
      },
    });
  const ended = await read(
    scheduled(rule({ effectiveFrom: from(-1) }, 0.75), rule({ effectiveFrom: from(30) }, 9)),
  );
  expect(ended.price("inputTokenCost")).toBe(0.75);
  expect(ended.price("outputTokenCost")).toBe(2.5);
  expect(ended.price("cacheReadTokenCost")).toBe(0.2375);
  const hours = rule({ weekdays: ["MON"], windows: [{ start: "01:00", end: "04:00" }] }, 9);
  expect((await read(scheduled(hours))).price("inputTokenCost")).toBe(0.525);
});

it("finds a model by its alias, but an own id wins", async () => {
  const id = route?.providerModel ?? "";
  const cheap = { currency: "USD", units: [token("provided", 1), token("generated", 2)] };
  const alias = entry({ id: "vendor/new-name", aliases: [id], pricing: cheap });
  expect((await read(alias)).price("inputTokenCost")).toBe(1);
  expect((await read(entry({}), alias)).price("inputTokenCost")).toBe(0.525);
});

it("reports a model without a usable price instead of guessing one", async () => {
  const { result, price } = await read(
    entry({ pricing: { currency: "USD", units: [token("provided", 1)] } }),
  );
  expect(price("inputTokenCost")).toBeUndefined();
  expect(result.failures.map(({ modelId }) => modelId)).toContain(route?.id ?? "");
});

it("names the provider when its list cannot be read", async () => {
  fetchSpy.mockResolvedValue(new Response("busy", { status: 503 }));
  expect(await new AimlApiPriceFetcher().fetch(logger)).toMatchObject({
    updates: [],
    failedApiProviders: [ApiProvider.AIMLAPI],
  });
});
