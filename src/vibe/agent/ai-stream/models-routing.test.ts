/**
 * Cheapest-route selection across providers of the same model.
 *
 * A model ("of a kind": one ChatModelId) can be served by several providers
 * (NanoGPT, Venice, OpenUncensored, ...). Every turn must run on the cheapest
 * route whose provider is configured here, so an aggregator that is pricier
 * for a model is skipped and one that is cheaper wins. Route-only providers
 * (OpenUncensored) never become the availability-blind static primary that
 * listed prices and display use. Pure catalogue tests, no network.
 */

import { describe, expect, it } from "bun:test";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import type { AgentEnvAvailability } from "../env-availability";
import {
  ApiProvider,
  calculateCreditCost,
  getProviderFundingFactor,
  getProviderPrice,
  isApiProviderAvailable,
  type ModelDefinition,
} from "../models/models";
import {
  chatModelDefinitions,
  ChatModelId,
  chatModelOptionsIndex,
  compareRoutesByPrice,
  compareRoutesForModel,
  compareStaticPrimaryRoutes,
  FULL_LENGTH_OUTPUT_TOKENS,
  hasReducedOutputLimit,
  getChatModelForUser,
  getEffectiveRoutePrice,
  getProviderSettlementFactor,
  PROVIDER_SETTLEMENT_FACTORS,
  routeMaxOutputTokens,
} from "./models";
import { OPENUNCENSORED_SETTLEMENT_MULTIPLIER } from "./providers/openuncensored-pricing";
import {
  clearRouteStalls,
  isRouteStalled,
  recordRouteStall,
} from "./providers/route-stall-breaker";

type Route = ModelDefinition["providers"][number];

const publicUser: JwtPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-4000-8000-000000000001",
  roles: [UserPermissionRole.PUBLIC],
};

const directOnly: AgentEnvAvailability = {
  openRouter: true,
  claudeCode: false,
  voice: false,
  braveSearch: false,
  mojeekSearch: false,
  yepSearch: false,
  kagiSearch: false,
  anySearch: false,
  uncensoredAI: false,
  freedomGPT: false,
  gabAI: false,
  veniceAI: true,
  nanoGPT: true,
  scrappey: false,
  openAiImages: false,
  openAiStt: false,
  replicate: false,
  falAi: false,
  modelsLab: false,
  edenAiStt: false,
  deepgram: false,
  openAiTts: false,
  edenAiTts: false,
  elevenlabs: false,
  unbottledSystem: false,
  unbottledForce: false,
};

const withOpenUncensored: AgentEnvAvailability = {
  ...directOnly,
  openUncensored: true,
};

const withRefuseless: AgentEnvAvailability = {
  ...directOnly,
  refuseless: true,
};

const withOpenUncensoredAndRefuseless: AgentEnvAvailability = {
  ...directOnly,
  openUncensored: true,
  refuseless: true,
};

const modelsWithOpenUncensored = Object.values(ChatModelId).filter((id) =>
  chatModelDefinitions[id]?.providers.some(
    (route) => route.apiProvider === ApiProvider.OPENUNCENSORED,
  ),
);

const modelsWithRefuseless = Object.values(ChatModelId).filter((id) =>
  chatModelDefinitions[id]?.providers.some(
    (route) => route.apiProvider === ApiProvider.REFUSELESS,
  ),
);

/** The route a public user must get: cheapest configured, first on ties. */
function expectedRoute(
  id: ChatModelId,
  availability: AgentEnvAvailability,
): Route | undefined {
  const def = chatModelDefinitions[id];
  return def?.providers
    .filter(
      (route) =>
        route.adminOnly !== true &&
        isApiProviderAvailable(route.apiProvider, availability),
    )
    .toSorted(compareRoutesForModel(def))[0];
}

function route(
  apiProvider: ApiProvider,
  inputTokenCost: number,
  outputTokenCost: number,
): Route {
  return {
    id: ChatModelId.GLM_5_3_UNCENSORED,
    apiProvider,
    providerModel: `${apiProvider}-model`,
    creditCost: calculateCreditCost,
    inputTokenCost,
    outputTokenCost,
  };
}

