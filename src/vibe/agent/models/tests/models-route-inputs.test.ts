/**
 * Per-route input modalities.
 *
 * Prod 2026-11-30: the default vision bridge (DeepSeek V4.1 Flash
 * Uncensored) ran on its OpenUncensored route, which drops image parts. The
 * describe_image tool got the stored file as bytes, the route never passed it
 * on, and the model answered from the prompt alone. A route that cannot take
 * images declares `inputs: ["text"]`: chat turns on it gap-fill, and the
 * vision bridge never picks it. Pure catalogue tests, no network.
 */

import type { FilePart } from "ai";
import { describe, expect, it, spyOn } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";

import { ChatMessageRole } from "../../chat/enum";
import { createMessagesEmitter } from "../../chat/threads/[threadId]/messages/emitter";
import * as agentAvailability from "../../availability/env-availability";
import type { AgentEnvAvailability } from "../../availability/env-availability";
import { ApiProvider } from "../models";
import { ModelSelectionType } from "../../skills/enum";
import {
  getDefaultImageVisionModel,
  DEFAULT_VIDEO_VISION_MODEL_SELECTION,
} from "../../ai-stream/constants";
import {
  chatModelDefinitions,
  ChatModelId,
  chatModelOptionsPool,
  getChatModelForUser,
} from "../../ai-stream/models";
import { supportsAttachmentNatively } from "../../ai-stream/repository/context/attachments";
import { attachmentPartOptions } from "../../ai-stream/repository/context/bridged-attachment";
import { buildCurrentUserChatMessage } from "../../ai-stream/repository/context/history";
import { MessageDbWriter } from "../../ai-stream/repository/messages/message-db-writer";
import { BridgeCall } from "../../ai-stream/repository/attachments/bridge-call";
import { GapFillExecutor } from "../../ai-stream/repository/attachments/gap-fill-executor";
import {
  getBestImageVisionModel,
  getBestVideoVisionModel,
  ImageVisionModelId,
  imageVisionModelOptions,
  VideoVisionModelId,
  videoVisionModelOptions,
  videoVisionModelSelectionSchema,
} from "../../ai-stream/vision-models";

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

const allUncensoredRoutes: AgentEnvAvailability = {
  ...directOnly,
  openUncensored: true,
};

/** Only the text-only route: with others available the cheapest one wins. */
const textOnlyRoute: AgentEnvAvailability = {
  ...directOnly,
  veniceAI: false,
  nanoGPT: false,
  openUncensored: true,
};

const TEXT_ONLY_ROUTES = new Set<ApiProvider>([ApiProvider.OPENUNCENSORED]);

const png = { mimeType: "image/png" };

describe("route-level input modalities", () => {
  const modelId = ChatModelId.VENICE_DEEPSEEK_V4_1_FLASH_UNCENSORED;

  it("keeps the model-level inputs on routes without an override", () => {
    const routes = chatModelOptionsPool.filter((o) => o.id === modelId);
    expect(routes.length).toBeGreaterThan(2);
    for (const option of routes) {
      const expected = TEXT_ONLY_ROUTES.has(option.apiProvider)
        ? ["text"]
        : chatModelDefinitions[modelId].inputs;
      expect(`${option.apiProvider} ${option.inputs.join(",")}`).toBe(
        `${option.apiProvider} ${expected.join(",")}`,
      );
    }
  });

  it("a chat turn on a text-only route bridges images instead of sending them raw", () => {
    const picked = getChatModelForUser(
      modelId,
      publicUser,
      textOnlyRoute,
    );
    expect(TEXT_ONLY_ROUTES.has(picked.apiProvider)).toBe(true);
    expect(supportsAttachmentNatively(png, picked)).toBe(false);
  });

  it("the vision bridge pool never holds an image-dropping route", () => {
    for (const option of imageVisionModelOptions) {
      expect(
        TEXT_ONLY_ROUTES.has(option.apiProvider) &&
          String(option.id) === String(modelId),
      ).toBe(false);
      expect(option.inputs).toContain("image");
    }
  });

  it("the default vision bridge prefers the uncensored 1214 release", () => {
    const vision = getDefaultImageVisionModel(publicUser, allUncensoredRoutes);
    expect(vision?.id).toBe(ImageVisionModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED);
    expect(vision?.inputs).toContain("image");
  });

  it("keeps an explicit Venice vision pick when the 1214 default is available", () => {
    const vision = getBestImageVisionModel(
      {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ImageVisionModelId.VENICE_DEEPSEEK_V4_1_FLASH_UNCENSORED,
      },
      publicUser,
      allUncensoredRoutes,
    );
    expect(vision?.id).toBe(
      ImageVisionModelId.VENICE_DEEPSEEK_V4_1_FLASH_UNCENSORED,
    );
  });

  it("the default vision bridge keeps an image route on Venice-only instances", () => {
    const vision = getDefaultImageVisionModel(publicUser, {
      ...directOnly,
      nanoGPT: false,
      openRouter: false,
    });
    expect(vision?.id).toBe(ImageVisionModelId.VENICE_DEEPSEEK_V4_1_FLASH_UNCENSORED);
    expect(vision?.apiProvider).toBe(ApiProvider.VENICE_AI);
    expect(vision?.inputs).toContain("image");
  });
});

