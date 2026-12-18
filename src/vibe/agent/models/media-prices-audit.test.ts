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
    // POST https://api.venice.ai/api/v1/video/quote (2026-12-18):
    // 20s default/720p = $2.65 -> 13.25 cr/s; 20s 480p = $1.18 -> 5.9 cr/s.
    expect(venice.creditCostPerSecond).toBe(13.25);
    expect(venice.pricingByResolution).toEqual({
      "480p": 5.9,
      "720p": 13.25,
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

  it("HappyWan Prime on Venice reflects current video/quote rates", () => {
    const venice = videoGenModelDefinitions[
      VideoGenModelId.HAPPYWAN_PRIME
    ].providers.find((p) => p.apiProvider === ApiProvider.VENICE_AI);
    // 2026-12-18 quotes: 20 s 480p $1.24, 720p $2.55, 1080p $5.10 (the
    // default when no resolution is sent).
    expect(venice?.creditCostPerSecond).toBe(25.5);
    expect(
      venice && "pricingByResolution" in venice && venice.pricingByResolution,
    ).toEqual({
      "480p": 6.2,
      "720p": 12.75,
      "1080p": 25.5,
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
    // https://replicate.com/meta/musicgen (2026-12-18): p50price "$0.050" -> 5 cr.
    // The p50 median moves a cent either way between refreshes (4.9 on 12-12,
    // 5.1 on 12-17); the price updater tracks it daily.
    expect(replicate.creditCostPerClip).toBe(5);
    // The unbottled relay row refreshes from prod (markup moves); it must
    // never resell below the upstream clip price.
    expect(unbottled.creditCostPerClip ?? 0).toBeGreaterThanOrEqual(
      replicate.creditCostPerClip ?? 0,
    );
  });
});