describe("cheapest route per model", () => {
  it("has OpenUncensored routes to check", () => {
    expect(modelsWithOpenUncensored.length).toBeGreaterThan(0);
  });

  it("picks the cheapest configured route, OpenUncensored included", () => {
    for (const id of modelsWithOpenUncensored) {
      const expected = expectedRoute(id, withOpenUncensored);
      const picked = getChatModelForUser(id, publicUser, withOpenUncensored);
      expect(`${id} ${picked.apiProvider} ${picked.providerModel}`).toBe(
        `${id} ${expected?.apiProvider ?? ""} ${expected?.providerModel ?? ""}`,
      );
    }
  });

  it("prefers OpenUncensored for GLM 5.3 and DeepSeek V4.1 Flash when configured", () => {
    for (const id of [
      ChatModelId.GLM_5_3_UNCENSORED,
      ChatModelId.VENICE_DEEPSEEK_V4_1_FLASH_UNCENSORED,
    ]) {
      expect(
        getChatModelForUser(id, publicUser, withOpenUncensored).apiProvider,
      ).toBe(ApiProvider.OPENUNCENSORED);
    }
  });

  it("never routes to OpenUncensored without its key", () => {
    for (const id of modelsWithOpenUncensored) {
      const picked = getChatModelForUser(id, publicUser, directOnly);
      expect(picked.apiProvider).not.toBe(ApiProvider.OPENUNCENSORED);
      expect(picked.providerModel).toBe(
        expectedRoute(id, directOnly)?.providerModel ?? "",
      );
    }
  });

  it("static primary (listed price, display) is a route-only provider only when it is the preferred route", () => {
    for (const id of [...modelsWithOpenUncensored, ...modelsWithRefuseless]) {
      const primary = chatModelOptionsIndex[id];
      const preferred = chatModelDefinitions[id]?.providers.find(
        (p) => "preferred" in p && p.preferred === true,
      );
      if (preferred) {
        expect(`${id} ${primary?.apiProvider}`).toBe(
          `${id} ${preferred.apiProvider}`,
        );
        continue;
      }
      expect(primary?.apiProvider).not.toBe(ApiProvider.OPENUNCENSORED);
      expect(primary?.apiProvider).not.toBe(ApiProvider.REFUSELESS);
    }
  });

  it("has Refuseless routes and picks them automatically when configured and cheapest", () => {
    expect(modelsWithRefuseless.length).toBeGreaterThan(0);
    let refuselessPicks = 0;
    for (const id of modelsWithRefuseless) {
      const expected = expectedRoute(id, withRefuseless);
      const picked = getChatModelForUser(id, publicUser, withRefuseless);
      expect(`${id} ${picked.apiProvider} ${picked.providerModel}`).toBe(
        `${id} ${expected?.apiProvider ?? ""} ${expected?.providerModel ?? ""}`,
      );
      if (picked.apiProvider === ApiProvider.REFUSELESS) {
        refuselessPicks += 1;
      }
    }
    // A cheaper public route (e.g. NanoGPT GLM 5.3 Uncensored since
    // 2026-12-01) may beat Refuseless; it still wins wherever it is cheapest.
    expect(refuselessPicks).toBeGreaterThan(0);
  });

  it("never routes to Refuseless without its key", () => {
    for (const id of modelsWithRefuseless) {
      const picked = getChatModelForUser(id, publicUser, directOnly);
      expect(picked.apiProvider).not.toBe(ApiProvider.REFUSELESS);
      expect(picked.providerModel).toBe(
        expectedRoute(id, directOnly)?.providerModel ?? "",
      );
    }
  });

  it("serves Kimi K3.1 Pro Uncensored on OpenUncensored first, NanoGPT YetaLabs as failover", () => {
    // Max 2026-12-08: OU answers in ~1.5 s, the NanoGPT route took 16.5 s
    // median to first output; OU wins although it settles dearer.
    const kimi = getChatModelForUser(
      ChatModelId.KIMI_K3_1_PRO_UNCENSORED,
      publicUser,
      withOpenUncensoredAndRefuseless,
    );
    expect(kimi.apiProvider).toBe(ApiProvider.OPENUNCENSORED);
    expect(chatModelOptionsIndex[ChatModelId.KIMI_K3_1_PRO_UNCENSORED]?.apiProvider).toBe(
      ApiProvider.OPENUNCENSORED,
    );
    const failover = getChatModelForUser(
      ChatModelId.KIMI_K3_1_PRO_UNCENSORED,
      publicUser,
      withOpenUncensored,
      (option) => option.apiProvider === ApiProvider.OPENUNCENSORED,
    );
    expect(failover.apiProvider).toBe(ApiProvider.NANO_GPT);
    expect(failover.providerModel).toBe("yetalabs/kimi-k3.1-pro-abliterated");
    const withoutOu = getChatModelForUser(
      ChatModelId.KIMI_K3_1_PRO_UNCENSORED,
      publicUser,
      directOnly,
    );
    expect(withoutOu.providerModel).toBe("yetalabs/kimi-k3.1-pro-abliterated");
  });

  it("prefers NanoGPT over OpenUncensored for MiMo when the settlement factor makes OU pricier", () => {
    const mimo = getChatModelForUser(
      ChatModelId.MIMO_V2_6_FLASH_ABLITERATED,
      publicUser,
      withOpenUncensored,
    );
    expect(mimo.apiProvider).toBe(ApiProvider.NANO_GPT);
  });

  it("picks the cheapest settled route when both alternate providers are configured", () => {
    const expected = [
      { id: ChatModelId.GLM_5_3_UNCENSORED, provider: ApiProvider.OPENUNCENSORED },
      { id: ChatModelId.GLM_5_3_FLASH_UNCENSORED, provider: ApiProvider.REFUSELESS },
      { id: ChatModelId.VENICE_DEEPSEEK_V4_1_FLASH_UNCENSORED, provider: ApiProvider.REFUSELESS },
      // Preferred route, though NanoGPT YetaLabs ($1.40 / $2.80) is cheaper.
      { id: ChatModelId.KIMI_K3_1_PRO_UNCENSORED, provider: ApiProvider.OPENUNCENSORED },
    ];
    for (const { id, provider } of expected) {
      expect(getChatModelForUser(id, publicUser, withOpenUncensoredAndRefuseless).apiProvider).toBe(provider);
    }
  });
});

