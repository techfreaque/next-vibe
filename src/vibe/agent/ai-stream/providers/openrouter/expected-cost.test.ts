import { describe, expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ApiProvider } from "../../../models/models";
import { TurnTiming } from "../../repository/timing/turn-timing";
import { clearRouteSpeeds, recordRouteWait } from "../routing/route-speed";
import {
  bindProviderRequestBody,
  reportWireOutput,
  reportWireServingHost,
  waitForProviderStream,
} from "../wire/stream-transport";
import {
  applyExpectedCostRouting,
  endpointCost,
  expectedOutputTokens,
  rankEndpoints,
  withVerifiedEndpointDispatch,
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
    expect(rankEndpoints(endpoints, 10_000, 300)[0]?.slug).toBe("wafer/fast");
    expect(rankEndpoints(endpoints, 10_000, 300, { slug: "wafer/us", tokens: 10_000 })[0]?.slug).toBe("wafer/us");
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
    expect(first && endpointCost(first, 1_000_000, 1_000_000, 500_000)).toBeCloseTo(11.036);
  });

  it("uses the first reasoning event to measure the exact pinned endpoint", async () => {
    let now = 0;
    const clock = spyOn(performance, "now").mockImplementation(() => now);
    try {
      const timing = new TurnTiming(now);
      timing.startStep(0);
      const upstream = Object.assign(
        async () => new Response("data: [DONE]\n\n"),
        { preconnect: fetch.preconnect },
      );
      const dispatch = withVerifiedEndpointDispatch(
        waitForProviderStream(upstream, timing, ApiProvider.OPENROUTER),
        JSON.stringify,
        { endpoints, guardedSlugs: ["wafer/us"] },
        logger,
      );
      const body: JsonRecord = {
        model: "moonshotai/kimi-k3-20260715",
        stream: true,
        provider: { only: ["wafer/us"] },
      };
      const response = await dispatch(
        "https://openrouter.ai/api/v1/chat/completions",
        bindProviderRequestBody({ method: "POST" }, JSON.stringify(body), body),
      );
      expect(response.body).not.toBeNull();
      expect(timing.snapshot().steps[0]?.attempts[0]).toMatchObject({
        pinnedEndpoint: "wafer/us",
      });
      expect(timing.snapshot().steps[0]?.attempts[0]?.servingHost).toBeUndefined();
      if (response.body) {
        reportWireServingHost(response.body, "Wafer");
        now = 250;
        reportWireOutput(response.body, "reasoning");
        now = 60_000;
        reportWireOutput(response.body, "text");
        await response.text();
      }
      expect(timing.snapshot().steps[0]?.attempts[0]).toMatchObject({
        servingHost: "wafer/us",
        firstOutputAtMs: 250,
      });
    } finally {
      clock.mockRestore();
      clearRouteSpeeds();
    }
  });

  it("names the host that refuses under our price limit and asks the next one", async () => {
    const warn = spyOn(logger, "warn");
    try {
      const answers = [new Response("no endpoint", { status: 404 }), new Response("data: [DONE]\n\n")];
      const dispatch = withVerifiedEndpointDispatch(
        Object.assign(async () => answers.shift() ?? new Response("never", { status: 500 }), {
          preconnect: fetch.preconnect,
        }),
        JSON.stringify,
        { endpoints, guardedSlugs: ["wafer/us", "wafer/fast"] },
        logger,
      );
      const body: JsonRecord = {
        model: "moonshotai/kimi-k3-20260715",
        provider: { only: ["wafer/us", "wafer/fast"], max_price: { prompt: 1, completion: 20 } },
      };
      const response = await dispatch(
        "https://openrouter.ai/api/v1/chat/completions",
        bindProviderRequestBody({ method: "POST" }, JSON.stringify(body), body),
      );
      expect(response.ok).toBe(true);
      expect(warn).toHaveBeenCalledWith(
        "[OpenRouter] Host refused under our price limit",
        expect.objectContaining({ endpoint: "wafer/us", ourInputPrice: 0.517 }),
      );
    } finally {
      warn.mockRestore();
    }
  });

  it("passes over a slow exact endpoint without changing the build or the eligible ladder", () => {
    const now = Date.now();
    try {
      const pinned = { apiProvider: ApiProvider.OPENROUTER, providerModel: "moonshotai/kimi-k3-20260715" };
      const primary = { ...pinned, endpoint: "wafer/us" };
      const alternate = { ...pinned, endpoint: "wafer/fast" };
      for (let index = 0; index < 25; index += 1) {
        recordRouteWait(primary, 2000, now);
        recordRouteWait(alternate, 1000, now);
      }
      for (let index = 0; index < 5; index += 1) {
        recordRouteWait(primary, 9000, now);
      }
      const body: JsonRecord = { model, messages: [] };
      applyExpectedCostRouting(body, price, undefined, logger);
      expect(body["model"]).toBe(pinned.providerModel);
      expect(body["provider"]).toMatchObject({
        only: ["wafer/fast", "wafer/us", "particle-ai/mxfp4"],
        quantizations: ["mxfp4"],
        require_parameters: true,
      });
      const noFallback: JsonRecord = {
        model,
        messages: [],
        provider: { allow_fallbacks: false },
      };
      applyExpectedCostRouting(noFallback, price, undefined, logger);
      expect(noFallback["provider"]).toMatchObject({ only: ["wafer/us"] });
    } finally {
      clearRouteSpeeds();
    }
  });
});
