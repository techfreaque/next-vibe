import { expect, it } from "bun:test";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import type { AgentEnvAvailability } from "../../availability/env-availability";
import { ContentLevel } from "../../skills/enum";
import { getImageGenModelById, ImageGenModelId } from "./models";
import { getImageRefusalRetry, imageRefusalResultSchema } from "./refusal-retry";

const user = {
  isPublic: true,
  leadId: "11111111-1111-4111-8111-111111111111",
  roles: [UserPermissionRole.PUBLIC],
} satisfies Parameters<typeof getImageRefusalRetry>[2];

const availability: AgentEnvAvailability = {
  openRouter: false,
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
  nanoGPT: false,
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

const args = {
  prompt: "Keep the red kite. Change the sky to blue.",
  inputMediaUrl: "https://example.com/kite.png",
  aspectRatio: "16:9",
};
const result = imageRefusalResultSchema.parse({
  modelUsed: ImageGenModelId.GEMINI_3_PRO_IMAGE_PREVIEW,
  refusal: { kind: "contentPolicy", message: "The provider declined the prompt." },
});

it("prepares the same prompt and reference for an available uncensored edit model", () => {
  const request = getImageRefusalRetry(args, result, user, availability);
  expect(request).toMatchObject(args);
  if (!request?.model) {
    expect.unreachable("no uncensored edit model selected");
  }
  const model = getImageGenModelById(request.model);
  expect(model?.content).toBe(ContentLevel.UNCENSORED);
  expect(model?.inputs).toContain("image");
});

it("offers an uncensored retry when an open filtered model refuses", () => {
  const request = getImageRefusalRetry(
    args,
    { ...result, modelUsed: ImageGenModelId.SEEDREAM_5_5_UNCENSORED },
    user,
    availability,
  );
  expect(request).toMatchObject(args);
  if (!request?.model) {
    expect.unreachable("no uncensored edit model selected");
  }
  const model = getImageGenModelById(request.model);
  expect(model?.content).toBe(ContentLevel.UNCENSORED);
  expect(model?.inputs).toContain("image");
});

it("does not offer an uncensored retry for reference errors, uncensored models or unavailable models", () => {
  expect(getImageRefusalRetry(args, {
    ...result,
    refusal: { ...result.refusal, kind: "reference" },
  }, user, availability)).toBeUndefined();
  expect(getImageRefusalRetry(args, {
    ...result,
    modelUsed: ImageGenModelId.CHROMA,
  }, user, availability)).toBeUndefined();
  expect(getImageRefusalRetry(args, result, user, {
    ...availability,
    veniceAI: false,
  })).toBeUndefined();
});
