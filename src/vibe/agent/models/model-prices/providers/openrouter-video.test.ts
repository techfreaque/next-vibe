import { describe, expect, it } from "bun:test";

import { parsePricingSkus } from "./openrouter-video";

describe("OpenRouter video pricing SKUs", () => {
  it("folds quality-split SKUs into their resolution at the higher rate", () => {
    // FLUX 3.1 Video, GET https://openrouter.ai/api/v1/videos/models (2026-12-11).
    const parsed = parsePricingSkus(
      {
        cents_per_second_output_low_720p: "10",
        cents_per_second_output_high_720p: "12",
        cents_per_second_output_low_1080p: "20",
        cents_per_second_output_high_1080p: "22",
        cents_per_second_output_low_2k: "26",
        cents_per_second_output_high_2k: "28",
        cents_per_second_output_low_4k: "39",
        cents_per_second_output_high_4k: "41",
        cents_per_second_reference_high_720p: "13",
      },
      ["720p", "1080p", "2K", "4K"],
      true,
    );
    expect(parsed.baseUsdPerSecond).toBe(0.12);
    expect(parsed.byResolution).toEqual({
      "720p": 0.12,
      "1080p": 0.22,
      "2K": 0.28,
      "4K": 0.41,
    });
  });
});
