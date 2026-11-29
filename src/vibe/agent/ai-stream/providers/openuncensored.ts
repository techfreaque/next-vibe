/**
 * OpenUncensored Provider
 * OpenAI-compatible router (https://api.openuncensored.com/v1) for abliterated
 * and uncensored open-weight models (GLM 5.3, DeepSeek V4.1 Flash, MiMo, ...).
 * It routes each model across several hosts itself. Native tool calling and
 * streamed usage pass through, so like NanoGPT the request goes out untouched
 * (OpenAI-compatible chat model: reasoning deltas surface, no strict-schema
 * normalisation of tool schemas).
 *
 * Routing compares the cheapest eligible host price. On a stream, bill the
 * final usage at the actual serving host's rates. Non-streamed responses
 * report their own cost in `ou.cost_usd`.
 */

import "server-only";

import {
  type MetadataExtractor,
  OpenAICompatibleChatLanguageModel,
} from "@ai-sdk/openai-compatible";
import { safeParseJSON } from "@ai-sdk/provider-utils";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { agentEnv } from "../../env";
import {
  fetchOpenUncensoredHostPrice,
  fetchOpenUncensoredPricedHost,
  OPENUNCENSORED_BASE_URL,
} from "../../models/model-prices/providers/openuncensored";
import {
  ApiProvider,
  calculateTokenCostUsd,
  type ModelOptionBase,
} from "../../models/models";
import { readCacheUsage } from "../repository/loop/token-accumulator";
import { applyClientCache, isJsonRecord } from "./openrouter/routing";
import { logProviderRequest } from "./shared/debug-file-logger";
import type { ClientPromptCache } from "./shared/prompt-cache";
import { readOpenUncensoredCostUsd } from "./shared/upstream-cost";
import {
  summarizeUpstreamError,
  upstreamErrorResponse,
} from "./shared/upstream-error";

/** Routing strategy header: cheapest host, matching the listed price. */
const OPENUNCENSORED_STRATEGY = "cheapest";
/** These models have returned the router's name with no matching tariff. */
const MODELS_REQUIRING_PRICED_HOST = new Set([
  "glm-5.3-uncensored",
  "kimi-k3.1-pro-uncensored",
]);

const costExtractor: MetadataExtractor = {
  extractMetadata: ({ parsedBody }) =>
    Promise.resolve({
      [ApiProvider.OPENUNCENSORED]: {
        reportedCost: readOpenUncensoredCostUsd(parsedBody),
      },
    }),
  createStreamExtractor() {
    let cost: number | null = null;
    return {
      processChunk(chunk) {
        cost = readOpenUncensoredCostUsd(chunk) ?? cost;
      },
      buildMetadata() {
        return { [ApiProvider.OPENUNCENSORED]: { reportedCost: cost } };
      },
    };
  },
};

type ChatConfig = ConstructorParameters<
  typeof OpenAICompatibleChatLanguageModel
>[1];
type CallOptions = Parameters<OpenAICompatibleChatLanguageModel["doStream"]>[0];
type GenerateResult = Awaited<
  ReturnType<OpenAICompatibleChatLanguageModel["doGenerate"]>
>;
type StreamResult = Awaited<
  ReturnType<OpenAICompatibleChatLanguageModel["doStream"]>
>;
type StreamPart =
  StreamResult["stream"] extends ReadableStream<infer Part> ? Part : never;

type HostPriceLookup = Awaited<ReturnType<typeof fetchOpenUncensoredHostPrice>>;
type ModelUsage = GenerateResult["usage"];

function readBillableUsage(
  usage: ModelUsage,
  outputChars = 0,
): {
  inputTokens: number;
  outputTokens: number;
  cachedInputTokens: number;
  cacheWriteTokens: number;
  estimatedOutput: boolean;
  usageReported: boolean;
  usageComplete: boolean;
} {
  const inputTokens = Math.max(0, usage.inputTokens.total ?? 0);
  const reportedOutput = Math.max(0, usage.outputTokens.total ?? 0);
  const estimatedOutput = reportedOutput === 0 && outputChars > 0;
  const cache = readCacheUsage({
    inputTokenDetails: {
      cacheReadTokens: usage.inputTokens.cacheRead,
      cacheWriteTokens: usage.inputTokens.cacheWrite,
    },
    raw: usage.raw,
  });
  const cachedInputTokens = Math.min(
    inputTokens,
    Math.max(0, cache.cachedInputTokens),
  );
  return {
    inputTokens,
    outputTokens: estimatedOutput
      ? Math.ceil(outputChars / 3.5)
      : reportedOutput,
    cachedInputTokens,
    cacheWriteTokens: Math.min(
      inputTokens - cachedInputTokens,
      Math.max(0, cache.cacheWriteTokens),
    ),
    estimatedOutput,
    usageReported:
      usage.inputTokens.total !== undefined ||
      usage.outputTokens.total !== undefined,
    usageComplete:
      usage.inputTokens.total !== undefined &&
      usage.outputTokens.total !== undefined &&
      !estimatedOutput,
  };
}

