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

import type { AgentEnvAvailability } from "../../availability/env-availability";
import {
  ApiProvider,
  calculateCreditCost,
  getProviderFundingFactor,
  getProviderPrice,
  isApiProviderAvailable,
  isModelProviderAvailable,
  type ModelDefinition,
} from "../models";
import {
  chatModelDefinitions,
  ChatModelId,
  chatModelOptionsIndex,
  compareRoutesByPrice,
  compareRoutesForModel,
  compareStaticPrimaryRoutes,
  chatModelOptionsPool,
  FULL_LENGTH_OUTPUT_TOKENS,
  hasReducedOutputLimit,
  getChatModelForUser,
  findChatModelRouteForUser,
  getOwnerChatPriceRoute,
  getEffectiveRoutePrice,
  getProviderSettlementFactor,
  PROVIDER_SETTLEMENT_FACTORS,
  routeMaxOutputTokens,
} from "../../ai-stream/models";
import { OPENUNCENSORED_SETTLEMENT_MULTIPLIER } from "../../ai-stream/providers/openuncensored/openuncensored-pricing";
import {
  clearRouteStalls,
  isRouteStalled,
  recordRouteStall,
} from "../../ai-stream/providers/routing/route-stall-breaker";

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

const modelsWithOpenUncensored = Object.values(ChatModelId).filter((id) =>
  chatModelDefinitions[id]?.providers.some(
    (route) => route.apiProvider === ApiProvider.OPENUNCENSORED,
  ),
);

