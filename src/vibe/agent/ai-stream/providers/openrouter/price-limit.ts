/**
 * The price shown for a model is that of its cheapest OpenRouter host; other
 * hosts of the same model ask up to 16 times as much. `sort: "price"` is an
 * order, not a limit: a request can land on any of them.
 *
 * Three steps, so every host that earns our margin is asked before a dearer one:
 * the shown price, then HOST_PRICE_LIMIT_FACTOR times it, then no limit, so the
 * person still gets an answer. OpenRouter refuses a step within about 0.1 s
 * when no host is under its limit. `sort: "price"` alone did not do this (prod
 * 2027-01-01: a host at 1.8x the shown input price served hundreds of calls).
 *
 * The limit also raises what OpenRouter sets aside: the longest answer at the
 * highest price allowed. When the balance does not cover that (402), the
 * request goes out again at its full length without a limit, and the model
 * skips the refused step for a while, or every request would be refused once
 * first (prod 2026-12-28: 14 of 15 Kimi K3 requests, 0.8 s each).
 *
 * The first step also asks for a host that answers before we would call it
 * slow: price order alone sent turns to hosts that held them 30 to 55 s before
 * the first token (prod pCAPoQ1y). It is a preference, so it refuses nothing,
 * and every host it moves up costs at most the shown price. The wider steps
 * drop it: there it would pick a dearer host over a cheaper one.
 */

import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import type { ModelOptionTokenBased } from "../../../models/models";
import { SLOW_PHASE_MS } from "../../repository/timing/expected-times";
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

/** Most a host may ask per token in the second step, times the shown price. */
export const HOST_PRICE_LIMIT_FACTOR = 2;

/** No host under the limit, or every one of them was full or down. */
const UNSERVED_STATUS: ReadonlySet<number> = new Set([404, 429, 502, 503]);

/** The balance did not cover the limit; try it again after this. */
export const LIMIT_REST_MS = 30 * 60 * 1000;
/** Per model: every limit rests, or only the wider one. */
const restingUntil = new Map<string, number>();
const widerRestingUntil = new Map<string, number>();

/** Test helper: every model may have its limit again. */
export function clearRestingLimits(): void {
  restingUntil.clear();
  widerRestingUntil.clear();
}

/** The request with its limit at the second step's price, and without one. */
function wider(
  body: JsonRecord,
): { dear: JsonRecord; free: JsonRecord } | null {
  const provider = body["provider"];
  if (!isJsonRecord(provider)) {
    return null;
  }
  const { max_price: limit, ...rest } = provider;
  // The first step's preference only, see the top of this file.
  delete rest["preferred_max_latency"];
  if (
    !isJsonRecord(limit) ||
    typeof limit["prompt"] !== "number" ||
    typeof limit["completion"] !== "number"
  ) {
    return null;
  }
  return {
    dear: {
      ...body,
      provider: {
        ...rest,
        max_price: {
          prompt: limit["prompt"] * HOST_PRICE_LIMIT_FACTOR,
          completion: limit["completion"] * HOST_PRICE_LIMIT_FACTOR,
        },
      },
    },
    free: { ...body, provider: rest },
  };
}

type ShownPrice = Partial<
  Pick<ModelOptionTokenBased, "inputTokenCost" | "outputTokenCost">
>;

/** Set the first limit in place. A pinned host is a choice already made. */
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
      prompt: price.inputTokenCost,
      completion: price.outputTokenCost,
    },
    preferred_max_latency: { p90: SLOW_PHASE_MS / 1000 },
  };
}

/** Sends a request that was not served under its limit with a wider one. */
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
      const steps = body ? wider(body) : null;
      if (!body || !steps) {
        return fetchImpl(input, init);
      }
      const model = typeof body["model"] === "string" ? body["model"] : "";
      const sendAs = (next: JsonRecord): Promise<Response> =>
        fetchImpl(input, bindProviderRequestBody(init, serialize(next), next));
      const rests = (until: Map<string, number>): boolean =>
        (until.get(model) ?? 0) > Date.now();
      /** Whether a wider limit may serve what this answer refused. */
      const isUnserved = (response: Response): boolean =>
        (response.status === 402 || UNSERVED_STATUS.has(response.status)) &&
        !init?.signal?.aborted;

      if (rests(restingUntil)) {
        return sendAs(steps.free);
      }
      let response = await fetchImpl(input, init);
      if (!isUnserved(response)) {
        return response;
      }
      let uncovered = response.status === 402;
      if (uncovered) {
        restingUntil.set(model, Date.now() + LIMIT_REST_MS);
      } else if (!rests(widerRestingUntil)) {
        const refusedStatus = response.status;
        await response.body?.cancel();
        response = await sendAs(steps.dear);
        if (!isUnserved(response)) {
          logger.info("[OpenRouter] Not served at the shown price", {
            model,
            refusedStatus,
            status: response.status,
            generationId: readGenerationId(
              response.headers.get("x-generation-id"),
            ),
          });
          return response;
        }
        uncovered = response.status === 402;
        if (uncovered) {
          widerRestingUntil.set(model, Date.now() + LIMIT_REST_MS);
        }
      }
      await response.body?.cancel();
      const served = await sendAs(steps.free);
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
