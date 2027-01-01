/**
 * Model catalog scan diff - pure tests (no network, no DB).
 */

import { describe, expect, it } from "vitest";

import { ChatModelId } from "../../ai-stream/models";
import {
  ApiProvider,
  calculateCreditCost,
  providerUsdToCredits,
} from "../models";
import { cashPerTariffUsd } from "../pricing/provider-margin";
import type { CatalogProviderRef } from "./diff";
import {
  collectCatalogRefs,
  composeReportText,
  findDeprecations,
  findMissingUpstream,
  findNewlyGone,
  findNewModels,
  findObservedCostGaps,
  findPriceChanges,
  findPriceRises,
  findTierPriceChanges,
  hasNews,
  priceRiseTexts,
  routeUseKey,
  isUnderPriced,
  type EarlierScan,
  type ObservedCostSample,
} from "./diff";
import type {
  CatalogMissingModel,
  CatalogPriceChange,
  CatalogReport,
} from "./schema";
import type { UpstreamListing, UpstreamModel } from "./sources";

function upstream(
  id: string,
  overrides: Partial<UpstreamModel> = {},
): UpstreamModel {
  return {
    id,
    name: id,
    kind: "chat",
    createdAt: new Date("2026-11-10T00:00:00Z"),
    inputUsdPer1M: 1,
    outputUsdPer1M: 2,
    contextWindow: 1000,
    expiresAt: null,
    uncensored: false,
    ...overrides,
  };
}

function ref(
  providerModel: string,
  overrides: Partial<CatalogProviderRef> = {},
): CatalogProviderRef {
  return {
    modelId: `ours-${providerModel}`,
    role: "chat",
    apiProvider: ApiProvider.OPENROUTER,
    providerModel,
    legacy: false,
    enabled: true,
    contextWindow: 1000,
    config: {
      id: ChatModelId.GLM_5_3,
      apiProvider: ApiProvider.OPENROUTER,
      providerModel,
      creditCost: calculateCreditCost,
      inputTokenCost: 1,
      outputTokenCost: 2,
    },
    ...overrides,
  };
}

const since = new Date("2026-11-07T00:00:00Z");

describe("findNewModels", () => {
  it("reports only unknown ids created after the cutoff, deduped", () => {
    const listings: UpstreamListing[] = [
      {
        source: "openrouter",
        apiProvider: ApiProvider.OPENROUTER,
        ok: true,
        error: null,
        models: [
          upstream("known-model"),
          upstream("new/model"),
          upstream("old/model", {
            createdAt: new Date("2026-10-01T00:00:00Z"),
          }),
          upstream("undated/model", { createdAt: null }),
        ],
      },
      {
        source: "openrouter-images",
        apiProvider: ApiProvider.OPENROUTER,
        ok: true,
        error: null,
        models: [
          upstream("new/model", { kind: "image" }),
          upstream("router/decider", { kind: "other" }),
        ],
      },
      {
        source: "nano-gpt",
        apiProvider: ApiProvider.NANO_GPT,
        ok: true,
        error: null,
        models: [
          // mirror of an OpenRouter model: skipped
          upstream("new/model"),
          // mirror, but uncensored: kept
          upstream("new/model-abliterated", { uncensored: true }),
          // a model we serve on OpenRouter, mirrored under another prefix
          upstream("other-host/known.model"),
        ],
      },
      {
        source: "venice",
        apiProvider: ApiProvider.VENICE_AI,
        ok: true,
        error: null,
        // Venice spelling of new/model: skipped as a mirror
        models: [upstream("model")],
      },
    ];
    const result = findNewModels(listings, [ref("known-model")], since);
    expect(result.map((m) => m.providerModel)).toEqual([
      "new/model",
      "new/model-abliterated",
    ]);
    expect(result[0]?.source).toBe("openrouter");
  });

  it("skips failed listings", () => {
    const result = findNewModels(
      [
        {
          source: "venice",
          apiProvider: ApiProvider.VENICE_AI,
          ok: false,
          error: "down",
          models: [upstream("x")],
        },
      ],
      [],
      since,
    );
    expect(result).toEqual([]);
  });
});

