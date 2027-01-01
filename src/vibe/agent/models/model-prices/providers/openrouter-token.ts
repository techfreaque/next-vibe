/**
 * OpenRouter token-based LLM price fetcher.
 * Fetches per-million-token pricing and context windows from:
 * GET https://openrouter.ai/api/v1/models
 */

import "server-only";

import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { chatModelDefinitions, ChatModelId } from "../../../ai-stream/models";
import { getOpenRouterCatalogEndpoint } from "../../../ai-stream/providers/openrouter/routing";
import { verifiedModelEndpoints } from "../../../ai-stream/providers/openrouter/verified-endpoints";
import { agentEnv } from "../../../env";
import {
  imageGenModelDefinitions,
  ImageGenModelId,
} from "../../../media/image-generation/models";
import type { Modality } from "../../enum";
import {
  ApiProvider,
  type ModelProviderConfig,
  PRICE_REFERENCE_INPUT_TOKENS,
  PRICE_REFERENCE_OUTPUT_TOKENS,
} from "../../models";
import { type TokenTariff, tokenTariffs } from "../../pricing/token-tariffs";
import { readModelList } from "../model-list";
import type {
  HostTariffUpdate,
  ModalityUpdate,
  ProviderPriceResult,
} from "./base";
import { PriceFetcher, roundUpPrice, tariffLiteral } from "./base";

/** Canonical ordering for modalities: text first, then image, video, audio */
const MODALITY_ORDER: Record<Modality, number> = {
  text: 0,
  image: 1,
  video: 2,
  audio: 3,
};

function sortModalities(modalities: Modality[]): Modality[] {
  return [...modalities].toSorted(
    (a, b) => MODALITY_ORDER[a] - MODALITY_ORDER[b],
  );
}

/** Map OpenRouter modality strings to our Modality type. Returns undefined for unknown values. */
function mapOpenRouterModality(orModality: string): Modality | undefined {
  switch (orModality) {
    case "text":
      return "text";
    case "image":
      return "image";
    case "audio":
      return "audio";
    case "video":
      return "video";
    default:
      return undefined;
  }
}

const priceString = z
  .string()
  .refine(
    (value) =>
      value.trim() !== "" &&
      Number.isFinite(Number(value)) &&
      Number(value) >= 0,
  );

const tokenRatesSchema = z.object({
  prompt: priceString,
  completion: priceString,
  input_cache_read: priceString.nullish(),
  input_cache_write: priceString.nullish(),
  input_cache_write_1h: priceString.nullish(),
  image_output: priceString.optional(),
});

const tierSchema = tokenRatesSchema.extend({
  min_prompt_tokens: z.number().int().nonnegative().optional(),
  utc_start: z.number().int().optional(),
  utc_end: z.number().int().optional(),
});
const pricingSchema = tokenRatesSchema.extend({
  overrides: z.array(tierSchema).nullish(),
});

const perMillion = (value: string): number =>
  roundUpPrice(Number(value) * 1_000_000, 5);

function readTariffs(
  quotes: readonly z.infer<typeof tierSchema>[],
): TokenTariff[] {
  return quotes.flatMap((quote): TokenTariff[] => {
    const condition =
      quote.min_prompt_tokens !== undefined
        ? { minPromptTokens: quote.min_prompt_tokens }
        : quote.utc_start !== undefined && quote.utc_end !== undefined
          ? { utcStart: quote.utc_start, utcEnd: quote.utc_end }
          : undefined;
    if (!condition) {
      return [];
    }
    return [
      {
        ...condition,
        inputTokenCost: perMillion(quote.prompt),
        outputTokenCost: perMillion(quote.completion),
        ...(typeof quote.input_cache_read === "string"
          ? { cacheReadTokenCost: perMillion(quote.input_cache_read) }
          : {}),
        ...(typeof quote.input_cache_write === "string"
          ? { cacheWriteTokenCost: perMillion(quote.input_cache_write) }
          : {}),
        ...(typeof quote.input_cache_write_1h === "string"
          ? { cacheWrite1hTokenCost: perMillion(quote.input_cache_write_1h) }
          : {}),
      },
    ];
  });
}