describe("GLM 5.3 Flash Uncensored on OpenUncensored", () => {
  // Prod 2026-12-03: as the describe-image fallback this route answered 4 of 4
  // times without the image ("the image data wasn't included").
  const modelId = ChatModelId.GLM_5_3_FLASH_UNCENSORED;

  it("is text-only and stays out of the vision bridge pool", () => {
    const route = chatModelOptionsPool.find(
      (o) => o.id === modelId && o.apiProvider === ApiProvider.OPENUNCENSORED,
    );
    expect(route?.inputs).toEqual(["text"]);
    expect(
      imageVisionModelOptions.some(
        (option) =>
          String(option.id) === String(modelId) &&
          option.apiProvider === ApiProvider.OPENUNCENSORED,
      ),
    ).toBe(false);
    expect(
      imageVisionModelOptions.some(
        (option) => String(option.id) === String(modelId),
      ),
    ).toBe(true);
  });
});

describe("Gab Arya video attachments", () => {
  const availability = { ...directOnly, gabAI: true };

  it("uses the video bridge before the Gab Chat adapter sees an MP4", async () => {
    const modelId = ChatModelId.GAB_AI_ARYA;
    const activeModel = getChatModelForUser(modelId, publicUser, availability);
    expect(activeModel.apiProvider).toBe(ApiProvider.GAB_AI);
    const routes = chatModelOptionsPool.filter(
      (option) => option.id === modelId,
    );
    expect(routes.map((option) => option.apiProvider)).toContain(
      ApiProvider.UNBOTTLED,
    );
    for (const route of routes) {
      expect(supportsAttachmentNatively(png, route)).toBe(true);
      expect(supportsAttachmentNatively({ mimeType: "video/mp4" }, route)).toBe(
        false,
      );
    }
    expect(
      videoVisionModelOptions.some((option) => String(option.id) === modelId),
    ).toBe(false);

    const logger = createEndpointLogger(false, defaultLocale);
    const toolExecutionContext = rootlessToolExecutionContext();
    const dbWriter = new MessageDbWriter(
      true,
      logger,
      creditsScopedTranslation.scopedT(defaultLocale).t,
      defaultLocale,
      createMessagesEmitter(logger, publicUser, {
        threadId: "00000000-0000-4000-8000-000000000002",
        rootFolderId: DefaultFolderId.PRIVATE,
      }),
      () => undefined,
      toolExecutionContext,
    );
    const loadAvailability = spyOn(
      agentAvailability,
      "getEnvAvailability",
    ).mockResolvedValue(availability);
    const bridge = spyOn(BridgeCall, "bridgeAttachment").mockResolvedValue(
      "A red cube spins on a table.",
    );
    try {
      const attachment = {
        id: "fixture-video",
        url: "https://example.invalid/video.mp4",
        filename: "video.mp4",
        mimeType: "video/mp4",
        size: 1,
      };
      const olderMessage = buildCurrentUserChatMessage({
        id: "older-video",
        threadId: "fixture-thread",
        parentId: null,
        role: ChatMessageRole.USER,
        authorId: null,
        content: "Describe this.",
        metadata: { attachments: [{ ...attachment, id: "older-attachment" }] },
      });
      const attachedMessage = {
        ...olderMessage,
        id: "fixture-message",
        metadata: { attachments: [attachment] },
      };
      const file: FilePart = {
        type: "file",
        mediaType: "video/mp4",
        data: "AA==",
        providerOptions: attachmentPartOptions(attachment.id),
      };
      const messages = await GapFillExecutor.runGapFill({
        messages: [
          {
            role: "user",
            content: [{ type: "text", text: "Describe this." }, file],
          },
        ],
        chatHistory: [olderMessage, attachedMessage],
        activeModel,
        bridgeContext: { skill: null, favorite: null },
        dbWriter,
        abortSignal: new AbortController().signal,
        isIncognito: true,
        logger,
        user: publicUser,
        locale: defaultLocale,
        toolExecutionContext,
      });
      expect(bridge).toHaveBeenCalledTimes(1);
      expect(bridge.mock.calls[0]?.[0].part).toEqual(file);
      expect(bridge.mock.calls[0]?.[0].chatMessageId).toBe(attachedMessage.id);
      expect(messages).toEqual([
        {
          role: "user",
          content: [
            { type: "text", text: "Describe this." },
            {
              type: "text",
              text: "[video attachment - system-injected vision description (you cannot see the raw file)]:\nA red cube spins on a table.",
            },
          ],
        },
      ]);
    } finally {
      bridge.mockRestore();
      loadAvailability.mockRestore();
    }
  });

  it("restores saved Arya video preferences as the default video bridge", () => {
    expect(
      videoVisionModelSelectionSchema.parse({
        ...DEFAULT_VIDEO_VISION_MODEL_SELECTION,
        manualModelId: ChatModelId.GAB_AI_ARYA,
      }),
    ).toEqual(DEFAULT_VIDEO_VISION_MODEL_SELECTION);
  });
});