describe("findNewlyGone", () => {
  const venice = (ok: boolean): UpstreamListing => ({
    source: "venice",
    apiProvider: ApiProvider.VENICE_AI,
    ok,
    error: ok ? null : "503",
    models: [upstream("still-listed")],
  });
  const gone = (providerModel: string): CatalogMissingModel => ({
    modelId: `ours-${providerModel}`,
    apiProvider: ApiProvider.VENICE_AI,
    providerModel,
    legacy: false,
  });
  const scan = (ok: boolean, missing: CatalogMissingModel[]): EarlierScan => ({
    report: {
      missingUpstream: missing,
      sources: [{ source: "venice", ok, modelCount: 1, error: null }],
    },
  });

  it("names a model only in the first scan that misses it", () => {
    const missing = [gone("known-unlisted"), gone("just-left")];
    const first = findNewlyGone(
      missing,
      [venice(true)],
      [scan(true, [gone("known-unlisted")])],
    );
    expect(first.map((model) => model.providerModel)).toEqual(["just-left"]);
    expect(
      findNewlyGone(missing, [venice(true)], [scan(true, missing)]),
    ).toEqual([]);
  });

  it("looks past a scan whose list failed to load", () => {
    const missing = [gone("known-unlisted")];
    expect(
      findNewlyGone(
        missing,
        [venice(true)],
        [scan(false, []), scan(true, missing)],
      ),
    ).toEqual([]);
  });

  it("names it again when it came back and left once more", () => {
    const missing = [gone("on-and-off")];
    expect(
      findNewlyGone(
        missing,
        [venice(true)],
        [scan(true, []), scan(true, missing)],
      ),
    ).toEqual(missing);
  });

  it("says nothing without an earlier scan", () => {
    expect(findNewlyGone([gone("x")], [venice(true)], [])).toEqual([]);
  });
});

describe("findMissingUpstream", () => {
  it("flags ids gone from a fully loaded provider, current models first", () => {
    const listings: UpstreamListing[] = [
      {
        source: "openrouter",
        apiProvider: ApiProvider.OPENROUTER,
        ok: true,
        error: null,
        models: [upstream("still/here")],
      },
    ];
    const result = findMissingUpstream(listings, [
      ref("still/here"),
      ref("gone/legacy", { legacy: true }),
      ref("gone/current"),
      ref("gone/already-retired", { enabled: false, legacy: true }),
      // NanoGPT is not listed in this run: never judged
      ref("nano/model", { apiProvider: ApiProvider.NANO_GPT }),
    ]);
    expect(result.map((m) => m.providerModel)).toEqual([
      "gone/current",
      "gone/legacy",
    ]);
  });

  it("never judges a provider with a failed listing", () => {
    const listings: UpstreamListing[] = [
      {
        source: "openrouter",
        apiProvider: ApiProvider.OPENROUTER,
        ok: true,
        error: null,
        models: [],
      },
      {
        source: "openrouter-videos",
        apiProvider: ApiProvider.OPENROUTER,
        ok: false,
        error: "503",
        models: [],
      },
    ];
    expect(findMissingUpstream(listings, [ref("gone/model")])).toEqual([]);
  });

  it("ignores roles the provider list does not cover", () => {
    const listings: UpstreamListing[] = [
      {
        source: "nano-gpt",
        apiProvider: ApiProvider.NANO_GPT,
        ok: true,
        error: null,
        models: [],
      },
    ];
    expect(
      findMissingUpstream(listings, [
        ref("Kokoro-82m:af_bella", {
          apiProvider: ApiProvider.NANO_GPT,
          role: "tts",
        }),
      ]),
    ).toEqual([]);
  });
});

describe("findDeprecations", () => {
  it("returns shutdown dates only for ids we reference", () => {
    const listings: UpstreamListing[] = [
      {
        source: "openrouter",
        apiProvider: ApiProvider.OPENROUTER,
        ok: true,
        error: null,
        models: [
          upstream("ours/expiring", { expiresAt: "2026-12-01" }),
          upstream("theirs/expiring", { expiresAt: "2026-11-20" }),
        ],
      },
    ];
    const result = findDeprecations(listings, [ref("ours/expiring")]);
    expect(result).toHaveLength(1);
    expect(result[0]?.expiresAt).toBe("2026-12-01");
  });
});

