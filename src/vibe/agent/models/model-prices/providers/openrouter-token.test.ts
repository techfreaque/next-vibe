import { describe, expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { chatModelDefinitions, ChatModelId } from "../../../ai-stream/models";
import { agentEnv } from "../../../env";
import type { ProviderPriceResult } from "./base";
import { OpenRouterTokenPriceFetcher } from "./openrouter-token";

interface Host {
  status: number;
  tag?: string;
  service_tier?: string;
  pricing: { prompt: string; completion: string; input_cache_read?: string; input_cache_write?: string; discount?: number };
}

/** Runs the fetcher against one listed model and the hosts of that model. */
async function fetchPrices(
  id: string,
  bulk: Host["pricing"],
  hosts: readonly Host[],
): Promise<ProviderPriceResult> {
  const fetchMock = spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(
      async (input: RequestInfo | URL): Promise<Response> =>
        String(input).endsWith("/endpoints")
          ? Response.json({ data: { endpoints: hosts } })
          : Response.json({ data: [{ id, name: "Fixture", context_length: 1_048_576, pricing: bulk }] }),
      { preconnect: fetch.preconnect },
    ),
  );
  try {
    return await new OpenRouterTokenPriceFetcher().fetch(createEndpointLogger(false, defaultLocale));
  } finally {
    fetchMock.mockRestore();
  }
}

const rates = (result: ProviderPriceResult, id: string): Record<string, number> =>
  Object.fromEntries(
    result.updates.filter((row) => row.providerModel === id).map((row) => [row.field, row.value]),
  );

