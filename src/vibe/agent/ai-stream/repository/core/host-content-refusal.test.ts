/**
 * What the user reads when the host running a model refuses the request
 * under its own content rules and no other route took it (prod 2026-12-20
 * gpapbgzermPl1Dhp: NanoGPT refused DealignAI Qwen4, its only route).
 */
import { describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import type { AgentEnvAvailability } from "../../../availability/env-availability";
import { ApiProvider } from "../../../models/models";
import { ContentLevel } from "../../../skills/enum";
import {
  ChatModelId,
  chatModelOptionsPool,
  getChatModelById,
} from "../../models";
import { scopedTranslation } from "../../stream/i18n";
import { hostContentRefusalMessage } from "./route-refusal-failover";

const { t } = scopedTranslation.scopedT(defaultLocale);

const guest: JWTPublicPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-4000-8000-000000000002",
  roles: [UserPermissionRole.PUBLIC],
};

const allProviders: AgentEnvAvailability = {
  openRouter: true,
  claudeCode: false,
  voice: false,
  braveSearch: false,
  mojeekSearch: false,
  yepSearch: false,
  kagiSearch: false,
  anySearch: false,
  uncensoredAI: true,
  freedomGPT: true,
  gabAI: true,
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

const nanoOnly: AgentEnvAvailability = {
  ...allProviders,
  openRouter: false,
  uncensoredAI: false,
  freedomGPT: false,
  gabAI: false,
  veniceAI: false,
  openUncensored: false,
};

function dealignRoute(): (typeof chatModelOptionsPool)[number] {
  const route = chatModelOptionsPool.find(
    (option) =>
      option.id === ChatModelId.QWEN4_DEALIGNAI &&
      option.apiProvider === ApiProvider.NANO_GPT,
  );
  return route ?? expect.unreachable("DealignAI Qwen4 needs a NanoGPT route");
}

describe("hostContentRefusalMessage", () => {
  it("names the host, the model and uncensored models on other hosts", () => {
    const refused = dealignRoute();
    const text = hostContentRefusalMessage(t, refused, guest, allProviders);
    expect(text).toStartWith(
      `NanoGPT runs ${getChatModelById(ChatModelId.QWEN4_DEALIGNAI).name} and refused this request under its own content rules.`,
    );
    expect(text).toContain("We filter nothing ourselves.");
    const listed = text.split("can take it: ")[1]?.replace(/\.$/, "") ?? "";
    const names = listed.split(", ");
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      // The first route a turn of each named model takes is another host's,
      // and the list never repeats the refused model.
      const route = chatModelOptionsPool.find(
        (option) =>
          getChatModelById(option.id).name === name &&
          option.apiProvider !== ApiProvider.NATIVE_AGENT,
      );
      expect(route?.apiProvider).not.toBe(ApiProvider.NANO_GPT);
      expect(route?.id).not.toBe(ChatModelId.QWEN4_DEALIGNAI);
      expect(route?.content).toBe(ContentLevel.UNCENSORED);
    }
  });

  it("says retry or rephrase when no other host can take it", () => {
    const text = hostContentRefusalMessage(t, dealignRoute(), guest, nanoOnly);
    expect(text).toContain("We filter nothing ourselves.");
    expect(text).toEndWith("Retry, rephrase it, or pick another model.");
  });
});