// OpenRouter refuses every Anthropic / Google / OpenAI request of our account
// since 2026-12-08 (403 Terms of Service). NanoGPT serves the same upstream
// models at the same or a lower list price without OpenRouter's funding fee.
describe("frontier models off OpenRouter", () => {
  const frontierIds = Object.values(ChatModelId).filter((id) =>
    chatModelDefinitions[id]?.providers.some(
      (p) =>
        p.apiProvider === ApiProvider.OPENROUTER &&
        /^(anthropic|google|openai)\//.test(p.providerModel),
    ),
  );
  const withNano = frontierIds.filter((id) =>
    chatModelDefinitions[id]?.providers.some(
      (p) => p.apiProvider === ApiProvider.NANO_GPT,
    ),
  );

  it("serves every frontier model that has a NanoGPT route on NanoGPT", () => {
    expect(withNano.length).toBeGreaterThan(40);
    for (const id of withNano) {
      expect(getChatModelForUser(id, publicUser, directOnly).apiProvider).toBe(
        ApiProvider.NANO_GPT,
      );
      expect(chatModelOptionsIndex[id]?.apiProvider).toBe(ApiProvider.NANO_GPT);
    }
  });

  it("goes back to NanoGPT once the OpenRouter failover refused under its Terms of Service", () => {
    clearRouteStalls();
    const id = ChatModelId.CLAUDE_SONNET_5_5;
    const skipStalled = (option: { apiProvider: string; providerModel: string }): boolean =>
      isRouteStalled(option);
    const nano = getChatModelForUser(id, publicUser, directOnly);
    expect(nano.apiProvider).toBe(ApiProvider.NANO_GPT);
    // NanoGPT stalled: the next turn fails over to OpenRouter ...
    recordRouteStall(nano.apiProvider, nano.providerModel, { kind: "busy-on-retry" });
    const failover = getChatModelForUser(id, publicUser, directOnly, skipStalled);
    expect(failover.apiProvider).toBe(ApiProvider.OPENROUTER);
    // ... which refuses with a 403 ToS: with both held the cheapest serves again.
    recordRouteStall(failover.apiProvider, failover.providerModel, {
      kind: "provider-terms-refused",
    });
    expect(getChatModelForUser(id, publicUser, directOnly, skipStalled).apiProvider).toBe(
      ApiProvider.NANO_GPT,
    );
    clearRouteStalls();
  });
});

