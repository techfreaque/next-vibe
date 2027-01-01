import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";

import {
  ApiProvider,
  type ModelOptionTokenBased,
} from "../../../models/models";
import {
  cashPerTariffUsd,
  revenuePerTariffUsd,
  TARGET_NET_MARGIN,
} from "../../../models/pricing/provider-margin";
import { estimateTextTokens } from "../../repository/billing/token-estimator";
import { isProviderCapacityRefusal } from "../wire/capacity-refusal";
import {
  bindProviderRequestBody,
  PINNED_STREAM_ENDPOINT,
  readProviderRequestBody,
} from "../wire/stream-transport";
import { LIMIT_REST_MS } from "./price-limit";
import {
  fitOpenRouterAffordableMaxTokens,
  ignoredOpenRouterHosts,
  isJsonArray,
  isJsonRecord,
  type JsonRecord,
  type OpenRouterAffordableFit,
  recordOpenRouterHostStall,
} from "./routing";
import {
  type VerifiedEndpoint,
  verifiedModelEndpoints,
} from "./verified-endpoints";

const HISTORY_AGE_MS = 60 * 60 * 1000;
const CACHE_AGE_MS = 5 * 60 * 1000;
const HISTORY_SIZE = 64;
const CACHE_SIZE = 4096;
const INITIAL_OUTPUT_TOKENS = 512;

export interface EndpointUsage {
  readonly input: number;
  readonly output: number;
  readonly cached: number;
  readonly usd: number;
}

export function endpointCost(
  endpoint: VerifiedEndpoint,
  input: number,
  output: number,
  cached: number,
): number {
  return (
    ((input - cached) * endpoint.input +
      output * endpoint.output +
      cached * endpoint.cached) /
    1e6
  );
}

export function rankEndpoints(
  endpoints: readonly VerifiedEndpoint[],
  input: number,
  output: number,
  warm?: { slug: string; tokens: number },
): VerifiedEndpoint[] {
  const cost = (endpoint: VerifiedEndpoint): number =>
    endpointCost(
      endpoint,
      input,
      output,
      warm?.slug === endpoint.slug ? Math.min(input, warm.tokens) : 0,
    );
  return endpoints.toSorted((a, b) => cost(a) - cost(b));
}

interface PromptPart {
  readonly hash: string;
  readonly tokens: number;
}

interface WarmPrompt {
  readonly at: number;
  readonly slug: string;
  readonly cached: number;
  readonly prefix: readonly PromptPart[];
}

const recentOutput = new Map<string, { at: number; tokens: number }[]>();
const warmPrompts = new Map<string, WarmPrompt>();
const recentReservations = new Map<
  string,
  { until: number; maxTokens: number }
>();

function reservationKey(model: string, slug: string): string {
  return `${model}\u0000${slug}`;
}

export function expectedOutputTokens(
  history: readonly { at: number; tokens: number }[],
  now: number,
  maxTokens: number,
): number {
  const recent = history
    .filter((sample) => sample.at <= now && now - sample.at < HISTORY_AGE_MS)
    .slice(-HISTORY_SIZE);
  const mean = recent.length
    ? recent.reduce((sum, item) => sum + item.tokens, 0) / recent.length
    : INITIAL_OUTPUT_TOKENS;
  return Math.min(maxTokens, mean);
}

function promptPrefix(body: JsonRecord): PromptPart[] {
  const messages = isJsonArray(body["messages"]) ? body["messages"] : [];
  return [body["tools"] ?? [], ...messages].map((part) => {
    // App cache markers move as a conversation grows. The previous implicit
    // cache receipt only describes the common serialized message prefix.
    const wirePart = isJsonRecord(part) ? { ...part } : part;
    if (isJsonRecord(wirePart)) {
      delete wirePart["cache_control"];
    }
    const text = JSON.stringify(wirePart);
    return {
      hash: new Bun.CryptoHasher("sha256").update(text).digest("hex"),
      tokens: estimateTextTokens(text, 4),
    };
  });
}

