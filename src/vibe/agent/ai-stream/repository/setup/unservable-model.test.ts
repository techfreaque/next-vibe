/**
 * Image-output chat models (Nano Banana, Nano Banana Pro, Nano Banana 2.1,
 * GPT-5 Image, GPT-5 Image Mini, GPT-5.4 Image 2) have only the UNBOTTLED
 * route since their OpenRouter routes were removed (2026-12-15). On an
 * instance without an unbottled inference connection they cannot be served:
 * a stored pick resolves to its successor only when that successor serves,
 * otherwise the turn is refused with the picked model's name. Never a silent
 * swap, never a request to a provider that cannot run the model.
 */

import { describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { DefaultFolderId } from "../../../../core/execution-context";
import { ChatMessageRole } from "../../../chat/enum";
import type { AgentEnvAvailability } from "../../../env-availability";
import { ModelSelectionType } from "../../../skills/enum";
import {
  ChatModelId,
  chatModelDefinitions,
  filterChatModels,
  isChatModelServable,
  resolveChatModelForUser,
} from "../../models";
import type { AiStreamPostRequestOutput } from "../../stream/definition";
import { scopedTranslation } from "../../stream/i18n";
import { runModelCreditPhase } from "./model-credit-phase";

const logger = createEndpointLogger(false, defaultLocale);
const { t: aiStreamT } = scopedTranslation.scopedT(defaultLocale);

/** Production-like: every key set, no unbottled inference connection. */
const prodLike: AgentEnvAvailability = {
  openRouter: true,
  claudeCode: false,
  voice: true,
  braveSearch: false,
  mojeekSearch: false,
  yepSearch: false,
  kagiSearch: false,
  anySearch: false,
  uncensoredAI: true,
  freedomGPT: false,
  gabAI: true,
  veniceAI: true,
  nanoGPT: true,
  openUncensored: true,
  aimlApi: true,
  scrappey: false,
  openAiImages: true,
  openAiStt: true,
  replicate: true,
  falAi: true,
  modelsLab: true,
  edenAiStt: false,
  deepgram: false,
  openAiTts: true,
  edenAiTts: false,
  elevenlabs: false,
  unbottledSystem: false,
  unbottledForce: false,
};
const connected: AgentEnvAvailability = { ...prodLike, unbottledSystem: true };

const customer: JwtPayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-0000000000c1",
  leadId: "00000000-0000-4000-8000-0000000000c2",
  roles: [UserPermissionRole.CUSTOMER],
};

const IMAGE_CHAT_MODELS = [
  ChatModelId.GEMINI_3_1_FLASH_IMAGE_PREVIEW,
  ChatModelId.GEMINI_3_PRO_IMAGE_PREVIEW,
  ChatModelId.GEMINI_NANO_BANANA_2_1,
  ChatModelId.GPT_5_IMAGE,
  ChatModelId.GPT_5_IMAGE_MINI,
  ChatModelId.GPT_5_4_IMAGE_2,
] as const;

function request(model: ChatModelId): AiStreamPostRequestOutput {
  return {
    operation: "send",
    rootFolderId: DefaultFolderId.PRIVATE,
    subFolderId: null,
    threadId: crypto.randomUUID(),
    userMessageId: crypto.randomUUID(),
    parentMessageId: null,
    content: "draw a cat",
    role: ChatMessageRole.USER,
    model,
    skill: "thea",
    favoriteConfig: null,
    toolConfirmations: null,
    messageHistory: [],
    voiceMode: { enabled: false },
    audioInput: { file: null },
    resumeToken: null,
    timezone: "UTC",
    attachments: null,
    executionContext: { mode: "local" },
  };
}

describe("image-output chat models without an unbottled connection", () => {
  it("are not servable, and become servable once connected", () => {
    for (const id of IMAGE_CHAT_MODELS) {
      expect(isChatModelServable(id, customer, prodLike)).toBe(false);
      expect(isChatModelServable(id, customer, connected)).toBe(true);
    }
  });

  it("never show up in the chat picker list", () => {
    const listed = new Set(
      filterChatModels(
        { selectionType: ModelSelectionType.FILTERS },
        customer,
        prodLike,
      ).map((m) => m.id),
    );
    for (const id of IMAGE_CHAT_MODELS) {
      expect(listed.has(id)).toBe(false);
    }
  });

  it("keep the stored id when the successor cannot serve either", () => {
    for (const id of IMAGE_CHAT_MODELS) {
      expect(resolveChatModelForUser(id, customer, prodLike)).toBe(id);
    }
  });

  it("move GPT image picks to their successor once it serves", () => {
    for (const id of [
      ChatModelId.GPT_5_IMAGE,
      ChatModelId.GPT_5_IMAGE_MINI,
      ChatModelId.GPT_5_4_IMAGE_2,
      ChatModelId.GEMINI_3_1_FLASH_IMAGE_PREVIEW,
    ]) {
      expect(resolveChatModelForUser(id, customer, connected)).toBe(
        ChatModelId.GEMINI_NANO_BANANA_2_1,
      );
    }
  });

  it("refuse the turn with the picked model's name before any credit check", async () => {
    for (const id of IMAGE_CHAT_MODELS) {
      const result = await runModelCreditPhase({
        data: request(id),
        user: customer,
        userId: customer.id,
        leadId: customer.leadId,
        ipAddress: undefined,
        isIncognito: false,
        relayReceiver: false,
        locale: defaultLocale,
        logger,
        aiStreamT,
        availability: prodLike,
        onCreditRefusal: () => undefined,
      });
      expect(result.success).toBe(false);
      if (result.success) {
        continue;
      }
      expect(result.errorType).toBe(ErrorResponseTypes.BAD_REQUEST);
      expect(result.message).toBe(
        aiStreamT("route.errors.modelUnavailableHere", {
          model: chatModelDefinitions[id].name,
        }),
      );
    }
  });
});
