import { describe, expect, it } from "bun:test";
import { quoteStudioVideo } from "next-vibe/agent/media/media-studio/studio-quote";
import {
  getVideoGenModelById,
  resolveVideoRequest,
  VideoGenModelId,
  videoGenModelOptions,
} from "next-vibe/agent/media/video-generation/models";

const GROK = VideoGenModelId.GROK_IMAGINE_VIDEO_1_5_LITE;

describe("quoteStudioVideo", () => {
  it("prices every model at the resolution and length of the form, as the button does", () => {
    for (const { id } of videoGenModelOptions) {
      const route = getVideoGenModelById(id);
      for (const resolution of route?.supportedResolutions ?? []) {
        const request =
          route &&
          resolveVideoRequest(route, {
            saveToStudio: true,
            duration: 5,
            resolution,
          });
        expect(quoteStudioVideo(id, { duration: 5, resolution })).toMatchObject(
          {
            cost: request?.creditCost,
            rate: request?.creditsPerSecond,
            isLowestRate: false,
          },
        );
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
