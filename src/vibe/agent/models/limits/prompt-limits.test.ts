/**
 * Per-model prompt limits for image, video and music generation: every model
 * has one, the endpoint schemas cap at the highest, and a prompt over the
 * selected model's limit is refused with an error naming model, limit and
 * length before any balance check or provider call.
 */

import { afterEach, beforeEach, describe, expect, it, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { extractStringSchemaMaxLength } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/max-length";

import v1ImageEdits from "@/v1/images/edits/definition";
import v1ImageGenerations from "@/v1/images/generations/definition";
import v1Music from "@/v1/music/definition";
import v1Videos from "@/v1/videos/definition";

import * as envAvailability from "../../availability/env-availability";
import imageDefinition from "../../media/image-generation/definition";
import { scopedTranslation as imageTranslation } from "../../media/image-generation/i18n";
import {
  ImageGenModelId,
  getImageGenModelDefinition,
} from "../../media/image-generation/models";
import {
  getImagePromptLimit,
  IMAGE_PROMPT_LIMITS,
  IMAGE_PROMPT_MAX_CHARS,
} from "../../media/image-generation/prompt-limits";
import { ImageGenerationRepository } from "../../media/image-generation/repository";
import musicDefinition from "../../media/music-generation/definition";
import { scopedTranslation as musicTranslation } from "../../media/music-generation/i18n";
import { MusicGenModelId } from "../../media/music-generation/models";
import {
  getMusicPromptLimit,
  MUSIC_PROMPT_LIMITS,
  MUSIC_PROMPT_MAX_CHARS,
} from "../../media/music-generation/prompt-limits";
import { MusicGenerationRepository } from "../../media/music-generation/repository";
import videoDefinition from "../../media/video-generation/definition";
import { scopedTranslation as videoTranslation } from "../../media/video-generation/i18n";
import { VideoGenModelId } from "../../media/video-generation/models";
import {
  getVideoPromptLimit,
  VIDEO_PROMPT_LIMITS,
  VIDEO_PROMPT_MAX_CHARS,
} from "../../media/video-generation/prompt-limits";
import { VideoGenerationRepository } from "../../media/video-generation/repository";
import {
  DEFAULT_MEDIA_PROMPT_CHARS,
  type MediaPromptLimit,
  shorterPromptHint,
} from "./prompt-limits";

const locale = "en-US";
const user = {
  isPublic: true as const,
  leadId: "11111111-1111-4111-8111-111111111111",
  roles: [UserPermissionRole.PUBLIC],
};

function promptOf(length: number): string {
  return "a".repeat(length);
}

function expectSaneTable(
  limits: Readonly<Record<string, MediaPromptLimit>>,
  schemaMax: number,
): void {
  for (const [id, limit] of Object.entries(limits)) {
    for (const value of [limit.maxChars, limit.maxEditChars]) {
      if (value === undefined) {
        continue;
      }
      expect({ id, ok: Number.isInteger(value) && value > 0 }).toEqual({
        id,
        ok: true,
      });
      expect(value).toBeLessThanOrEqual(schemaMax);
    }
  }
}

describe("media prompt limit tables", () => {
  it("cover every model with a positive limit within the endpoint cap", () => {
    expect(Object.keys(IMAGE_PROMPT_LIMITS).toSorted()).toEqual(
      Object.values(ImageGenModelId).toSorted(),
    );
    expect(Object.keys(VIDEO_PROMPT_LIMITS).toSorted()).toEqual(
      Object.values(VideoGenModelId).toSorted(),
    );
    expect(Object.keys(MUSIC_PROMPT_LIMITS).toSorted()).toEqual(
      Object.values(MusicGenModelId).toSorted(),
    );
    expectSaneTable(IMAGE_PROMPT_LIMITS, IMAGE_PROMPT_MAX_CHARS);
    expectSaneTable(VIDEO_PROMPT_LIMITS, VIDEO_PROMPT_MAX_CHARS);
    expectSaneTable(MUSIC_PROMPT_LIMITS, MUSIC_PROMPT_MAX_CHARS);
  });

  it("caps every prompt schema (tools and /v1 API) at the longest model limit", () => {
    expect(IMAGE_PROMPT_MAX_CHARS).toBe(32768);
    expect(VIDEO_PROMPT_MAX_CHARS).toBe(25000);
    expect(MUSIC_PROMPT_MAX_CHARS).toBe(5000);
    const caps = [
      [
        imageDefinition.POST.fields.children.prompt.schema,
        IMAGE_PROMPT_MAX_CHARS,
      ],
      [
        v1ImageGenerations.POST.fields.children.prompt.schema,
        IMAGE_PROMPT_MAX_CHARS,
      ],
      [v1ImageEdits.POST.fields.children.prompt.schema, IMAGE_PROMPT_MAX_CHARS],
      [
        videoDefinition.POST.fields.children.prompt.schema,
        VIDEO_PROMPT_MAX_CHARS,
      ],
      [v1Videos.POST.fields.children.prompt.schema, VIDEO_PROMPT_MAX_CHARS],
      [
        musicDefinition.POST.fields.children.prompt.schema,
        MUSIC_PROMPT_MAX_CHARS,
      ],
      [v1Music.POST.fields.children.prompt.schema, MUSIC_PROMPT_MAX_CHARS],
    ] as const;
    for (const [schema, max] of caps) {
      expect(extractStringSchemaMaxLength(schema)).toBe(max);
    }
  });

  it("gives an edit limit only to models that take a picture", () => {
    for (const id of Object.values(ImageGenModelId)) {
      if (IMAGE_PROMPT_LIMITS[id].maxEditChars !== undefined) {
        expect({ id, inputs: getImageGenModelDefinition(id)?.inputs }).toEqual({
          id,
          inputs: expect.arrayContaining(["image"]),
        });
      }
    }
  });

  it("keeps the documented limit per model", () => {
    const image: [ImageGenModelId, boolean, number][] = [
      [ImageGenModelId.SEEDREAM_5_5_UNCENSORED, false, 10000],
      [ImageGenModelId.SEEDREAM_5_5, false, 10000],
      [ImageGenModelId.LUSTIFY_V8, false, 1500],
      [ImageGenModelId.CHROMA, false, 7500],
      [ImageGenModelId.QWEN_EDIT, true, 1500],
      [ImageGenModelId.FIRERED_IMAGE_EDIT, true, 1500],
      [ImageGenModelId.MAI_IMAGE_2_7, false, 7500],
      [ImageGenModelId.MUSE_IMAGE_2, false, 7500],
      [ImageGenModelId.GEN4_IMAGE, false, 1000],
      [ImageGenModelId.FLUX_2_PRO, false, 3000],
      [ImageGenModelId.FLUX_3_1_IMAGE, false, 32000],
      [ImageGenModelId.Z_IMAGE_TURBO, false, 7500],
      [ImageGenModelId.GROK_IMAGINE_IMAGE_2, false, 7500],
      [ImageGenModelId.QWEN_IMAGE_3, false, 10000],
      [ImageGenModelId.QWEN_IMAGE_3_5, false, 7500],
      [ImageGenModelId.QWEN_IMAGE_3_5, true, 10000],
      [ImageGenModelId.RECRAFT_V4_1, false, 10000],
      [ImageGenModelId.GPT_IMAGE_2_6_FLARE, false, 10000],
      [ImageGenModelId.WAN_2_7_T2I, false, 3000],
      [ImageGenModelId.GEMINI_3_PRO_IMAGE_PREVIEW, false, 32768],
      [ImageGenModelId.FLUX_PRO, false, DEFAULT_MEDIA_PROMPT_CHARS],
    ];
    for (const [id, edit, limit] of image) {
      expect({ id, edit, limit: getImagePromptLimit(id, edit) }).toEqual({
        id,
        edit,
        limit,
      });
    }
    const video: [VideoGenModelId, number][] = [
      [VideoGenModelId.SEEDANCE_2_5_UNCENSORED, 15000],
      [VideoGenModelId.SEEDANCE_2_FAST, 3500],
      [VideoGenModelId.WAN_3_0, 20000],
      [VideoGenModelId.HAPPYWAN, 25000],
      [VideoGenModelId.KLING_3_0_T2V, 2500],
      [VideoGenModelId.RUNWAY_GEN_4_5, 1000],
      [VideoGenModelId.GROK_IMAGINE_VIDEO_1_5, 4096],
      [VideoGenModelId.VEO_3_1, DEFAULT_MEDIA_PROMPT_CHARS],
    ];
    for (const [id, limit] of video) {
      expect({ id, limit: getVideoPromptLimit(id) }).toEqual({ id, limit });
    }
    expect(getMusicPromptLimit(MusicGenModelId.ELEVENLABS_MUSIC)).toBe(4100);
    expect(getMusicPromptLimit(MusicGenModelId.LYRIA_3_PRO_PREVIEW)).toBe(5000);
    expect(getMusicPromptLimit(MusicGenModelId.LYRIA_3)).toBe(
      DEFAULT_MEDIA_PROMPT_CHARS,
    );
    // Before a model is picked the counter shows the endpoint cap.
    expect(getImagePromptLimit(undefined, false)).toBe(IMAGE_PROMPT_MAX_CHARS);
  });

  it("lets a 3,000-character prompt through the image schema", () => {
    const parsed = imageDefinition.POST.requestSchema.safeParse({
      prompt: promptOf(3000),
      model: ImageGenModelId.SEEDREAM_5_5_UNCENSORED,
    });
    expect(parsed.success).toBe(true);
  });

  it("uses the endpoint cap while a restored or unfilled model field is invalid", () => {
    for (const id of ["", "legacy-model-id", "constructor", null]) {
      expect(getImagePromptLimit(id, true)).toBe(IMAGE_PROMPT_MAX_CHARS);
      expect(getVideoPromptLimit(id)).toBe(VIDEO_PROMPT_MAX_CHARS);
      expect(getMusicPromptLimit(id)).toBe(MUSIC_PROMPT_MAX_CHARS);
    }
  });
});

describe("the word budget for a model whose prompt is too long", () => {
  it("fits the limit when the words keep their length", () => {
    const prompt = Array.from({ length: 520 }, () => "sunset").join(" ");
    const hint = shorterPromptHint(prompt, 1500);
    const target = Number(/at most (\d+) words/.exec(hint)?.[1]);
    expect(hint).toContain("This prompt has 520 words.");
    expect(target * "sunset ".length).toBeLessThanOrEqual(1500);
    expect(target).toBeGreaterThan(150);
  });

  it("says nothing for a script without spaces", () => {
    expect(shorterPromptHint("\u65e5".repeat(1600), 1500)).toBe("");
  });
});

describe("prompt over the selected model's limit", () => {
  const logger = createEndpointLogger(false, locale);
  let restoreAvailability: (() => void) | undefined;

  beforeEach(async () => {
    const availability = await envAvailability.getEnvAvailability();
    const configured = spyOn(
      envAvailability,
      "getEnvAvailability",
    ).mockResolvedValue({ ...availability, openRouter: true, modelsLab: true });
    restoreAvailability = () => configured.mockRestore();
  });

  afterEach(() => restoreAvailability?.());

  it("is refused for an image model with the model, limit and length named", async () => {
    const { t } = imageTranslation.scopedT(locale);
    for (const [model, limit, name] of [
      [ImageGenModelId.LUSTIFY_V8, "1,500", "Lustify v8"],
      [
        ImageGenModelId.SEEDREAM_5_5_UNCENSORED,
        "10,000",
        "Seedream 5.5 (AI/ML API)",
      ],
    ] as const) {
      const length = model === ImageGenModelId.LUSTIFY_V8 ? 1501 : 10001;
      const result = await ImageGenerationRepository.generateImage(
        imageDefinition.POST.requestSchema.parse({
          prompt: promptOf(length),
          model,
        }),
        user,
        locale,
        logger,
        t,
        rootlessToolExecutionContext(),
        Platform.NEXT_API,
      );
      expect(result).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
        message: `${name} takes prompts up to ${limit} characters. Yours has ${length.toLocaleString("en-US")}. Shorten it or pick a model with a higher limit.`,
      });
    }
  });

  it("is refused for a video model", async () => {
    const { t } = videoTranslation.scopedT(locale);
    const result = await VideoGenerationRepository.generateVideo(
      videoDefinition.POST.requestSchema.parse({
        prompt: promptOf(1001),
        model: VideoGenModelId.RUNWAY_GEN_4_5,
      }),
      user,
      locale,
      logger,
      t,
      rootlessToolExecutionContext(),
      Platform.NEXT_API,
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    if (!result.success) {
      expect(result.message).toContain("up to 1,000 characters");
      expect(result.message).toContain("1,001");
    }
  });

  it("is refused for a music model", async () => {
    const { t } = musicTranslation.scopedT(locale);
    const result = await MusicGenerationRepository.generateMusic(
      musicDefinition.POST.requestSchema.parse({
        prompt: promptOf(2001),
        model: MusicGenModelId.LYRIA_3,
      }),
      user,
      locale,
      logger,
      t,
      rootlessToolExecutionContext(),
      Platform.NEXT_API,
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    if (!result.success) {
      expect(result.message).toContain("Lyria 3 takes prompts up to 2,000");
    }
  });
});
