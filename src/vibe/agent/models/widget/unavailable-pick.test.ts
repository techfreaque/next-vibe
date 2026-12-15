import { describe, expect, test } from "bun:test";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { ChatModelId, chatModelOptionsIndex } from "../../ai-stream/models";
import type { AgentEnvAvailability } from "../../env-availability";
import { ModelSelectionType } from "../../skills/enum";
import { unavailableManualPickName } from "./model-selector";

const user: JWTPublicPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-4000-8000-000000000000",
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
  veniceAI: false,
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

function option(
  id: ChatModelId,
): NonNullable<(typeof chatModelOptionsIndex)[string]> {
  const found = chatModelOptionsIndex[id];
  if (!found) {
    throw new Error(`fixture model ${id} missing`);
  }
  return found;
}

describe("saved pick without a route", () => {
  test("names the picked model when the selection resolved to another one", () => {
    const fallback = option(ChatModelId.CLAUDE_SONNET_5_5);
    expect(
      unavailableManualPickName(
        {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: ChatModelId.GPT_5_5_PRO,
        },
        fallback,
        user,
        availability,
      ),
    ).toBe(option(ChatModelId.GPT_5_5_PRO).name);
  });

  test("stays silent when the pick itself serves", () => {
    const picked = option(ChatModelId.CLAUDE_SONNET_5_5);
    expect(
      unavailableManualPickName(
        {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: ChatModelId.CLAUDE_SONNET_5_5,
        },
        picked,
        user,
        availability,
      ),
    ).toBeNull();
  });

  test("stays silent for filter-based selections", () => {
    expect(
      unavailableManualPickName(
        { selectionType: ModelSelectionType.FILTERS },
        option(ChatModelId.CLAUDE_SONNET_5_5),
        user,
        availability,
      ),
    ).toBeNull();
  });
});
