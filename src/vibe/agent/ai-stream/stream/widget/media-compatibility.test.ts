import { describe, expect, it } from "bun:test";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import type { AgentEnvAvailability } from "../../../availability/env-availability";
import { ContentLevel } from "../../../skills/enum";
import {
  ChatModelId,
  getChatModelForUser,
  getChatModelInputsForUser,
} from "../../models";
import { assessMediaRequest, recommendMediaModel, requestsImage } from "./media-compatibility";

const user: JwtPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-4000-8000-000000000001",
  roles: [UserPermissionRole.PUBLIC],
};
const availability: AgentEnvAvailability = {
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
  openUncensored: true,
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
const image = { type: "image/png" };
const artemis = getChatModelForUser(ChatModelId.DRUMMER_ARTEMIS_31B, user, availability);
const draft = {
  model: artemis,
  modelInputs: artemis.inputs,
  content: "Describe this",
  attachments: [image],
  acceptedMedia: { image: false, audio: false, video: false },
  canUseImageTool: false,
};

describe("media compatibility before sending", () => {
  it("holds an Artemis upload when no image bridge is available and suggests a native uncensored model", () => {
    const result = assessMediaRequest(draft);
    expect(result.needsAttachmentSupport).toBe(true);
    expect(result.canSend).toBe(false);
    const model = recommendMediaModel({
      model: artemis,
      media: result.attachedMedia,
      imageOutput: false,
      user,
      availability,
    });
    expect(model?.content).toBe(ContentLevel.UNCENSORED);
    expect(model?.inputs).toContain("image");
    expect(model?.outputs).toContain("text");
    expect(model?.id).not.toBe(ChatModelId.VENICE_DEEPSEEK_V4_1_FLASH_UNCENSORED);
    expect(
      assessMediaRequest({
        ...draft,
        model,
        modelInputs: model?.inputs ?? [],
        acceptedMedia: { ...draft.acceptedMedia, image: true },
      }),
    ).toMatchObject({ needsAttachmentSupport: false, canSend: true });
  });

  it("says so when none of a picture model's picture routes is set up here", () => {
    const id = ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED;
    const withRoutes = (routes: Partial<AgentEnvAvailability>): boolean => {
      const here = {
        ...availability,
        nanoGPT: false,
        openUncensored: false,
        computeCheap: true,
        ...routes,
      };
      const model = getChatModelForUser(id, user, here);
      return assessMediaRequest({
        ...draft,
        model,
        modelInputs: getChatModelInputsForUser(model, user, here),
        acceptedMedia: { ...draft.acceptedMedia, image: true },
      }).needsAttachmentSupport;
    };
    expect(withRoutes({})).toBe(true);
    expect(withRoutes({ nanoGPT: true })).toBe(false);
  });

  it("keeps description bridging and text extraction available", () => {
    expect(
      assessMediaRequest({
        ...draft,
        acceptedMedia: { ...draft.acceptedMedia, image: true },
      }),
    ).toMatchObject({ needsAttachmentSupport: true, canSend: true });
    expect(
      assessMediaRequest({
        ...draft,
        attachments: [{ type: "application/pdf" }, { type: "text/plain" }],
      }),
    ).toMatchObject({ needsAttachmentSupport: false, canSend: true });
  });

  it("requires the image tool or an image-output model for a direct image request", () => {
    const request = { ...draft, content: "Generate an image of a dog", attachments: [] };
    expect(assessMediaRequest(request)).toMatchObject({
      needsImageOutput: true,
      canSend: false,
    });
    expect(assessMediaRequest({ ...request, canUseImageTool: true }).canSend).toBe(true);
    const model = recommendMediaModel({
      model: artemis,
      media: [],
      imageOutput: true,
      user,
      // Image-output models (Gemini/GPT image) run through the unbottled
      // system provider since OpenRouter stopped serving them to us.
      availability: { ...availability, unbottledSystem: true },
    });
    expect(model?.outputs).toContain("image");
    expect(assessMediaRequest({ ...request, model })).toMatchObject({
      needsImageOutput: false,
      canSend: true,
    });
  });
});

describe("direct image request", () => {
  it.each([
    "/image a still lake",
    "Create a picture of a still lake",
    "Could you generate a picture of the lake?",
    "Erstell mir bitte ein Bild von einem ruhigen See",
    "Wygeneruj obraz jeziora",
    "Crea una imagen de un lago",
    "Crée une image de lac",
    "Crea un'immagine di un lago",
    "Vytvor obrázok jazera",
    "एक तस्वीर बनाइए",
  ])("recognizes %s", (text) => {
    expect(requestsImage(text)).toBe(true);
  });

  it.each([
    "How do I generate an image?",
    "Explain what ‘draw a picture’ means",
    "Create an image description of this text",
    "Draw up an image licensing agreement",
    "Create an image prompt for a still lake",
    "/image",
  ])("keeps %s in text chat", (text) => {
    expect(requestsImage(text)).toBe(false);
  });
});
