/**
 * The price shown for a model is that of its cheapest OpenRouter host; other
 * hosts of the same model ask up to 16 times as much. `sort: "price"` is an
 * order, not a limit: a request can land on any of them.
 *
 * Two steps: the request first names the most it may cost per token. Only when
 * no host serves it under that limit it goes out once more without one, so the
 * person still gets an answer. OpenRouter refuses the first one within about
 * 0.1 s when no host is under the limit.
 *
 * The limit also raises what OpenRouter sets aside: the longest answer at the
 * highest price allowed. When the balance does not cover that (402), the
 * request goes out again at its full length without the limit, and the model
 * stays without one for a while, or every step would be refused once first
 * (prod 2026-12-28: 14 of 15 Kimi K3 requests, 0.8 s each).
 */

import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import type { ModelOptionTokenBased } from "../../../models/models";
import {
  bindProviderRequestBody,
  readProviderRequestBody,
} from "../wire/stream-transport";
import { readGenerationId } from "./generation-attempts";
import {
  applyPriceRouting,
  getOpenRouterCatalogEndpoint,
  isJsonArray,
  isJsonRecord,
  type JsonRecord,
  recordGoneCatalogEndpoint,
} from "./routing";

/** Most a host may ask per token, as a multiple of the shown price. */
export const HOST_PRICE_LIMIT_FACTOR = 2;

/** No host under the limit, or every one of them was full or down. */
const UNSERVED_STATUS: ReadonlySet<number> = new Set([404, 429, 502, 503]);

/** The balance did not cover the limit; try it again after this. */
export const LIMIT_REST_MS = 30 * 60 * 1000;
const restingUntil = new Map<string, number>();

/** Test helper: every model may have its limit again. */
export function clearRestingLimits(): void {
  restingUntil.clear();
}

function withoutLimit(body: JsonRecord): JsonRecord | null {
  const provider = body["provider"];
  if (!isJsonRecord(provider) || provider["max_price"] === undefined) {
    return null;
  }
  const { max_price: limit, ...rest } = provider;
  return limit === undefined ? null : { ...body, provider: rest };
}

type ShownPrice = Partial<
  Pick<ModelOptionTokenBased, "inputTokenCost" | "outputTokenCost">
>;

/** Set the limit in place. A pinned host is a choice already made. */
export function applyPriceLimit(body: JsonRecord, price: ShownPrice): void {
  const provider = body["provider"];
  if (
    !price.inputTokenCost ||
    !price.outputTokenCost ||
    !isJsonRecord(provider) ||
    provider["only"] !== undefined ||
    provider["order"] !== undefined ||
    provider["max_price"] !== undefined ||
    provider["allow_fallbacks"] === false
  ) {
    return;
  }
  body["provider"] = {
    ...provider,
    max_price: {
      prompt: price.inputTokenCost * HOST_PRICE_LIMIT_FACTOR,
      completion: price.outputTokenCost * HOST_PRICE_LIMIT_FACTOR,
    },
  };
}

/** Sends a request that was not served under its limit once more without it. */
export function withPriceLimitFallback(
  fetchImpl: typeof globalThis.fetch,
  {
    logger,
    serialize,
  }: {
    logger: EndpointLogger;
    serialize: (body: JsonRecord) => string;
  },
): typeof globalThis.fetch {
  return Object.assign(
    async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const body = readProviderRequestBody(init);
      const next = body ? withoutLimit(body) : null;
      if (!body || !next) {
        return fetchImpl(input, init);
      }
      const model = typeof body["model"] === "string" ? body["model"] : "";
      const sendWithout = (): Promise<Response> =>
        fetchImpl(input, bindProviderRequestBody(init, serialize(next), next));
      if ((restingUntil.get(model) ?? 0) > Date.now()) {
        return sendWithout();
      }
      const response = await fetchImpl(input, init);
      const uncovered = response.status === 402;
      if (
        (!uncovered && !UNSERVED_STATUS.has(response.status)) ||
        init?.signal?.aborted
      ) {
        return response;
      }
      if (uncovered) {
        restingUntil.set(model, Date.now() + LIMIT_REST_MS);
      }
      await response.body?.cancel();
      const served = await sendWithout();
      // provider_generation_attempts names host and cost of this generation.
      logger.info(
        "[OpenRouter] Not served under the price limit, sent without",
        {
          model,
          reason: uncovered ? "balance" : "hosts",
          refusedStatus: response.status,
          status: served.status,
          generationId: readGenerationId(served.headers.get("x-generation-id")),
        },
      );
      return served;
    },
    { preconnect: fetchImpl.preconnect },
  );
}

/** OpenRouter's 404 when none of the hosts a request names serves the model. */
const goneEndpointSchema = z.object({
  error: z.object({
    metadata: z.object({
      failed_routing_step: z.literal("Filter by Allowed Providers"),
    }),
  }),
});

/**
 * A catalog endpoint outlives its host: OpenRouter drops the host and every
 * request pinned to it gets a 404 (prod 2026-12-30 _pkb7t35T-wgZCT1, DeepSeek
 * V4 Pro on Relace). The model then takes the way of every model without a
 * pin: cheapest host first, under the price limit. The person pays the cost on
 * the receipt, at most the price shown.
 */
export function withGoneEndpointFallback(
  fetchImpl: typeof globalThis.fetch,
  {
    logger,
    price,
    serialize,
  }: {
    logger: EndpointLogger;
    price: ShownPrice;
    serialize: (body: JsonRecord) => string;
  },
): typeof globalThis.fetch {
  return Object.assign(
    async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const response = await fetchImpl(input, init);
      const body = readProviderRequestBody(init);
      const model = body?.["model"];
      const provider = body?.["provider"];
      if (
        response.status !== 404 ||
        init?.signal?.aborted ||
        !body ||
        typeof model !== "string" ||
        !isJsonRecord(provider) ||
        !isJsonArray(provider["only"])
      ) {
        return response;
      }
      const endpoint = getOpenRouterCatalogEndpoint(model);
      const refusal = goneEndpointSchema.safeParse(
        await response
          .clone()
          .json()
          .catch(() => null),
      );
      if (
        !endpoint ||
        !refusal.success ||
        provider["only"].length !== 1 ||
        provider["only"][0] !== endpoint
      ) {
        return response;
      }
      await response.body?.cancel();
      recordGoneCatalogEndpoint(model);
      const unpinned = { ...provider };
      delete unpinned["only"];
      const next: JsonRecord = { ...body, provider: unpinned };
      applyPriceRouting(next);
      applyPriceLimit(next, price);
      const served = await fetchImpl(
        input,
        bindProviderRequestBody(init, serialize(next), next),
      );
      logger.error("[OpenRouter] Pinned host no longer serves the model", {
        model,
        endpoint,
        status: served.status,
        generationId: readGenerationId(served.headers.get("x-generation-id")),
      });
      return served;
    },
    { preconnect: fetchImpl.preconnect },
  );
}
