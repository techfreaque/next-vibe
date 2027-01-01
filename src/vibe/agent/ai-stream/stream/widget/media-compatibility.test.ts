import { describe, expect, it } from "bun:test";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import type { AgentEnvAvailability } from "../../../availability/env-availability";
import { ContentLevel } from "../../../skills/enum";
import {
  ChatModelId,
  getChatModelForUser,
} from "../../models";
import { recommendMediaModel } from "./media-compatibility";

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
const artemis = getChatModelForUser(ChatModelId.DRUMMER_ARTEMIS_31B, user, availability);

describe("model suggested after a rejected attachment", () => {
  it("is an uncensored model that takes the picture itself", () => {
    const model = recommendMediaModel({
      model: artemis,
      media: ["image"],
      imageOutput: false,
      user,
      availability,
    });
    expect(model?.content).toBe(ContentLevel.UNCENSORED);
    expect(model?.inputs).toContain("image");
    expect(model?.outputs).toContain("text");
    expect(model?.id).not.toBe(ChatModelId.VENICE_DEEPSEEK_V4_1_FLASH_UNCENSORED);
  });
});
