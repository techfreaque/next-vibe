import { describe, expect, it } from "bun:test";

import imageDefinitions from "../../image-generation/definition";
import { ImageQuality, ImageSize } from "../../image-generation/enum";
import { getImageGenRoutes, ImageGenModelId } from "../../image-generation/models";
import videoDefinitions from "../../video-generation/definition";
import { VideoGenModelId } from "../../video-generation/models";
import {
  fitImageDefaults,
  fitVideoDefaults,
  inheritedMediaModel,
  parseStudioImageDefaults,
  parseStudioVideoDefaults,
} from "./apply";
import defaultsDefinitions from "./definition";

describe("parseStudioImageDefaults", () => {
  it.each(["4:5", "5:4"])("accepts the catalog's %s image ratio across Studio and the tool", (ratio) => {
    const model = ImageGenModelId.GEMINI_3_PRO_IMAGE_PREVIEW;
    expect(
      getImageGenRoutes(model).some(
        (route) =>
          route.creditCostPerImage !== undefined &&
          route.supportedAspectRatios?.includes(ratio),
      ),
    ).toBe(true);
    expect(
      defaultsDefinitions.POST.requestSchema.safeParse({
        kind: "image",
        model,
        aspectRatio: ratio,
      }).success,
    ).toBe(true);
    expect(
      imageDefinitions.POST.requestSchema.safeParse({
        model,
        prompt: "A still life",
        aspectRatio: ratio,
      }).success,
    ).toBe(true);
    expect(
      videoDefinitions.POST.fields.children.aspectRatio.schema.safeParse(ratio)
        .success,
    ).toBe(false);
    expect(parseStudioImageDefaults({ model, aspectRatio: ratio })).toEqual({
      model,
      aspectRatio: ratio,
    });
    expect(parseStudioVideoDefaults({ aspectRatio: ratio })).toEqual({});
  });

  it("still rejects a ratio absent from the image catalog", () => {
    expect(
      imageDefinitions.POST.fields.children.aspectRatio.schema.safeParse("3:5")
        .success,
    ).toBe(false);
  });

  it("drops a retired model alone and keeps the rest", () => {
    expect(
      parseStudioImageDefaults({
        model: "model-that-was-removed",
        aspectRatio: "9:16",
        size: ImageSize.PORTRAIT_1792,
      }),
    ).toEqual({ aspectRatio: "9:16", size: ImageSize.PORTRAIT_1792 });
  });

  it("treats a stored auto ratio as no default", () => {
    expect(
      parseStudioImageDefaults({
        model: ImageGenModelId.QWEN_EDIT,
        aspectRatio: "auto",
      }),
    ).toEqual({ model: ImageGenModelId.QWEN_EDIT, aspectRatio: undefined });
  });

  it("reads nothing from an empty row", () => {
    expect(parseStudioImageDefaults(null)).toEqual({});
    expect(parseStudioVideoDefaults(undefined)).toEqual({});
  });

  it("rejects a non-video value per field", () => {
    expect(
      parseStudioVideoDefaults({
        model: VideoGenModelId.VEO_3_1,
        duration: "eight",
        resolution: "1080p",
      }),
    ).toEqual({ model: VideoGenModelId.VEO_3_1, resolution: "1080p" });
  });
});

describe("fitImageDefaults", () => {
  const saved = {
    aspectRatio: "9:16" as const,
    size: ImageSize.PORTRAIT_1792,
    quality: ImageQuality.HD,
  };

  it("keeps a ratio the model supports", () => {
    expect(
      fitImageDefaults(saved, { supportedAspectRatios: ["1:1", "9:16"] }, false)
        .aspectRatio,
    ).toBe("9:16");
  });

  it("leaves out a ratio the model cannot make instead of failing", () => {
    expect(
      fitImageDefaults(saved, { supportedAspectRatios: ["1:1", "16:9"] }, false)
        .aspectRatio,
    ).toBeUndefined();
  });

  it("sends no ratio to an edit model that keeps the source shape", () => {
    const route = { editKeepsReferenceAspectRatio: true };
    expect(fitImageDefaults(saved, route, true).aspectRatio).toBeUndefined();
    expect(fitImageDefaults(saved, route, false).aspectRatio).toBe("9:16");
  });

  it("applies size and quality only to models that list them", () => {
    expect(fitImageDefaults(saved, undefined, false)).toEqual({
      aspectRatio: "9:16",
      size: undefined,
      quality: undefined,
    });
    expect(
      fitImageDefaults(
        saved,
        {
          supportedSizes: [ImageSize.SQUARE_1024, ImageSize.PORTRAIT_1792],
          supportedQualities: [ImageQuality.STANDARD],
        },
        false,
      ),
    ).toEqual({
      aspectRatio: "9:16",
      size: ImageSize.PORTRAIT_1792,
      quality: undefined,
    });
  });
});

describe("fitVideoDefaults", () => {
  const saved = {
    aspectRatio: "9:16" as const,
    duration: 8,
    resolution: "1080p",
  };

  it("keeps everything the route supports", () => {
    expect(
      fitVideoDefaults(saved, {
        supportedAspectRatios: ["16:9", "9:16"],
        supportedDurations: ["4", "6", "8"],
        supportedResolutions: ["720p", "1080p"],
      }),
    ).toEqual(saved);
  });

  it("leaves out what the route cannot do", () => {
    expect(
      fitVideoDefaults(saved, {
        supportedAspectRatios: ["16:9"],
        supportedDurations: ["5", "10"],
        supportedResolutions: ["720p"],
      }),
    ).toEqual({
      aspectRatio: undefined,
      duration: undefined,
      resolution: undefined,
    });
  });

  it("never sends a resolution to a route without a resolution list", () => {
    expect(fitVideoDefaults(saved, {}).resolution).toBeUndefined();
    expect(fitVideoDefaults(saved, {}).duration).toBe(8);
  });
});

describe("inheritedMediaModel", () => {
  const all = { skill: "skill", studio: "studio", system: "system" };
  it.each([
    ["own skill first", { ...all, skillIsOwn: true }, "skill", "ownSkill"],
    [
      "Studio default before other skills",
      { ...all, skillIsOwn: false },
      "studio",
      "studio",
    ],
    [
      "other skill without a Studio default",
      { ...all, studio: undefined, skillIsOwn: false },
      "skill",
      "skill",
    ],
    [
      "own skill without a pick",
      { ...all, skill: null, skillIsOwn: true },
      "studio",
      "studio",
    ],
    [
      "nothing set",
      { skill: null, system: "system", skillIsOwn: true },
      "system",
      "system",
    ],
  ] as const)("%s", (_label, picks, selection, source) => {
    expect(inheritedMediaModel<string>(picks)).toEqual({ selection, source });
  });
});