/** Only bounded routing identifiers from the provider may enter billing logs. */
function missingPriceEvidence(
  headers: Headers,
  lookup: HostPriceLookup | undefined,
): {
  providerRequestId: string | null;
  upstreamModelHeader: string | null;
  catalogHosts: string[] | null;
} {
  const id = headers.get("x-request-id") ?? "";
  const upstreamModel = headers.get("x-ou-upstream-model") ?? "";
  return {
    providerRequestId: /^[a-z0-9_.:-]{1,128}$/i.test(id) ? id : null,
    upstreamModelHeader: /^[a-z0-9_./:-]{1,160}$/i.test(upstreamModel)
      ? upstreamModel
      : null,
    catalogHosts: lookup && "catalogHosts" in lookup ? lookup.catalogHosts ?? null : null,
  };
}

class OpenUncensoredChatModel extends OpenAICompatibleChatLanguageModel {
  private pricedStreamHost?: ReturnType<typeof fetchOpenUncensoredPricedHost>;

  constructor(
    modelId: string,
    config: ChatConfig,
    private readonly logger: EndpointLogger,
    private readonly fetchImpl: typeof globalThis.fetch,
    private readonly listedRoute?: ModelOptionBase,
  ) {
    super(modelId, config);
  }

  private priceUsage(
    usage: ReturnType<typeof readBillableUsage>,
    rates: HostPriceLookup["rates"],
  ): { cost: number | null; estimatedCost: number | null } {
    if (!usage.usageReported) {
      return { cost: null, estimatedCost: null };
    }
    if (rates) {
      const cost = calculateTokenCostUsd(
        {
          inputTokenCost: rates.input,
          outputTokenCost: rates.output,
          cacheReadTokenCost: rates.cacheRead,
        },
        usage.inputTokens,
        usage.outputTokens,
        usage.cachedInputTokens,
        usage.cacheWriteTokens,
      );
      const usd = Number.isFinite(cost) ? cost : null;
      return usage.usageComplete
        ? { cost: usd, estimatedCost: null }
        : { cost: null, estimatedCost: usd };
    }
    const route = this.listedRoute;
    if (
      route?.providerModel !== this.modelId ||
      route.inputTokenCost === undefined ||
      route.outputTokenCost === undefined
    ) {
      return { cost: null, estimatedCost: null };
    }
    // A generic router header can hide several different tariffs. Keep the
    // existing listed-price billing basis until we can identify the host.
    return {
      cost: null,
      estimatedCost: calculateTokenCostUsd(
        route,
        usage.inputTokens,
        usage.outputTokens,
        usage.cachedInputTokens,
        usage.cacheWriteTokens,
      ),
    };
  }

  private async lookupHostPrice(
    model: string,
    host: string,
  ): Promise<
    HostPriceLookup & {
      catalogModel: string;
      responseModelLookup: HostPriceLookup["status"] | null;
    }
  > {
    const lookup = await fetchOpenUncensoredHostPrice(
      model,
      host,
      this.fetchImpl,
    );
    if (lookup.rates || model === this.modelId) {
      return { ...lookup, catalogModel: model, responseModelLookup: null };
    }
    // Some responses identify the serving model by its upstream alias.
    // The router can publish the same host's tariff under the requested ID.
    const requested = await fetchOpenUncensoredHostPrice(
      this.modelId,
      host,
      this.fetchImpl,
    );
    return {
      ...requested,
      catalogModel: this.modelId,
      responseModelLookup: lookup.status,
    };
  }

