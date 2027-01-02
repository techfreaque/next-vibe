/**
 * Image-output chat models (Nano Banana, Nano Banana Pro, Nano Banana 2.1,
 * GPT-5 Image, GPT-5 Image Mini, GPT-5.4 Image 2) have only the UNBOTTLED
 * route since their OpenRouter routes were removed (2026-12-15). On an
 * instance without an unbottled inference connection they cannot be served:
 * the turn is refused with the picked model's name before any credit check.
 */

import { describe, expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import * as accountAccess from "next-vibe/identity/auth/account-access";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { httpFailureSource } from "next-vibe/logger/security-event";

import { getUserTextChatRoute } from "@/v1/shared/models";

import { DefaultFolderId } from "../../../../core/execution-context";
import { ChatMessageRole } from "../../../chat/enum";
import * as agentEnvironment from "../../../env";
import * as availabilityState from "../../../availability/env-availability";
import { ApiProvider } from "../../../models/models";
import {
  resolveManualPick,
  unservableManualPick,
} from "../../../models/widget/model-lookup";
import { isRouteProviderPaused } from "../../../availability/route-availability";
import { ModelSelectionType } from "../../../skills/enum";
import { buildFavoriteConfig } from "../../../skills/favorites/repository";
import {
  ChatModelId,
  chatModelDefinitions,
  filterChatModels,
  getChatModelForUser,
  isChatModelServable,
  pickedChatModelId,
} from "../../models";
import {
  clearRouteStalls,
  recordProviderAccountHold,
  recordProviderFamilyHold,
  recordProviderModelHold,
} from "../../providers/routing/route-stall-breaker";
import type { AiStreamPostRequestOutput } from "../../stream/definition";
import { scopedTranslation } from "../../stream/i18n";
import { resolveModelSkill } from "../model-choice/modality-resolver";
import { modelDownMessage } from "../model-choice/route-refusal-failover";
import { runModelCreditPhase } from "./model-credit-phase";

const logger = createEndpointLogger(false, defaultLocale);
const { t: aiStreamT } = scopedTranslation.scopedT(defaultLocale);

/** Production-like: every key set, no unbottled inference connection. */
const prodLike: availabilityState.AgentEnvAvailability = {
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
const connected: availabilityState.AgentEnvAvailability = { ...prodLike, unbottledSystem: true };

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

  it("keeps the stored ID even when connected to another instance", () => {
    for (const id of IMAGE_CHAT_MODELS) {
      const selection = {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: id,
      };
      expect(pickedChatModelId(selection)).toBe(id);
      expect(filterChatModels(selection, customer, connected)[0]?.id).toBe(id);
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

it("shares a confirmed supplier account hold across the picker, exact API quote and chat admission", async () => {
  const model = ChatModelId.UNCENSORED_LM_V1_2;
  const primary = getChatModelForUser(model, customer, prodLike);
  const until = Date.now() + 60_000;
  const refusal = {
    status: 402,
    statusText: "Payment Required",
    body: "synthetic supplier refusal",
    contentType: "text/plain",
  };
  recordProviderAccountHold(primary.apiProvider, {
    reason: "insufficient-balance",
    until,
    refusal,
  });
  const providerKey = spyOn(
    agentEnvironment,
    "resolveUncensoredAiApiKey",
  ).mockReturnValue("fixture-provider-key");

  try {
    const snapshot = await availabilityState.getEnvAvailability();
    const paused = { ...prodLike, heldRoutes: snapshot.heldRoutes };
    expect(snapshot.heldRoutes).toEqual([
      {
        apiProvider: ApiProvider.UNCENSORED_AI,
        until,
        code: "insufficient-balance",
      },
    ]);
    expect(isRouteProviderPaused(primary, paused, until)).toBeUndefined();
    expect(resolveManualPick(model, ["llm"], customer, paused)).toBeNull();
    expect(
      unservableManualPick(
        { selectionType: ModelSelectionType.MANUAL, manualModelId: model },
        null,
        ["llm"],
        paused,
      ),
    ).toMatchObject({ model: { id: model }, reason: "providerPaused", until });
    expect(getUserTextChatRoute(model, customer, paused)).toBeUndefined();
    expect(
      getUserTextChatRoute(model, customer, {
        ...paused,
        unbottledSystem: true,
      }),
    ).toMatchObject({
      id: model,
      apiProvider: ApiProvider.UNBOTTLED,
    });

    const result = await runModelCreditPhase({
      data: request(model),
      user: customer,
      userId: customer.id,
      leadId: customer.leadId,
      ipAddress: undefined,
      isIncognito: false,
      relayReceiver: false,
      locale: defaultLocale,
      logger,
      aiStreamT,
      availability: paused,
      onCreditRefusal: () =>
        expect.unreachable("A held model does not reach credit admission"),
    });
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.BAD_REQUEST,
      message: aiStreamT("route.errors.modelUnavailableHere", {
        model: primary.name,
      }),
    });
  } finally {
    providerKey.mockRestore();
    clearRouteStalls();
  }
  const recovered = {
    ...prodLike,
    heldRoutes: (await availabilityState.getEnvAvailability()).heldRoutes,
  };
  expect(getUserTextChatRoute(model, customer, recovered)).toMatchObject({
    id: model,
    apiProvider: ApiProvider.UNCENSORED_AI,
  });
});

it("keeps a model paused until its last applicable provider hold expires", async () => {
  const route = getChatModelForUser(
    ChatModelId.UNCENSORED_LM_V1_2,
    customer,
    prodLike,
  );
  const now = Date.now();
  const refusal = {
    status: 503,
    statusText: "Unavailable",
    body: "synthetic",
    contentType: null,
  };
  recordProviderAccountHold(
    route.apiProvider,
    { reason: "spend-cap", until: now + 60_000, refusal },
    now,
  );
  recordProviderModelHold(
    route.apiProvider,
    route.providerModel,
    { code: "tee_verification_unavailable", holdMs: 120_000, refusal },
    now,
  );
  try {
    const snapshot = await availabilityState.getEnvAvailability();
    expect(isRouteProviderPaused(route, snapshot, now)?.code).toBe(
      "tee_verification_unavailable",
    );
    expect(
      isRouteProviderPaused(
        { ...route, providerModel: "other-model" },
        snapshot,
        now,
      )?.code,
    ).toBe("spend-cap");
    expect(
      isRouteProviderPaused(
        { ...route, apiProvider: ApiProvider.UNBOTTLED },
        snapshot,
        now,
      ),
    ).toBeUndefined();
  } finally {
    clearRouteStalls();
  }
});

it("offers available models when both suppliers refuse a chat model", async () => {
  const model = ChatModelId.GPT_6_LUNA;
  const providerModel = "openai/gpt-6-luna";
  const until = Date.now() + 60_000;
  const refusal = {
    status: 403,
    statusText: "Forbidden",
    body: "synthetic",
    contentType: null,
  };
  recordProviderFamilyHold(ApiProvider.NANO_GPT, providerModel, {
    until,
    familyLabel: "OpenAI",
    refusal,
  });
  recordProviderFamilyHold(ApiProvider.AIMLAPI, providerModel, {
    until,
    familyLabel: "openai",
    modelOnly: true,
    refusal,
  });
  const providerKey = spyOn(
    agentEnvironment,
    "resolveWalletProviderApiKey",
  ).mockReturnValue("fixture-provider-key");

  try {
    const snapshot = await availabilityState.getEnvAvailability();
    const availability = { ...prodLike, heldRoutes: snapshot.heldRoutes };
    const selection = {
      selectionType: ModelSelectionType.MANUAL,
      manualModelId: model,
    };
    expect(filterChatModels(selection, customer, availability)).toEqual([]);
    expect(isChatModelServable(ChatModelId.GPT_6_1_TERRA, customer, availability)).toBe(true);

    const result = await runModelCreditPhase({
      data: request(model),
      user: customer,
      userId: customer.id,
      leadId: customer.leadId,
      ipAddress: undefined,
      isIncognito: false,
      relayReceiver: false,
      locale: defaultLocale,
      logger,
      aiStreamT,
      availability,
      onCreditRefusal: () =>
        expect.unreachable("A held model does not reach credit admission"),
    });
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      message: expect.stringMatching(/GPT-6 Luna.*Available now: /),
    });
  } finally {
    providerKey.mockRestore();
    clearRouteStalls();
  }
});

it("reports a held model as a temporary supplier failure before admitting a turn", async () => {
  const model = ChatModelId.QWEN_3_8_27B_UNCENSORED_TEE;
  const route = getChatModelForUser(model, customer, prodLike);
  const { hold } = recordProviderModelHold(
    route.apiProvider,
    route.providerModel,
    {
      code: "tee_verification_unavailable",
      holdMs: 30_000,
      refusal: {
        status: 503,
        statusText: "Unavailable",
        body: "synthetic",
        contentType: null,
      },
    },
  );
  const providerKey = spyOn(
    agentEnvironment,
    "resolveWalletProviderApiKey",
  ).mockReturnValue("fixture-provider-key");
  try {
    const snapshot = await availabilityState.getEnvAvailability();
    const result = await runModelCreditPhase({
      data: request(model),
      user: customer,
      userId: customer.id,
      leadId: customer.leadId,
      ipAddress: undefined,
      isIncognito: false,
      relayReceiver: false,
      locale: defaultLocale,
      logger,
      aiStreamT,
      availability: { ...prodLike, heldRoutes: snapshot.heldRoutes },
      onCreditRefusal: () =>
        expect.unreachable("A held model does not reach credit admission"),
    });
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      message: modelDownMessage(aiStreamT, hold, model),
    });
    expect(httpFailureSource(result)).toMatchObject({
      denialCode: "chat-provider-model-held",
      evidence: {
        provider: route.apiProvider,
        code: hold.code,
        until: hold.until,
      },
    });
  } finally {
    providerKey.mockRestore();
    clearRouteStalls();
  }
});

