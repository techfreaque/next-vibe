/**
 * A picked media model that cannot run here is refused by name, with the
 * reason and the models that can, before any balance step. It is never run
 * on another model (Max 2026-12-18). Covers image, music and video
 * generation and speech to text.
 */

import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";
import {
  rootlessToolExecutionContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { validateData } from "next-vibe/core/core-utils/validation";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type {
  JwtPayloadType,
  JWTPublicPayloadType,
} from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import type { AgentEnvAvailability } from "../../availability/env-availability";
import * as env from "../../availability/env-availability";
import imageDefinition from "../image-generation/definition";
import { scopedTranslation as imageI18n } from "../image-generation/i18n";
import {
  getImageGenModelById,
  imageGenModelDefinitions,
  ImageGenModelId,
} from "../image-generation/models";
import { ImageGenerationRepository } from "../image-generation/repository";
import { isModelOptionImageBased } from "../../models/models";
import * as consent from "../../models/uncensored-consent/repository";
import { DEFAULT_MUSIC_GEN_MODEL_SELECTION } from "../music-generation/constants";
import musicDefinition from "../music-generation/definition";
import { scopedTranslation as musicI18n } from "../music-generation/i18n";
import {
  getMusicGenModelById,
  MusicGenModelId,
} from "../music-generation/models";
import { MusicGenerationRepository } from "../music-generation/repository";
import { ModelSelectionType } from "../../skills/enum";
import { sttModelDefinitions, SttModelId } from "../speech-to-text/models";
import { SpeechToTextRepository } from "../speech-to-text/repository";
import speechDefinition from "../text-to-speech/definition";
import { scopedTranslation as speechI18n } from "../text-to-speech/i18n";
import { ttsModelDefinitions, TtsModelId } from "../text-to-speech/models";
import { TextToSpeechRepository } from "../text-to-speech/repository";
import { unavailableModelMessage } from "../../models/selection/unavailable-model-message";
import { DEFAULT_VIDEO_GEN_MODEL_SELECTION } from "../video-generation/constants";
import videoDefinition from "../video-generation/definition";
import { scopedTranslation as videoI18n } from "../video-generation/i18n";
import {
  getVideoGenModelById,
  VideoGenModelId,
} from "../video-generation/models";
import { VideoGenerationRepository } from "../video-generation/repository";
import * as media from "./media-generation";

afterEach(() => mock.restore());

const user: JWTPublicPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-4000-8000-0000000000aa",
  roles: [UserPermissionRole.PUBLIC],
};