  override async doGenerate(options: CallOptions): Promise<GenerateResult> {
    const result = await super.doGenerate(options);
    const headers = new Headers(result.response?.headers);
    const host = headers.get("x-ou-provider")?.trim() || null;
    const model = headers.get("x-ou-model")?.trim() || this.modelId;
    const reportedCost =
      result.providerMetadata?.[ApiProvider.OPENUNCENSORED]?.reportedCost;
    if (typeof reportedCost === "number") {
      return {
        ...result,
        providerMetadata: {
          ...result.providerMetadata,
          [ApiProvider.OPENUNCENSORED]: {
            ...result.providerMetadata?.[ApiProvider.OPENUNCENSORED],
            provider: host,
            model,
            usage: { cost: reportedCost },
          },
        },
      };
    }

    // Non-streamed calls (e.g. vision bridge, describe_image) may omit
    // `ou.cost_usd`; compute the serving host's cost from headers + usage,
    // matching doStream().
    const lookup = host ? await this.lookupHostPrice(model, host) : undefined;
    const rates = lookup?.rates;
    const tokens = readBillableUsage(result.usage);
    const pricing = this.priceUsage(tokens, rates);
    const usage = {
      ...(lookup && "catalogFailure" in lookup
        ? { catalogFailure: { ...lookup.catalogFailure } }
        : {}),
      ...tokens,
      hostPriceFound: rates !== undefined,
      hostPriceStatus: lookup?.status ?? "host-header-missing",
      catalogModel: lookup?.catalogModel ?? null,
      responseModelLookup: lookup?.responseModelLookup ?? null,
      ...(rates ? {} : missingPriceEvidence(headers, lookup)),
      ...pricing,
    };
    if (pricing.cost !== null) {
      this.logger.info("[OpenUncensored] Generate host cost", {
        model,
        host,
        inputTokenCost: rates?.input,
        outputTokenCost: rates?.output,
        cacheReadTokenCost: rates?.cacheRead ?? rates?.input,
        ...usage,
      });
    }
    return {
      ...result,
      providerMetadata: {
        ...result.providerMetadata,
        [ApiProvider.OPENUNCENSORED]: {
          ...result.providerMetadata?.[ApiProvider.OPENUNCENSORED],
          provider: host,
          model,
          usage,
        },
      },
    };
  }

  override async doStream(options: CallOptions): Promise<StreamResult> {
    if (
      this.listedRoute?.providerModel === this.modelId &&
      MODELS_REQUIRING_PRICED_HOST.has(this.modelId)
    ) {
      this.pricedStreamHost ??= fetchOpenUncensoredPricedHost(
        this.modelId,
        this.fetchImpl,
      );
    }
    const quoted = await this.pricedStreamHost;
    const result = await super.doStream(
      quoted
        ? {
            ...options,
            providerOptions: {
              ...options.providerOptions,
              [ApiProvider.OPENUNCENSORED]: {
                ...options.providerOptions?.[ApiProvider.OPENUNCENSORED],
                routing: {
                  only: [quoted.rates.name],
                  allow_fallbacks: false,
                },
              },
            },
          }
        : options,
    );
    const headers = new Headers(result.response?.headers);
    const host = headers.get("x-ou-provider")?.trim() || null;
    const model = headers.get("x-ou-model")?.trim() || this.modelId;
    const upstreamModel = headers.get("x-ou-upstream-model")?.trim();
    const agreedRates =
      quoted &&
      model === this.modelId &&
      (host?.toLowerCase() === quoted.rates.name.toLowerCase() ||
        ((!host || host.toLowerCase() === "openuncensored") &&
          (!upstreamModel || upstreamModel === quoted.upstreamModel)))
        ? quoted.rates
        : undefined;
    const hostPrice =
      !agreedRates && host ? this.lookupHostPrice(model, host) : undefined;
    const { logger } = this;
    const requestIdHeader = headers.get("x-request-id") ?? "";
    const requestId = /^[a-z0-9_.:-]{1,128}$/i.test(requestIdHeader)
      ? requestIdHeader
      : null;
    let outputChars = 0;

    return {
      ...result,
      stream: result.stream.pipeThrough(
        new TransformStream<StreamPart, StreamPart>({
          transform: async (part, controller): Promise<void> => {
            if (part.type === "text-delta" || part.type === "reasoning-delta") {
              outputChars += part.delta.length;
            } else if (part.type === "tool-call") {
              outputChars += part.toolName.length + part.input.length;
            }
            if (
              part.type === "text-start" ||
              part.type === "reasoning-start" ||
              part.type === "tool-input-start"
            ) {
              // An interrupted step never reaches finish. Make the response
              // header available as soon as its first output block opens.
              controller.enqueue({
                ...part,
                providerMetadata: {
                  ...part.providerMetadata,
                  [ApiProvider.OPENUNCENSORED]: {
                    ...part.providerMetadata?.[ApiProvider.OPENUNCENSORED],
                    requestId,
                  },
                },
              });
              return;
            }
            if (part.type !== "finish") {
              controller.enqueue(part);
              return;
            }

            const reportedCost =
              part.providerMetadata?.[ApiProvider.OPENUNCENSORED]?.reportedCost;
            const tokens = readBillableUsage(part.usage, outputChars);
            const lookup =
              typeof reportedCost === "number" ? undefined : await hostPrice;
            const rates = agreedRates ?? lookup?.rates;
            const pricing =
              typeof reportedCost === "number"
                ? { cost: reportedCost, estimatedCost: null }
                : this.priceUsage(tokens, rates);
            const { inputTokens, outputTokens, estimatedOutput } = tokens;
            const usage = {
              ...(lookup && "catalogFailure" in lookup
                ? { catalogFailure: { ...lookup.catalogFailure } }
                : {}),
              ...tokens,
              hostPriceFound: rates !== undefined,
              hostPriceStatus:
                typeof reportedCost === "number"
                  ? "reported-cost"
                  : agreedRates
                    ? "found"
                    : (lookup?.status ?? "host-header-missing"),
              catalogModel: agreedRates
                ? model
                : (lookup?.catalogModel ?? null),
              responseModelLookup: lookup?.responseModelLookup ?? null,
              quotedHost: quoted?.rates.name ?? null,
              ...(pricing.cost === null
                ? missingPriceEvidence(headers, lookup)
                : {}),
              ...pricing,
            };
            if (estimatedOutput) {
              logger.warn("[OpenUncensored] Stream missing output usage", {
                model,
                host: agreedRates?.name ?? host,
                inputTokens,
                estimatedOutputTokens: outputTokens,
                outputChars,
                finishReason: part.finishReason.unified,
                hostPriceStatus: usage.hostPriceStatus,
              });
            }
            if (pricing.cost !== null) {
              logger.info("[OpenUncensored] Stream cost", {
                model,
                host: agreedRates?.name ?? host,
                inputTokenCost: rates?.input,
                outputTokenCost: rates?.output,
                cacheReadTokenCost: rates?.cacheRead ?? rates?.input,
                ...usage,
              });
            }
            controller.enqueue({
              ...part,
              usage: estimatedOutput
                ? {
                    ...part.usage,
                    outputTokens: {
                      ...part.usage.outputTokens,
                      total: outputTokens,
                    },
                  }
                : part.usage,
              providerMetadata: {
                ...part.providerMetadata,
                [ApiProvider.OPENUNCENSORED]: {
                  ...part.providerMetadata?.[ApiProvider.OPENUNCENSORED],
                  provider: agreedRates?.name ?? host,
                  model,
                  requestId,
                  usage,
                },
              },
            });
          },
        }),
      ),
    };
  }
}

