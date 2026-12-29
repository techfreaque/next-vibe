/**
 * Uncensored image-to-video (support ticket ask: explicit clips that keep a
 * start image as frame one). Both Venice Wan routes passed a paid trial on
 * 2026-12-18; these tests pin what the catalog promises about them.
 */

import { describe, expect, it } from "bun:test";

import { ApiProvider } from "../../models/models";
import { ContentLevel } from "../../skills/enum";
import {
  VideoGenModelId,
  videoGenModelCapabilities,
  videoGenModelDefinitions,
  videoGenModelRequiresImage,
} from "./models";

describe("uncensored image-to-video models", () => {
  it("Wan 3.0 Uncensored: text or start frame, audio, up to 30 s at 1080p", () => {
    const def = videoGenModelDefinitions[VideoGenModelId.WAN_3_0_UNCENSORED];
    expect(def.content).toBe(ContentLevel.UNCENSORED);
    expect(def.providers.map((p) => p.apiProvider)).toEqual([
      ApiProvider.VENICE_AI,
    ]);
    expect(def.providers[0]?.providerModel).toBe("wan-3-0-text-to-video");
    const caps = videoGenModelCapabilities(VideoGenModelId.WAN_3_0_UNCENSORED);
    expect(caps).toMatchObject({
      content: ContentLevel.UNCENSORED,
      acceptsText: true,
      requiresImage: false,
      acceptsStartFrame: true,
      acceptsEndFrame: false,
      maxSeconds: 30,
      resolutions: ["480p", "720p", "1080p"],
    });
  });

  it("Seedance 2.5 Uncensored: text or start frame, no end frame, no audio", () => {
    const caps = videoGenModelCapabilities(
      VideoGenModelId.SEEDANCE_2_5_UNCENSORED,
    );
    expect(caps).toMatchObject({
      content: ContentLevel.UNCENSORED,
      acceptsText: true,
      requiresImage: false,
      acceptsStartFrame: true,
      acceptsEndFrame: false,
      resolutions: ["480p", "720p"],
    });
  });

  it("Wan 2.2 Enhanced Uncensored: needs a start frame, no audio, 5 or 8 s", () => {
    const def =
      videoGenModelDefinitions[VideoGenModelId.WAN_2_2_ENHANCED_UNCENSORED];
    expect(def.content).toBe(ContentLevel.UNCENSORED);
    expect(
      videoGenModelRequiresImage(VideoGenModelId.WAN_2_2_ENHANCED_UNCENSORED),
    ).toBe(true);
    const route = def.providers[0];
    expect(route?.apiProvider).toBe(ApiProvider.VENICE_AI);
    expect(route && "generateAudio" in route && route.generateAudio).toBe(
      false,
    );
    const caps = videoGenModelCapabilities(
      VideoGenModelId.WAN_2_2_ENHANCED_UNCENSORED,
    );
    expect(caps).toMatchObject({
      acceptsText: false,
      requiresImage: true,
      acceptsStartFrame: true,
      maxSeconds: 8,
      resolutions: ["480p", "720p"],
    });
  });

  it("bills Venice's quoted per-second rates", () => {
    const rates = (id: VideoGenModelId): Partial<Record<string, number>> => {
      const route = videoGenModelDefinitions[id].providers[0];
      return route && "pricingByResolution" in route
        ? (route.pricingByResolution ?? {})
        : {};
    };
    // POST /video/quote 2026-12-22: wan-3-0 $0.065 / $0.13 / $0.26 per second.
    expect(rates(VideoGenModelId.WAN_3_0_UNCENSORED)).toEqual({
      "480p": 6.5,
      "720p": 13,
      "1080p": 26,
    });
    // wan-2-2-enhanced 5 s $0.20 (480p) / $0.40 (720p).
    expect(rates(VideoGenModelId.WAN_2_2_ENHANCED_UNCENSORED)).toEqual({
      "480p": 4,
      "720p": 8,
    });
  });
});