describe("findPriceChanges", () => {
  it("reports drift above the threshold and ignores tiny or unknown fields", () => {
    const refs = [ref("a/model"), ref("b/model")];
    const result = findPriceChanges(
      [
        {
          modelId: "ours-a/model",
          name: "A",
          provider: ApiProvider.OPENROUTER,
          field: "inputTokenCost",
          value: 1.5,
          source: "openrouter-api",
          providerModel: "a/model",
        },
        {
          modelId: "ours-b/model",
          name: "B",
          provider: ApiProvider.OPENROUTER,
          field: "outputTokenCost",
          value: 2.001,
          source: "openrouter-api",
          providerModel: "b/model",
        },
        {
          modelId: "ours-b/model",
          name: "B",
          provider: ApiProvider.OPENROUTER,
          field: "cacheReadTokenCost",
          value: 0.1,
          source: "openrouter-api",
          providerModel: "b/model",
        },
        {
          modelId: "ours-a/model",
          name: "A",
          provider: ApiProvider.OPENROUTER,
          field: "contextWindow",
          value: 2000,
          source: "openrouter-api",
          enumKey: "A",
        },
      ],
      refs,
    );
    expect(
      result.map((c) => [c.providerModel, c.field, c.changePercent, c.suspect]),
    ).toEqual([
      ["a/model", "contextWindow", 100, false],
      ["a/model", "inputTokenCost", 50, false],
    ]);
  });
});

describe("catalog + report text", () => {
  it("keeps the retired Hermes provider id for catalog matching only", () => {
    const refs = collectCatalogRefs().filter(
      (entry) =>
        entry.modelId === ChatModelId.HERMES_4_405B &&
        entry.apiProvider === ApiProvider.OPENROUTER,
    );
    expect(refs.map((entry) => [entry.providerModel, entry.enabled])).toEqual([
      ["nousresearch/hermes-4-405b", false],
    ]);
  });

  it("collects refs from every modality", () => {
    const refs = collectCatalogRefs();
    const roles = new Set(refs.map((r) => r.role));
    expect(roles.has("chat")).toBe(true);
    expect(roles.has("image")).toBe(true);
    expect(roles.has("video")).toBe(true);
    expect(refs.every((r) => r.providerModel.length > 0)).toBe(true);
  });

  it("composes a subject with the counts and no em dashes", () => {
    const text = composeReportText(
      {
        newSince: "2026-11-07T00:00:00.000Z",
        newModels: [],
        priceChanges: [],
        missingUpstream: [],
        deprecations: [],
        sources: [
          { source: "openrouter", ok: true, modelCount: 1, error: null },
        ],
      },
      new Date("2026-11-13T06:40:00Z"),
    );
    expect(text.subject).toContain("Nov 13, 2026");
    expect(text.subject).toContain("0 new");
    expect(text.body).not.toContain("—");
  });
});

