/** Audited Venice and Replicate media prices. */

import { describe, expect, it } from "bun:test";

import {
  MusicGenModelId,
  musicGenModelDefinitions,
} from "../music-generation/models";
import {
  VideoGenModelId,
  videoGenModelDefinitions,
} from "../video-generation/models";
import { ApiProvider } from "./models";

describe("audited media prices", () => {
  it("Seedance 2.5 Flash on Venice reflects current video/quote rates", () => {
    const def = videoGenModelDefinitions[VideoGenModelId.SEEDANCE_2_5_FLASH];
    const venice = def.providers.find(
      (p) =>
        p.apiProvider === ApiProvider.VENICE_AI &&
        p.providerModel === "seedance-2-5-flash-text-to-video-basic",
    );
    expect(venice).toBeDefined();
    if (
      !venice ||
      !("creditCostPerSecond" in venice) ||
      !("pricingByResolution" in venice)
    ) {
      return;
    }
    // POST https://api.venice.ai/api/v1/video/quote (2026-12-11):
    // 10s default/720p = $1.89 -> 18.9 cr/s; 10s 480p = $0.84 -> 8.4 cr/s.
    expect(venice.creditCostPerSecond).toBe(18.9);
    expect(venice.pricingByResolution).toEqual({
      "480p": 8.4,
      "720p": 18.9,
    });
  });

  it("HappyWan on Venice bills omitted resolution at the 1080p rate", () => {
    const venice = videoGenModelDefinitions[
      VideoGenModelId.HAPPYWAN
    ].providers.find((p) => p.apiProvider === ApiProvider.VENICE_AI);
    // Venice's live quote for 40 seconds without a resolution is $7.28.
    expect(venice?.creditCostPerSecond).toBe(18.2);
    expect(
      venice && "pricingByResolution" in venice && venice.pricingByResolution,
    ).toEqual({
      "480p": 4.55,
      "720p": 9.1,
      "1080p": 18.2,
    });
  });

  it("MusicGen Stereo on Replicate reflects current p50 price and unbottled resale", () => {
    const def = musicGenModelDefinitions[MusicGenModelId.MUSICGEN_STEREO];
    const replicate = def.providers.find(
      (p) =>
        p.apiProvider === ApiProvider.REPLICATE &&
        p.providerModel === "meta/musicgen",
    );
    const unbottled = def.providers.find(
      (p) => p.apiProvider === ApiProvider.UNBOTTLED,
    );
    expect(replicate).toBeDefined();
    expect(unbottled).toBeDefined();
    if (
      !replicate ||
      !("creditCostPerClip" in replicate) ||
      !unbottled ||
      !("creditCostPerClip" in unbottled)
    ) {
      return;
    }
    // https://replicate.com/meta/musicgen (2026-12-12): p50price "$0.049" -> 4.9 cr.
    expect(replicate.creditCostPerClip).toBe(4.9);
    // The unbottled relay row refreshes from prod (markup moves); it must
    // never resell below the upstream clip price.
    expect(unbottled.creditCostPerClip ?? 0).toBeGreaterThanOrEqual(
      replicate.creditCostPerClip ?? 0,
    );
  });
});
