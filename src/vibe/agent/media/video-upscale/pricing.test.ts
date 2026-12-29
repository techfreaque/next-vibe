import { describe, expect, it } from "bun:test";

import { PAID_NET_CASH_PER_CREDIT_USD } from "@/products/constants";

import { getProviderFundingFactor } from "../../models/models";
import { VIDEO_UPSCALE_RESOLUTIONS, VIDEO_UPSCALE_ROUTE, videoUpscalePrice } from "./pricing";

describe("video upscale prices", () => {
  it("uses the provider minimum and rounds source duration up", () => {
    expect(videoUpscalePrice(1, "720p").upstreamUsd).toBe(0.06);
    expect(videoUpscalePrice(3.1, "1080p").upstreamUsd).toBe(0.16);
  });

  it.each(VIDEO_UPSCALE_RESOLUTIONS)("covers funding and a 30%% net margin at %s", (resolution) => {
    for (const seconds of [2, 5, 37.5, 600]) {
      const { credits, upstreamUsd } = videoUpscalePrice(seconds, resolution);
      const netRevenue = credits * PAID_NET_CASH_PER_CREDIT_USD;
      const fundedCost = upstreamUsd * getProviderFundingFactor(VIDEO_UPSCALE_ROUTE.apiProvider);
      expect(1 - fundedCost / netRevenue).toBeGreaterThanOrEqual(0.3);
    }
  });
});