const modelSchema = z.object({
  id: z.string(),
  name: z.string(),
  context_length: z.number(),
  top_provider: z
    .object({ max_completion_tokens: z.number().nullish() })
    .nullish()
    .catch(null),
  pricing: pricingSchema,
  architecture: z
    .object({
      input_modalities: z.array(z.string()).optional(),
      output_modalities: z.array(z.string()).optional(),
    })
    .optional(),
});
type OpenRouterModel = z.infer<typeof modelSchema>;

// Variable-priced aliases can carry negative sentinel prices. Skip invalid
// entries while decoding only the fields we use.
const listedModelSchema = modelSchema.nullable().catch(null);

const endpointSchema = z.object({
  status: z.number(),
  tag: z.string().optional(),
  service_tier: z.string().nullish(),
  pricing: pricingSchema.extend({
    // Share of the host's list price it currently takes off; `prompt` and the
    // other rates already have it taken off.
    discount: z.number().min(0).lt(1).nullish(),
  }),
});
type OpenRouterEndpoint = z.infer<typeof endpointSchema>;

const endpointsSchema = z.object({
  data: z.object({ endpoints: z.array(endpointSchema) }),
});

const ENDPOINT_REQUESTS_AT_ONCE = 8;

/**
 * With our key OpenRouter lists only the hosts that may serve this account.
 * Without it the list also has hosts our privacy settings rule out, and their
 * lower price became ours.
 */
async function fetchEndpoints(id: string): Promise<OpenRouterEndpoint[]> {
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- external OpenRouter pricing API
    const response = await fetch(
      `https://openrouter.ai/api/v1/models/${id}/endpoints`,
      {
        headers: agentEnv.OPENROUTER_API_KEY
          ? { Authorization: `Bearer ${agentEnv.OPENROUTER_API_KEY}` }
          : {},
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!response.ok) {
      return [];
    }
    const parsed = endpointsSchema.safeParse(await response.json());
    return parsed.success ? parsed.data.data.endpoints : [];
  } catch {
    return [];
  }
}

type TokenRates = z.infer<typeof tokenRatesSchema>;

const perToken = (usdPerMillion: number | undefined): string =>
  String((usdPerMillion ?? 0) / 1_000_000);

/** The listed price of a route, in the unit of the hosts' rates. */
function ratesOf(route: ModelProviderConfig): TokenRates {
  return {
    prompt: perToken(route.inputTokenCost),
    completion: perToken(route.outputTokenCost),
    ...("cacheReadTokenCost" in route &&
      route.cacheReadTokenCost !== undefined && {
        input_cache_read: perToken(route.cacheReadTokenCost),
      }),
  };
}

/** What the host asks once its discount ends. A discount is no base for a price. */
function withoutDiscount(
  pricing: OpenRouterEndpoint["pricing"],
): OpenRouterModel["pricing"] {
  const { discount, overrides, ...rates } = pricing;
  if (!discount) {
    return { ...rates, overrides };
  }
  const list = (rate: string): string => String(Number(rate) / (1 - discount));
  const listRates = <T extends TokenRates>(quote: T): T => ({
    ...quote,
    prompt: list(quote.prompt),
    completion: list(quote.completion),
    ...(quote.input_cache_read && {
      input_cache_read: list(quote.input_cache_read),
    }),
    ...(quote.input_cache_write && {
      input_cache_write: list(quote.input_cache_write),
    }),
    ...(quote.input_cache_write_1h && {
      input_cache_write_1h: list(quote.input_cache_write_1h),
    }),
    ...(quote.image_output && { image_output: list(quote.image_output) }),
  });
  return { ...listRates(rates), overrides: overrides?.map(listRates) };
}

const referencePrice = (pricing: TokenRates): number =>
  Number(pricing.prompt) * PRICE_REFERENCE_INPUT_TOKENS +
  Number(pricing.completion) * PRICE_REFERENCE_OUTPUT_TOKENS;

interface LiveHost {
  host: string;
  /** With its discount: what a request pays there today. */
  today: OpenRouterEndpoint["pricing"];
  /** Without it. */
  list: OpenRouterModel["pricing"];
}

function liveHosts(
  endpoints: readonly OpenRouterEndpoint[],
  pinned: readonly string[] | undefined,
): LiveHost[] {
  return endpoints
    .filter((endpoint) => {
      // We never ask for a priority tier, also not at a pinned host.
      if (
        endpoint.status !== 0 ||
        (endpoint.service_tier && endpoint.service_tier !== "default")
      ) {
        return false;
      }
      return pinned
        ? endpoint.tag !== undefined && pinned.includes(endpoint.tag)
        : // Spot capacity comes and goes.
          !endpoint.tag?.endsWith("/spot");
    })
    .map((endpoint) => ({
      host: endpoint.tag ?? "unnamed host",
      today: endpoint.pricing,
      list: withoutDiscount(endpoint.pricing),
    }))
    .toSorted((a, b) => referencePrice(a.list) - referencePrice(b.list));
}