describe("Gemini 3.5 Flash Lite video route", () => {
  // Prod 2026-12-10: describe_video on the NanoGPT route answered 400 "No
  // available route for this model supports video input." and only the
  // fallback model produced the description. OpenRouter refuses Google
  // models for this account (403 provider ToS, account level), so the default
  // video bridge is Qwen 3.8 Flash (GLM 5.3 Flash's OpenRouter endpoint takes
  // no video) and the OpenRouter route is gone. AI/ML API
  // takes video_url parts for this model (2026-12-15): without its key an
  // explicit pick falls back, with it the pick runs there.
  it("the default video bridge starts on Qwen 3.8 Flash and Gemini 3.5 Flash Lite video needs AI/ML API", () => {
    const defaultVision = getBestVideoVisionModel(
      DEFAULT_VIDEO_VISION_MODEL_SELECTION,
      publicUser,
      directOnly,
    );
    expect(String(defaultVision?.id)).toBe(ChatModelId.QWEN_3_8_FLASH);

    const geminiVision = getBestVideoVisionModel(
      {
        ...DEFAULT_VIDEO_VISION_MODEL_SELECTION,
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: VideoVisionModelId.GEMINI_3_5_FLASH_LITE,
      },
      publicUser,
      directOnly,
    );
    expect(geminiVision).toBeDefined();
    expect(String(geminiVision?.id)).not.toBe(
      ChatModelId.GEMINI_3_5_FLASH_LITE,
    );
    // AI/ML API and the unbottled cloud mirror, which directOnly both lacks.
    expect(
      videoVisionModelOptions
        .filter(
          (option) => String(option.id) === ChatModelId.GEMINI_3_5_FLASH_LITE,
        )
        .map((option) => option.apiProvider),
    ).toEqual([ApiProvider.AIMLAPI, ApiProvider.UNBOTTLED]);

    const withAimlApi = getBestVideoVisionModel(
      {
        ...DEFAULT_VIDEO_VISION_MODEL_SELECTION,
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: VideoVisionModelId.GEMINI_3_5_FLASH_LITE,
      },
      publicUser,
      { ...directOnly, aimlApi: true },
    );
    expect(String(withAimlApi?.id)).toBe(ChatModelId.GEMINI_3_5_FLASH_LITE);
    expect(withAimlApi?.apiProvider).toBe(ApiProvider.AIMLAPI);
    expect(withAimlApi?.providerModel).toBe("google/gemini-3.5-flash-lite");
  });
});
