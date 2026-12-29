import { describe, expect, it } from "bun:test";
import {
  ImageQuality,
  ImageSize,
} from "next-vibe/agent/media/image-generation/enum";
import { imageGenModelOptions } from "next-vibe/agent/media/image-generation/models";
import { priceImageGeneration } from "next-vibe/agent/media/image-generation/pricing";
import {
  quoteStudioImage,
  quoteStudioVideo,
  resolveStudioVideoQuote,
} from "next-vibe/agent/media/media-studio/studio-quote";
import {
  resolveVideoGenRouteForFrames,
  resolveVideoRequest,
  videoFrameNeeds,
  VideoGenModelId,
  videoGenModelOptions,
} from "next-vibe/agent/media/video-generation/models";

const GROK = VideoGenModelId.GROK_IMAGINE_VIDEO_1_5_LITE;

describe("quoteStudioVideo", () => {
  it("submits the server cost for every model, length, resolution and frame setting", () => {
    const url = "https://example.test/frame.png";
    const first = { url, role: "first" } as const;
    const last = { url, role: "last" } as const;
    const reference = { url, role: "reference" } as const;
    for (const model of videoGenModelOptions) {
      for (const frames of [[], [first], [first, last], [reference]]) {
        const route = frames.length
          ? resolveVideoGenRouteForFrames(model, videoFrameNeeds(frames))
          : model;
        if (!route) {
          continue;
        }
        const durations = route.supportedDurations?.map(Number) ?? [5, 10, 15];
        for (const duration of [undefined, route.defaultDurationSeconds, ...durations]) {
          for (const resolution of [undefined, ...(route.supportedResolutions ?? [])]) {
            const quote = resolveStudioVideoQuote(route, {
              duration,
              resolution,
              frameReferences: frames,
            });
            const server = resolveVideoRequest(route, {
              saveToStudio: true,
              duration: quote.durationSeconds,
              resolution: quote.resolution,
              frameReferences: frames,
            });
            expect(
              quote.creditCost,
              `${model.id} ${duration} ${resolution} ${frames.map((frame) => frame.role)}`,
            ).toBe(server.creditCost);
          }
        }
      }
    }
  });

  it("names the lowest rate where no offered resolution is chosen", () => {
    const lowest = quoteStudioVideo(GROK);
    const small = quoteStudioVideo(GROK, { resolution: "480p" });
    const large = quoteStudioVideo(GROK, { resolution: "1080p" });
    expect(lowest?.isLowestRate).toBe(true);
    expect(lowest?.rate).toBe(small?.rate);
    expect(large?.rate).toBeGreaterThan(small?.rate ?? Infinity);
    expect(quoteStudioVideo(GROK, { resolution: "4K" })).toEqual(lowest);
  });

  it("quotes a refusal for the chosen length", () => {
    const five = quoteStudioVideo(GROK, { duration: 5, resolution: "480p" });
    const ten = quoteStudioVideo(GROK, { duration: 10, resolution: "480p" });
    expect(ten?.refusal?.credits).toBeGreaterThan(
      five?.refusal?.credits ?? Infinity,
    );
  });
});

describe("quoteStudioImage", () => {
  it("quotes the catalog charge for every fixed-price model, size, quality and reference setting", () => {
    for (const route of imageGenModelOptions) {
      if (route.creditCostPerImage === undefined) {
        continue;
      }
      const sizes = route.supportedSizes ?? Object.values(ImageSize);
      const qualities = route.supportedQualities ?? Object.values(ImageQuality);
      for (const size of new Set([ImageSize.SQUARE_1024, ...sizes])) {
        for (const quality of new Set([ImageQuality.STANDARD, ...qualities])) {
          for (const hasReference of [false, route.inputs.includes("image")]) {
            const quote = quoteStudioImage(
              { id: route.id, rate: 0 },
              { size, quality, hasReference },
            );
            expect(quote.cost, route.id).toBe(
              priceImageGeneration(route, size, quality, hasReference).creditCost,
            );
          }
        }
      }
    }
  });
});