describe("route comparators", () => {
  const nano = route(ApiProvider.NANO_GPT, 1.25, 2.25);
  const openRouter = route(ApiProvider.OPENROUTER, 1.2, 2.16);
  // Same effective price as nano once Venice's 1.005 funding factor applies.
  const veniceSame = route(
    ApiProvider.VENICE_AI,
    1.25 / getProviderFundingFactor(ApiProvider.VENICE_AI),
    2.25 / getProviderFundingFactor(ApiProvider.VENICE_AI),
  );
  const ouCheaper = route(ApiProvider.OPENUNCENSORED, 0.39, 1.32);
  const ouPricier = route(ApiProvider.OPENUNCENSORED, 2, 4);
  const ouSame = route(ApiProvider.OPENUNCENSORED, 1.25, 2.25);
  // Listed cheaper than NanoGPT (1.5/3 vs 1.54/3.08), but pricier after settlement.
  const kimiNano = route(ApiProvider.NANO_GPT, 1.54, 3.08);
  const kimiOu = route(ApiProvider.OPENUNCENSORED, 1.5, 3);
  // Effective price matches nano (1.25/2.25) after settlement.
  const ouEffectiveTie = route(
    ApiProvider.OPENUNCENSORED,
    1.25 / OPENUNCENSORED_SETTLEMENT_MULTIPLIER,
    2.25 / OPENUNCENSORED_SETTLEMENT_MULTIPLIER,
  );

  it("applies per-provider settlement factors to effective route price", () => {
    expect(PROVIDER_SETTLEMENT_FACTORS[ApiProvider.OPENUNCENSORED]).toBe(
      OPENUNCENSORED_SETTLEMENT_MULTIPLIER,
    );
    expect(getProviderSettlementFactor(ApiProvider.OPENUNCENSORED)).toBe(
      OPENUNCENSORED_SETTLEMENT_MULTIPLIER,
    );
    expect(getProviderSettlementFactor(ApiProvider.NANO_GPT)).toBe(1);
    expect(getEffectiveRoutePrice(kimiOu)).toBeCloseTo(
      getProviderPrice(kimiOu) * OPENUNCENSORED_SETTLEMENT_MULTIPLIER,
      10,
    );
    expect(getEffectiveRoutePrice(kimiNano)).toBe(getProviderPrice(kimiNano));
  });

  it("compares OpenRouter after its top-up fee", () => {
    expect(getProviderPrice(openRouter)).toBeLessThan(getProviderPrice(nano));
    expect(compareRoutesByPrice(openRouter, nano)).toBeGreaterThan(0);
  });

  it("routing: cheaper effective aggregator first, pricier aggregator last", () => {
    expect([nano, ouCheaper].toSorted(compareRoutesByPrice)[0]).toBe(
      ouCheaper,
    );
    expect([ouPricier, nano].toSorted(compareRoutesByPrice)[0]).toBe(nano);
    expect(getEffectiveRoutePrice(ouCheaper)).toBeLessThan(
      getEffectiveRoutePrice(nano),
    );
  });

  it("routing: settlement multiplier flips OpenUncensored when listed price is within factor", () => {
    expect(getProviderPrice(kimiOu)).toBeLessThan(getProviderPrice(kimiNano));
    expect(getEffectiveRoutePrice(kimiOu)).toBeGreaterThan(
      getEffectiveRoutePrice(kimiNano),
    );
    expect([kimiOu, kimiNano].toSorted(compareRoutesByPrice)[0]).toBe(kimiNano);
    expect([ouSame, nano].toSorted(compareRoutesByPrice)[0]).toBe(nano);
  });

  it("routing: an effective price tie keeps the definition order", () => {
    expect([nano, veniceSame].toSorted(compareRoutesByPrice)[0]).toBe(nano);
    expect([veniceSame, nano].toSorted(compareRoutesByPrice)[0]).toBe(
      veniceSame,
    );
    expect([nano, ouEffectiveTie].toSorted(compareRoutesByPrice)[0]).toBe(nano);
    expect([ouEffectiveTie, nano].toSorted(compareRoutesByPrice)[0]).toBe(
      ouEffectiveTie,
    );
  });

  it("static primary: direct routes before route-only, admin-only last", () => {
    const admin = { ...route(ApiProvider.CLAUDE_CODE, 0, 0), adminOnly: true };
    expect(
      [admin, ouCheaper, nano].toSorted(compareStaticPrimaryRoutes),
    ).toEqual([nano, ouCheaper, admin]);
  });

  it("a preferred route leads routing and the static primary despite its price", () => {
    const preferredOu = { ...ouPricier, preferred: true as const };
    const def = chatModelDefinitions[ChatModelId.GLM_5_3_UNCENSORED];
    expect(def).toBeDefined();
    if (!def) {
      return;
    }
    expect(
      [nano, ouCheaper, preferredOu].toSorted(compareRoutesForModel(def)),
    ).toEqual([preferredOu, ouCheaper, nano]);
    expect(
      [nano, ouCheaper, preferredOu].toSorted(compareStaticPrimaryRoutes),
    ).toEqual([preferredOu, nano, ouCheaper]);
  });
});