/** A host without a cache price bills cached input like any other. */
const cachedRate = (pricing: TokenRates): string =>
  pricing.input_cache_read ?? pricing.prompt;

/** No rate above the other's, so no mix of tokens costs more. */
const nowhereDearer = (a: TokenRates, b: TokenRates): boolean =>
  Number(a.prompt) <= Number(b.prompt) &&
  Number(a.completion) <= Number(b.completion) &&
  Number(cachedRate(a)) <= Number(cachedRate(b));

const affordableAt = ({ today }: LiveHost, ours: TokenRates): boolean =>
  referencePrice(today) <= referencePrice(ours) * 1.000_001;

/** "inference-net/fp4" and "inference-net/us" fill up together. */
const operator = (host: string): string => host.split("/")[0] ?? host;

/**
 * The host whose rates become the listed price, all from that one host.
 * Undefined = the price we list stays.
 *
 * - It falls only when every rate falls, and only to a price two independent
 *   hosts meet: requests carry a price limit, so one full host would turn them
 *   all away. A model pinned to one exact host has only that host.
 * - It stays while any host serves for it, also a discounted one: people pay
 *   the billed cost, the listed price is only the most they can pay.
 * - Otherwise it rises to the cheapest host as it is without a discount.
 */
function newlyListedHost(
  hosts: readonly LiveHost[],
  ours: TokenRates,
  onlyHost: boolean,
): LiveHost | undefined {
  const fall = hosts.find(
    ({ host, list }) =>
      nowhereDearer(list, ours) &&
      (onlyHost ||
        hosts.some(
          (other) =>
            operator(other.host) !== operator(host) &&
            nowhereDearer(other.list, list),
        )),
  );
  if (fall) {
    return fall;
  }
  return hosts.some((host) => affordableAt(host, ours)) ? undefined : hosts[0];
}

export class OpenRouterTokenPriceFetcher extends PriceFetcher {
  readonly providerName = "openrouter-token";
  private static readonly API_URL = "https://openrouter.ai/api/v1/models";

