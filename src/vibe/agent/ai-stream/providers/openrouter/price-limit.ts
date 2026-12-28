/**
 * The price shown for a model is that of its cheapest OpenRouter host; other
 * hosts of the same model ask up to 16 times as much. `sort: "price"` is an
 * order, not a limit: a request can land on any of them.
 *
 * Two steps: the request first names the most it may cost per token. Only when
 * no host serves it under that limit it goes out once more without one, so the
 * person still gets an answer. OpenRouter refuses the first one within about
 * 0.1 s when no host is under the limit.
 */

import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";

import type { ModelOptionTokenBased } from "../../../models/models";
import {
  bindProviderRequestBody,
  readProviderRequestBody,
} from "../shared/stream-transport";
import { readGenerationId } from "./generation-attempts";
import { isJsonRecord, type JsonRecord } from "./routing";

/** Most a host may ask per token, as a multiple of the shown price. */
export const HOST_PRICE_LIMIT_FACTOR = 2;

/** No host under the limit, or every one of them was full or down. */
const UNSERVED_STATUS: ReadonlySet<number> = new Set([404, 429, 502, 503]);

/** Set the limit in place. A pinned host is a choice already made. */
export function applyPriceLimit(
  body: JsonRecord,
  price: Partial<
    Pick<ModelOptionTokenBased, "inputTokenCost" | "outputTokenCost">
  >,
): void {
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

/** Sends a request that no host served under its limit once more without it. */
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
    async (
      input: RequestInfo | URL,
      init?: RequestInit,
    ): Promise<Response> => {
      const response = await fetchImpl(input, init);
      const body = UNSERVED_STATUS.has(response.status)
        ? readProviderRequestBody(init)
        : undefined;
      const provider = body?.["provider"];
      if (
        body === undefined ||
        !isJsonRecord(provider) ||
        provider["max_price"] === undefined ||
        init?.signal?.aborted
      ) {
        return response;
      }
      await response.body?.cancel();
      const { max_price: limit, ...unlimited } = provider;
      const next = { ...body, provider: unlimited };
      const served = await fetchImpl(
        input,
        bindProviderRequestBody(init, serialize(next), next),
      );
      // provider_generation_attempts names host and cost of this generation.
      logger.info("[OpenRouter] No host under the price limit, sent without", {
        model: typeof body["model"] === "string" ? body["model"] : null,
        limit: JSON.stringify(limit),
        refusedStatus: response.status,
        status: served.status,
        generationId: readGenerationId(served.headers.get("x-generation-id")),
      });
      return served;
    },
    { preconnect: fetchImpl.preconnect },
  );
}