it("resolves a preloaded setup through its skill variant and refuses its retired override", async () => {
  const favoriteConfig = buildFavoriteConfig({
    id: "hermes-hacker-test",
    skillId: "hermes",
    variantId: "hacker",
  });
  const source = {
    model: undefined,
    skill: undefined,
    favoriteId: undefined,
    user: customer,
    locale: defaultLocale,
    logger,
    t: aiStreamT,
  };
  const access = spyOn(
    accountAccess,
    "isAgentAccessSuspended",
  ).mockResolvedValue(false);
  // The notice depends on what runs here, never on the keys of this machine.
  const instance = spyOn(
    availabilityState,
    "getEnvAvailability",
  ).mockResolvedValue(prodLike);
  try {
    expect(
      await resolveModelSkill({ ...source, favoriteConfig }),
    ).toMatchObject({
      success: true,
      data: { model: ChatModelId.GLM_5_3_UNCENSORED },
    });
    const retired = ChatModelId.GLM_5_TURBO;
    const overridden = {
      ...source,
      favoriteConfig: {
        ...favoriteConfig,
        modelSelection: {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: retired,
        },
      },
    };
    expect(await resolveModelSkill(overridden)).toMatchObject({
      success: false,
      message: aiStreamT("modelRetiredNotice", {
        model: chatModelDefinitions[retired].name,
        successor: chatModelDefinitions[ChatModelId.GLM_5_3].name,
      }),
    });
    // A replacement that cannot run here is not named.
    instance.mockResolvedValue({ ...prodLike, unbottledForce: true });
    expect(await resolveModelSkill(overridden)).toMatchObject({
      success: false,
      message: aiStreamT("errors.modelRetired", {
        model: chatModelDefinitions[retired].name,
      }),
    });
  } finally {
    instance.mockRestore();
    access.mockRestore();
  }
});

it("names the replacement when a send asks for a retired model", async () => {
  const id = ChatModelId.HY_4_1_FLASH_UNCENSORED;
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
  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
    message: aiStreamT("modelRetiredNotice", {
      model: chatModelDefinitions[id].name,
      successor:
        chatModelDefinitions[ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED]
          .name,
    }),
  });
  expect(!result.success && httpFailureSource(result)?.denialCode).toBe(
    "chat-model-retired",
  );
});
