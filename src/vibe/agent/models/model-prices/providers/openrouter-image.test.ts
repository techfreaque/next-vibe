import { describe, expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { agentEnv } from "../../../env";
import { ImageGenModelId } from "../../../media/image-generation/models";
import { OpenRouterImagePriceFetcher } from "./openrouter-image";

const fluxModel = "black-forest-labs/flux-3-1-image";

async function fetchFluxPrices(variants: Record<string, number>) {
  const originalKey = agentEnv.OPENROUTER_API_KEY;
  const fetchMock = spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json({ data: [{ id: fluxModel }] }))
    .mockResolvedValueOnce(
      Response.json({
        id: fluxModel,
        endpoints: [
          {
            provider_slug: "black-forest-labs",
            pricing: Object.entries(variants).map(([variant, cost_usd]) => ({
              billable: "output_image",
              unit: "image",
              variant,
              cost_usd,
            })),
          },
        ],
      }),
    );
  try {
    agentEnv.OPENROUTER_API_KEY = "test-key";
    return await new OpenRouterImagePriceFetcher().fetch(
      createEndpointLogger(false, defaultLocale),
    );
  } finally {
    agentEnv.OPENROUTER_API_KEY = originalKey;
    fetchMock.mockRestore();
  }
}

describe("OpenRouter FLUX 3.1 image prices", () => {
  it("uses the high-quality default for a request without quality or resolution", async () => {
    const result = await fetchFluxPrices({
      low_1k: 0.0075,
      high_1k: 0.015,
      high_2k: 0.03,
    });
    expect(result.updates).toContainEqual(
      expect.objectContaining({
        modelId: ImageGenModelId.FLUX_3_1_IMAGE,
        field: "creditCostPerImage",
        value: 1.5,
      }),
    );
    expect(result.settingsUpdates).toEqual([]);
  });

  it("reports a missing quote for the default instead of using a cheaper mode", async () => {
    const result = await fetchFluxPrices({ low_1k: 0.0075, high_2k: 0.03 });
    expect(result.updates).toEqual([]);
    expect(result.failures).toContainEqual(
      expect.objectContaining({
        modelId: ImageGenModelId.FLUX_3_1_IMAGE,
        reason: expect.stringContaining("no price for default variant high_1k"),
      }),
    );
  });
});

describe("OpenRouter reference image surcharge", () => {
  it("keeps the published price of an input image with the route", async () => {
    const originalKey = agentEnv.OPENROUTER_API_KEY;
    const providerModel = "qwen/qwen-image-3";
    const fetchMock = spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ data: [{ id: providerModel }] }))
      .mockResolvedValueOnce(
        Response.json({
          id: providerModel,
          endpoints: [
            {
              provider_slug: "alibaba",
              pricing: [
                { billable: "input_image", unit: "image", cost_usd: 0.003 },
                { billable: "output_image", unit: "image", cost_usd: 0.03 },
              ],
            },
          ],
        }),
      );
    try {
      agentEnv.OPENROUTER_API_KEY = "test-key";
      const result = await new OpenRouterImagePriceFetcher().fetch(
        createEndpointLogger(false, defaultLocale),
      );
      expect(result.settingsUpdates).toContainEqual(
        expect.objectContaining({
          providerModel,
          field: "creditCostPerReferenceImage",
          tsLiteral: "0.3",
        }),
      );
    } finally {
      agentEnv.OPENROUTER_API_KEY = originalKey;
      fetchMock.mockRestore();
    }
  });
});