  async fetch(logger: EndpointLogger): Promise<ProviderPriceResult> {
    const updates: ProviderPriceResult["updates"] = [];
    const modalityUpdates: ModalityUpdate[] = [];
    const settingsUpdates: NonNullable<ProviderPriceResult["settingsUpdates"]> =
      [];
    const failures: ProviderPriceResult["failures"] = [];

    let rawModels: OpenRouterModel[] = [];
    try {
      // oxlint-disable-next-line restricted/no-raw-fetch
      const response = await fetch(OpenRouterTokenPriceFetcher.API_URL, {
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) {
        return {
          provider: this.providerName,
          modelsFound: 0,
          modelsUpdated: 0,
          updates,
          failures,
          error: `API responded with ${response.status}`,
          failedApiProviders: [ApiProvider.OPENROUTER],
        };
      }
      const list = await readModelList(
        await response.text(),
        listedModelSchema,
      );
      if (!list.ok) {
        return {
          provider: this.providerName,
          modelsFound: 0,
          modelsUpdated: 0,
          updates,
          failures,
          error: list.error,
          failedApiProviders: [ApiProvider.OPENROUTER],
        };
      }
      rawModels = list.models.filter((model) => model !== null);
      logger.debug("OpenRouter token API fetched", { count: rawModels.length });
    } catch (err) {
      return {
        provider: this.providerName,
        modelsFound: 0,
        modelsUpdated: 0,
        updates,
        failures,
        error: parseError(err).message,
        failedApiProviders: [ApiProvider.OPENROUTER],
      };
    }

    const modelMap = new Map(rawModels.map((m) => [m.id, m]));

    const hostTariffUpdates: HostTariffUpdate[] = [];
    const endpoints = await this.fetchAllEndpoints(modelMap);
    for (const [model, live] of endpoints) {
      for (const { slug } of verifiedModelEndpoints(model)?.endpoints ?? []) {
        const endpoint = live.find(
          ({ tag, status }) => tag === slug && status === 0,
        );
        if (!endpoint) {
          failures.push({
            modelId: model,
            provider: ApiProvider.OPENROUTER,
            reason: `Host ${slug} of ${model} is not listed as live`,
          });
          continue;
        }
        const { prompt, completion, input_cache_read } = endpoint.pricing;
        hostTariffUpdates.push({
          model,
          slug,
          input: perMillion(prompt),
          output: perMillion(completion),
          cached: perMillion(input_cache_read ?? prompt),
          source: `openrouter-api ${slug}`,
        });
      }
    }

    for (const def of [
      ...Object.values(chatModelDefinitions),
      ...Object.values(imageGenModelDefinitions),
    ]) {
      for (const providerConfig of def.providers) {
        if (providerConfig.apiProvider !== ApiProvider.OPENROUTER) {
          continue;
        }
        if (!("inputTokenCost" in providerConfig)) {
          continue;
        } // image models handled separately

        const raw = modelMap.get(providerConfig.providerModel);
        if (!raw) {
          failures.push({
            modelId: providerConfig.id,
            provider: ApiProvider.OPENROUTER,
            reason: `Not found in OpenRouter API (${providerConfig.providerModel})`,
          });
          continue;
        }

        const verified = verifiedModelEndpoints(raw.id);
        const catalogEndpoint = getOpenRouterCatalogEndpoint(raw.id);
        const pinned =
          verified?.endpoints.map((endpoint) => endpoint.slug) ??
          (catalogEndpoint ? [catalogEndpoint] : undefined);
        const hosts = liveHosts(endpoints.get(raw.id) ?? [], pinned);
        if (hosts.length === 0) {
          const listing = endpoints.get(raw.id);
          if (pinned && listing?.length) {
            // Every request to this model is refused until the pin is changed.
            logger.error("[Model prices] Pinned OpenRouter host is gone", {
              model: raw.id,
              pinned,
              live: liveHosts(listing, undefined).map(({ host }) => host),
            });
          }
          failures.push({
            modelId: providerConfig.id,
            provider: ApiProvider.OPENROUTER,
            reason:
              pinned && listing?.length
                ? `Pinned host ${pinned.join(", ")} no longer serves ${raw.id}`
                : `Could not verify live endpoint pricing for ${raw.id}`,
          });
          continue;
        }
        const listed = newlyListedHost(
          hosts,
          ratesOf(providerConfig),
          pinned?.length === 1,
        );

        // Find enum key for contextWindow update (check both chat and image gen enums)
        const enumEntry =
          Object.entries(ChatModelId).find(
            // oxlint-disable-next-line no-unused-vars
            ([_, value]) => value === providerConfig.id,
          ) ??
          Object.entries(ImageGenModelId).find(
            // oxlint-disable-next-line no-unused-vars
            ([_, value]) => value === providerConfig.id,
          );
        const enumKey = enumEntry?.[0];

        if (enumKey) {
          updates.push({
            modelId: providerConfig.id,
            name: def.name,
            provider: ApiProvider.OPENROUTER,
            field: "contextWindow",
            value: raw.context_length,
            source: "openrouter-api",
            enumKey,
          });
        }

        if (listed) {
          const source = `openrouter-api ${listed.host}`;
          const { list } = listed;
          const tiers = readTariffs(list.overrides ?? []);
          if (
            enumKey &&
            typeof providerConfig.inputTokenCost === "number" &&
            tariffLiteral(tiers) !== tariffLiteral(tokenTariffs(providerConfig))
          ) {
            settingsUpdates.push({
              enumKey,
              apiProvider: ApiProvider.OPENROUTER,
              providerModel: raw.id,
              field: "pricingTiers",
              tsLiteral: tariffLiteral(tiers),
              source,
            });
          }
          for (const [field, rate] of [
            ["inputTokenCost", list.prompt],
            ["outputTokenCost", list.completion],
            [
              "cacheReadTokenCost",
              "cacheReadTokenCost" in providerConfig &&
              providerConfig.cacheReadTokenCost !== undefined
                ? cachedRate(list)
                : list.input_cache_read,
            ],
            ["cacheWriteTokenCost", list.input_cache_write],
            ["cacheWrite1hTokenCost", list.input_cache_write_1h],
          ] as const) {
            if (typeof rate === "string") {
              updates.push({
                modelId: providerConfig.id,
                name: def.name,
                provider: ApiProvider.OPENROUTER,
                field,
                value: perMillion(rate),
                source,
                providerModel: providerConfig.providerModel,
              });
            }
          }
        }
        // Without its own rate a cache write counts as plain input, and we carry
        // the rest. The price stays, so only the missing rate is added.
        const writeRate = listed
          ? undefined
          : hosts.find((host) => affordableAt(host, ratesOf(providerConfig)))
              ?.list.input_cache_write;
        if (
          writeRate &&
          perMillion(writeRate) > (providerConfig.inputTokenCost ?? 0) &&
          !("cacheWriteTokenCost" in providerConfig)
        ) {
          updates.push({
            modelId: providerConfig.id,
            name: def.name,
            provider: ApiProvider.OPENROUTER,
            field: "cacheWriteTokenCost",
            value: perMillion(writeRate),
            source: "openrouter-api",
            providerModel: providerConfig.providerModel,
          });
        }
        const maxOutputTokens = raw.top_provider?.max_completion_tokens;
        if (typeof maxOutputTokens === "number" && maxOutputTokens > 0) {
          updates.push({
            modelId: providerConfig.id,
            name: def.name,
            provider: ApiProvider.OPENROUTER,
            field: "maxOutputTokens",
            value: maxOutputTokens,
            source: "openrouter-api",
            providerModel: providerConfig.providerModel,
          });
        }
        // Image tokens bill far above the text completion rate: without this
        // the token fallback priced a generated image 4-20x too low.
        // Hosts of picture models leave this rate to the bulk listing.
        const imageOutput =
          listed?.list.image_output ?? raw.pricing.image_output;
        const imageOutputTokenCost = imageOutput ? perMillion(imageOutput) : 0;
        if (imageOutputTokenCost > 0) {
          updates.push({
            modelId: providerConfig.id,
            name: def.name,
            provider: ApiProvider.OPENROUTER,
            field: "imageOutputTokenCost",
            value: imageOutputTokenCost,
            source: "openrouter-api",
            providerModel: providerConfig.providerModel,
          });
        }

        // Emit modality updates from architecture data
        if (enumKey && raw.architecture) {
          const apiInputs = raw.architecture.input_modalities;
          const apiOutputs = raw.architecture.output_modalities;
          if (apiInputs?.length && apiOutputs?.length) {
            const inputs = apiInputs
              .map(mapOpenRouterModality)
              .filter((m): m is Modality => m !== undefined);
            const outputs = apiOutputs
              .map(mapOpenRouterModality)
              .filter((m): m is Modality => m !== undefined);
            if (inputs.length > 0 && outputs.length > 0) {
              modalityUpdates.push({
                modelId: providerConfig.id,
                name: def.name,
                provider: ApiProvider.OPENROUTER,
                enumKey,
                inputs: sortModalities(inputs),
                outputs: sortModalities(outputs),
                source: "openrouter-api",
              });
            }
          }
        }
      }
    }

    return {
      provider: this.providerName,
      modelsFound: rawModels.length,
      modelsUpdated: updates.filter((u) => u.field === "inputTokenCost").length,
      updates,
      modalityUpdates,
      settingsUpdates,
      hostTariffUpdates,
      failures,
    };
  }

  /** Every token-billed model's hosts, a few requests at a time. */
  private async fetchAllEndpoints(
    listed: ReadonlyMap<string, OpenRouterModel>,
  ): Promise<Map<string, OpenRouterEndpoint[]>> {
    const ids = [
      ...new Set(
        [
          ...Object.values(chatModelDefinitions),
          ...Object.values(imageGenModelDefinitions),
        ].flatMap((def) =>
          def.providers.flatMap((route) =>
            route.apiProvider === ApiProvider.OPENROUTER &&
            "inputTokenCost" in route &&
            listed.has(route.providerModel)
              ? [route.providerModel]
              : [],
          ),
        ),
      ),
    ];
    const endpoints = new Map<string, OpenRouterEndpoint[]>();
    for (let at = 0; at < ids.length; at += ENDPOINT_REQUESTS_AT_ONCE) {
      await Promise.all(
        ids.slice(at, at + ENDPOINT_REQUESTS_AT_ONCE).map(async (id) => {
          endpoints.set(id, await fetchEndpoints(id));
        }),
      );
    }
    return endpoints;
  }
}
