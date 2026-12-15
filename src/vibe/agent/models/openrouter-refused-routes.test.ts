/**
 * OpenRouter refuses first-party OpenAI, Anthropic and Google models for this
 * deployment's account since 2026-12-08 (403 "violation of provider Terms Of
 * Service", account level). A catalog route there never serves a request and
 * turns every failover onto it into a refusal, so the catalogs carry none.
 * Open weight models (gpt-oss, Gemma) stay on OpenRouter. Delete this guard
 * when OpenRouter serves these models again and the routes are re-added.
 */

import { describe, expect, it } from "bun:test";

import { chatModelDefinitions } from "../ai-stream/models-definitions";
import {
  getImageGenModelById,
  getImageGenRoutes,
  ImageGenModelId,
  imageGenModelDefinitions,
} from "../image-generation/models";
import { musicGenModelDefinitions } from "../music-generation/models";
import { videoGenModelDefinitions } from "../video-generation/models";
import { ApiProvider } from "./models";

function isRefusedOpenRouterRoute(route: {
  apiProvider: ApiProvider;
  providerModel: string;
}): boolean {
  if (route.apiProvider !== ApiProvider.OPENROUTER) {
    return false;
  }
  if (
    route.providerModel.startsWith("openai/gpt-oss") ||
    route.providerModel.startsWith("google/gemma")
  ) {
    return false;
  }
  return /^(openai|anthropic|google)\//.test(route.providerModel);
}

const catalogs = [
  ["chat", chatModelDefinitions],
  ["image", imageGenModelDefinitions],
  ["video", videoGenModelDefinitions],
  ["music", musicGenModelDefinitions],
] as const;

describe("OpenRouter account-level refusal", () => {
  it("no catalog routes a first-party OpenAI/Anthropic/Google model to OpenRouter", () => {
    const refused: string[] = [];
    for (const [name, defs] of catalogs) {
      for (const [id, def] of Object.entries(defs)) {
        for (const route of def.providers) {
          if (isRefusedOpenRouterRoute(route)) {
            refused.push(`${name}:${id}:${route.providerModel}`);
          }
        }
      }
    }
    // LLM image models are built from chat routes outside the definitions.
    const imageRoutes = Object.values(ImageGenModelId).flatMap((id) =>
      getImageGenRoutes(id),
    );
    for (const option of imageRoutes) {
      if (isRefusedOpenRouterRoute(option)) {
        refused.push(`image-option:${option.id}:${option.providerModel}`);
      }
    }
    expect(refused).toEqual([]);
  });

  it("open weight models keep their OpenRouter route", () => {
    const gptOss = Object.values(chatModelDefinitions).flatMap((def) =>
      def.providers.filter(
        (route) =>
          route.apiProvider === ApiProvider.OPENROUTER &&
          route.providerModel.startsWith("openai/gpt-oss"),
      ),
    );
    expect(gptOss.length).toBeGreaterThan(0);
  });

  it("GPT-5 image models that only had the OpenRouter route resolve to GPT Image 2.6", () => {
    expect(getImageGenModelById(ImageGenModelId.GPT_5_IMAGE_MINI)?.id).toBe(
      ImageGenModelId.GPT_IMAGE_2_6_FLARE,
    );
    expect(getImageGenModelById(ImageGenModelId.GPT_5_IMAGE)?.id).toBe(
      ImageGenModelId.GPT_IMAGE_2_6_SUNBURST,
    );
    expect(getImageGenModelById(ImageGenModelId.GPT_5_4_IMAGE_2)?.id).toBe(
      ImageGenModelId.GPT_IMAGE_2_6_SUNBURST,
    );
    expect(
      getImageGenRoutes(ImageGenModelId.GPT_5_IMAGE).length,
    ).toBeGreaterThan(0);
  });
});
