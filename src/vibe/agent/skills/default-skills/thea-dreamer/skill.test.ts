import { describe, expect, it } from "bun:test";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { DEFAULT_CHAT_MODEL_ID } from "../../../ai-stream/constants";
import {
  type ChatModelOption,
  getBestChatModel,
} from "../../../ai-stream/models";
import { getEnvAvailability } from "../../../availability/env-availability";
import { calculateCreditCost } from "../../../models/models";
import { pickSkillVariant } from "../../variants/pick-variant";
import { THEA_VARIANTS } from "../_shared/companion-selections";
import { theaDreamerSkill } from "./skill";

const user: JwtPayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-000000000003",
  leadId: "00000000-0000-4000-8000-000000000001",
  roles: [UserPermissionRole.CUSTOMER],
};

/** The model of a favorite that names this variant, or none. */
async function modelOf(
  variants: typeof THEA_VARIANTS,
  variantId: string | null,
): Promise<ChatModelOption> {
  const variant = pickSkillVariant(variants, variantId);
  const model =
    variant &&
    getBestChatModel(variant.modelSelection, user, {
      ...(await getEnvAvailability()),
      openRouter: true,
      nanoGPT: true,
      veniceAI: true,
      uncensoredAI: true,
      claudeCode: false,
      unbottledSystem: false,
      unbottledForce: false,
    });
  if (!model) {
    // oxlint-disable-next-line restricted/restricted-syntax -- a test fails by throwing
    throw new Error(`No route for ${variantId}`);
  }
  return model;
}

describe("the model of a nightly memory run", () => {
  it("costs no more than the chat default when nobody picked one", async () => {
    const night = await modelOf(theaDreamerSkill.variants, null);
    const chat = await modelOf(THEA_VARIANTS, null);
    expect(chat.id).toBe(DEFAULT_CHAT_MODEL_ID);
    const price = (model: ChatModelOption): number =>
      calculateCreditCost(model, 30_000, 5_000);
    expect(price(night)).toBeGreaterThan(0);
    expect(price(night)).toBeLessThanOrEqual(price(chat));
  });

  it("stays what a person picked", async () => {
    for (const { id } of THEA_VARIANTS) {
      expect((await modelOf(theaDreamerSkill.variants, id)).id).toBe(
        (await modelOf(THEA_VARIANTS, id)).id,
      );
    }
  });
});
