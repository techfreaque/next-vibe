/**
 * A MANUAL model pick resolves to that model (or its successor), never to the
 * selection's filter match. The stream then refuses an unservable pick by name
 * before any charge (Max 2026-12-18: never substitute a different model).
 *
 * Prod-like e2e 2026-12-18: the Uncensored variant's uncensored-lm pick ran as
 * glm-5.3-uncensored on an instance without an uncensored.ai key.
 */
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { describe, expect, it } from "vitest";

import type { AgentEnvAvailability } from "../../../availability/env-availability";
import { ContentLevel, ModelSelectionType } from "../../../skills/enum";
import { SttModelId } from "../../../media/speech-to-text/models";
import { ChatModelId } from "../../models";
import { ImageVisionModelId } from "../../vision-models";
import { ModalityResolver, resolveChatModelId } from "./modality-resolver";

const guest: JWTPublicPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-4000-8000-000000000001",
  roles: [UserPermissionRole.PUBLIC],
};

/** No uncensored.ai key, OpenUncensored configured (GLM 5.3 Uncensored servable). */
const noUncensoredAi: AgentEnvAvailability = {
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

const uncensoredPick = {
  selectionType: ModelSelectionType.MANUAL,
  manualModelId: ChatModelId.UNCENSORED_LM_V1_2,
  contentRange: { min: ContentLevel.UNCENSORED, max: ContentLevel.UNCENSORED },
};

describe("resolveChatModelId: manual picks", () => {
  it("keeps a favorite's unservable pick instead of the filter's best match", () => {
    expect(
      resolveChatModelId(uncensoredPick, undefined, guest, noUncensoredAi),
    ).toBe(ChatModelId.UNCENSORED_LM_V1_2);
  });

  it("keeps a skill variant's unservable pick instead of the filter's best match", () => {
    expect(
      resolveChatModelId(undefined, uncensoredPick, guest, noUncensoredAi),
    ).toBe(ChatModelId.UNCENSORED_LM_V1_2);
  });

  it("still resolves a FILTER selection to its best servable match", () => {
    expect(
      resolveChatModelId(
        {
          selectionType: ModelSelectionType.FILTERS,
          contentRange: {
            min: ContentLevel.UNCENSORED,
            max: ContentLevel.UNCENSORED,
          },
        },
        undefined,
        guest,
        noUncensoredAi,
      ),
    ).not.toBeNull();
  });
});

describe("bridge models: manual picks", () => {
  const favorite = {
    skillId: "",
    voiceModelSelection: null,
    sttModelSelection: null,
    imageVisionModelSelection: null,
    videoVisionModelSelection: null,
    audioVisionModelSelection: null,
    imageGenModelSelection: null,
    musicGenModelSelection: null,
    videoGenModelSelection: null,
  };

  it("never transcribes with the skill's or the default model when the favorite's STT pick cannot run", () => {
    expect(
      ModalityResolver.resolveSttModel(
        {
          favorite: {
            ...favorite,
            sttModelSelection: {
              selectionType: ModelSelectionType.MANUAL,
              manualModelId: SttModelId.DEEPGRAM_NOVA_2,
            },
          },
          skill: null,
        },
        guest,
        noUncensoredAi,
      ),
    ).toBeNull();
  });

  it("refuses an image-vision pick that cannot read images here instead of running another model", () => {
    const ctx = {
      favorite: {
        ...favorite,
        imageVisionModelSelection: {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: ImageVisionModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
          contentRange: {
            min: ContentLevel.UNCENSORED,
            max: ContentLevel.UNCENSORED,
          },
        },
      },
      skill: null,
    };
    const noImageRoute = {
      ...noUncensoredAi,
      nanoGPT: false,
      openUncensored: false,
    };
    expect(
      ModalityResolver.resolveImageVisionModel(ctx, guest, noImageRoute),
    ).toBeNull();
    expect(
      ModalityResolver.noVisionModelReason("image", ctx, guest, noImageRoute),
    ).toContain("not replaced by another model");
    // With its NanoGPT image routes configured, the pick itself runs.
    expect(
      ModalityResolver.resolveImageVisionModel(ctx, guest, {
        ...noUncensoredAi,
        computeCheap: false,
      })?.id,
    ).toBe(ImageVisionModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED);
  });
});