describe("OpenRouter endpoint prices", () => {
  it("reads the catalog endpoint even when the bulk input rate is lower", async () => {
    const id = "z-ai/glm-5.2";
    const bulkPricing = { prompt: "0.0000000069", completion: "0.00000261", input_cache_read: "0.00000013" };
    const waferPricing = {
      prompt: "0.000000007",
      completion: "0.0000068",
      input_cache_read: "0.000000006",
      input_cache_write: null,
      input_cache_write_1h: "0.00000015",
      overrides: [{min_prompt_tokens: 32000, prompt: "0.0000001", completion: "0.0000004", input_cache_read: "0.00000002", input_cache_write: "0.000000125"}],
    };
    const fetchMock = spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ data: [
        { id, name: "Variable price", context_length: 1048576, pricing: { prompt: "-1", completion: "-1" } },
        { id, name: "GLM 5.2", context_length: 1048576, pricing: bulkPricing },
      ] }))
      .mockResolvedValueOnce(Response.json({ data: { endpoints: [
        { status: 0, tag: "relace/fp4", pricing: { prompt: "0.000001", completion: "0.000009" } },
        { status: -2, pricing: { prompt: "0", completion: "0" } },
        { status: 0, tag: "wafer/us", service_tier: "priority", pricing: { prompt: "0", completion: "0" } },
        { status: 0, tag: "wafer/us", pricing: waferPricing },
      ] } }));
    try {
      const result = await new OpenRouterTokenPriceFetcher().fetch(
        createEndpointLogger(false, defaultLocale),
      );
      expect(result.modelsFound).toBe(1);
      expect(result.settingsUpdates?.[0]?.tsLiteral).toContain("cacheWriteTokenCost: 0.125");
      expect(rates(result, id)).toEqual({
        inputTokenCost: 0.007,
        outputTokenCost: 6.8,
        cacheReadTokenCost: 0.006,
        cacheWrite1hTokenCost: 0.15,
      });
    } finally {
      fetchMock.mockRestore();
    }
  });

  it("reports a pinned host that OpenRouter no longer lists", async () => {
    const pricing = { prompt: "0.000001", completion: "0.000009" };
    const result = await fetchPrices("z-ai/glm-5.2", pricing, [
      { status: 0, tag: "another/fp8", pricing },
    ]);
    expect(rates(result, "z-ai/glm-5.2")).toEqual({});
    expect(result.failures.map(({ reason }) => reason)).toContain(
      "Pinned host wafer/us no longer serves z-ai/glm-5.2",
    );
  });

  const id = "deepseek/deepseek-v3.2";
  const route = chatModelDefinitions[ChatModelId.DEEPSEEK_V32].providers.find(
    (candidate) => candidate.providerModel === id,
  );
  /** A host asking `factor` times what we list, for every kind of token. */
  const host = (tag: string, factor: number, discount?: number): Host => {
    if (!route?.inputTokenCost || !route.outputTokenCost || !route.cacheReadTokenCost) {
      expect.unreachable("the fixture model has a listed price");
    }
    const rate = (usd: number): string => String((usd * factor) / 1_000_000);
    return {
      status: 0,
      tag,
      pricing: {
        prompt: rate(route.inputTokenCost),
        completion: rate(route.outputTokenCost),
        input_cache_read: rate(route.cacheReadTokenCost),
        ...(discount && { discount }),
      },
    };
  };
  const listed = async (...hosts: Host[]): Promise<{ input: number | undefined; source: string | undefined }> => {
    // The bulk listing quotes a rate no host asks for.
    const result = await fetchPrices(id, { prompt: "0.0000000001", completion: "0.0000000001" }, hosts);
    const row = result.updates.find(({ field }) => field === "inputTokenCost");
    return { input: row && row.value / (route?.inputTokenCost ?? 1), source: row?.source };
  };
  const stays = { input: undefined, source: undefined };

  it("falls only to a price two independent hosts meet", async () => {
    expect(await listed(host("a/fp8", 0.2), host("a/us", 0.2), host("b", 0.5))).toEqual({
      input: expect.closeTo(0.5, 3),
      source: "openrouter-api b",
    });
    expect(await listed(host("a/fp8", 0.2), host("a/us", 0.2), host("b", 1.5))).toEqual(stays);
  });

  it("stays when one kind of token would get dearer", async () => {
    const mixed = [host("a", 0.5), host("b", 0.5)];
    for (const { pricing } of mixed) {
      pricing.prompt = host("c", 1.2).pricing.prompt;
    }
    expect(await listed(...mixed)).toEqual(stays);
    // No cache price: cached input costs what other input costs.
    const uncached = [host("a", 0.9), host("b", 0.9)];
    for (const { pricing } of uncached) {
      delete pricing.input_cache_read;
    }
    expect(await listed(...uncached)).toEqual(stays);
  });

  it("never falls to a discount, stays while one covers our price and rises when it ends", async () => {
    // 90 % off: ten times that without it.
    expect(await listed(host("a", 0.1, 0.9), host("b", 0.1, 0.9))).toEqual(stays);
    expect(await listed(host("a", 1, 0.5), host("b", 2.5))).toEqual(stays);
    expect(await listed(host("a", 2), host("b", 2.5))).toEqual({
      input: expect.closeTo(2, 3),
      source: "openrouter-api a",
    });
    // Another discount that does not reach our price sets no price either.
    expect(await listed(host("a", 1.5, 0.5), host("b", 2.5))).toEqual({
      input: expect.closeTo(2.5, 3),
      source: "openrouter-api b",
    });
  });

  it("leaves spot capacity, priority tiers and dead hosts out", async () => {
    const cheap = { prompt: "0", completion: "0" };
    const result = await fetchPrices(id, cheap, [
      { status: 0, tag: "fireworks/spot", pricing: cheap },
      { status: 0, tag: "wafer/fast", service_tier: "priority", pricing: cheap },
      { status: -2, tag: "gone", pricing: cheap },
    ]);
    expect(rates(result, id)).toEqual({});
    expect(result.failures.map((failure) => failure.reason)).toContain(
      `Could not verify live endpoint pricing for ${id}`,
    );
  });

  it("reports the live tariff of every pinned Kimi host, and names one that is gone", async () => {
    const id = "moonshotai/kimi-k3";
    const result = await fetchPrices(id, { prompt: "0", completion: "0" }, [
      // Not pinned, so its lower price sets nothing.
      { status: 0, tag: "wafer", pricing: { prompt: "0", completion: "0" } },
      { status: 0, tag: "wafer/us", pricing: { prompt: "0.0000006", completion: "0.000011", input_cache_read: "0.00000025" } },
      { status: 0, tag: "wafer/fast", service_tier: "priority", pricing: { prompt: "0.000000153", completion: "0.000016", input_cache_read: "0.000000152" } },
    ]);
    // Requests move between the pinned hosts, so one alone sets no price.
    expect(rates(result, id)).toEqual({});
    expect(result.hostTariffUpdates).toEqual([
      { model: id, slug: "wafer/us", input: 0.6, output: 11, cached: 0.25, source: "openrouter-api wafer/us" },
      { model: id, slug: "wafer/fast", input: 0.153, output: 16, cached: 0.152, source: "openrouter-api wafer/fast" },
    ]);
    expect(result.failures.map((failure) => failure.reason)).toContain(
      `Host particle-ai/mxfp4 of ${id} is not listed as live`,
    );
  });

  it("asks with our key, so hosts closed to our account set no price", async () => {
    const id = "mistralai/mistral-5-nano";
    const ours = chatModelDefinitions[ChatModelId.MISTRAL_5_NANO].providers.find(
      (candidate) => candidate.providerModel === id,
    );
    const rate = (factor: number): string =>
      String(((ours?.inputTokenCost ?? 0) * factor) / 1_000_000);
    const open = { status: 0, tag: "mistral/zdr", pricing: { prompt: rate(2), completion: "0.000001" } };
    const closed = { status: 0, tag: "mistral/contributor", pricing: { prompt: rate(0.5), completion: "0" } };
    const originalKey = agentEnv.OPENROUTER_API_KEY;
    agentEnv.OPENROUTER_API_KEY = "test-key";
    const fetchMock = spyOn(globalThis, "fetch").mockImplementation(
      Object.assign(
        async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
          if (!String(input).endsWith("/endpoints")) {
            return Response.json({ data: [{ id, name: "Fixture", context_length: 1, pricing: closed.pricing }] });
          }
          const signedIn = new Headers(init?.headers).get("Authorization") === "Bearer test-key";
          return Response.json({ data: { endpoints: signedIn ? [open] : [closed, open] } });
        },
        { preconnect: fetch.preconnect },
      ),
    );
    try {
      const result = await new OpenRouterTokenPriceFetcher().fetch(
        createEndpointLogger(false, defaultLocale),
      );
      expect(result.updates.find(({ field }) => field === "inputTokenCost")?.source).toBe(
        "openrouter-api mistral/zdr",
      );
    } finally {
      fetchMock.mockRestore();
      agentEnv.OPENROUTER_API_KEY = originalKey;
    }
  });

  it("adds a missing cache-write rate above plain input while the price stays", async () => {
    expect(route && "cacheWriteTokenCost" in route).toBe(false);
    const input = route?.inputTokenCost ?? 0;
    const written = async (factor: number): Promise<Record<string, number>> => {
      const same = host("a", 1);
      same.pricing.input_cache_write = String((input * factor) / 1_000_000);
      return rates(await fetchPrices(id, { prompt: "0", completion: "0" }, [same]), id);
    };
    expect(await written(1.25)).toEqual({ cacheWriteTokenCost: expect.closeTo(input * 1.25, 4) });
    // Free or plain writes need no rate of their own.
    expect(await written(0)).toEqual({});
    expect(await written(1)).toEqual({});
  });
});
