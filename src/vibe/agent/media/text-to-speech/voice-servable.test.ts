import { describe, expect, it } from "bun:test";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import type { AgentEnvAvailability } from "../../availability/env-availability";
import { isTtsVoiceServable, TtsModelId } from "./models";

const user: JWTPublicPayloadType = {
  isPublic: true,
  roles: [UserPermissionRole.PUBLIC],
  leadId: "test-lead",
};

const base: AgentEnvAvailability = {
  nanoGPT: false,
  openAiTts: true,
  edenAiTts: false,
  openRouter: false,
  elevenlabs: false,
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
  veniceAI: false,
  scrappey: false,
  openAiImages: false,
  openAiStt: false,
  replicate: false,
  falAi: false,
  modelsLab: false,
  edenAiStt: false,
  deepgram: false,
  unbottledSystem: false,
  unbottledForce: false,
};

describe("isTtsVoiceServable", () => {
  it("rejects a voice whose only routes are not configured", () => {
    expect(isTtsVoiceServable(TtsModelId.ELEVENLABS_RACHEL, user, base)).toBe(
      false,
    );
  });

  it("accepts the voice once one of its routes is configured", () => {
    expect(
      isTtsVoiceServable(TtsModelId.ELEVENLABS_RACHEL, user, {
        ...base,
        elevenlabs: true,
      }),
    ).toBe(true);
    expect(isTtsVoiceServable(TtsModelId.OPENAI_FABLE, user, base)).toBe(true);
  });
});