export interface ExpectedCostRoute {
  readonly endpoints: readonly VerifiedEndpoint[];
  observe: (
    usage: EndpointUsage,
    provider: string | null,
    generationId: string | null,
  ) => void;
}

/** Applies verified routing before the network call. The wire observer learns only from completed receipts. */
/**
 * Hosts resting after a stall are passed over while another one is left. With
 * all of them resting they are asked anyway: prod 2026-12-31, eight Kimi K3
 * requests were refused by us without a single host being asked.
 */
function unlessAllRest<T>(
  hosts: readonly T[],
  isResting: (host: T) => boolean,
): readonly T[] {
  const rested = hosts.filter((host) => !isResting(host));
  return rested.length > 0 ? rested : hosts;
}

export function applyExpectedCostRouting(
  body: JsonRecord,
  price: Pick<
    ModelOptionTokenBased,
    "inputTokenCost" | "outputTokenCost" | "cacheReadTokenCost"
  >,
  conversation: string | undefined,
  logger: EndpointLogger,
): ExpectedCostRoute | null | undefined {
  const model = body["model"];
  const verified =
    typeof model === "string" ? verifiedModelEndpoints(model) : undefined;
  if (!verified || typeof model !== "string") {
    return undefined;
  }
  const now = Date.now();
  const key = conversation ? `${model}\u0000${conversation}` : undefined;
  const previous = key ? warmPrompts.get(key) : undefined;
  const prefix = promptPrefix(body);
  const input = prefix.reduce((sum, part) => sum + part.tokens, 0);
  let warmTokens = 0;
  if (previous && now - previous.at < CACHE_AGE_MS) {
    for (const [index, part] of prefix.entries()) {
      if (part.hash !== previous.prefix[index]?.hash) {
        break;
      }
      warmTokens += part.tokens;
    }
  }
  const maxTokens = body["max_completion_tokens"] ?? body["max_tokens"];
  const output = expectedOutputTokens(
    recentOutput.get(model) ?? [],
    now,
    typeof maxTokens === "number" ? maxTokens : Infinity,
  );
  const preferences = body["provider"];
  const provider = isJsonRecord(preferences) ? preferences : {};
  const resting = [
    ...ignoredOpenRouterHosts(model),
    ...ignoredOpenRouterHosts(verified.datedModel),
  ].map((name) => name.toLowerCase());
  const ignored = (isJsonArray(provider["ignore"]) ? provider["ignore"] : [])
    .filter((name): name is string => typeof name === "string")
    .map((name) => name.toLowerCase());
  const only = isJsonArray(provider["only"]) ? provider["only"] : undefined;
  const quantizations = isJsonArray(provider["quantizations"])
    ? provider["quantizations"]
    : undefined;
  if (quantizations && !quantizations.includes(verified.quantization)) {
    return null;
  }
  const allowed = verified.endpoints.filter(
    (endpoint) =>
      !ignored.includes(endpoint.provider.toLowerCase()) &&
      !ignored.includes(endpoint.slug) &&
      (!only ||
        only.some(
          (name) =>
            typeof name === "string" &&
            (endpoint.slug === name || endpoint.slug.startsWith(`${name}/`)),
        )),
  );
  const priced = rankEndpoints(
    unlessAllRest(
      allowed,
      (endpoint) =>
        resting.includes(endpoint.provider.toLowerCase()) ||
        resting.includes(endpoint.slug),
    ),
    input,
    output,
    previous
      ? { slug: previous.slug, tokens: Math.min(warmTokens, previous.cached) }
      : undefined,
  );
  // A broker-confirmed balance refusal makes that endpoint unsuitable for
  // this size of reservation. Shorter requests may still use it.
  const affordable: VerifiedEndpoint[] = [];
  const deferred: VerifiedEndpoint[] = [];
  for (const endpoint of priced) {
    const reservation = recentReservations.get(
      reservationKey(verified.datedModel, endpoint.slug),
    );
    const exceedsReservation =
      typeof maxTokens === "number" &&
      reservation &&
      reservation.until > now &&
      maxTokens > reservation.maxTokens;
    (exceedsReservation ? deferred : affordable).push(endpoint);
  }
  const fundedTariffRatio =
    (revenuePerTariffUsd(ApiProvider.OPENROUTER) * (1 - TARGET_NET_MARGIN)) /
    cashPerTariffUsd(ApiProvider.OPENROUTER);
  const fundsShownPrice = (endpoint: VerifiedEndpoint): boolean =>
    endpoint.input <= price.inputTokenCost * fundedTariffRatio &&
    endpoint.cached <=
      (price.cacheReadTokenCost ?? price.inputTokenCost) * fundedTariffRatio &&
    endpoint.output <= price.outputTokenCost * fundedTariffRatio;
  // A warm prefix or long completion may never materialize. Require every
  // token component to fund the quote before preferring a host to the fallback tier.
  const ranked = [
    ...affordable.filter(fundsShownPrice),
    ...deferred.filter(fundsShownPrice),
    ...affordable.filter((endpoint) => !fundsShownPrice(endpoint)),
    ...deferred.filter((endpoint) => !fundsShownPrice(endpoint)),
  ];
  const first = ranked[0];
  if (!first) {
    return null;
  }
  const mayFallback = provider["allow_fallbacks"] !== false;
  const order = (mayFallback ? ranked : [first]).map(({ slug }) => slug);
  body["model"] = verified.datedModel;
  // The SDK route names one model. Keep the dated release on broker retries too.
  delete body["models"];
  body["provider"] = {
    ...provider,
    order,
    only: order,
    quantizations: [verified.quantization],
    require_parameters: true,
    allow_fallbacks: mayFallback,
  };
  return {
    endpoints: verified.endpoints,
    observe(usage, servingProvider, generationId): void {
      const completedAt = Date.now();
      const samples = recentOutput.get(model) ?? [];
      recentOutput.set(model, [
        ...samples.slice(1 - HISTORY_SIZE),
        { at: completedAt, tokens: usage.output },
      ]);
      const matches = ranked.filter(
        (candidate) =>
          (servingProvider === candidate.provider ||
            servingProvider === candidate.slug) &&
          Math.abs(
            endpointCost(candidate, usage.input, usage.output, usage.cached) -
              usage.usd,
          ) <= 1e-8,
      );
      const matched = matches.length === 1 ? matches[0] : undefined;
      logger.info("[OpenRouter] Settled verified endpoint request", {
        model,
        selectedEndpoint: first.slug,
        settledEndpoint: matched?.slug ?? null,
        generationId,
        usd: usage.usd,
      });
      if (key) {
        warmPrompts.delete(key);
        if (matched) {
          warmPrompts.set(key, {
            at: completedAt,
            slug: matched.slug,
            cached: usage.cached,
            prefix,
          });
          if (warmPrompts.size > CACHE_SIZE) {
            const oldest = warmPrompts.keys().next().value;
            if (oldest !== undefined) {
              warmPrompts.delete(oldest);
            }
          }
        }
      }
    },
  };
}

