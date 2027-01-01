/**
 * Legacy → successor resolution.
 *
 * Catalog tests for exact saved selections, retirement and public successors.
 */

import { readFileSync } from "node:fs";

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type {
  JwtPayloadType,
  JwtPrivatePayloadType,
} from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { describe, expect, it, vi } from "vitest";

import { DEFAULT_SKILLS } from "@/generated/skills";

import { generateMediaGenInlineEnumContent } from "../../ai-stream/model-enums-generator/media-gen-enum-generator";
import {
  chatModelDefinitions,
  ChatModelId,
  ChatModelIdOptions,
  chatModelOptions,
  chatModelSelectionSchema,
  chatModelSuccessors,
  filterChatModels,
  getBestChatModel,
  getChatModelById,
  getChatModelForUser,
  getChatModelSuccessorSuggestion,
  isLegacyChatModel,
  isRetiredChatModel,
  pickedChatModelId,
  resolveChatModelSuccessor,
} from "../../ai-stream/models";
import {
  AudioVisionModelId,
  audioVisionModelSelectionSchema,
  getBestImageVisionModel,
  getBestVideoVisionModel,
  ImageVisionModelId,
  imageVisionModelSelectionSchema,
  videoVisionModelSelectionSchema,
} from "../../ai-stream/vision-models";
import { VideoVisionModelId } from "../../ai-stream/vision-models.generated";
import type { AgentEnvAvailability } from "../../availability/env-availability";
import * as providers from "../../availability/env-availability";
import {
  ImageGenModelId,
  imageGenModelSelectionSchema,
} from "../../media/image-generation/models";
import {
  MusicGenModelId,
  musicGenModelSelectionSchema,
} from "../../media/music-generation/models";
import {
  SttModelId,
  sttModelSelectionSchema,
} from "../../media/speech-to-text/models";
import {
  TtsModelId,
  voiceModelSelectionSchema,
} from "../../media/text-to-speech/models";
import {
  VideoGenModelId,
  videoGenModelSelectionSchema,
} from "../../media/video-generation/models";
import { IntelligenceLevel, ModelSelectionType } from "../../skills/enum";
import { getBestChatModelForFavorite } from "../../skills/favorites/[id]/definition";
import { ModelUtility } from "../enum";
import { ModelsListRepository } from "../list/repository";
import { ApiProvider } from "../models";

const LEAD_ID = "00000000-0000-4000-8000-000000000001";

const publicUser: JwtPayloadType = {
  isPublic: true,
  leadId: LEAD_ID,
  roles: [UserPermissionRole.PUBLIC],
};

const adminUser: JwtPrivatePayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-000000000002",
  leadId: LEAD_ID,
  roles: [UserPermissionRole.ADMIN],
};