describe("findObservedCostGaps", () => {
  // Listed $1 in / $2 out per 1M. 100k prompt + 50k completion = $0.2 listed.
  const refs = [ref("a/model"), ref("b/model")];

  /** A turn charged `ratio` x listed, as the stored credit charge. */
  function turn(
    modelId: string,
    ratio: number,
    overrides: Partial<ObservedCostSample> = {},
  ): ObservedCostSample {
    const listedUsd = 0.2;
    return {
      modelId,
      apiProvider: ApiProvider.OPENROUTER,
      providerModel: modelId.replace(/^ours-/, ""),
      promptTokens: 100_000,
      completionTokens: 50_000,
      cachedInputTokens: 0,
      cacheWriteTokens: 0,
      creditCost:
        providerUsdToCredits(listedUsd * ratio, ApiProvider.OPENROUTER) + 0.1,
      ...overrides,
    };
  }

  it("reports a model whose turns cost more than its listed price", () => {
    const samples = [
      ...Array.from({ length: 12 }, () => turn("ours-a/model", 2.4)),
      ...Array.from({ length: 12 }, () => turn("ours-b/model", 1)),
    ];
    const result = findObservedCostGaps(samples, refs);
    expect(result).toHaveLength(1);
    expect(result[0]?.modelId).toBe("ours-a/model");
    expect(result[0]?.medianRatio).toBe(2.4);
    expect(result[0]?.samples).toBe(12);
  });

  it("does not compare a turn with another route's tariff", () => {
    const samples = Array.from({ length: 12 }, () =>
      turn("ours-a/model", 3, { providerModel: "other/route" }),
    );
    expect(findObservedCostGaps(samples, refs)).toEqual([]);
  });

  it("removes the route's failed-attempt factor from the charge", () => {
    const grok = ref("x-ai/grok-4.7");
    const samples = Array.from({ length: 12 }, () =>
      turn(grok.modelId, 1, {
        creditCost: providerUsdToCredits(0.2, grok.config) + 0.1,
      }),
    );
    expect(findObservedCostGaps(samples, [grok])).toEqual([]);
  });

  it("needs enough samples and ignores multi-step and tiny turns", () => {
    const samples = [
      ...Array.from({ length: 9 }, () => turn("ours-a/model", 3)),
      // Cached above the last step's prompt: a multi-step turn.
      ...Array.from({ length: 5 }, () =>
        turn("ours-a/model", 3, { cachedInputTokens: 200_000 }),
      ),
      ...Array.from({ length: 5 }, () =>
        turn("ours-a/model", 3, { creditCost: 0.3 }),
      ),
    ];
    expect(findObservedCostGaps(samples, refs)).toEqual([]);
  });

  it("skips relay-only and flat-priced models", () => {
    const relay = ref("relay/model", {
      apiProvider: ApiProvider.UNBOTTLED,
      config: {
        id: ChatModelId.GLM_5_3,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "relay/model",
        creditCost: calculateCreditCost,
        inputTokenCost: 1,
        outputTokenCost: 2,
      },
    });
    const flat = ref("flat/model", {
      config: {
        id: ChatModelId.GLM_5_3,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "flat/model",
        creditCost: 5,
      },
    });
    const samples = [
      ...Array.from({ length: 12 }, () =>
        turn("ours-relay/model", 3, { apiProvider: ApiProvider.UNBOTTLED }),
      ),
      ...Array.from({ length: 12 }, () => turn("ours-flat/model", 3)),
    ];
    expect(findObservedCostGaps(samples, [relay, flat])).toEqual([]);
  });
});

describe("under-priced markers", () => {
  it("flags a live price above the listed one", () => {
    const change = {
      modelId: "m",
      apiProvider: "openrouter",
      providerModel: "a/model",
      field: "inputTokenCost",
      oldValue: 1.25,
      newValue: 3,
      changePercent: 140,
      suspect: false,
      source: "nano-gpt-api",
    };
    expect(isUnderPriced(change)).toBe(true);
    expect(isUnderPriced({ ...change, oldValue: 3, newValue: 1.25 })).toBe(
      false,
    );
    expect(
      isUnderPriced({ ...change, field: "contextWindow", newValue: 9 }),
    ).toBe(false);

    const text = composeReportText(
      {
        newSince: "2026-11-07T00:00:00.000Z",
        newModels: [],
        priceChanges: [change],
        missingUpstream: [],
        deprecations: [],
        observedCostGaps: [
          {
            modelId: "g",
            apiProvider: "nano-gpt",
            providerModel: "z/g",
            samples: 20,
            medianRatio: 2.4,
            listedUsd: 1,
            observedUsd: 2.4,
          },
        ],
        sources: [],
      },
      new Date("2026-11-25T06:40:00Z"),
    );
    expect(text.subject).toContain("2 underpriced");
    expect(text.body).toContain("[Listed below the live price] m");
    expect(text.body).toContain("Listed below observed cost (1");
    expect(text.body).toContain("The median cost per turn was 2.4× the listed price");
    expect(text.body).toContain("listed total $1.00, estimated cost $2.40");
  });
});

describe("hasNews", () => {
  const report = (newValue: number, sourceOk = true): CatalogReport => ({
    newSince: "2026-11-07T00:00:00.000Z",
    newModels: [],
    priceChanges: [
      {
        modelId: "fixture",
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "fixture",
        field: "inputTokenCost",
        oldValue: 1,
        newValue,
        changePercent: 0,
        suspect: false,
        source: "openrouter-api",
      },
    ],
    missingUpstream: [],
    deprecations: [],
    sources: [{ source: "openrouter", ok: sourceOk, modelCount: 1, error: null }],
  });

  it("is silent about what the last report already said", () => {
    expect(hasNews(report(2), undefined)).toBe(true);
    expect(hasNews(report(2), report(2))).toBe(false);
    expect(hasNews(report(3), report(2))).toBe(true);
    expect(hasNews(report(2, false), report(2))).toBe(true);
    // A source that answers again is no finding.
    expect(hasNews(report(2), report(2, false))).toBe(false);
  });
});

