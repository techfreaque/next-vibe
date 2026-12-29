/**
 * AI/ML API token price fetcher.
 * Public, keyless: the list its pricing page shows. The prices are the ones
 * charged now, so a running discount is already in them.
 */

import "server-only";

import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { ApiProvider } from "../../models";
import type { TokenTariff } from "../../pricing/token-tariffs";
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

const modelSchema = z.object({
  id: z.string(),
  type: z.string(),
  aliases: z.array(z.string()).nullish(),
  pricing: z
    .object({
      currency: z.string(),
      units: z.array(unitSchema),
      /** The units again, for prompts from this many tokens. */
      thresholds: z
        .array(z.object({ from: z.number(), units: z.array(unitSchema) }))
        .nullish(),
    })
    .nullish(),
});
type AimlApiModel = z.infer<typeof modelSchema>;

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

function toEntry({ pricing }: AimlApiModel): TokenPriceEntry | undefined {
  const base =
    pricing?.currency === "USD" ? toTariff(pricing.units, 0) : undefined;
  if (!base) {
    return undefined;
  }
  return {
    input: base.inputTokenCost,
    output: base.outputTokenCost,
    cacheRead: base.cacheReadTokenCost,
    cacheWrite: base.cacheWriteTokenCost,
    cacheWrite1h: base.cacheWrite1hTokenCost,
    pricingTiers: (pricing?.thresholds ?? []).flatMap(({ from, units }) => {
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
      const { data } = z
        .object({ data: z.array(modelSchema) })
        .parse(await response.json());
      const chatModels = data.filter(({ type }) => type === CHAT_TYPE);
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
