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

import { ModalityResolver } from "../ai-stream/repository/core/modality-resolver";
import {
  type AgentEnvAvailability,
  getEnvAvailability,
} from "../env-availability";
import { COMPANION_SKILLS, DEFAULT_SKILLS } from "./config";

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
});
