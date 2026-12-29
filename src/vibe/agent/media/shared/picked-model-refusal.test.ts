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
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import type { AgentEnvAvailability } from "../../availability/env-availability";
import * as env from "../../availability/env-availability";
import imageDefinition from "../image-generation/definition";
import { scopedTranslation as imageI18n } from "../image-generation/i18n";
import {
  getImageGenModelById,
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
      t("post.errors.pickedModelUnavailable", {
        model: option.name,
        models: "",
      }),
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
      t("post.errors.pickedModelUnavailable", {
        model: option.name,
        models: "",
      }),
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
      t("post.errors.pickedModelUnavailable", {
        model: option.name,
        models: "",
      }),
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
});
