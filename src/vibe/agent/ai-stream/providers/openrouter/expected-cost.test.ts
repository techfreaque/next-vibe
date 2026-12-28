import { describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  applyExpectedCostRouting,
  endpointCost,
  expectedOutputTokens,
  rankEndpoints,
} from "./expected-cost";
import type { JsonRecord } from "./routing";
import { verifiedModelEndpoints } from "./verified-endpoints";

const model = "moonshotai/kimi-k3";
const price = { inputTokenCost: 0.192, outputTokenCost: 16 };
const logger = createEndpointLogger(false, defaultLocale);
const endpoints = verifiedModelEndpoints(model)?.endpoints ?? [];

describe("OpenRouter verified endpoint routing", () => {
  it("ranks the whole request and keeps a cheaper warm endpoint", () => {
    expect(rankEndpoints(endpoints, 10_000, 900)[0]?.slug).toBe("wafer/us");
    expect(rankEndpoints(endpoints, 10_000, 100)[0]?.slug).toBe("wafer/fast");
    expect(rankEndpoints(endpoints, 10_000, 100, { slug: "wafer/us", tokens: 10_000 })[0]?.slug).toBe("wafer/us");
    expect(rankEndpoints(endpoints, 10_000, 400, { slug: "wafer/us", tokens: 10_000 })[0]?.slug).toBe("wafer/us");
  });

  it("uses only prior, recent output and respects the request limit", () => {
    expect(expectedOutputTokens([{ at: 0, tokens: 9_000 }, { at: 7_000_000, tokens: 800 }], 7_000_001, 500)).toBe(500);
    expect(expectedOutputTokens([{ at: 7_000_000, tokens: 800 }, { at: 7_000_001, tokens: 400 }], 7_000_002, 2_000)).toBe(600);
  });

  it("admits the whole-request winner above the per-token guard and pins the build", () => {
    const body: JsonRecord = { model, models: [model, "other"], messages: [{ role: "user", content: "Hello" }] };
    expect(applyExpectedCostRouting(body, price, undefined, logger)).toBeDefined();
    expect(body["model"]).toBe("moonshotai/kimi-k3-20260715");
    expect(body["models"]).toBeUndefined();
    expect(body["provider"]).toEqual({
      only: ["wafer/us", "particle-ai/mxfp4", "wafer/fast"],
      order: ["wafer/us", "particle-ai/mxfp4", "wafer/fast"],
      allow_fallbacks: true,
      quantizations: ["mxfp4"],
      require_parameters: true,
      max_price: { prompt: 2.28, completion: 16 },
    });
  });

  it("rejects a caller's allowlist with no verified endpoints", () => {
    const body: JsonRecord = { model, messages: [], provider: { only: ["fireworks/spot"] } };
    expect(applyExpectedCostRouting(body, price, undefined, logger)).toBeNull();
  });

  it("prices fresh and cached input separately", () => {
    const first = endpoints[0];
    expect(first && endpointCost(first, 1_000_000, 1_000_000, 500_000)).toBeCloseTo(10.9485);
  });
});