describe("findPriceRises", () => {
  const route = collectCatalogRefs().find(
    (candidate) =>
      candidate.apiProvider === ApiProvider.OPENROUTER &&
      candidate.enabled &&
      typeof candidate.config.inputTokenCost === "number" &&
      typeof candidate.config.outputTokenCost === "number",
  );
  if (!route?.config.inputTokenCost || !route.config.outputTokenCost) {
    expect.unreachable("OpenRouter serves a token-priced model");
  }
  const { modelId, apiProvider, providerModel } = route;
  const { inputTokenCost, outputTokenCost } = route.config;
  const updates = (input: number, output: number): CatalogPriceChange[] =>
    findPriceChanges(
      [
        { field: "inputTokenCost" as const, value: inputTokenCost * input },
        { field: "outputTokenCost" as const, value: outputTokenCost * output },
      ].map((update) => ({
        ...update,
        modelId,
        name: "fixture",
        provider: apiProvider,
        providerModel,
        source: "openrouter-api",
      })),
      [route],
    );
  const use = new Map([
    [routeUseKey(modelId, apiProvider), { usd: 10, listPricedUsd: 0 }],
  ]);
  /** An answer that only wrote: the output price alone counts. */
  const writer: ObservedCostSample = {
    modelId,
    apiProvider,
    providerModel,
    promptTokens: 1,
    completionTokens: 1_000_000,
    cachedInputTokens: 0,
    cacheWriteTokens: 0,
    creditCost: 1,
  };

  it("says per model what the rise costs us a day", () => {
    // Output doubled: what costs 10 USD a day today costs 20 at OpenRouter.
    const [rise] = findPriceRises(updates(1, 2), [route], [writer], use);
    expect(rise).toMatchObject({
      modelId,
      oldRates: { input: inputTokenCost, output: outputTokenCost },
      newRates: { input: inputTokenCost, output: outputTokenCost * 2 },
    });
    expect(rise?.ownCostUsdPerDay).toBeCloseTo(
      10 * cashPerTariffUsd(apiProvider),
      1,
    );
    expect(rise && priceRiseTexts(rise, "en-US").ownCost).toContain(
      "$11.34 a day",
    );
  });

  it("tells no use from an unread ledger", () => {
    const cost = (perDay: typeof use | null) =>
      findPriceRises(updates(2, 2), [route], [], perDay)[0]?.ownCostUsdPerDay;
    expect(cost(new Map())).toBe(0);
    expect(cost(null)).toBeNull();
  });

  it("keeps a serving-host reference change without projecting pooled OpenUncensored spend", () => {
    const openUncensored = ApiProvider.OPENUNCENSORED;
    const routed = { ...route, apiProvider: openUncensored };
    const changes = updates(1, 2).map((change) => ({
      ...change,
      apiProvider: openUncensored,
    }));
    const pooledSpend = new Map([
      [routeUseKey(modelId, openUncensored), { usd: 60, listPricedUsd: 60 }],
    ]);
    expect(findPriceRises(changes, [routed], [], pooledSpend)).toEqual([
      expect.objectContaining({
        apiProvider: openUncensored,
        newRates: expect.objectContaining({ output: outputTokenCost * 2 }),
        ownCostUsdPerDay: null,
      }),
    ]);
  });

  it("uses only the exact provider and SKU for the token mix", () => {
    const promptOnly = {
      ...writer,
      promptTokens: 1_000_000_000,
      completionTokens: 0,
    };
    const changes = updates(1, 2);
    const samples = [
      writer,
      { ...promptOnly, apiProvider: ApiProvider.NANO_GPT },
      { ...promptOnly, providerModel: "another-sku" },
    ];
    expect(findPriceRises(changes, [route], samples, use)).toEqual(
      findPriceRises(changes, [route], [writer], use),
    );
  });

  it("keeps a SKU price rise without projecting spend shared by multiple SKUs", () => {
    const [rise] = findPriceRises(
      updates(1, 2),
      [route, { ...route, providerModel: "another-sku" }],
      [writer],
      use,
    );
    expect(rise).toMatchObject({ providerModel, ownCostUsdPerDay: null });
  });

  it("leaves falls to the other price changes", () => {
    expect(findPriceRises(updates(0.5, 0.5), [route], [], use)).toEqual([]);
  });
});