/** Listings no provider catalog carries any more (no limit to read). */
const RETIRED_WITHOUT_LIMIT: ReadonlySet<string> = new Set<string>([
  "gemini-2.5-pro:openrouter:google/gemini-2.5-pro",
  "gemini-2.5-flash:openrouter:google/gemini-2.5-flash",
  "gemma-4-uncensored:venice-ai:gemma-4-uncensored",
  "gpt-5-image-mini:openrouter:openai/gpt-5-image-mini",
]);

describe("output limits per route", () => {
  const glm = chatModelDefinitions[ChatModelId.GLM_5_3_UNCENSORED];
  const flash = chatModelDefinitions[ChatModelId.GLM_5_3_FLASH_UNCENSORED];
  const find = (def: ModelDefinition, apiProvider: ApiProvider): Route => {
    const found = def.providers.find((p) => p.apiProvider === apiProvider);
    if (!found) {
      expect.unreachable(`missing ${apiProvider} route`);
    }
    return found;
  };

  it("routes without a published limit write the model's full output", () => {
    // Prod 2026-12-08: OpenUncensored GLM 5.3 cut three tool calls at the
    // host's 16,384 default. The route now carries the model's 131,072.
    expect(glm.maxOutputTokens).toBe(131_072);
    expect(
      routeMaxOutputTokens(glm, find(glm, ApiProvider.OPENUNCENSORED)),
    ).toBe(131_072);
    expect(routeMaxOutputTokens(glm, find(glm, ApiProvider.REFUSELESS))).toBe(
      131_072,
    );
    const ou = getChatModelForUser(
      ChatModelId.GLM_5_3_UNCENSORED,
      publicUser,
      { ...withOpenUncensored, nanoGPT: false, veniceAI: false },
    );
    expect(ou.apiProvider).toBe(ApiProvider.OPENUNCENSORED);
    expect(ou.maxOutputTokens).toBe(131_072);
  });

  it("a catalog route keeps its own limit", () => {
    expect(routeMaxOutputTokens(flash, find(flash, ApiProvider.NANO_GPT))).toBe(
      32_768,
    );
    expect(
      routeMaxOutputTokens(flash, find(flash, ApiProvider.VENICE_AI)),
    ).toBe(131_072);
  });

  it("a route below full length only serves when no full-length route is configured", () => {
    const nano = find(flash, ApiProvider.NANO_GPT);
    expect(hasReducedOutputLimit(flash, nano)).toBe(true);
    expect(hasReducedOutputLimit(flash, find(flash, ApiProvider.VENICE_AI))).toBe(
      false,
    );
    expect(
      [...flash.providers].toSorted(compareRoutesForModel(flash)).at(-1),
    ).toBe(nano);
    const nanoOnly = getChatModelForUser(
      ChatModelId.GLM_5_3_FLASH_UNCENSORED,
      publicUser,
      { ...directOnly, veniceAI: false },
    );
    expect(nanoOnly.apiProvider).toBe(ApiProvider.NANO_GPT);
    expect(nanoOnly.maxOutputTokens).toBe(32_768);
  });

  it("above full length a cheaper route keeps winning on price", () => {
    const cheapBig = {
      ...route(ApiProvider.NANO_GPT, 0.1, 0.2),
      maxOutputTokens: FULL_LENGTH_OUTPUT_TOKENS,
    };
    const pricyHuge = {
      ...route(ApiProvider.OPENROUTER, 1, 2),
      maxOutputTokens: 943_718,
    };
    const def: ModelDefinition = { ...glm, providers: [pricyHuge, cheapBig] };
    expect(hasReducedOutputLimit(def, cheapBig)).toBe(false);
    expect([pricyHuge, cheapBig].toSorted(compareRoutesForModel(def))[0]).toBe(
      cheapBig,
    );
  });

  it("every enabled chat model with a provider catalog route knows its limit", () => {
    const catalogProviders = new Set([
      ApiProvider.OPENROUTER,
      ApiProvider.NANO_GPT,
      ApiProvider.VENICE_AI,
      ApiProvider.OPENUNCENSORED,
      ApiProvider.REFUSELESS,
    ]);
    const unknown = Object.values(ChatModelId).flatMap((id) => {
      const def = chatModelDefinitions[id];
      if (!def || def.enabled === false || !chatModelOptionsIndex[id]) {
        return [];
      }
      return def.providers
        .filter(
          (p) =>
            catalogProviders.has(p.apiProvider) &&
            routeMaxOutputTokens(def, p) === undefined,
        )
        .map((p) => `${id}:${p.apiProvider}:${p.providerModel}`);
    });
    // Retired listings the catalogs no longer carry.
    expect(unknown.filter((entry) => !RETIRED_WITHOUT_LIMIT.has(entry))).toEqual(
      [],
    );
  });
});