/** A transport-local header: the broker's provider label cannot identify a tier. */
export const VERIFIED_ENDPOINT_HEADER = "x-unbottled-openrouter-endpoint";

export const verifiedReservationFits = new WeakMap<
  Response,
  OpenRouterAffordableFit
>();

const VERIFIED_RETRY_STATUSES = new Set([402, 404, 429, 502, 503]);

/** Pin each HTTP attempt so an in-band failure identifies the exact endpoint.
 * Only fall through the already ranked, verified candidates.
 */
export function withVerifiedEndpointDispatch(
  fetchImpl: typeof globalThis.fetch,
  serialize: (body: JsonRecord) => string,
  { endpoints }: Pick<ExpectedCostRoute, "endpoints">,
  logger: EndpointLogger,
): typeof globalThis.fetch {
  return Object.assign(
    async (url: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const body = readProviderRequestBody(init);
      const provider = body?.["provider"];
      const model = body?.["model"];
      if (
        !body ||
        !isJsonRecord(provider) ||
        typeof model !== "string" ||
        !isJsonArray(provider["only"])
      ) {
        return fetchImpl(url, init);
      }
      const ignore = isJsonArray(provider["ignore"]) ? provider["ignore"] : [];
      const held = ignoredOpenRouterHosts(model);
      const maxPrice = provider["max_price"];
      const candidates = unlessAllRest(
        provider["only"].flatMap((slug) => {
          if (typeof slug !== "string" || ignore.includes(slug)) {
            return [];
          }
          const candidate = endpoints.find(
            (endpoint) => endpoint.slug === slug,
          );
          return candidate ? [candidate] : [];
        }),
        (endpoint) => held.includes(endpoint.slug),
      );
      let last: Response | undefined;
      for (const [index, endpoint] of candidates.entries()) {
        if (init?.signal?.aborted) {
          break;
        }
        const slug = endpoint.slug;
        const wire: JsonRecord = {
          ...body,
          provider: {
            ...provider,
            only: [slug],
            order: [slug],
            allow_fallbacks: false,
            max_price: {
              ...(isJsonRecord(maxPrice) ? maxPrice : {}),
              prompt: Math.min(
                endpoint.input,
                isJsonRecord(maxPrice) && typeof maxPrice["prompt"] === "number"
                  ? maxPrice["prompt"]
                  : Infinity,
              ),
              completion: Math.min(
                endpoint.output,
                isJsonRecord(maxPrice) &&
                  typeof maxPrice["completion"] === "number"
                  ? maxPrice["completion"]
                  : Infinity,
              ),
            },
          },
        };
        const send = (payload: JsonRecord): Promise<Response> => {
          const request: RequestInit & { [PINNED_STREAM_ENDPOINT]: string } = {
            ...bindProviderRequestBody(init, serialize(payload), payload),
            [PINNED_STREAM_ENDPOINT]: slug,
          };
          return fetchImpl(url, request);
        };
        last = await send(wire);
        let reservationFit: OpenRouterAffordableFit | null = null;
        if (last.status === 402 && !init?.signal?.aborted) {
          const detail = await last
            .clone()
            .text()
            .catch(() => "");
          const fitted = fitOpenRouterAffordableMaxTokens(wire, detail);
          if (fitted) {
            recentReservations.set(reservationKey(model, slug), {
              until: Date.now() + LIMIT_REST_MS,
              maxTokens: fitted.nextMaxTokens,
            });
            await last.body?.cancel();
            last = await send(fitted.body);
            reservationFit = fitted;
          }
        }
        if (last.ok) {
          const headers = new Headers(last.headers);
          headers.set(VERIFIED_ENDPOINT_HEADER, slug);
          const response = new Response(last.body, {
            status: last.status,
            statusText: last.statusText,
            headers,
          });
          if (reservationFit) {
            verifiedReservationFits.set(response, reservationFit);
          }
          return response;
        }
        if (!VERIFIED_RETRY_STATUSES.has(last.status)) {
          break;
        }
        if (last.status === 404) {
          // It asks more than the tariff we hold for it (verified-endpoints.ts).
          logger.warn("[OpenRouter] Host refused under our price limit", {
            model,
            endpoint: slug,
            ourInputPrice: endpoint.input,
            ourOutputPrice: endpoint.output,
          });
        }
        const detail =
          last.status === 503
            ? await last
                .clone()
                .text()
                .catch(() => "")
            : "";
        if (
          last.status === 429 ||
          (last.status === 503 && isProviderCapacityRefusal(detail))
        ) {
          recordOpenRouterHostStall(model, slug);
        }
        if (index + 1 < candidates.length) {
          await last.body?.cancel();
        }
      }
      return (
        last ??
        Response.json(
          { error: { message: "No verified OpenRouter endpoint available." } },
          { status: 503 },
        )
      );
    },
    { preconnect: fetchImpl.preconnect },
  );
}