const modelsWithOpenUncensoredAndDirect = modelsWithOpenUncensored.filter(
  (id) => expectedRoute(id, directOnly) !== undefined,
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

  it.each([
    {
      id: ChatModelId.GLM_5_3_FLASH_UNCENSORED,
      provider: ApiProvider.VENICE_AI,
      wireId: "glm-5-3-flash-uncensored",
    },
    {
      id: ChatModelId.VENICE_DEEPSEEK_V4_1_FLASH_UNCENSORED,
      provider: ApiProvider.VENICE_AI,
      wireId: "deepseek-v4-1-flash-1017-uncensored",
    },
    {
      id: ChatModelId.QWEN_4_35B_UNCENSORED,
      provider: ApiProvider.NANO_GPT,
      wireId: "qwen/qwen4-35b-a3b-uncensored",
    },
  ])("keeps $id on its confirmed build when other providers are configured", ({
    id,
    provider,
    wireId,
  }) => {
    const availability = { ...withOpenUncensored, unbottledSystem: true };
    expect(getChatModelForUser(id, publicUser, availability)).toMatchObject({
      apiProvider: provider,
      providerModel: wireId,
    });
    expect(
      findChatModelRouteForUser(
        id,
        publicUser,
        availability,
        (route) => route.apiProvider === provider,
      ),
    ).toBeUndefined();
  });

  it("serves GLM 5.3 Uncensored on OpenUncensored first", () => {
    const glm = getChatModelForUser(
      ChatModelId.GLM_5_3_UNCENSORED,
      publicUser,
      withOpenUncensored,
    );
    expect(`${glm.apiProvider} ${glm.providerModel}`).toBe(
      `${ApiProvider.OPENUNCENSORED} glm-5.3-uncensored`,
    );
    const failover = getChatModelForUser(
      ChatModelId.GLM_5_3_UNCENSORED,
      publicUser,
      withOpenUncensored,
      (option) => option.apiProvider === ApiProvider.OPENUNCENSORED,
    );
    expect(`${failover.apiProvider} ${failover.providerModel}`).toBe(
      `${ApiProvider.NANO_GPT} z-ai/glm-5.3-uncensored`,
    );
    expect(
      getChatModelForUser(ChatModelId.GLM_5_3_UNCENSORED, publicUser, directOnly)
        .providerModel,
    ).toBe("z-ai/glm-5.3-uncensored");
    const listed = chatModelOptionsIndex[ChatModelId.GLM_5_3_UNCENSORED];
    expect(listed?.apiProvider).toBe(ApiProvider.OPENUNCENSORED);
  });

  it("never routes to OpenUncensored without its key", () => {
    for (const id of modelsWithOpenUncensoredAndDirect) {
      const picked = getChatModelForUser(id, publicUser, directOnly);
      expect(picked.apiProvider).not.toBe(ApiProvider.OPENUNCENSORED);
      expect(picked.providerModel).toBe(
        expectedRoute(id, directOnly)?.providerModel ?? "",
      );
    }
  });

  it("static primary (listed price, display) is a route-only provider only when it is the preferred route", () => {
    for (const id of modelsWithOpenUncensoredAndDirect) {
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
    }
  });

  it("serves Kimi K3.1 Pro Uncensored on OpenUncensored first, NanoGPT YetaLabs as failover", () => {
    // Max 2026-12-08: OU answers in ~1.5 s, the NanoGPT route took 16.5 s
    // median to first output; OU wins although it settles dearer.
    const kimi = getChatModelForUser(
      ChatModelId.KIMI_K3_1_PRO_UNCENSORED,
      publicUser,
      withOpenUncensored,
    );
    expect(kimi.apiProvider).toBe(ApiProvider.OPENUNCENSORED);
    expect(
      chatModelOptionsIndex[ChatModelId.KIMI_K3_1_PRO_UNCENSORED]?.apiProvider,
    ).toBe(ApiProvider.OPENUNCENSORED);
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

  it("picks the cheapest settled route when OpenUncensored is configured", () => {
    const expected = [
      // Preferred route, even when NanoGPT undercuts it.
      {
        id: ChatModelId.GLM_5_3_UNCENSORED,
        provider: ApiProvider.OPENUNCENSORED,
      },
      {
        id: ChatModelId.GLM_5_3_FLASH_UNCENSORED,
        provider: ApiProvider.VENICE_AI,
      },
      {
        id: ChatModelId.VENICE_DEEPSEEK_V4_1_FLASH_UNCENSORED,
        provider: ApiProvider.VENICE_AI,
      },
      // Preferred route, though NanoGPT YetaLabs ($1.40 / $2.80) is cheaper.
      {
        id: ChatModelId.KIMI_K3_1_PRO_UNCENSORED,
        provider: ApiProvider.OPENUNCENSORED,
      },
    ];
    for (const { id, provider } of expected) {
      expect(
        getChatModelForUser(id, publicUser, withOpenUncensored).apiProvider,
      ).toBe(provider);
    }
  });
});

// OpenRouter refuses every Anthropic / Google / OpenAI request of our account
// since 2026-12-08 (403 Terms of Service, account level). NanoGPT serves the
// same upstream models, and the catalog carries no OpenRouter route for them
// (openrouter-refused-routes.test.ts), so a failover never lands there.
describe("frontier models off OpenRouter", () => {
  const frontierIds = Object.values(ChatModelId).filter((id) =>
    chatModelDefinitions[id]?.providers.some(
      (p) =>
        /^(anthropic|google|openai)\//.test(p.providerModel) &&
        !p.providerModel.startsWith("openai/gpt-oss"),
    ),
  );
  const withNano = frontierIds.filter((id) =>
    chatModelDefinitions[id]?.providers.some(
      (p) => p.apiProvider === ApiProvider.NANO_GPT,
    ),
  );
  // AI/ML API asks half of what NanoGPT does since 2027-01-01.
  const cheaperOnAimlApi = ChatModelId.GEMINI_3_8_FLASH;

  it("serves a frontier model on NanoGPT unless AI/ML API is cheaper", () => {
    expect(withNano.length).toBeGreaterThan(40);
    expect(
      getChatModelForUser(cheaperOnAimlApi, publicUser, {
        ...directOnly,
        aimlApi: true,
      }).apiProvider,
    ).toBe(ApiProvider.AIMLAPI);
    for (const id of withNano.filter((each) => each !== cheaperOnAimlApi)) {
      expect(getChatModelForUser(id, publicUser, directOnly).apiProvider).toBe(
        ApiProvider.NANO_GPT,
      );
      expect(chatModelOptionsIndex[id]?.apiProvider).toBe(ApiProvider.NANO_GPT);
    }
  });

  it("never fails a frontier model over to OpenRouter when NanoGPT stalls", () => {
    clearRouteStalls();
    const skipStalled = (option: {
      apiProvider: string;
      providerModel: string;
    }): boolean => isRouteStalled(option);
    for (const id of withNano) {
      const nano = getChatModelForUser(id, publicUser, directOnly);
      recordRouteStall(nano.apiProvider, nano.providerModel, {
        kind: "busy-on-retry",
      });
      expect(
        getChatModelForUser(id, publicUser, directOnly, skipStalled)
          .apiProvider,
        id,
      ).not.toBe(ApiProvider.OPENROUTER);
    }
    clearRouteStalls();
  });
});

describe("Venice Claude 5.5 failover", () => {
  for (const id of [ChatModelId.CLAUDE_SONNET_5_5, ChatModelId.CLAUDE_OPUS_5_5]) {
    it(`${id} lists NanoGPT first and serves Venice if NanoGPT is unavailable`, () => {
      const routes = chatModelOptionsPool.filter(
        (option) => option.id === id &&
          (option.apiProvider === ApiProvider.NANO_GPT || option.apiProvider === ApiProvider.VENICE_AI),
      );
      expect(routes.map((option) => option.apiProvider)).toEqual([
        ApiProvider.NANO_GPT,
        ApiProvider.VENICE_AI,
      ]);
      const def = chatModelDefinitions[id];
      const tariffs = def.providers
        .filter((provider) => provider.apiProvider === ApiProvider.NANO_GPT ||
          provider.apiProvider === ApiProvider.VENICE_AI)
        .map(getProviderPrice);
      expect(tariffs[1]).toBe(tariffs[0]);
      expect(chatModelOptionsIndex[id]?.apiProvider).toBe(ApiProvider.NANO_GPT);
      expect(getChatModelForUser(id, publicUser, directOnly).apiProvider).toBe(
        ApiProvider.NANO_GPT,
      );
      expect(
        getChatModelForUser(id, publicUser, { ...directOnly, nanoGPT: false })
          .apiProvider,
      ).toBe(ApiProvider.VENICE_AI);
    });

    it(`${id} selects Venice when NanoGPT stalls and the Venice key is configured`, () => {
      const nano = getChatModelForUser(id, publicUser, directOnly);
      recordRouteStall(nano.apiProvider, nano.providerModel, {
        kind: "busy-on-retry",
      });
      try {
        expect(
          getChatModelForUser(id, publicUser, directOnly, isRouteStalled)
            .apiProvider,
        ).toBe(ApiProvider.VENICE_AI);
        expect(
          getChatModelForUser(id, publicUser, { ...directOnly, veniceAI: false }, isRouteStalled)
            .apiProvider,
        ).toBe(ApiProvider.NANO_GPT);
      } finally {
        clearRouteStalls();
      }
    });
  }
});

// Gab Plus plan credits expire unused every month (scratchpad report
// freedomgpt-gab-quota-1209): Gab serves the frontier models it carries
// first while the plan is above the reserve, else it is NanoGPT's failover.
describe("quota-first plan routes (Gab)", () => {
  const withGab: AgentEnvAvailability = {
    ...directOnly,
    gabAI: true,
    gabPlanRoutes: true,
  };
  // GAB_PLAN_ROUTES_ENABLED unset (the default): key configured, routes off.
  const gabKeyOnly: AgentEnvAvailability = { ...directOnly, gabAI: true };
  const quotaOpen = (): boolean => true;
  const quotaClosed = (): boolean => false;
  const skipStalled = (option: {
    apiProvider: string;
    providerModel: string;
  }): boolean => isRouteStalled(option);
  const gabModels = [
    ChatModelId.CLAUDE_OPUS_5_5,
    ChatModelId.CLAUDE_SONNET_5_5,
    ChatModelId.GPT_6_2_ASTRA,
    ChatModelId.GPT_6_2_SOL,
    ChatModelId.GPT_6_1_TERRA,
    ChatModelId.GEMINI_4_ARGON,
    ChatModelId.GEMINI_4_CARBON,
  ];

  it("lists every Gab route at its NanoGPT route's price", () => {
    for (const id of gabModels) {
      const routes = chatModelDefinitions[id]?.providers ?? [];
      const gab = routes.find((p) => p.apiProvider === ApiProvider.GAB_AI);
      const nano = routes.find((p) => p.apiProvider === ApiProvider.NANO_GPT);
      expect(gab && "quotaFirst" in gab && gab.quotaFirst).toBe(true);
      expect(gab && getEffectiveRoutePrice(gab)).toBe(
        nano && getEffectiveRoutePrice(nano),
      );
    }
  });

  it("ignores the Gab plan routes while GAB_PLAN_ROUTES_ENABLED is off, Arya included as before", () => {
    clearRouteStalls();
    for (const id of gabModels) {
      const served = getChatModelForUser(
        id,
        publicUser,
        gabKeyOnly,
        skipStalled,
        quotaOpen,
      );
      expect(served.apiProvider).toBe(ApiProvider.NANO_GPT);
      // Not even NanoGPT's failover: the route is absent.
      const nano = getChatModelForUser(id, publicUser, gabKeyOnly);
      recordRouteStall(nano.apiProvider, nano.providerModel, {
        kind: "busy-on-retry",
      });
      expect(
        getChatModelForUser(id, publicUser, gabKeyOnly, skipStalled, quotaOpen)
          .apiProvider,
      ).not.toBe(ApiProvider.GAB_AI);
      clearRouteStalls();
      // Every pool consumer (pickers, /v1 model list) sees it as absent.
      const gabOption = chatModelOptionsPool.find(
        (option) =>
          option.id === id && option.apiProvider === ApiProvider.GAB_AI,
      );
      expect(gabOption?.quotaFirst).toBe(true);
      expect(gabOption && isModelProviderAvailable(gabOption, gabKeyOnly)).toBe(
        false,
      );
      expect(gabOption && isModelProviderAvailable(gabOption, withGab)).toBe(
        true,
      );
    }
    expect(
      getChatModelForUser(ChatModelId.GAB_AI_ARYA, publicUser, gabKeyOnly)
        .apiProvider,
    ).toBe(ApiProvider.GAB_AI);
  });

  it("serves Gab while the plan quota is open", () => {
    for (const id of gabModels) {
      expect(
        getChatModelForUser(id, publicUser, withGab, skipStalled, quotaOpen)
          .apiProvider,
      ).toBe(ApiProvider.GAB_AI);
    }
  });

  it("serves NanoGPT once the plan is at its reserve, and keeps the listed price on NanoGPT", () => {
    for (const id of gabModels) {
      expect(
        getChatModelForUser(id, publicUser, withGab, skipStalled, quotaClosed)
          .apiProvider,
      ).toBe(ApiProvider.NANO_GPT);
      expect(getChatModelForUser(id, publicUser, withGab).apiProvider).toBe(
        ApiProvider.NANO_GPT,
      );
      expect(chatModelOptionsIndex[id]?.apiProvider).toBe(ApiProvider.NANO_GPT);
    }
  });

  it("Gab is NanoGPT's failover below the reserve, ahead of OpenRouter", () => {
    clearRouteStalls();
    const id = ChatModelId.GPT_6_2_ASTRA;
    const nano = getChatModelForUser(id, publicUser, withGab);
    recordRouteStall(nano.apiProvider, nano.providerModel, {
      kind: "busy-on-retry",
    });
    expect(
      getChatModelForUser(id, publicUser, withGab, skipStalled, quotaClosed)
        .apiProvider,
    ).toBe(ApiProvider.GAB_AI);
    clearRouteStalls();
  });

  it("a held Gab route gives the turn back to NanoGPT even with quota left", () => {
    clearRouteStalls();
    const id = ChatModelId.CLAUDE_SONNET_5_5;
    const gab = getChatModelForUser(
      id,
      publicUser,
      withGab,
      skipStalled,
      quotaOpen,
    );
    expect(gab.apiProvider).toBe(ApiProvider.GAB_AI);
    recordRouteStall(gab.apiProvider, gab.providerModel, {
      kind: "plan-route-refused",
    });
    expect(
      getChatModelForUser(id, publicUser, withGab, skipStalled, quotaOpen)
        .apiProvider,
    ).toBe(ApiProvider.NANO_GPT);
    clearRouteStalls();
  });

  it("an open quota leaves models without a plan route (and their preferred route) alone", () => {
    expect(
      getChatModelForUser(
        ChatModelId.KIMI_K3_1_PRO_UNCENSORED,
        publicUser,
        { ...withOpenUncensored, gabAI: true },
        skipStalled,
        quotaOpen,
      ).apiProvider,
    ).toBe(ApiProvider.OPENUNCENSORED);
    expect(
      getChatModelForUser(
        ChatModelId.GLM_5_3,
        publicUser,
        withGab,
        skipStalled,
        quotaOpen,
      ).apiProvider,
    ).toBe(ApiProvider.OPENROUTER);
  });

  it("static primary: a quota-first route never leads, even when cheaper", () => {
    const cheapGab = {
      ...route(ApiProvider.GAB_AI, 0.1, 0.2),
      quotaFirst: true as const,
    };
    const nano = route(ApiProvider.NANO_GPT, 1.25, 2.25);
    const preferredOu = {
      ...route(ApiProvider.OPENUNCENSORED, 2, 4),
      preferred: true as const,
    };
    expect([cheapGab, nano].toSorted(compareStaticPrimaryRoutes)).toEqual([
      nano,
      cheapGab,
    ]);
    expect(
      [cheapGab, nano, preferredOu].toSorted(compareStaticPrimaryRoutes),
    ).toEqual([preferredOu, nano, cheapGab]);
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
    expect([nano, ouCheaper].toSorted(compareRoutesByPrice)[0]).toBe(ouCheaper);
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

  it("an admin-only plan route leads routing before the preferred public one", () => {
    const admin = { ...route(ApiProvider.CLAUDE_CODE, 9, 9), adminOnly: true };
    const preferredOu = { ...ouPricier, preferred: true as const };
    const def = chatModelDefinitions[ChatModelId.GLM_5_3_UNCENSORED];
    expect(def).toBeDefined();
    if (def) {
      expect(
        [nano, preferredOu, admin].toSorted(compareRoutesForModel(def)),
      ).toEqual([admin, preferredOu, nano]);
    }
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
    const ou = getChatModelForUser(ChatModelId.GLM_5_3_UNCENSORED, publicUser, {
      ...withOpenUncensored,
      nanoGPT: false,
      veniceAI: false,
    });
    expect(ou.apiProvider).toBe(ApiProvider.OPENUNCENSORED);
    expect(ou.maxOutputTokens).toBe(131_072);
  });

  it("bounds an advertised output ceiling by the selected route context", () => {
    const route = {
      ...find(glm, ApiProvider.NANO_GPT),
      maxContextTokens: 65_536,
      maxOutputTokens: 128_000,
    };
    expect(routeMaxOutputTokens(glm, route)).toBe(65_536);
  });

  it("exposes only valid total and output token limits in the chat registry", () => {
    for (const route of chatModelOptionsPool) {
      expect(Number.isSafeInteger(route.contextWindow)).toBe(true);
      expect(route.contextWindow).toBeGreaterThan(1);
      if (route.maxOutputTokens !== undefined) {
        expect(Number.isSafeInteger(route.maxOutputTokens)).toBe(true);
        expect(route.maxOutputTokens).toBeGreaterThan(0);
        expect(route.maxOutputTokens).toBeLessThanOrEqual(route.contextWindow);
      }
    }
  });

  it("ranks a route with a reduced output limit after the full-length route", () => {
    const full = find(flash, ApiProvider.VENICE_AI);
    const reduced = {
      ...route(ApiProvider.NANO_GPT, 0.01, 0.02),
      maxOutputTokens: 32_768,
    };
    expect(routeMaxOutputTokens(flash, reduced)).toBe(32_768);
    expect(routeMaxOutputTokens(flash, full)).toBe(131_072);
    expect(hasReducedOutputLimit(flash, reduced)).toBe(true);
    expect([reduced, full].toSorted(compareRoutesForModel(flash))).toEqual([
      full,
      reduced,
    ]);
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
    expect(
      unknown.filter((entry) => !RETIRED_WITHOUT_LIMIT.has(entry)),
    ).toEqual([]);
  });
});

describe("owner price route", () => {
  const owner: JwtPayloadType = {
    isPublic: false,
    id: "00000000-0000-4000-8000-000000000002",
    leadId: "00000000-0000-4000-8000-000000000003",
    roles: [UserPermissionRole.CUSTOMER, UserPermissionRole.ADMIN],
  };
  const withClaudeCode: AgentEnvAvailability = {
    ...directOnly,
    claudeCode: true,
  };

  it("shows the owner the route their turn runs on, nobody else", () => {
    const listed = chatModelOptionsIndex[ChatModelId.CLAUDE_OPUS_5_5];
    expect(listed?.apiProvider).toBe(ApiProvider.NANO_GPT);
    const priced = getOwnerChatPriceRoute(
      ChatModelId.CLAUDE_OPUS_5_5,
      owner,
      withClaudeCode,
    );
    expect(priced).toBe(
      getChatModelForUser(ChatModelId.CLAUDE_OPUS_5_5, owner, withClaudeCode),
    );
    expect(priced?.apiProvider).toBe(ApiProvider.CLAUDE_CODE);
    expect(
      getOwnerChatPriceRoute(ChatModelId.CLAUDE_OPUS_5_5, owner, directOnly)
        ?.apiProvider,
    ).toBe(ApiProvider.NANO_GPT);
    expect(
      getOwnerChatPriceRoute(
        ChatModelId.CLAUDE_OPUS_5_5,
        publicUser,
        withClaudeCode,
      ),
    ).toBeUndefined();
    expect(
      getOwnerChatPriceRoute("not-a-chat-model", owner, withClaudeCode),
    ).toBeUndefined();
  });
});
