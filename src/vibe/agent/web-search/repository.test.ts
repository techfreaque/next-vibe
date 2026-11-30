import { afterEach, describe, expect, it, spyOn } from "bun:test";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import { CreditRepository } from "@/credits/repository";
import { TOOL_COST_PROVIDERS } from "@/credits/tool-cost-providers";
import { FEATURE_COSTS } from "@/products/repository-client";

import definitions from "./definition";
import { SearchProvider, type SearchProviderValue } from "./enum";
import { scopedTranslation } from "./i18n";
import { SEARCH_PROVIDER_REGISTRY } from "./provider";
import { WebSearchRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const user: JwtPayloadType = {
  isPublic: true,
  leadId: "lead-1",
  roles: [UserPermissionRole.PUBLIC],
};

const hit = (url: string): { title: string; url: string; snippet: string } => ({
  title: url,
  url,
  snippet: "",
});

const restores: Array<() => void> = [];
afterEach(() => {
  for (const restore of restores.splice(0)) {
    restore();
  }
});

function stubEngine(
  id: SearchProviderValue,
  results: ReturnType<typeof hit>[],
): void {
  const config = SEARCH_PROVIDER_REGISTRY[id];
  expect(config).toBeDefined();
  if (!config) {
    return;
  }
  const available = spyOn(config, "isAvailable").mockReturnValue(true);
  const search = spyOn(config, "search").mockResolvedValue(
    success({ usedProvider: id, results }),
  );
  restores.push(
    () => available.mockRestore(),
    () => search.mockRestore(),
  );
}

function disableEngine(id: SearchProviderValue): void {
  const config = SEARCH_PROVIDER_REGISTRY[id];
  if (!config) {
    return;
  }
  const available = spyOn(config, "isAvailable").mockReturnValue(false);
  restores.push(() => available.mockRestore());
}

async function run(
  data: { diverse?: boolean; provider?: typeof SearchProvider.AUTO },
  platform: Platform,
): ReturnType<typeof WebSearchRepository.search> {
  return WebSearchRepository.search(
    {
      query: "q",
      maxResults: 2,
      includeNews: false,
      diverse: data.diverse ?? false,
      provider: data.provider,
    },
    user,
    logger,
    t,
    defaultLocale,
    makeHeadlessContext(undefined, undefined, "UTC"),
    platform,
  );
}

describe("web search settlement", () => {
  it("accepts explicit boolean strings in model search arguments", () => {
    const schema = definitions.GET.requestSchema;
    expect(
      schema.parse({ query: "fixture", includeNews: "true" }).includeNews,
    ).toBe(true);
    expect(
      schema.parse({ query: "fixture", includeNews: "false" }).includeNews,
    ).toBe(false);
    expect(schema.parse({ query: "fixture" }).includeNews).toBe(false);
    expect(
      schema.safeParse({ query: "fixture", includeNews: "maybe" }).success,
    ).toBe(false);
  });

  it("diverse mode merges Brave and Mojeek and bills the second engine in full", async () => {
    stubEngine(SearchProvider.BRAVE, [
      hit("https://a.com/"),
      hit("https://b.com/"),
    ]);
    stubEngine(SearchProvider.MOJEEK, [
      hit("https://a.com"),
      hit("https://c.com/"),
    ]);
    disableEngine(SearchProvider.YEP);
    disableEngine(SearchProvider.KAGI);
    const deduct = spyOn(
      CreditRepository,
      "deductCreditsForFeature",
    ).mockResolvedValue(success({}));
    restores.push(() => deduct.mockRestore());

    const result = await run({ diverse: true }, Platform.AI);
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.usedProvider).toBe(SearchProvider.BRAVE);
    expect(result.data.results.map((r) => r.url)).toEqual([
      "https://a.com/",
      "https://b.com/",
      "https://c.com/",
    ]);
    const attributions = deduct.mock.calls.map((call) => call[6]);
    expect(attributions).toEqual([TOOL_COST_PROVIDERS.MOJEEK]);
    expect(deduct.mock.calls[0]?.[1]).toBe(
      Math.round(FEATURE_COSTS.MOJEEK_SEARCH * 100) / 100,
    );
  });

  it("records the next engine and distinguishes an exhausted empty-result chain", async () => {
    stubEngine(SearchProvider.BRAVE, []);
    stubEngine(SearchProvider.MOJEEK, []);
    disableEngine(SearchProvider.YEP);
    disableEngine(SearchProvider.KAGI);
    const warning = spyOn(logger, "warn").mockImplementation(() => undefined);
    restores.push(() => warning.mockRestore());
    const result = await run({}, Platform.AI);
    expect(result.success).toBe(true);
    expect(warning.mock.calls).toEqual([
      [
        "Web search provider returned no results, trying next",
        expect.objectContaining({
          provider: SearchProvider.BRAVE,
          phases: expect.objectContaining({
            attempt: 1,
            providerCount: 2,
            nextProvider: SearchProvider.MOJEEK,
            finalProvider: SearchProvider.MOJEEK,
            finalResultCount: 0,
            finalErrorType: null,
          }),
        }),
      ],
      [
        "Web search provider returned no results, chain exhausted",
        expect.objectContaining({
          provider: SearchProvider.MOJEEK,
          phases: expect.objectContaining({
            attempt: 2,
            providerCount: 2,
            nextProvider: null,
          }),
        }),
      ],
    ]);
  });

  it("records when an empty search recovered through a fallback provider", async () => {
    stubEngine(SearchProvider.BRAVE, []);
    stubEngine(SearchProvider.MOJEEK, [hit("https://example.test/")]);
    disableEngine(SearchProvider.YEP);
    disableEngine(SearchProvider.KAGI);
    const warning = spyOn(logger, "warn").mockImplementation(() => undefined);
    const deduct = spyOn(
      CreditRepository,
      "deductCreditsForFeature",
    ).mockResolvedValue(success({}));
    restores.push(
      () => warning.mockRestore(),
      () => deduct.mockRestore(),
    );

    const result = await run({}, Platform.AI);

    expect(result).toMatchObject({
      success: true,
      data: { usedProvider: SearchProvider.MOJEEK },
    });
    expect(warning.mock.calls).toEqual([
      [
        "Web search provider returned no results, trying next",
        expect.objectContaining({
          provider: SearchProvider.BRAVE,
          phases: expect.objectContaining({
            finalProvider: SearchProvider.MOJEEK,
            finalResultCount: 1,
            finalErrorType: null,
          }),
        }),
      ],
    ]);
    expect(deduct).not.toHaveBeenCalled();
  });

  it("failover to Kagi bills the cost difference to Kagi", async () => {
    disableEngine(SearchProvider.BRAVE);
    disableEngine(SearchProvider.MOJEEK);
    disableEngine(SearchProvider.YEP);
    const kagi = SEARCH_PROVIDER_REGISTRY[SearchProvider.KAGI];
    expect(kagi).toBeDefined();
    if (!kagi) {
      return;
    }
    const kagiAvailable = spyOn(kagi, "isAvailable").mockReturnValue(true);
    restores.push(() => kagiAvailable.mockRestore());
    const search = spyOn(kagi, "search").mockResolvedValue(
      success({
        usedProvider: SearchProvider.KAGI,
        results: [hit("https://k.com/")],
      }),
    );
    restores.push(() => search.mockRestore());
    const deduct = spyOn(
      CreditRepository,
      "deductCreditsForFeature",
    ).mockResolvedValue(success({}));
    restores.push(() => deduct.mockRestore());

    const result = await run({}, Platform.AI);
    expect(result.success).toBe(true);
    expect(deduct.mock.calls).toHaveLength(1);
    expect(deduct.mock.calls[0]?.[6]).toBe(TOOL_COST_PROVIDERS.KAGI);
    expect(deduct.mock.calls[0]?.[1]).toBe(
      Math.round(
        (FEATURE_COSTS.KAGI_SEARCH - FEATURE_COSTS.BRAVE_SEARCH) * 100,
      ) / 100,
    );
  });
});
