import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";

import {
  ApiProvider,
  type ModelOptionTokenBased,
} from "../../../models/models";
import { estimateTextTokens } from "../../repository/billing/token-estimator";
import { fasterMeasuredRoute } from "../routing/route-speed";
import { isProviderCapacityRefusal } from "../wire/capacity-refusal";
import {
  bindProviderRequestBody,
  PINNED_STREAM_ENDPOINT,
  readProviderRequestBody,
} from "../wire/stream-transport";
import { HOST_PRICE_LIMIT_FACTOR, LIMIT_REST_MS } from "./price-limit";
import {
  fitOpenRouterAffordableMaxTokens,
  ignoredOpenRouterHosts,
  isJsonArray,
  isJsonRecord,
  type JsonRecord,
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
  readonly guardedSlugs: readonly string[];
  observe: (
    usage: EndpointUsage,
    provider: string | null,
    generationId: string | null,
  ) => void;
}

/** Applies verified routing before the network call. The wire observer learns only from completed receipts. */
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
  const ignored = [
    ...ignoredOpenRouterHosts(model),
    ...ignoredOpenRouterHosts(verified.datedModel),
    ...(isJsonArray(provider["ignore"]) ? provider["ignore"] : []),
  ]
    .filter((name): name is string => typeof name === "string")
    .map((name) => name.toLowerCase());
  const only = isJsonArray(provider["only"]) ? provider["only"] : undefined;
  const quantizations = isJsonArray(provider["quantizations"])
    ? provider["quantizations"]
    : undefined;
  if (quantizations && !quantizations.includes(verified.quantization)) {
    return null;
  }
  const priced = rankEndpoints(
    verified.endpoints.filter(
      (endpoint) =>
        !ignored.includes(endpoint.provider.toLowerCase()) &&
        !ignored.includes(endpoint.slug) &&
        (!only ||
          only.some(
            (name) =>
              typeof name === "string" &&
              (endpoint.slug === name || endpoint.slug.startsWith(`${name}/`)),
          )),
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
  const ranked = [...affordable, ...deferred];
  const first = ranked[0];
  if (!first) {
    return null;
  }
  const mayFallback = provider["allow_fallbacks"] !== false;
  const slugs = mayFallback
    ? ranked.map((endpoint) => endpoint.slug)
    : [first.slug];
  const promptLimit = Math.max(
    price.inputTokenCost * HOST_PRICE_LIMIT_FACTOR,
    first.input,
  );
  const outputLimit = Math.max(
    price.outputTokenCost * HOST_PRICE_LIMIT_FACTOR,
    first.output,
  );
  const insideLimit = ranked.filter((candidate) => {
    if (!slugs.includes(candidate.slug)) {
      return false;
    }
    const cached =
      previous?.slug === candidate.slug
        ? Math.min(input, warmTokens, previous.cached)
        : 0;
    const listedUsd =
      ((input - cached) * price.inputTokenCost +
        cached * (price.cacheReadTokenCost ?? price.inputTokenCost) +
        output * price.outputTokenCost) /
      1e6;
    return (
      (candidate.input <= promptLimit && candidate.output <= outputLimit) ||
      endpointCost(candidate, input, output, cached) <= listedUsd
    );
  });
  const measured = insideLimit
    .filter((candidate) => affordable.includes(candidate))
    .map((candidate) => ({
      apiProvider: ApiProvider.OPENROUTER,
      providerModel: verified.datedModel,
      endpoint: candidate.slug,
    }));
  const preferred = measured.find(
    (candidate) => candidate.endpoint === first.slug,
  );
  const faster =
    mayFallback && preferred && measured.length > 1
      ? fasterMeasuredRoute(
          preferred,
          (isFaster) =>
            measured.find(
              (candidate) => candidate !== preferred && isFaster(candidate),
            ),
          now,
        )
      : undefined;
  const selected = faster?.host.endpoint ?? first.slug;
  const order = faster
    ? [selected, ...slugs.filter((slug) => slug !== selected)]
    : slugs;
  if (faster) {
    logger.info(
      "[OpenRouter] Slow pinned endpoint passed over for a faster host",
      {
        model: verified.datedModel,
        endpoint: first.slug,
        servingEndpoint: selected,
        recentWaitMs: faster.slowness.recentMs,
        usualWaitMs: faster.slowness.usualMs,
      },
    );
  }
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
    // Apply the usual guard to the rest of the ladder while admitting the
    // cheapest expected request even when one component exceeds the guard.
    max_price: {
      prompt: Math.max(...insideLimit.map((candidate) => candidate.input)),
      completion: Math.max(...insideLimit.map((candidate) => candidate.output)),
    },
  };
  return {
    endpoints: verified.endpoints,
    guardedSlugs: insideLimit.map((endpoint) => endpoint.slug),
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
        selectedEndpoint: selected,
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

const VERIFIED_RETRY_STATUSES = new Set([402, 404, 429, 502, 503]);

/** Pin each HTTP attempt so an in-band failure identifies the exact endpoint.
 * Only fall through the already ranked, verified candidates.
 */
export function withVerifiedEndpointDispatch(
  fetchImpl: typeof globalThis.fetch,
  serialize: (body: JsonRecord) => string,
  {
    endpoints,
    guardedSlugs,
  }: Pick<ExpectedCostRoute, "endpoints" | "guardedSlugs">,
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
      const candidates = provider["only"].flatMap((slug) => {
        if (
          typeof slug !== "string" ||
          ignore.includes(slug) ||
          held.includes(slug)
        ) {
          return [];
        }
        const candidate = endpoints.find((endpoint) => endpoint.slug === slug);
        if (!candidate) {
          return [];
        }
        if (isJsonRecord(maxPrice) && !guardedSlugs.includes(candidate.slug)) {
          return [];
        }
        return [candidate];
      });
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
            ...(isJsonRecord(maxPrice) && {
              max_price: {
                prompt: endpoint.input,
                completion: endpoint.output,
              },
            }),
          },
        };
        const request: RequestInit & { [PINNED_STREAM_ENDPOINT]: string } = {
          ...bindProviderRequestBody(init, serialize(wire), wire),
          [PINNED_STREAM_ENDPOINT]: slug,
        };
        last = await fetchImpl(url, request);
        if (last.ok) {
          const headers = new Headers(last.headers);
          headers.set(VERIFIED_ENDPOINT_HEADER, slug);
          return new Response(last.body, {
            status: last.status,
            statusText: last.statusText,
            headers,
          });
        }
        if (!VERIFIED_RETRY_STATUSES.has(last.status)) {
          break;
        }
        if (last.status === 404 && isJsonRecord(maxPrice)) {
          // It asks more than the tariff we hold for it (verified-endpoints.ts).
          logger.warn("[OpenRouter] Host refused under our price limit", {
            model,
            endpoint: slug,
            ourInputPrice: endpoint.input,
            ourOutputPrice: endpoint.output,
          });
        }
        const detail =
          last.status === 402 || last.status === 503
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
        if (last.status === 402) {
          const fitted = fitOpenRouterAffordableMaxTokens(wire, detail);
          if (fitted) {
            recentReservations.set(reservationKey(model, slug), {
              until: Date.now() + LIMIT_REST_MS,
              maxTokens: fitted.nextMaxTokens,
            });
          }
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
