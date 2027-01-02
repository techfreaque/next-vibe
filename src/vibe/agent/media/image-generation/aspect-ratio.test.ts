import { describe, expect, it } from "bun:test";

import {
  aspectRatioToImageSize,
  describeAspectRatio,
  modelsLabImageDimensions,
  parseAspectRatio,
  snapAspectRatio,
  aspectRatioForRoute,
} from "./aspect-ratio";
import { ImageSize } from "./enum";
import { getImageGenModelById, ImageGenModelId } from "./models";

describe("image aspect ratios", () => {
  it("parses W:H and rejects junk", () => {
    expect(parseAspectRatio("16:9")).toBeCloseTo(16 / 9);
    expect(parseAspectRatio("9:19.5")).toBeCloseTo(9 / 19.5);
    expect(parseAspectRatio("wide")).toBeNull();
    expect(parseAspectRatio("0:9")).toBeNull();
  });

  it("keeps a supported ratio and snaps an unsupported one to the closest", () => {
    const modelsLab = ["1:1", "3:4", "4:3", "9:16", "16:9"];
    expect(snapAspectRatio("16:9", modelsLab)).toBe("16:9");
    expect(snapAspectRatio("21:9", modelsLab)).toBe("16:9");
    expect(snapAspectRatio("2:3", modelsLab)).toBe("3:4");
    // gpt-5-image only does 1:1 / 3:2 / 2:3
    expect(snapAspectRatio("16:9", ["1:1", "3:2", "2:3"])).toBe("3:2");
    // No list: the model takes any ratio
    expect(snapAspectRatio("21:9", undefined)).toBe("21:9");
    expect(snapAspectRatio("21:9", [])).toBe("21:9");
  });

  it("maps a ratio to the nearest size preset for size-based providers", () => {
    expect(aspectRatioToImageSize("16:9")).toBe(ImageSize.LANDSCAPE_1792);
    expect(aspectRatioToImageSize("21:9")).toBe(ImageSize.LANDSCAPE_1792);
    expect(aspectRatioToImageSize("9:16")).toBe(ImageSize.PORTRAIT_1792);
    expect(aspectRatioToImageSize("1:1")).toBe(ImageSize.SQUARE_1024);
    // 4:3 sits closer to 7:4 than to 1:1 on a log scale
    expect(aspectRatioToImageSize("4:3")).toBe(ImageSize.LANDSCAPE_1792);
    // A model limited to square gets square
    expect(aspectRatioToImageSize("16:9", [ImageSize.SQUARE_1024])).toBe(
      ImageSize.SQUARE_1024,
    );
  });

  it("offers Chroma's 2:3 portrait preset and maps old 9:16 requests to it", () => {
    const chroma = getImageGenModelById(ImageGenModelId.CHROMA);
    const ratios =
      chroma && "supportedAspectRatios" in chroma
        ? chroma.supportedAspectRatios
        : undefined;
    expect(ratios).toContain("2:3");
    expect(ratios).not.toContain("9:16");
    expect(snapAspectRatio("9:16", ratios)).toBe("2:3");
    expect(snapAspectRatio("16:9", ratios)).toBe("16:9");
  });

  it("describes real pixel sizes honestly", () => {
    expect(describeAspectRatio(2048, 2048)).toBe("1:1");
    expect(describeAspectRatio(2048, 1152)).toBe("16:9");
    expect(describeAspectRatio(1792, 1024)).toBe("7:4");
    expect(describeAspectRatio(1024, 1792)).toBe("4:7");
    expect(describeAspectRatio(1000, 300)).toBe("10:3");
  });

  it("sends portrait and landscape pixel dimensions within ModelsLab's bounds", () => {
    expect(modelsLabImageDimensions("2:3")).toEqual({ width: 680, height: 1024 });
    expect(modelsLabImageDimensions("16:9")).toEqual({ width: 1024, height: 576 });
    expect(modelsLabImageDimensions(undefined)).toBeUndefined();
  });
});

describe("aspectRatioForRoute", () => {
  const route = {
    supportedAspectRatios: ["1:1", "9:21", "16:9"],
    editAspectRatios: ["1:1", "9:16", "21:9"],
  };

  it("sends an edit the closest ratio its edit model accepts", () => {
    // Prod 2027-01-02 d3WFU415/eLfU32ny: Venice answered 88:38 and 9:21 with 400.
    expect(aspectRatioForRoute(route, "88:38", true)).toBe("21:9");
    expect(aspectRatioForRoute(route, "9:21", true)).toBe("9:16");
    expect(aspectRatioForRoute(route, "9:21", false)).toBe("9:21");
  });

  it("sends none when the edit keeps the reference's shape or none was asked", () => {
    const keeps = { ...route, editKeepsReferenceAspectRatio: true as const };
    expect(aspectRatioForRoute(keeps, "16:9", true)).toBeUndefined();
    expect(aspectRatioForRoute(route, undefined, true)).toBeUndefined();
  });
});
