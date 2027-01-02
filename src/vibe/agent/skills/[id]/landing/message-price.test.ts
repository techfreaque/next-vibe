import { describe, expect, test } from "bun:test";
import {
  ChatModelId,
  getChatModelById,
  getOwnerChatPriceRoute,
} from "next-vibe/agent/ai-stream/models";
import type { AgentEnvAvailability } from "next-vibe/agent/availability/env-availability";
import {
  calculateCreditCost,
  getEstimatedImageOutputTokens,
  ownerSubscriptionName,
} from "next-vibe/agent/models/models";
import { answerPrice } from "next-vibe/agent/models/pricing/answer-price";
import { formatAnswerCredits } from "next-vibe/agent/models/pricing/price-label";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { getSkillMessagePrice } from "./message-price";

describe("skill message price", () => {
  test("UncensoredLM shows the marked-up fixed charge used by billing", () => {
    const model = getChatModelById(ChatModelId.UNCENSORED_LM_V1_2);
    expect(model).not.toBeNull();
    if (!model) {
      return;
    }

    const credits = calculateCreditCost(model, 0, 0);
    expect(getSkillMessagePrice(model, "en-US", null)).toEqual({
      modelId: model.id,
      credits,
      creditLabel: formatAnswerCredits(credits, "en-US"),
      basis: null,
    });
    expect(getSkillMessagePrice(model, "de-DE", null).creditLabel).toBe(
      formatAnswerCredits(credits, "de-DE"),
    );
  });

  test.each([ChatModelId.KIMI_K3, ChatModelId.GPT_6_1_TERRA])(
    "%s costs what the model page says for a usual answer",
    (id) => {
      const model = getChatModelById(id);
      expect(model).not.toBeNull();
      if (!model) {
        return;
      }

      const price = getSkillMessagePrice(model, "en-US", null);
      expect(price.credits).toBe(answerPrice(model, null));
      expect(price.basis).toEqual({ includesImage: false });
    },
  );

  test("image-output chat estimates include a generated image at the image rate", () => {
    const model = getChatModelById(ChatModelId.GEMINI_NANO_BANANA_2_1);
    expect(model).not.toBeNull();
    if (!model) {
      return;
    }

    const price = getSkillMessagePrice(model, "en-US", null);
    const imageTokens = getEstimatedImageOutputTokens(model);
    expect(price.credits).toBeGreaterThan(
      calculateCreditCost(model, 0, imageTokens, 0, 0, imageTokens),
    );
    expect(price.basis?.includesImage).toBe(true);
  });
});

describe("owner subscription price", () => {
  const availability: AgentEnvAvailability = {
    openRouter: true,
    claudeCode: true,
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
  const owner: JwtPayloadType = {
    isPublic: false,
    id: "00000000-0000-4000-8000-000000000002",
    leadId: "00000000-0000-4000-8000-000000000003",
    roles: [UserPermissionRole.CUSTOMER, UserPermissionRole.ADMIN],
  };
  const guest: JwtPayloadType = {
    isPublic: true,
    leadId: "00000000-0000-4000-8000-000000000001",
    roles: [UserPermissionRole.PUBLIC],
  };

  test("the owner's Claude Code route shows the subscription, no credits", () => {
    const route = getOwnerChatPriceRoute(
      ChatModelId.CLAUDE_OPUS_5_5,
      owner,
      availability,
    );
    expect(route).toBeDefined();
    if (!route) {
      return;
    }
    const subscription = ownerSubscriptionName(route);
    expect(subscription).toBe("Claude");
    expect(getSkillMessagePrice(route, "en-US", null, subscription)).toEqual({
      modelId: route.id,
      credits: 0,
      creditLabel: "",
      basis: null,
      ownerSubscription: "Claude",
    });
  });

  test("other viewers keep the listed price without an owner field", () => {
    expect(
      getOwnerChatPriceRoute(ChatModelId.CLAUDE_OPUS_5_5, guest, availability),
    ).toBeUndefined();
    const model = getChatModelById(ChatModelId.CLAUDE_OPUS_5_5);
    expect(model).not.toBeNull();
    if (!model) {
      return;
    }
    const price = getSkillMessagePrice(model, "en-US", null);
    expect(Object.hasOwn(price, "ownerSubscription")).toBe(false);
    expect(price.credits).toBeGreaterThan(0);
  });
});