const noProviders: AgentEnvAvailability = {
  openRouter: false,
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
  veniceAI: false,
  nanoGPT: false,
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

// OpenRouter carries no first-party OpenAI/Anthropic/Google routes (account
// level 403 ToS since 2026-12-08); NanoGPT serves those models.
const openRouterAndNano: AgentEnvAvailability = {
  ...noProviders,
  openRouter: true,
  nanoGPT: true,
};

const allChatIds = Object.values(ChatModelId);

const retiredModelsFromCatalog = [
  ChatModelId.GPT_5,
  ChatModelId.GTP_5_PRO,
  ChatModelId.GPT_5_NANO,
  ChatModelId.KIMI_K2,
  ChatModelId.KIMI_K2_THINKING,
  ChatModelId.HERMES_4_405B,
  ChatModelId.LING_3_2_FLASH_UNCENSORED,
  ChatModelId.GLM_4_5V,
  ChatModelId.MIMO_V2_PRO,
  ChatModelId.MIMO_V2_5_PRO,
  ChatModelId.MIMO_V2_5,
  ChatModelId.GLM_5_TURBO,
  ChatModelId.QWEN_2_5_7B,
  ChatModelId.DEEPSEEK_R1_DISTILL,
  ChatModelId.SUPERGEMMA_4_26B,
  ChatModelId.DRUMMER_ARTEMIS_31B,
];

describe("chat model successor map", () => {
  it.each(retiredModelsFromCatalog)(
    "keeps %s readable and retains a public redirect target",
    (retired) => {
      const selection = {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: retired,
      };
      expect(isRetiredChatModel(retired)).toBe(true);
      expect(isLegacyChatModel(retired)).toBe(true);
      expect(getChatModelById(retired).id).toBe(retired);
      expect(pickedChatModelId(selection)).toBe(retired);
      expect(
        filterChatModels(selection, publicUser, openRouterAndNano),
      ).toEqual([]);
      expect(chatModelOptions.some((option) => option.id === retired)).toBe(
        false,
      );
      expect(
        ChatModelIdOptions.some((option) => option.value === retired),
      ).toBe(false);
      expect(resolveChatModelSuccessor(retired)).not.toBe(retired);
    },
  );

  it("offers a callable successor as a suggestion", () => {
    expect(
      getChatModelSuccessorSuggestion(
        ChatModelId.GLM_5_TURBO,
        publicUser,
        openRouterAndNano,
      )?.id,
    ).toBe(ChatModelId.GLM_5_3);
  });

  it("maps only legacy models, and only to current models", () => {
    for (const legacyId of allChatIds) {
      const successor = chatModelSuccessors[legacyId];
      if (!successor) {
        continue;
      }
      expect(isLegacyChatModel(legacyId), `${legacyId} must be LEGACY`).toBe(
        true,
      );
      const finalId = resolveChatModelSuccessor(legacyId);
      expect(finalId).not.toBe(legacyId);
      expect(
        isLegacyChatModel(finalId),
        `${legacyId} → ${finalId} must be current`,
      ).toBe(false);
      expect(chatModelDefinitions[finalId]).toBeDefined();
    }
  });

  it("every legacy model has a successor", () => {
    // Hidden from browsing since Venice delisted it, but Venice still serves
    // it: saved selections keep it until calls fail (see its catalog note).
    const stillServed: ReadonlySet<ChatModelId> = new Set([
      ChatModelId.GEMMA_4_UNCENSORED,
    ]);
    for (const id of allChatIds) {
      if (isLegacyChatModel(id) && !stillServed.has(id)) {
        expect(
          chatModelSuccessors[id],
          `${id} is LEGACY without successor`,
        ).toBeDefined();
      }
    }
  });

  it("leaves current models and successor-less legacy models unchanged", () => {
    expect(resolveChatModelSuccessor(ChatModelId.CLAUDE_OPUS_5_6)).toBe(
      ChatModelId.CLAUDE_OPUS_5_6,
    );
    expect(resolveChatModelSuccessor(ChatModelId.DEEPSEEK_V4_PRO)).toBe(
      ChatModelId.DEEPSEEK_V4_PRO,
    );
    expect(isLegacyChatModel(ChatModelId.DEEPSEEK_V4_PRO)).toBe(false);
  });

  it("resolves superseded flagships to the new generation", () => {
    expect(resolveChatModelSuccessor(ChatModelId.CLAUDE_OPUS_4_7)).toBe(
      ChatModelId.CLAUDE_OPUS_5_6,
    );
    expect(resolveChatModelSuccessor(ChatModelId.CLAUDE_OPUS_5_5)).toBe(
      ChatModelId.CLAUDE_OPUS_5_6,
    );
    expect(resolveChatModelSuccessor(ChatModelId.CLAUDE_HAIKU_4_5)).toBe(
      ChatModelId.CLAUDE_HAIKU_5_5,
    );
    expect(resolveChatModelSuccessor(ChatModelId.GPT_5_6_TERRA)).toBe(
      ChatModelId.GPT_6_1_TERRA,
    );
    expect(
      resolveChatModelSuccessor(
        ChatModelId.GEMINI_3_1_PRO_PREVIEW_CUSTOM_TOOLS,
      ),
    ).toBe(ChatModelId.GEMINI_4_ARGON);
    expect(resolveChatModelSuccessor(ChatModelId.GROK_4_6)).toBe(
      ChatModelId.GROK_4_7,
    );
  });
});

describe("MANUAL selections with a legacy model id", () => {
  it("a favorite preserves a working legacy pick and its price", () => {
    const best = getBestChatModelForFavorite(
      {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.CLAUDE_SONNET_5,
      },
      undefined,
      publicUser,
      openRouterAndNano,
    );
    expect(best).toEqual(
      getChatModelForUser(
        ChatModelId.CLAUDE_SONNET_5,
        publicUser,
        openRouterAndNano,
      ),
    );
  });

  it("a skill variant preserves its working legacy pick", () => {
    const best = getBestChatModelForFavorite(
      null,
      {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.KIMI_K2_6,
      },
      publicUser,
      openRouterAndNano,
    );
    expect(best?.id).toBe(ChatModelId.KIMI_K2_6);
  });

  it("keeps a legacy pick even when only its successor has a route", () => {
    const claudeCodeOnly: AgentEnvAvailability = {
      ...noProviders,
      claudeCode: true,
    };
    const selection = {
      selectionType: ModelSelectionType.MANUAL,
      manualModelId: ChatModelId.CLAUDE_SONNET_4_6,
    };
    expect(pickedChatModelId(selection)).toBe(ChatModelId.CLAUDE_SONNET_4_6);
    expect(getBestChatModel(selection, adminUser, claudeCodeOnly)).toBeNull();
    expect(
      getChatModelSuccessorSuggestion(
        ChatModelId.CLAUDE_SONNET_4_6,
        adminUser,
        claudeCodeOnly,
      )?.id,
    ).toBe(ChatModelId.CLAUDE_SONNET_5_6);
  });

  it("keeps a working legacy vision bridge pick", () => {
    const best = getBestVideoVisionModel(
      {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: VideoVisionModelId.GEMINI_3_7_FLASH,
      },
      publicUser,
      openRouterAndNano,
    );
    expect(best?.id).toBe(VideoVisionModelId.GEMINI_3_7_FLASH);
  });
});

describe("automatic picks never land on legacy models", () => {
  it("FILTERS selections exclude legacy models while current ones qualify", () => {
    const models = filterChatModels(
      {
        selectionType: ModelSelectionType.FILTERS,
        intelligenceRange: {
          min: IntelligenceLevel.BRILLIANT,
          max: IntelligenceLevel.BRILLIANT,
        },
      },
      publicUser,
      openRouterAndNano,
    );
    expect(models.length).toBeGreaterThan(0);
    expect(
      models.filter((m) => m.utilities.includes(ModelUtility.LEGACY)),
    ).toEqual([]);
  });

  it("default skills and variants pin no superseded model", () => {
    for (const skill of DEFAULT_SKILLS) {
      for (const variant of skill.variants) {
        const sel = variant.modelSelection;
        if (sel?.selectionType !== ModelSelectionType.MANUAL) {
          continue;
        }
        expect(
          chatModelSuccessors[sel.manualModelId],
          `${skill.id}/${variant.id} pins superseded ${sel.manualModelId}`,
        ).toBeUndefined();
      }
    }
  });
});

describe("model browser", () => {
  it("lists new models and hides legacy ones", async () => {
    // The list shows what this server can run, and the release tests have no keys.
    const availability = vi
      .spyOn(providers, "getEnvAvailability")
      .mockResolvedValue({
        ...openRouterAndNano,
        veniceAI: true,
        uncensoredAI: true,
        aimlApi: true,
      });
    const result = await ModelsListRepository.getModels(
      { modelType: "text" },
      publicUser,
      createEndpointLogger(false, defaultLocale),
      defaultLocale,
      Platform.NEXT_PAGE,
    );
    availability.mockRestore();
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    const names = new Set(result.data.models.map((m) => m.name));
    for (const id of [
      ChatModelId.CLAUDE_OPUS_5_6,
      ChatModelId.GPT_6_2_SOL,
      ChatModelId.GPT_6_3_ASTRA,
      ChatModelId.DEEPSEEK_V4_1_FLASH_CSF,
      ChatModelId.GEMINI_4_ARGON,
      ChatModelId.GEMINI_4_CARBON,
      ChatModelId.GEMINI_4_HYDROGEN,
      ChatModelId.MINIMAX_M3_1_FLASH,
      ChatModelId.META_MUSE_EMBER_1_1,
      ChatModelId.GROK_4_7,
      ChatModelId.DEEPSEEK_V4_1_FLASH_1214,
      ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
      ChatModelId.INKLING_2_MINI_ORCA,
      ChatModelId.KIMI_K3_1_PRO_OBLITERATUS,
      ChatModelId.GLM_5_3_UNCENSORED,
      ChatModelId.QWEN_4_MAX,
      ChatModelId.KIMI_K3_1_PRO_UNCENSORED,
      ChatModelId.STEP_5,
      ChatModelId.HEMMINGWAY_1_5,
      ChatModelId.QWEN_3_8_27B_UNCENSORED,
      ChatModelId.GLM_5_4,
      ChatModelId.MINIMAX_M4,
      ChatModelId.AMAZON_ERGO_1,
      ChatModelId.QWEN_4_35B,
      ChatModelId.QWEN_4_35B_UNCENSORED,
      ChatModelId.AMAZON_ERGO_1_UNCENSORED,
      ChatModelId.GLM_5_4_UNCENSORED,
    ]) {
      expect(names.has(chatModelDefinitions[id].name), id).toBe(true);
    }
    for (const id of [
      ChatModelId.CLAUDE_OPUS_5,
      ChatModelId.GPT_5_6_SOL,
      ChatModelId.GPT_6_1_SOL,
      ChatModelId.GPT_6_ASTRA,
      ChatModelId.GROK_4_6,
      ChatModelId.GROK_4_FAST,
      ChatModelId.MINIMAX_M3,
      ChatModelId.QWEN_3_8_MAX,
      ChatModelId.SUPERGEMMA_4_26B,
    ]) {
      expect(names.has(chatModelDefinitions[id].name), id).toBe(false);
    }
  });
});

describe("per-user provider resolution", () => {
  const customerUser: JwtPrivatePayloadType = {
    isPublic: false,
    id: "00000000-0000-4000-8000-000000000003",
    leadId: LEAD_ID,
    roles: [UserPermissionRole.CUSTOMER],
  };
  const openRouterAndClaudeCode: AgentEnvAvailability = {
    ...openRouterAndNano,
    claudeCode: true,
  };

  it("never makes an admin-only provider the primary option when a public one exists", () => {
    // Regression: Claude Code is priced like OpenRouter for the Claude 5.x
    // models, so a price-only sort made it the primary option and every
    // non-admin Sonnet request was rejected as FORBIDDEN.
    for (const id of allChatIds) {
      const hasPublicProvider = chatModelDefinitions[id].providers.some(
        (provider) => provider.adminOnly !== true,
      );
      if (hasPublicProvider) {
        expect(getChatModelById(id).adminOnly, id).not.toBe(true);
      }
    }
  });

  it("serves Sonnet 5.6 to non-admins through NanoGPT", () => {
    for (const user of [customerUser, publicUser]) {
      const option = getChatModelForUser(
        ChatModelId.CLAUDE_SONNET_5_6,
        user,
        openRouterAndClaudeCode,
      );
      expect(option.apiProvider).toBe(ApiProvider.NANO_GPT);
      expect(option.adminOnly).not.toBe(true);
    }
  });

  it("gives admins Claude Code only when it is enabled on the instance", () => {
    expect(
      getChatModelForUser(
        ChatModelId.CLAUDE_SONNET_5_6,
        adminUser,
        openRouterAndClaudeCode,
      ).apiProvider,
    ).toBe(ApiProvider.CLAUDE_CODE);
    expect(
      getChatModelForUser(
        ChatModelId.CLAUDE_SONNET_5_6,
        adminUser,
        openRouterAndNano,
      ).apiProvider,
    ).toBe(ApiProvider.NANO_GPT);
  });
});

describe("published model selection IDs", () => {
  const roles = [
    { role: "Chat", ids: ChatModelId, schema: chatModelSelectionSchema },
    {
      role: "ImageVision",
      ids: ImageVisionModelId,
      schema: imageVisionModelSelectionSchema,
    },
    {
      role: "VideoVision",
      ids: VideoVisionModelId,
      schema: videoVisionModelSelectionSchema,
    },
    {
      role: "AudioVision",
      ids: AudioVisionModelId,
      schema: audioVisionModelSelectionSchema,
    },
    {
      role: "ImageGen",
      ids: ImageGenModelId,
      schema: imageGenModelSelectionSchema,
    },
    {
      role: "VideoGen",
      ids: VideoGenModelId,
      schema: videoGenModelSelectionSchema,
    },
    {
      role: "MusicGen",
      ids: MusicGenModelId,
      schema: musicGenModelSelectionSchema,
    },
    { role: "Stt", ids: SttModelId, schema: sttModelSelectionSchema },
    { role: "Tts", ids: TtsModelId, schema: voiceModelSelectionSchema },
  ];

  it("keeps every previously published ID in its saved selection schema", () => {
    // Keep retired IDs in the catalog with retirement metadata and no callable
    // routes. This independent list catches deleting them from the enum too.
    const baseline = readFileSync(
      new URL("./published-model-ids.txt", import.meta.url),
      "utf8",
    ).trim();
    for (const { role, ids, schema } of roles) {
      const match = baseline.match(
        new RegExp(String.raw`^\[${role}\]\n([^\[]+)`, "m"),
      );
      expect(match?.[1], role).toBeTruthy();
      const publishedIds = new Set(match?.[1]?.trim().split(/\s+/));
      for (const id of Object.values(ids)) {
        expect(
          publishedIds.has(id),
          `Add ${role}: ${id} to published-model-ids.txt`,
        ).toBe(true);
      }
      for (const id of publishedIds) {
        const picked = {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: id,
        };
        expect(schema.safeParse(picked).data, `${role}: ${id}`).toEqual(picked);
      }
    }
  });

  it("keeps a published image-generation ID when its chat model retires", () => {
    const source = readFileSync(
      new URL("../../media/image-generation/models.ts", import.meta.url),
      "utf8",
    );
    const id = ChatModelId.GEMINI_3_PRO_IMAGE_PREVIEW;
    const updated = generateMediaGenInlineEnumContent(
      source,
      "image",
      {
        ...chatModelDefinitions,
        [id]: {
          ...chatModelDefinitions[id],
          enabled: false,
          outputs: ["text"],
        },
      },
      Object.entries(ChatModelId),
    );
    expect(updated).toContain(`  GEMINI_3_PRO_IMAGE_PREVIEW = "${id}",`);
  });

  it.each([
    ChatModelId.GLM_5_4_UNCENSORED_PROMO,
    ChatModelId.DEEPSEEK_V4_1_FLASH_CORALBRICKS,
    ChatModelId.VENICE_UNCENSORED_ROLEPLAY,
  ])("preserves %s without offering it as an image bridge", (id) => {
    const picked = {
      selectionType: ModelSelectionType.MANUAL,
      manualModelId: id,
    } as const;
    const parsed = imageVisionModelSelectionSchema.safeParse(picked);
    expect(parsed.data).toEqual(picked);
    expect(
      getBestImageVisionModel(
        parsed.data ?? picked,
        publicUser,
        openRouterAndNano,
      ),
    ).toBeNull();
  });
});