describe("findPriceRises outside token prices", () => {
  const unitRoutes = collectCatalogRefs().filter(
    (route) => route.apiProvider !== ApiProvider.UNBOTTLED,
  );
  const use = (route: CatalogProviderRef, listPricedUsd: number) =>
    new Map([
      [
        routeUseKey(route.modelId, route.apiProvider),
        { usd: 10, listPricedUsd },
      ],
    ]);

  for (const [field, unit, words] of [
    ["creditCostPerCharacter", "character", "per 1,000 characters"],
    ["creditCostPerImage", "image", "per picture"],
    ["creditCostPerClip", "clip", "per song"],
    ["creditCostPerSecond", "second", "per second"],
  ] as const) {
    it(`reports a doubled price ${words}`, () => {
      const route = unitRoutes.find(
        ({ config }) =>
          Boolean(config[field]) &&
          !["pricingByResolution", "pricingBySize", "pricingByQuality"].some(
            (tiers) => tiers in config,
          ),
      );
      const listed = route?.config[field];
      if (!route || !listed) {
        return expect.unreachable(`a route is priced ${words}`);
      }
      const changes = findPriceChanges(
        [
          {
            modelId: route.modelId,
            name: "fixture",
            provider: route.apiProvider,
            providerModel: route.providerModel,
            field,
            value: listed * 2,
            source: "fixture",
          },
        ],
        [route],
      );
      const [rise] = findPriceRises(changes, [route], [], use(route, 4));
      // 4 of the 10 USD a day are charged from our list: only they cost us.
      expect(rise).toMatchObject({
        modelId: route.modelId,
        unit,
        tier: null,
        oldUsd: listed / 100,
        newUsd: (listed * 2) / 100,
      });
      expect(rise?.ownCostUsdPerDay).toBeCloseTo(
        4 * cashPerTariffUsd(route.apiProvider),
        2,
      );
      expect(rise && priceRiseTexts(rise, "en-US").prices).toContain(words);
      expect(
        findPriceRises(changes, [route], [], use(route, 0))[0]
          ?.ownCostUsdPerDay,
      ).toBe(0);
      expect(
        findPriceRises(changes, [route], [], null)[0]?.ownCostUsdPerDay,
      ).toBeNull();
    });
  }

  it("names the resolution whose price rose, without a guess at its use", () => {
    const route = unitRoutes.find(
      ({ role, config }) =>
        role === "video" &&
        "pricingByResolution" in config &&
        Boolean(config.pricingByResolution?.["1080p"]),
    );
    const prices =
      route && "pricingByResolution" in route.config
        ? route.config.pricingByResolution
        : undefined;
    const listed = prices?.["1080p"];
    if (!route || !listed) {
      return expect.unreachable("a video route has a 1080p price");
    }
    const changes = findTierPriceChanges(
      [
        {
          apiProvider: route.apiProvider,
          providerModel: route.providerModel,
          field: "pricingByResolution",
          tsLiteral: JSON.stringify({ ...prices, "1080p": listed * 2 }),
          source: "fixture",
        },
        {
          providerModel: route.providerModel,
          field: "supportedResolutions",
          tsLiteral: '["1080p"]',
          source: "fixture",
        },
      ],
      [route],
    );
    expect(changes).toMatchObject([
      { field: "pricingByResolution.1080p", changePercent: 100 },
    ]);
    const [rise] = findPriceRises(changes, [route], [], use(route, 10));
    expect(rise).toMatchObject({
      unit: "second",
      tier: "1080p",
      ownCostUsdPerDay: null,
    });
    expect(rise && priceRiseTexts(rise, "en-US").prices).toContain(
      "per second, 1080p",
    );
  });
});
