/**
 * Per-route input modalities.
 *
 * Prod 2026-11-30: the default vision bridge (DeepSeek V4.1 Flash
 * Uncensored) ran on its OpenUncensored route, which drops image parts. The
 * describe_image tool got the stored file as bytes, the route never passed it
 * on, and the model answered from the prompt alone. A route that cannot take
 * images declares `inputs: ["text"]`: chat turns on it gap-fill, and the
 * vision bridge never picks it. Pure catalogue tests, no network.
 */

import { describe, expect, it } from "bun:test";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import type { AgentEnvAvailability } from "../env-availability";
import { ApiProvider } from "../models/models";
import { DEFAULT_IMAGE_VISION_MODEL_SELECTION } from "./constants";
import {
  chatModelDefinitions,
  ChatModelId,
  chatModelOptionsPool,
  getChatModelForUser,
} from "./models";
import { supportsAttachmentNatively } from "./repository/context/attachments";
import {
  getBestImageVisionModel,
  ImageVisionModelId,
  imageVisionModelOptions,
} from "./vision-models";

const publicUser: JwtPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-4000-8000-000000000001",
  roles: [UserPermissionRole.PUBLIC],
};

const directOnly: AgentEnvAvailability = {
  openRouter: true,
  claudeCode: false,
  voice: false,
  braveSearch: false,
  mojeekSearch: false,
  yepSearch: false,
  kagiSearch: false,
  anySearch: false,
  uncensoredAI: false,
  freedomGPT: false,
  gabAI: false,
  veniceAI: true,
  nanoGPT: true,
  scrappey: false,
  openAiImages: false,
  openAiStt: false,
  replicate: false,
  falAi: false,
  modelsLab: false,
  edenAiStt: false,
  deepgram: false,
  openAiTts: false,
  edenAiTts: false,
  elevenlabs: false,
  unbottledSystem: false,
  unbottledForce: false,
};

const allUncensoredRoutes: AgentEnvAvailability = {
  ...directOnly,
  openUncensored: true,
  refuseless: true,
};

const TEXT_ONLY_ROUTES = new Set<ApiProvider>([
  ApiProvider.OPENUNCENSORED,
  ApiProvider.REFUSELESS,
]);

const png = { mimeType: "image/png" };

describe("route-level input modalities", () => {
  const modelId = ChatModelId.VENICE_DEEPSEEK_V4_1_FLASH_UNCENSORED;

  it("keeps the model-level inputs on routes without an override", () => {
    const routes = chatModelOptionsPool.filter((o) => o.id === modelId);
    expect(routes.length).toBeGreaterThan(2);
    for (const option of routes) {
      const expected = TEXT_ONLY_ROUTES.has(option.apiProvider)
        ? ["text"]
        : chatModelDefinitions[modelId].inputs;
      expect(`${option.apiProvider} ${option.inputs.join(",")}`).toBe(
        `${option.apiProvider} ${expected.join(",")}`,
      );
    }
  });

  it("a chat turn on a text-only route bridges images instead of sending them raw", () => {
    const picked = getChatModelForUser(modelId, publicUser, allUncensoredRoutes);
    expect(TEXT_ONLY_ROUTES.has(picked.apiProvider)).toBe(true);
    expect(supportsAttachmentNatively(png, picked)).toBe(false);
  });

  it("the vision bridge pool never holds an image-dropping route", () => {
    for (const option of imageVisionModelOptions) {
      expect(
        TEXT_ONLY_ROUTES.has(option.apiProvider) &&
          String(option.id) === String(modelId),
      ).toBe(false);
      expect(option.inputs).toContain("image");
    }
  });

  it("the default vision bridge skips the cheaper text-only routes", () => {
    const vision = getBestImageVisionModel(
      DEFAULT_IMAGE_VISION_MODEL_SELECTION,
      publicUser,
      allUncensoredRoutes,
    );
    expect(vision).not.toBeNull();
    expect(vision?.id).toBe(ImageVisionModelId.VENICE_DEEPSEEK_V4_1_FLASH_UNCENSORED);
    expect(TEXT_ONLY_ROUTES.has(vision?.apiProvider ?? ApiProvider.OPENROUTER))
      .toBe(false);
    expect(vision?.inputs).toContain("image");
  });
});

describe("GLM 5.3 Flash Uncensored on OpenUncensored", () => {
  // Prod 2026-12-03: as the describe-image fallback this route answered 4 of 4
  // times without the image ("the image data wasn't included").
  const modelId = ChatModelId.GLM_5_3_FLASH_UNCENSORED;

  it("is text-only and stays out of the vision bridge pool", () => {
    const route = chatModelOptionsPool.find(
      (o) => o.id === modelId && o.apiProvider === ApiProvider.OPENUNCENSORED,
    );
    expect(route?.inputs).toEqual(["text"]);
    expect(
      imageVisionModelOptions.some(
        (option) =>
          String(option.id) === String(modelId) &&
          option.apiProvider === ApiProvider.OPENUNCENSORED,
      ),
    ).toBe(false);
    expect(
      imageVisionModelOptions.some(
        (option) => String(option.id) === String(modelId),
      ),
    ).toBe(true);
  });
});