/** No provider configured at all: no route of any model can run. */
const nothing: AgentEnvAvailability = {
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

function isolate(): ReturnType<
  typeof spyOn<typeof media, "checkMediaBalance">
> {
  spyOn(env, "getEnvAvailability").mockResolvedValue(nothing);
  spyOn(consent.UncensoredConsentRepository, "gate").mockResolvedValue({
    success: true,
    data: undefined,
  });
  return spyOn(media, "checkMediaBalance");
}

const logger = createEndpointLogger(false, "en-US");

describe("a picked model that cannot run is refused by name", () => {
  it("preserves an explicitly retired image ID in AI defaults and refuses it before billing", async () => {
    const balance = isolate();
    const toolExecutionContext: ToolExecutionContext = {
      ...rootlessToolExecutionContext(),
      resolvedMediaSelections: {
        musicGenModelSelection: DEFAULT_MUSIC_GEN_MODEL_SELECTION,
        videoGenModelSelection: DEFAULT_VIDEO_GEN_MODEL_SELECTION,
        imageGenModelSelection: {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: ImageGenModelId.GEN4_IMAGE,
        },
      },
    };
    const request = {
      prompt: "A lighthouse at dusk",
      model: ImageGenModelId.GEN4_T2I_TURBO,
    };
    const defaults = await ImageGenerationRepository.getRequestDefaults(
      { user, locale: "en-US", toolExecutionContext, platform: Platform.AI },
      request,
    );
    expect(defaults.model).toBeUndefined();
    const { t } = imageI18n.scopedT("en-US");
    const result = await ImageGenerationRepository.generateImage(
      imageDefinition.POST.requestSchema.parse({ ...request, ...defaults }),
      user,
      "en-US",
      logger,
      t,
      toolExecutionContext,
      Platform.AI,
    );
    expect(result.success).toBe(false);
    expect(result.success ? "" : result.message).toBe(
      "Gen4 T2I Turbo has been retired. Choose Gen4 Image to continue.",
    );
    expect(balance).not.toHaveBeenCalled();
  });

  it("fills an omitted request from a retired skill pick without replacing it", async () => {
    const toolExecutionContext: ToolExecutionContext = {
      ...rootlessToolExecutionContext(),
      resolvedMediaSelections: {
        musicGenModelSelection: DEFAULT_MUSIC_GEN_MODEL_SELECTION,
        videoGenModelSelection: DEFAULT_VIDEO_GEN_MODEL_SELECTION,
        imageGenModelSelection: {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: ImageGenModelId.GEN4_T2I_TURBO,
        },
      },
    };
    const defaults = await ImageGenerationRepository.getRequestDefaults(
      { user, locale: "en-US", toolExecutionContext, platform: Platform.MCP },
      { prompt: "A lighthouse at dusk" },
    );
    expect(defaults.model).toBe(ImageGenModelId.GEN4_T2I_TURBO);
  });

  it("image generation", async () => {
    const balance = isolate();
    const id = Object.values(ImageGenModelId).find((candidate) => {
      const option = getImageGenModelById(candidate);
      return option !== undefined && isModelOptionImageBased(option);
    });
    const option = id ? getImageGenModelById(id) : undefined;
    if (!id || !option) {
      return expect(option).toBeDefined();
    }
    const { t } = imageI18n.scopedT("en-US");
    const result = await ImageGenerationRepository.generateImage(
      imageDefinition.POST.requestSchema.parse({
        prompt: "A lighthouse at dusk",
        model: id,
      }),
      user,
      "en-US",
      logger,
      t,
      rootlessToolExecutionContext(),
      Platform.NEXT_API,
    );
    expect(result.success).toBe(false);
    expect(result.success ? "" : result.message).toBe(
      `${option.name} isn't available here right now. Nothing else is available for this right now either.`,
    );
    expect(balance).not.toHaveBeenCalled();
  });

  it("music generation", async () => {
    const balance = isolate();
    const id = Object.values(MusicGenModelId)[0];
    const option = getMusicGenModelById(id);
    if (!option) {
      return expect(option).toBeDefined();
    }
    const { t } = musicI18n.scopedT("en-US");
    const result = await MusicGenerationRepository.generateMusic(
      musicDefinition.POST.requestSchema.parse({
        prompt: "A slow piano theme",
        model: id,
      }),
      user,
      "en-US",
      logger,
      t,
      rootlessToolExecutionContext(),
      Platform.NEXT_API,
    );
    expect(result.success ? "" : result.message).toBe(
      `${option.name} isn't available here right now. Nothing else is available for this right now either.`,
    );
    expect(balance).not.toHaveBeenCalled();
  });

  it("video generation", async () => {
    const balance = isolate();
    const id = VideoGenModelId.SEEDANCE_2_5_UNCENSORED;
    const option = getVideoGenModelById(id);
    if (!option) {
      return expect(option).toBeDefined();
    }
    const { t } = videoI18n.scopedT("en-US");
    const result = await VideoGenerationRepository.generateVideo(
      videoDefinition.POST.requestSchema.parse({
        prompt: "A lighthouse at dusk",
        model: id,
      }),
      user,
      "en-US",
      logger,
      t,
      rootlessToolExecutionContext(),
      Platform.NEXT_API,
    );
    expect(result.success ? "" : result.message).toBe(
      `${option.name} isn't available here right now. Nothing else is available for this right now either.`,
    );
    expect(balance).not.toHaveBeenCalled();
  });

  it("speech to text names the picked model", async () => {
    isolate();
    const result = await SpeechToTextRepository.transcribeAudio(
      [new File([new Uint8Array(4096)], "clip.ogg", { type: "audio/ogg" })],
      user,
      "en-US",
      logger,
      {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: SttModelId.WHISPER_LARGE_V3,
      },
      rootlessToolExecutionContext(),
      "en",
    );
    expect(result.success).toBe(false);
    expect(result.success ? "" : result.message).toContain(
      sttModelDefinitions[SttModelId.WHISPER_LARGE_V3].name,
    );
  });

  it("speech names the picked voice", async () => {
    isolate();
    const id = TtsModelId.OPENAI_NOVA;
    const { t } = speechI18n.scopedT("en-US");
    const result = await TextToSpeechRepository.convertTextToSpeech(
      speechDefinition.POST.requestSchema.parse({ text: "Hello", voiceId: id }),
      user,
      "en-US",
      logger,
      t,
      rootlessToolExecutionContext(),
    );
    expect(result.success ? "" : result.message).toBe(
      `${ttsModelDefinitions[id].name} isn't available here right now. Nothing else is available for this right now either.`,
    );
  });
});

describe("a request that names no model", () => {
  it("asks for one of the models that run here", async () => {
    const balance = isolate();
    spyOn(env, "getEnvAvailability").mockResolvedValue({
      ...nothing,
      openRouter: true,
    });
    const { t } = imageI18n.scopedT("en-US");
    const result = await ImageGenerationRepository.generateImage(
      imageDefinition.POST.requestSchema.parse({ prompt: "A lighthouse" }),
      user,
      "en-US",
      logger,
      t,
      rootlessToolExecutionContext(),
      Platform.NEXT_API,
    );
    expect(result.success ? "" : result.message).toMatch(
      /^No model is chosen\. Available now: .+\. Pick one and try again\.$/,
    );
    expect(balance).not.toHaveBeenCalled();
  });

  it("says so when no model runs here", async () => {
    isolate();
    const { t } = videoI18n.scopedT("en-US");
    const result = await VideoGenerationRepository.generateVideo(
      videoDefinition.POST.requestSchema.parse({ prompt: "A lighthouse" }),
      user,
      "en-US",
      logger,
      t,
      rootlessToolExecutionContext(),
      Platform.NEXT_API,
    );
    expect(result.success ? "" : result.message).toBe(
      "No model for this is available here right now.",
    );
  });
});

describe("a model that is switched off", () => {
  const id = ImageGenModelId.FLUX_2_KLEIN_4B;
  const run = async (caller: JwtPayloadType): Promise<string> => {
    const balance = isolate();
    spyOn(env, "getEnvAvailability").mockResolvedValue({
      ...nothing,
      openRouter: true,
    });
    const { t } = imageI18n.scopedT("en-US");
    const result = await ImageGenerationRepository.generateImage(
      imageDefinition.POST.requestSchema.parse({
        prompt: "A lighthouse at dusk",
        model: id,
      }),
      caller,
      "en-US",
      logger,
      t,
      rootlessToolExecutionContext(),
      Platform.NEXT_API,
    );
    expect(balance).not.toHaveBeenCalled();
    return result.success ? "" : result.message;
  };

  it("is named with the ones that run here, without a reason for a user", async () => {
    expect(getImageGenModelById(id)).toBeUndefined();
    const message = await run(user);
    expect(message).toMatch(
      /^FLUX\.2 Klein 4B isn't available here right now\. Available now: .+\. Pick one and try again\.$/,
    );
    expect(message).not.toMatch(/admin|provider|key|set up/i);
  });

  it("tells an admin why", async () => {
    expect(
      await run({
        isPublic: false,
        id: "00000000-0000-4000-8000-0000000000ab",
        leadId: user.leadId,
        roles: [UserPermissionRole.ADMIN],
      }),
    ).toEndWith(
      "Only admins see this: The model is switched off in the model list.",
    );
  });
});

it("tells an admin which provider is not set up", () => {
  const id = ImageGenModelId.SEEDREAM_4_5;
  const message = unavailableModelMessage({
    locale: "en-US",
    user: {
      isPublic: false,
      id: "00000000-0000-4000-8000-0000000000ab",
      leadId: user.leadId,
      roles: [UserPermissionRole.ADMIN],
    },
    modelId: id,
    model: imageGenModelDefinitions[id],
    offered: [],
    availability: nothing,
  });
  expect(message).toContain("Not set up on this server: ");
  expect(message).toContain("OpenRouter");
});

describe("a model that does not exist", () => {
  it.each([
    ["image", imageDefinition.POST, { prompt: "A lighthouse" }, "model"],
    ["video", videoDefinition.POST, { prompt: "A lighthouse" }, "model"],
    ["music", musicDefinition.POST, { prompt: "A lighthouse" }, "model"],
    ["speech", speechDefinition.POST, { text: "A lighthouse" }, "voiceId"],
  ] as const)("%s says so instead of listing every option", (...args) => {
    const [, endpoint, input, field] = args;
    const refuse = (value: string, locale: CountryLanguage): string => {
      const result = validateData(
        { ...input, [field]: value },
        endpoint.requestSchema,
        logger,
        Platform.NEXT_API,
        "media",
        locale,
        endpoint,
      );
      return result.success ? "" : result.message;
    };
    const message = refuse("no-such-model-9", "en-US");
    expect(message).toContain("no-such-model-9 doesn't exist here.");
    expect(message).not.toContain("expected one of");
    expect(refuse("no-such-model-9", "de-DE")).toContain(
      "no-such-model-9 gibt es hier nicht.",
    );
    // Free text in the field is never repeated.
    expect(refuse("my private words", "en-US")).toContain(
      "This model doesn't exist.",
    );
    expect(refuse("my private words", "en-US")).not.toContain("private");
  });
});
