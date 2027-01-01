import { describe, expect, it } from "bun:test";

import { ModelUtility } from "../../models/enum";
import { ApiProvider } from "../../models/models";
import {
  ChatModelId,
  type ChatModelOption,
  chatModelOptionsPool,
} from "../models";
import {
  chatReasoningEffort,
  conciseReasoningEffort,
  effortForRoute,
  type ReasoningEffort,
  ROUTE_TAKES_EFFORT,
  summaryReasoningEffort,
} from "./reasoning-effort";

/** Hosts that read the effort field we send. */
const EFFORT_HOSTS = [
  ApiProvider.OPENUNCENSORED,
  ApiProvider.NANO_GPT,
  ApiProvider.OPENROUTER,
  ApiProvider.VENICE_AI,
  ApiProvider.AIMLAPI,
];

function takesEffort(route: ChatModelOption): boolean {
  return (
    EFFORT_HOSTS.includes(route.apiProvider) &&
    ROUTE_TAKES_EFFORT[route.apiProvider]?.[route.providerModel] !== false
  );
}

function routesOf(id: ChatModelId): ChatModelOption[] {
  return chatModelOptionsPool.filter((route) => route.id === id);
}

describe("reasoning effort", () => {
  const cases: [ChatModelId, number, ReasoningEffort | null][] = [
    [ChatModelId.GLM_5_3_UNCENSORED, 131_072, "high"],
    [ChatModelId.GLM_5_3_UNCENSORED, 16_384, "low"],
    [ChatModelId.GLM_5_3_FLASH_UNCENSORED, 131_072, "high"],
    [ChatModelId.GLM_5_3_FLASH_UNCENSORED, 16_384, "low"],
    [ChatModelId.SUBQ_SAVANT_1_5, 32_768, "medium"],
    [ChatModelId.SUBQ_SAVANT_1_5, 16_384, "low"],
    [ChatModelId.GEMINI_4_NEON, 16_384, "low"],
    [ChatModelId.GEMINI_4_NEON, 65_536, null],
    [ChatModelId.KIMI_K3, 16_384, "low"],
    [ChatModelId.CLAUDE_SONNET_5_5, 128_000, "medium"],
    [ChatModelId.CLAUDE_SONNET_5_5, 18_950, "low"],
  ];
  it("sends the effort a person chose on every route that takes one", () => {
    for (const route of routesOf(ChatModelId.CLAUDE_SONNET_5_5)) {
      expect(
        chatReasoningEffort(route, {
          maxOutputTokens: 16_384,
          interactive: false,
          chosen: "high",
        })?.effort,
      ).toBe(takesEffort(route) ? "high" : undefined);
    }
  });

  it.each(cases)(
    "%s with %i output tokens: %s on every route",
    (id, cap, effort) => {
      const routes = routesOf(id).filter(takesEffort);
      expect(routes.length).toBeGreaterThan(0);
      for (const route of routes) {
        expect({
          host: route.apiProvider,
          effort:
            chatReasoningEffort(route, {
              maxOutputTokens: cap,
              interactive: true,
            })?.effort ?? null,
        }).toEqual({ host: route.apiProvider, effort });
      }
    },
  );

  it("uses the gateway's reasoning field for Savant chat and leaves background effort implicit", () => {
    const [route] = routesOf(ChatModelId.SUBQ_SAVANT_1_5);
    if (!route) {
      return expect.unreachable("missing SubQ Savant route");
    }
    const maxOutputTokens = route.maxOutputTokens;
    expect(
      chatReasoningEffort(route, { maxOutputTokens, interactive: true }),
    ).toEqual({
      effort: "medium",
      providerOptions: { openrouter: { reasoning: { effort: "medium" } } },
    });
    expect(
      chatReasoningEffort(route, { maxOutputTokens, interactive: false }),
    ).toBeNull();
  });

  it("gives summaries and image descriptions one effort per model on every host", () => {
    const hosts = new Map<string, Set<string>>();
    const efforts = new Map<string, Set<ReasoningEffort | null>>();
    for (const route of chatModelOptionsPool.filter(takesEffort)) {
      hosts.set(
        route.id,
        (hosts.get(route.id) ?? new Set()).add(route.apiProvider),
      );
      efforts.set(
        route.id,
        (efforts.get(route.id) ?? new Set()).add(
          conciseReasoningEffort(route)?.effort ?? null,
        ),
      );
    }
    expect([...efforts].filter(([, found]) => found.size > 1)).toEqual([]);

    const expected: [ChatModelId, ReasoningEffort | null, number][] = [
      [ChatModelId.GLM_5_3_FLASH_UNCENSORED, "high", 1],
      [ChatModelId.GLM_5_3_UNCENSORED, "low", 2],
      [ChatModelId.CLAUDE_SONNET_5_5, "low", 2],
      [ChatModelId.INKLING_2_MINI_ORCA, "low", 1],
      [ChatModelId.QWEN4_UNCENSORED_TEE, "none", 1],
      [ChatModelId.MINIMAX_M3_1_FLASH, null, 1],
    ];
    for (const [id, effort, hostCount] of expected) {
      expect({ id, efforts: [...(efforts.get(id) ?? [])] }).toEqual({
        id,
        efforts: [effort],
      });
      expect(hosts.get(id)?.size ?? 0).toBeGreaterThanOrEqual(hostCount);
    }
  });

  it("switches the thinking of Qwen 3.8 Flash and DeepSeek V4.1 Flash off for summaries only", () => {
    const route = routesOf(ChatModelId.QWEN_3_8_FLASH).find(takesEffort);
    if (!route) {
      return expect.unreachable("missing Qwen 3.8 Flash route");
    }
    expect(summaryReasoningEffort(route)?.effort).toBe("none");
    expect(conciseReasoningEffort(route)).toBeNull();
    const deepseek = routesOf(
      ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
    ).filter(takesEffort);
    expect(deepseek.length).toBeGreaterThan(0);
    for (const host of deepseek) {
      expect(summaryReasoningEffort(host)?.effort).toBe("none");
      expect(conciseReasoningEffort(host)?.effort).toBe("low");
    }
    const [glm] = routesOf(ChatModelId.GLM_5_3_UNCENSORED).filter(takesEffort);
    expect(glm && summaryReasoningEffort(glm)?.effort).toBe("low");
  });

  it("bounds the thinking of GLM 5.4 in summaries on its only host (prod XswUC-976BvPyAbL)", () => {
    const routes = routesOf(ChatModelId.GLM_5_4_UNCENSORED).filter(
      (route) => route.apiProvider === ApiProvider.AIMLAPI,
    );
    expect(routes.length).toBeGreaterThan(0);
    for (const route of routes) {
      expect(summaryReasoningEffort(route)).toEqual({
        effort: "low",
        providerOptions: { openaiCompatible: { reasoningEffort: "low" } },
      });
    }
  });

  it("knows for every Venice and AI/ML API reasoning route whether it takes an effort", () => {
    const unknown = chatModelOptionsPool
      .filter(
        (route) =>
          (route.apiProvider === ApiProvider.VENICE_AI ||
            route.apiProvider === ApiProvider.AIMLAPI) &&
          route.utilities.includes(ModelUtility.REASONING) &&
          ROUTE_TAKES_EFFORT[route.apiProvider]?.[route.providerModel] ===
            undefined,
      )
      .map((route) => `${route.apiProvider}:${route.providerModel}`);
    expect(unknown).toEqual([]);
  });

  it("sends nothing to a route that does not take the field", () => {
    const venice = routesOf(ChatModelId.ABLITERATED_LARGE_FLASH_V2).find(
      (route) => route.apiProvider === ApiProvider.VENICE_AI,
    );
    if (!venice) {
      return expect.unreachable("missing Venice Abliterated Large Flash route");
    }
    expect(ROUTE_TAKES_EFFORT[venice.apiProvider]?.[venice.providerModel]).toBe(
      false,
    );
    expect(effortForRoute(venice, "high")).toBeNull();
  });
});
