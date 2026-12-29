/**
 * Every default skill's pinned vision model runs on the production provider
 * set. A pick that cannot run is refused, never replaced (Max 2026-12-18),
 * so an unroutable pin would refuse every attachment for that skill's users
 * (12-19: quality-tester pinned Gemini 3.8 Flash for audio, which has no
 * audio route once OpenRouter refuses Google models).
 */

import { describe, expect, it } from "bun:test";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import {
  DEFAULT_AUDIO_VISION_MODEL_SELECTION,
  DEFAULT_IMAGE_VISION_MODEL_SELECTION,
  DEFAULT_VIDEO_VISION_MODEL_SELECTION,
} from "../../../ai-stream/constants";
import { ModalityResolver } from "../../../ai-stream/repository/model-choice/modality-resolver";
import {
  type AgentEnvAvailability,
  getEnvAvailability,
} from "../../../availability/env-availability";
import { COMPANION_SKILLS, DEFAULT_SKILLS } from "../../config";

const user: JwtPayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-000000000003",
  leadId: "00000000-0000-4000-8000-000000000001",
  roles: [UserPermissionRole.CUSTOMER],
};

/** The chat and media providers the hosted platform runs with. */
async function productionAvailability(): Promise<AgentEnvAvailability> {
  return {
    ...(await getEnvAvailability()),
    openRouter: true,
    claudeCode: false,
    uncensoredAI: true,
    freedomGPT: true,
    gabAI: true,
    veniceAI: true,
    nanoGPT: true,
    openUncensored: true,
    modelsLab: true,
    aimlApi: true,
    openAiImages: false,
    openAiStt: false,
    replicate: false,
    falAi: false,
    unbottledSystem: false,
    unbottledForce: false,
  };
}

describe("default skill vision picks", () => {
  it("every pinned image, video and audio vision model is routable in production", async () => {
    const availability = await productionAvailability();
    const unroutable: string[] = [];
    for (const skill of [...DEFAULT_SKILLS, ...COMPANION_SKILLS]) {
      for (const variant of skill.variants) {
        for (const modality of ["image", "video", "audio"] as const) {
          const pick = ModalityResolver.unservableVisionPick(
            modality,
            { skill: variant, favorite: null },
            user,
            availability,
          );
          if (pick) {
            unroutable.push(`${skill.id}/${variant.id} ${modality}: ${pick.id}`);
          }
        }
      }
    }
    expect(unroutable).toEqual([]);
  });

  it("the system default image, video and audio vision models are routable in production", async () => {
    const availability = await productionAvailability();
    // The defaults as a stored pick: unservableVisionPick accepts the pick
    // or its catalog successor, never another model.
    const favorite = {
      skillId: "default",
      voiceModelSelection: null,
      sttModelSelection: null,
      imageVisionModelSelection: DEFAULT_IMAGE_VISION_MODEL_SELECTION,
      videoVisionModelSelection: DEFAULT_VIDEO_VISION_MODEL_SELECTION,
      audioVisionModelSelection: DEFAULT_AUDIO_VISION_MODEL_SELECTION,
      imageGenModelSelection: null,
      musicGenModelSelection: null,
      videoGenModelSelection: null,
    };
    const unroutable = (["image", "video", "audio"] as const).flatMap(
      (modality) => {
        const pick = ModalityResolver.unservableVisionPick(
          modality,
          { skill: null, favorite },
          user,
          availability,
        );
        return pick ? [`${modality}: ${pick.id}`] : [];
      },
    );
    expect(unroutable).toEqual([]);
  });
});
