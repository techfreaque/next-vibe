import { describe, expect, it } from "bun:test";

import { ApiProvider } from "../../../models/models";
import {
  chatModelDefinitions,
  ChatModelId,
  routeContextWindow,
  routeMaxOutputTokens,
} from "../../models";
import { RESERVED_OUTPUT_TOKENS } from "../context/token-budget";
import { stepOutputTokenLimit } from "./output-token-limit";

describe("stepOutputTokenLimit", () => {
  it("sends the route's full limit when the window has room", () => {
    // GLM 5.3 Uncensored on OpenUncensored: 1M window, 131,072 output.
    expect(
      stepOutputTokenLimit(
        { maxOutputTokens: 131_072, contextWindow: 1_000_000 },
        26_675,
      ),
    ).toBe(131_072);
  });

  it("leaves the prompt and an estimate margin inside the window", () => {
    // UncensoredLM: 65,536 window shared by prompt and output.
    expect(
      stepOutputTokenLimit(
        { maxOutputTokens: 65_536, contextWindow: 65_536 },
        40_000,
      ),
    ).toBe(65_536 - 44_000 - 1024);
  });

  it("keeps the reserved output when the prompt nearly fills the window", () => {
    expect(
      stepOutputTokenLimit(
        { maxOutputTokens: 65_536, contextWindow: 65_536 },
        60_000,
      ),
    ).toBe(RESERVED_OUTPUT_TOKENS);
    expect(
      stepOutputTokenLimit({ maxOutputTokens: 2048, contextWindow: 8192 }, 6000),
    ).toBe(2048);
  });

  it("never restores the floor when the prompt leaves less total context", () => {
    const route = { maxOutputTokens: 16_384, contextWindow: 65_536 };
    expect(stepOutputTokenLimit(route, 65_000)).toBe(536);
    expect(stepOutputTokenLimit(route, 65_536)).toBe(0);
    expect(stepOutputTokenLimit(route, 65_537)).toBe(0);
  });

  it("bounds an explicit client budget even when the route output limit is unknown", () => {
    const route = { maxOutputTokens: undefined, contextWindow: 65_536 };
    expect(stepOutputTokenLimit(route, 65_000, 128_000)).toBe(536);
    expect(stepOutputTokenLimit(route, 65_000, 32)).toBe(32);
  });

  it("sends no budget for a route whose limit is unknown", () => {
    expect(
      stepOutputTokenLimit(
        { maxOutputTokens: undefined, contextWindow: 200_000 },
        1000,
      ),
    ).toBeUndefined();
  });

  it("sends Gab Arya an explicit budget instead of Gab's default", () => {
    // Prod 2026-12-15: Arya requests without max_tokens ended with
    // response_budget_exhausted after the reasoning, before any answer.
    const def = chatModelDefinitions[ChatModelId.GAB_AI_ARYA];
    const gabRoute = def.providers.find(
      (provider) => provider.apiProvider === ApiProvider.GAB_AI,
    );
    expect(gabRoute).toBeDefined();
    if (!gabRoute) {
      return;
    }
    const maxOutputTokens = routeMaxOutputTokens(def, gabRoute);
    expect(maxOutputTokens).toBe(65_536);
    expect(
      stepOutputTokenLimit(
        { maxOutputTokens, contextWindow: def.contextWindow },
        18_236,
      ),
    ).toBe(65_536);
  });

  it("keeps prompt plus budget inside a host's smaller context window", () => {
    // Prod 2026-12-19 mYJvnoKM: a NanoGPT host of DeepSeek V4.1 Flash
    // served 262,144 tokens while the model lists 1,000,000. A 148,214-token
    // compaction prompt with a 128,000 output budget was refused.
    const def = chatModelDefinitions[ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED];
    const nano = def.providers.find(
      (provider) => provider.apiProvider === ApiProvider.NANO_GPT,
    );
    const openUncensored = def.providers.find(
      (provider) => provider.apiProvider === ApiProvider.OPENUNCENSORED,
    );
    if (!nano || !openUncensored) {
      return expect.unreachable("Expected both DeepSeek routes");
    }
    const narrow = {
      ...nano,
      maxOutputTokens: 128_000,
      maxContextTokens: 262_144,
    };
    const contextWindow = routeContextWindow(def, narrow);
    expect(contextWindow).toBe(262_144);
    expect(routeContextWindow(def, openUncensored)).toBe(def.contextWindow);
    const budget = stepOutputTokenLimit(
      { maxOutputTokens: routeMaxOutputTokens(def, narrow), contextWindow },
      148_214,
    );
    expect(budget).toBeDefined();
    expect(148_214 + (budget ?? 0)).toBeLessThanOrEqual(262_144);
  });
});
