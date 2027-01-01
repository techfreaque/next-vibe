/** Audited Venice and Replicate media prices. */

import { describe, expect, it } from "bun:test";

import {
  MusicGenModelId,
  musicGenModelDefinitions,
} from "../../media/music-generation/models";
import {
  VideoGenModelId,
  videoGenModelDefinitions,
} from "../../media/video-generation/models";
import { ApiProvider } from "../models";

/**
 * Allowed relative gap between the catalog and the audited live price. The
 * price refresh rewrites these values from noisy provider numbers; the
 * tolerance absorbs that noise while a real tariff change (e.g. Venice's 30%
 * move on 2026-12-18) still fails.
 */
const TOLERANCE = {
  // Venice rounds each clip quote to the cent; on the long clips audited here
  // (>= 20 s, >= $0.90) that is under 0.6% of the per-second rate.
  venice: 0.01,
  // Replicate's p50 is a median of recent runs and jitters a cent around
  // $0.05 per clip; the refresh keeps the higher value within a 5% band
  // (stickyMedianPrice).
  replicateMedian: 0.05,
} as const;

function expectNear(
  actual: number | undefined,
  expected: number,
  tolerance: number,
): void {
  expect(actual).toBeDefined();
  expect(Math.abs((actual ?? 0) - expected) / expected).toBeLessThanOrEqual(
    tolerance,
  );
}

function expectRatesNear(
  actual: Partial<Record<string, number>> | false | undefined,
  expected: Record<string, number>,
  tolerance: number,
): void {
  expect(actual ? Object.keys(actual).toSorted() : []).toEqual(
    Object.keys(expected).toSorted(),
  );
  for (const [resolution, rate] of Object.entries(expected)) {
    expectNear(actual ? actual[resolution] : undefined, rate, tolerance);
  }
}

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
    // POST https://api.venice.ai/api/v1/video/quote (2026-12-27, no key):
    // 20s default/720p = $3.78 -> 18.9 cr/s; 20s 480p = $1.68 -> 8.4 cr/s.
    expectNear(venice.creditCostPerSecond, 18.9, TOLERANCE.venice);
    expectRatesNear(
      venice.pricingByResolution,
      { "480p": 8.4, "720p": 18.9 },
      TOLERANCE.venice,
    );
  });

  it("HappyWan on Venice bills omitted resolution at the 1080p rate", () => {
    const venice = videoGenModelDefinitions[
      VideoGenModelId.HAPPYWAN
    ].providers.find((p) => p.apiProvider === ApiProvider.VENICE_AI);
    // 2026-12-27 quotes for 10 s: 480p $0.65, 720p $1.30, 1080p $2.60
    // (the default when no resolution is sent).
    expectNear(venice?.creditCostPerSecond, 26, TOLERANCE.venice);
    expectRatesNear(
      venice && "pricingByResolution" in venice && venice.pricingByResolution,
      { "480p": 6.5, "720p": 13, "1080p": 26 },
      TOLERANCE.venice,
    );
  });

  it("HappyWan Prime on Venice reflects current video/quote rates", () => {
    const venice = videoGenModelDefinitions[
      VideoGenModelId.HAPPYWAN_PRIME
    ].providers.find((p) => p.apiProvider === ApiProvider.VENICE_AI);
    // 2026-12-27 quotes for 10 s: 480p $0.88, 720p $1.82, 1080p $3.64
    // (the default when no resolution is sent).
    expectNear(venice?.creditCostPerSecond, 36.4, TOLERANCE.venice);
    expectRatesNear(
      venice && "pricingByResolution" in venice && venice.pricingByResolution,
      { "480p": 8.8, "720p": 18.2, "1080p": 36.4 },
      TOLERANCE.venice,
    );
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
    // https://replicate.com/meta/musicgen (2027-01-01): p50price "$0.043" -> 4.3 cr.
    // The p50 median moves a cent either way between refreshes (4.9 on 12-12,
    // 5.1 on 12-17, 5 on 12-18).
    expectNear(replicate.creditCostPerClip, 4.3, TOLERANCE.replicateMedian);
    // The unbottled relay row refreshes from prod (markup moves); it must
    // never resell below the upstream clip price.
    expect(unbottled.creditCostPerClip ?? 0).toBeGreaterThanOrEqual(
      replicate.creditCostPerClip ?? 0,
    );
  });
});
