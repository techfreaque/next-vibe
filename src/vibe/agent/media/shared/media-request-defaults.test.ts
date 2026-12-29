import { afterEach, describe, expect, it, spyOn } from "bun:test";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import { getRouteHandler } from "@/generated/routes/handlers";

import { resolveCallerRequestDefaults } from "../../../execute-tool/repository/transport/wire";
import * as providers from "../../availability/env-availability";
import { IMAGE_GEN_ALIAS } from "../image-generation/constants";
import { ImageGenModelId } from "../image-generation/models";
import { MUSIC_GEN_ALIAS } from "../music-generation/constants";
import { MusicGenModelId } from "../music-generation/models";
import { ModelSelectionType } from "../../skills/enum";
import { TRANSCRIBE_AUDIO_ALIAS } from "../speech-to-text/constants";
import { SttModelId } from "../speech-to-text/models";
import { TEXT_TO_SPEECH_ALIAS } from "../text-to-speech/constants";
import { TtsModelId } from "../text-to-speech/models";
import { TextToSpeechRepository } from "../text-to-speech/repository";
import { VIDEO_GEN_ALIAS } from "../video-generation/constants";
import {
  VideoGenModelId,
  videoGenModelRequiresImage,
} from "../video-generation/models";

const ctx = {
  user: {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.CUSTOMER],
  } satisfies JwtPrivatePayloadType,
  locale: defaultLocale,
  logger: createEndpointLogger(false, defaultLocale),
  platform: Platform.AI,
  toolExecutionContext: {
    ...makeHeadlessContext(undefined, undefined, "UTC"),
    // An unsaved favorite can exist only on the client.
    favoriteId: crypto.randomUUID(),
    skillId: "default",
    resolvedMediaSelections: {
      imageGenModelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ImageGenModelId.Z_IMAGE_TURBO,
      },
      musicGenModelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: MusicGenModelId.ELEVENLABS_MUSIC,
      },
      videoGenModelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: VideoGenModelId.GROK_IMAGINE_VIDEO_1_5_LITE,
      },
      voiceModelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: TtsModelId.KOKORO_BELLA,
      },
      sttModelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: SttModelId.GPT4O_MINI_TRANSCRIBE,
      },
    },
  },
} satisfies Parameters<typeof resolveCallerRequestDefaults>[0]["ctx"];

const availability: providers.AgentEnvAvailability = {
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
  veniceAI: false,
  nanoGPT: true,
  scrappey: false,
  openAiImages: false,
  openAiStt: true,
  replicate: true,
  falAi: false,
  modelsLab: true,
  edenAiStt: false,
  deepgram: false,
  openAiTts: true,
  edenAiTts: false,
  elevenlabs: false,
  unbottledSystem: false,
  unbottledForce: false,
};

const cases = [
  [
    IMAGE_GEN_ALIAS,
    "model",
    ImageGenModelId.Z_IMAGE_TURBO,
    ImageGenModelId.CHROMA,
  ],
  [
    MUSIC_GEN_ALIAS,
    "model",
    MusicGenModelId.ELEVENLABS_MUSIC,
    MusicGenModelId.MUSICGEN_STEREO,
  ],
  [
    VIDEO_GEN_ALIAS,
    "model",
    VideoGenModelId.GROK_IMAGINE_VIDEO_1_5_LITE,
    VideoGenModelId.VEO_3_1,
  ],
  [
    TEXT_TO_SPEECH_ALIAS,
    "voiceId",
    TtsModelId.KOKORO_BELLA,
    TtsModelId.OPENAI_NOVA,
  ],
  [
    TRANSCRIBE_AUDIO_ALIAS,
    "modelId",
    SttModelId.GPT4O_MINI_TRANSCRIBE,
    SttModelId.OPENAI_WHISPER,
  ],
];

describe("media tool requests with a session selection fixture", () => {
  let availabilitySpy:
    | ReturnType<typeof spyOn<typeof providers, "getEnvAvailability">>
    | undefined;
  afterEach(() => {
    availabilitySpy?.mockRestore();
  });

  it("runs the speech endpoint on the AI platform with the session voice", async () => {
    availabilitySpy = spyOn(providers, "getEnvAvailability").mockResolvedValue(
      availability,
    );
    const audio = { audioUrl: "https://example.test/fixture.mp3", creditCost: 1 };
    const submit = spyOn(TextToSpeechRepository, "submit").mockResolvedValue(
      success(audio),
    );
    try {
      const handler = await getRouteHandler(TEXT_TO_SPEECH_ALIAS);
      expect(handler).toBeDefined();
      const result = await handler?.({
        ...ctx,
        data: { text: "Hello" },
        urlPathParams: {},
      });

      expect(result).toMatchObject({ success: true, data: audio });
      expect(submit.mock.calls[0]?.[0].voiceId).toBe(TtsModelId.KOKORO_BELLA);
    } finally {
      submit.mockRestore();
    }
  });

  it.each(cases)(
    "%s fills omitted fields with the session model",
    async (toolName, field, model) => {
      availabilitySpy = spyOn(
        providers,
        "getEnvAvailability",
      ).mockResolvedValue(availability);

      expect(
        await resolveCallerRequestDefaults({
          ctx,
          toolName,
          input: {},
        }),
      ).toEqual({ [field]: model });
    },
  );

  it.each(
    cases.map(([toolName, field, , explicit]) => [toolName, field, explicit]),
  )(
    "%s honors an explicit model, including the platform default",
    async (toolName, field, explicit) => {
      expect(
        await resolveCallerRequestDefaults({
          ctx,
          toolName,
          input: { [field]: explicit },
        }),
      ).toEqual({ [field]: explicit });
    },
  );

  it.each([
    VideoGenModelId.SEEDANCE_1_5_PRO,
    VideoGenModelId.HAILUO_2_3_FAST_I2V,
  ])("selects a text-to-video default when %s needs a first frame", async (model) => {
    availabilitySpy = spyOn(providers, "getEnvAvailability").mockResolvedValue(
      availability,
    );
    const videoContext = {
      ...ctx,
      toolExecutionContext: {
        ...ctx.toolExecutionContext,
        resolvedMediaSelections: {
          ...ctx.toolExecutionContext.resolvedMediaSelections,
          videoGenModelSelection: {
            selectionType: ModelSelectionType.MANUAL,
            manualModelId: model,
          },
        },
      },
    } satisfies Parameters<typeof resolveCallerRequestDefaults>[0]["ctx"];
    const resolveDefaults = (input: {
      model?: VideoGenModelId;
      frameReferences?: { role: "first"; url: string }[];
    }) =>
      resolveCallerRequestDefaults({
        ctx: videoContext,
        toolName: VIDEO_GEN_ALIAS,
        input,
      });

    const defaults = await resolveDefaults({});
    expect(defaults).toMatchObject({ model: expect.any(String) });
    expect(typeof defaults?.model === "string" &&
      videoGenModelRequiresImage(defaults.model)).toBe(false);
    expect(await resolveDefaults({ model })).toMatchObject({ model });
    expect(await resolveDefaults({
      frameReferences: [{ role: "first", url: "https://example.test/frame.png" }],
    })).toMatchObject({ model });
  });
});
