/**
 * AI/ML API token price fetcher.
 * Public, keyless: the list its pricing page shows. Its units hold a running
 * discount and stay as they are after it ended: the price from a date on is a
 * rule of the schedule next to them.
 */

import "server-only";

import { mapInSlices } from "next-vibe/core/utils/concurrency";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { ApiProvider } from "../../models";
import type { TokenTariff } from "../../pricing/token-tariffs";
import { readModelList } from "../model-list";
import type { ProviderPriceResult } from "./base";
import { PriceFetcher } from "./base";
import {
  collectTokenPriceUpdates,
  type TokenPriceEntry,
} from "./token-price-collector";

const MODELS_API_URL = "https://api.aimlapi.com/models?include=pricing";
/** A model has one entry per API format, we call it through this one. */
const CHAT_TYPE = "openai/chat-completions";

const unitSchema = z.object({
  name: z.string().nullish(),
  content: z.string().nullish(),
  origin: z.string().nullish(),
  price: z.number().nullish(),
  per: z.number().positive().nullish(),
});
type Unit = z.infer<typeof unitSchema>;

/** The units again, for prompts from this many tokens. */
const thresholdsSchema = z
  .array(z.object({ from: z.number(), units: z.array(unitSchema) }))
  .nullish();

/** A price that applies from a date on, without an end or hours of the day. */
const datedRuleSchema = z.object({
  when: z.strictObject({ effectiveFrom: z.iso.datetime({ offset: true }) }),
  units: z.array(unitSchema),
  thresholds: thresholdsSchema,
});
/** This list is read once a week: a price that starts before the next run counts now. */
const PRICE_RUN_INTERVAL_MS = 7 * 24 * 60 * 60 * 1000;

const modelSchema = z.object({
  id: z.string(),
  type: z.string(),
  aliases: z.array(z.string()).nullish(),
  pricing: z
    .object({
      currency: z.string(),
      units: z.array(unitSchema),
      thresholds: thresholdsSchema,
      schedule: z
        .object({
          rules: z.array(datedRuleSchema.nullable().catch(null)),
        })
        .nullish(),
    })
    .nullish(),
});
type AimlApiModel = z.infer<typeof modelSchema>;

/** Most entries are other formats, so only ours are read in detail. */
const listedModelSchema = z.looseObject({ type: z.string() });

/** USD per 1M text tokens. The highest one, as thinking has its own unit. */
function textRate(units: Unit[], origin: string): number | undefined {
  const rates = units.flatMap(({ name, content, price, per, ...unit }) =>
    name === "token" &&
    content === "text" &&
    unit.origin === origin &&
    typeof price === "number" &&
    per
      ? [(price / per) * 1_000_000]
      : [],
  );
  return rates.length > 0 ? Math.max(...rates) : undefined;
}

type FullTariff = TokenTariff & {
  inputTokenCost: number;
  outputTokenCost: number;
};

function toTariff(units: Unit[], from: number): FullTariff | undefined {
  const inputTokenCost = textRate(units, "provided");
  const outputTokenCost = textRate(units, "generated");
  return inputTokenCost === undefined || outputTokenCost === undefined
    ? undefined
    : {
        minPromptTokens: from,
        inputTokenCost,
        outputTokenCost,
        cacheReadTokenCost: textRate(units, "cached"),
        cacheWriteTokenCost: textRate(units, "cache_write"),
        cacheWrite1hTokenCost: textRate(units, "cache_write_1h"),
      };
}

function startsAt(rule: z.infer<typeof datedRuleSchema>): number {
  return Date.parse(rule.when.effectiveFrom);
}

function toEntry({ pricing }: AimlApiModel): TokenPriceEntry | undefined {
  const dated = pricing?.schedule?.rules
    .filter((rule) => rule !== null)
    .filter((rule) => startsAt(rule) <= Date.now() + PRICE_RUN_INTERVAL_MS)
    .toSorted((a, b) => startsAt(b) - startsAt(a))[0];
  const price = dated ?? pricing;
  const base =
    pricing?.currency === "USD" && price ? toTariff(price.units, 0) : undefined;
  if (!base) {
    return undefined;
  }
  return {
    input: base.inputTokenCost,
    output: base.outputTokenCost,
    cacheRead: base.cacheReadTokenCost,
    cacheWrite: base.cacheWriteTokenCost,
    cacheWrite1h: base.cacheWrite1hTokenCost,
    pricingTiers: (price?.thresholds ?? []).flatMap(({ from, units }) => {
      const tariff = from > 0 ? toTariff(units, from) : undefined;
      return tariff ? [tariff] : [];
    }),
  };
}

export class AimlApiPriceFetcher extends PriceFetcher {
  readonly providerName = "aiml-api";

  async fetch(logger: EndpointLogger): Promise<ProviderPriceResult> {
    const failed = (error: string): ProviderPriceResult => ({
      provider: this.providerName,
      modelsFound: 0,
      modelsUpdated: 0,
      updates: [],
      failures: [],
      error,
      failedApiProviders: [ApiProvider.AIMLAPI],
    });

    const byId = new Map<string, AimlApiModel>();
    try {
      // oxlint-disable-next-line restricted/no-raw-fetch -- external API
      const response = await fetch(MODELS_API_URL, {
        headers: { Accept: "application/json" },
      });
      if (!response.ok) {
        return failed(`API responded with ${response.status}`);
      }
      const list = await readModelList(
        await response.text(),
        listedModelSchema,
      );
      if (!list.ok) {
        return failed(list.error);
      }
      const chatModels = await mapInSlices(
        list.models.filter(({ type }) => type === CHAT_TYPE),
        (model) => modelSchema.parse(model),
      );
      for (const model of chatModels) {
        for (const alias of model.aliases ?? []) {
          byId.set(alias, model);
        }
      }
      // An own id beats the alias of another model.
      for (const model of chatModels) {
        byId.set(model.id, model);
      }
      logger.debug("AI/ML API price list fetched", {
        count: chatModels.length,
      });
    } catch (err) {
      return failed(parseError(err).message);
    }

    const { updates, modalityUpdates, settingsUpdates, failures } =
      collectTokenPriceUpdates({
        apiProvider: ApiProvider.AIMLAPI,
        source: "aimlapi-api",
        label: "AI/ML API",
        lookup: (providerModel) => {
          const model = byId.get(providerModel);
          return model ? toEntry(model) : undefined;
        },
      });
    return {
      provider: this.providerName,
      modelsFound: byId.size,
      modelsUpdated: updates.filter((u) => u.field === "inputTokenCost").length,
      updates,
      modalityUpdates,
      settingsUpdates,
      failures,
    };
  }
}
