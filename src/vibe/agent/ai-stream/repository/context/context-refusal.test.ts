import { describe, expect, it } from "bun:test";
import {
  isOperationalOutcome,
  OperationalOutcome,
} from "next-vibe/logger/operational-outcomes";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import type { AgentEnvAvailability } from "../../../env-availability";
import { ContentLevel } from "../../../skills/enum";
import {
  ChatModelId,
  chatModelOptionsPool,
  getChatModelById,
} from "../../models";
import {
  buildContextRefusal,
  CONTEXT_REFUSAL_CAUSES,
  CONTEXT_REFUSAL_NO_FIT_REPORT,
  contextRefusalLogEntry,
  findLargerContextModels,
} from "./context-refusal";
import {
  promptFitsContextWindow,
  RESERVED_OUTPUT_TOKENS,
} from "./token-budget";

const guest: JWTPublicPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-4000-8000-000000000001",
  roles: [UserPermissionRole.PUBLIC],
};

const allProviders: AgentEnvAvailability = {
  openRouter: true,
  claudeCode: false,
  voice: true,
  braveSearch: true,
  mojeekSearch: false,
  yepSearch: false,
  kagiSearch: false,
  anySearch: true,
  uncensoredAI: true,
  freedomGPT: true,
  gabAI: true,
  veniceAI: true,
  nanoGPT: true,
  openUncensored: true,
  scrappey: false,
  openAiImages: true,
  openAiStt: true,
  replicate: true,
  falAi: true,
  modelsLab: true,
  edenAiStt: true,
  deepgram: true,
  openAiTts: true,
  edenAiTts: true,
  elevenlabs: true,
  unbottledSystem: false,
  unbottledForce: false,
};

const noProviders: AgentEnvAvailability = {
  ...allProviders,
  openRouter: false,
  uncensoredAI: false,
  freedomGPT: false,
  gabAI: false,
  veniceAI: false,
  nanoGPT: false,
  openUncensored: false,
};

// Prod 2026-12-15 02:37: ~229k chars of plain text into UncensoredLM (64K).
const uncensoredLm = getChatModelById(ChatModelId.UNCENSORED_LM_V1_2);
const PROMPT_TOKENS = 62_380;

describe("findLargerContextModels", () => {
  it("names only models whose window fits the prompt plus the reserved output", () => {
    const models = findLargerContextModels({
      promptTokens: PROMPT_TOKENS,
      current: uncensoredLm,
      user: guest,
      availability: allProviders,
    });
    expect(models.length).toBeGreaterThan(0);
    expect(models.length).toBeLessThanOrEqual(3);
    for (const model of models) {
      expect(model.id).not.toBe(uncensoredLm.id);
      expect(promptFitsContextWindow(PROMPT_TOKENS, model.contextWindow)).toBe(
        true,
      );
      expect(model.adminOnly).not.toBe(true);
    }
    expect(new Set(models.map((model) => model.id)).size).toBe(models.length);
  });

  it("keeps an uncensored chat on uncensored models when one fits", () => {
    const fittingUncensored = chatModelOptionsPool.some(
      (option) =>
        option.content === ContentLevel.UNCENSORED &&
        option.id !== uncensoredLm.id &&
        promptFitsContextWindow(PROMPT_TOKENS, option.contextWindow),
    );
    expect(fittingUncensored).toBe(true);
    const [first] = findLargerContextModels({
      promptTokens: PROMPT_TOKENS,
      current: uncensoredLm,
      user: guest,
      availability: allProviders,
    });
    expect(first?.content).toBe(ContentLevel.UNCENSORED);
  });

  it("names nothing when no configured provider serves a larger model", () => {
    expect(
      findLargerContextModels({
        promptTokens: PROMPT_TOKENS,
        current: uncensoredLm,
        user: guest,
        availability: noProviders,
      }),
    ).toEqual([]);
  });
});

describe("buildContextRefusal", () => {
  it("names catalog models and the sizes when a larger model fits", () => {
    const refusal = buildContextRefusal({
      promptTokens: PROMPT_TOKENS,
      reservedOutputTokens: RESERVED_OUTPUT_TOKENS,
      current: uncensoredLm,
      hasAttachments: false,
      user: guest,
      availability: allProviders,
      locale: "en-GLOBAL",
    });
    expect(refusal.causeKey).toBe(CONTEXT_REFUSAL_CAUSES.switchModel);
    expect(refusal.neededTokens).toBe(PROMPT_TOKENS + RESERVED_OUTPUT_TOKENS);
    expect(refusal.suggestedModelIds.length).toBeGreaterThan(0);
    expect(refusal.message).toContain(uncensoredLm.name);
    expect(refusal.message).toContain("64K");
    expect(refusal.message).toContain("not charged");
    for (const id of refusal.suggestedModelIds) {
      const name = chatModelOptionsPool.find(
        (option) => option.id === id,
      )?.name;
      expect(name).toBeDefined();
      expect(refusal.message).toContain(name ?? "");
    }
    expect(refusal.message).not.toContain("{{");
    expect(refusal.message).not.toContain("—");
  });

  it("asks to split the text when no model can read it", () => {
    const refusal = buildContextRefusal({
      promptTokens: 5_211_384,
      reservedOutputTokens: RESERVED_OUTPUT_TOKENS,
      current: uncensoredLm,
      hasAttachments: false,
      user: guest,
      availability: allProviders,
      locale: "de-DE",
    });
    expect(refusal.causeKey).toBe(CONTEXT_REFUSAL_CAUSES.splitText);
    expect(refusal.suggestedModelIds).toEqual([]);
    expect(refusal.largestWindow).toBeGreaterThan(uncensoredLm.contextWindow);
    expect(refusal.message).toContain("Teile den Text");
    expect(refusal.message).not.toContain("{{");
  });

  it("asks to remove the attachment when the oversized turn carries one", () => {
    const refusal = buildContextRefusal({
      promptTokens: 5_211_384,
      reservedOutputTokens: RESERVED_OUTPUT_TOKENS,
      current: uncensoredLm,
      hasAttachments: true,
      user: guest,
      availability: allProviders,
      locale: "pl-PL",
    });
    expect(refusal.causeKey).toBe(CONTEXT_REFUSAL_CAUSES.removeAttachment);
    expect(refusal.message).toContain("załącznik");
  });
});

describe("contextRefusalLogEntry", () => {
  it("counts a refusal that names models which fit as an outcome", () => {
    const entry = contextRefusalLogEntry({
      suggestedModelIds: [ChatModelId.GLM_5_3_FLASH_UNCENSORED],
    });
    expect(entry).toEqual({
      level: "info",
      message: OperationalOutcome.CONTEXT_WINDOW_REFUSED_WITH_SUGGESTIONS,
    });
    expect(isOperationalOutcome(entry.message)).toBe(true);
  });

  it("keeps a refusal no model can serve as a warning row", () => {
    const entry = contextRefusalLogEntry({ suggestedModelIds: [] });
    expect(entry).toEqual({
      level: "warn",
      message: CONTEXT_REFUSAL_NO_FIT_REPORT,
    });
    expect(isOperationalOutcome(entry.message)).toBe(false);
  });
});