/**
 * Create an OpenUncensored provider using the OpenAI-compatible Chat API.
 */
export function createOpenUncensored(
  logger: EndpointLogger,
  // Explicit fetch — the fixture engine binds record/replay per execution
  // chain (createFixtureFetch); plain live fetch otherwise. Never global.
  fetchImpl: typeof globalThis.fetch,
  clientCache?: ClientPromptCache,
  listedRoute?: ModelOptionBase,
): {
  chat: (modelId: string) => OpenAICompatibleChatLanguageModel;
} {
  const customFetch = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    if (clientCache && typeof init?.body === "string") {
      const parsed = await safeParseJSON({ text: init.body, schema: z.json() });
      if (parsed.success && isJsonRecord(parsed.value)) {
        applyClientCache(parsed.value, clientCache);
        init = { ...init, body: JSON.stringify(parsed.value) };
      }
    }
    if (typeof init?.body === "string") {
      logProviderRequest("openuncensored", init.body);
    }
    const response = await fetchImpl(input, init);
    if (!response.ok) {
      const upstreamError = summarizeUpstreamError(
        "OpenUncensored",
        response.status,
        response.headers,
        await response.text(),
      );
      const requestId = response.headers.get("x-request-id") ?? "";
      logger.error("[OpenUncensored] API Error", {
        status: response.status,
        statusText: response.statusText,
        body: upstreamError.summary,
        upstreamResponseKind: upstreamError.isHtmlPage ? "edge-html" : "api",
        cfRay: upstreamError.cfRay,
        // Which model/host OpenUncensored tried, for routing complaints.
        ouModel: response.headers.get("x-ou-model"),
        ouProvider: response.headers.get("x-ou-provider"),
        requestId: /^[a-z0-9_.:-]{1,128}$/i.test(requestId)
          ? requestId
          : undefined,
        requestAborted: init?.signal?.aborted ?? false,
        retryAfter: response.headers.get("retry-after"),
      });
      return upstreamErrorResponse(response, upstreamError);
    }
    return response;
  };

  return {
    chat: (modelId: string): OpenAICompatibleChatLanguageModel =>
      new OpenUncensoredChatModel(
        modelId,
        {
          provider: ApiProvider.OPENUNCENSORED,
          headers: (): Record<string, string> => ({
            "Content-Type": "application/json",
            // eslint-disable-next-line i18next/no-literal-string
            Authorization: `Bearer ${agentEnv.OPENUNCENSORED_API_KEY}`,
            "X-OU-Strategy": OPENUNCENSORED_STRATEGY,
          }),
          includeUsage: true,
          metadataExtractor: costExtractor,
          url: ({ path }) => `${OPENUNCENSORED_BASE_URL}${path}`,
          fetch: Object.assign(customFetch, {
            preconnect: fetchImpl.preconnect,
          }),
        },
        logger,
        fetchImpl,
        listedRoute,
      ),
  };
}
