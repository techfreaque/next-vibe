/**
 * /v1 calls honour the route stall breaker like chat turns. Prod 2026-12-07
 * 22:46-22:49: NanoGPT's YetaLabs Kimi K3.1 Pro abliterated route was held
 * after a stall, yet two more API calls were sent to it and failed busy.
 */

import { afterEach, expect, it, mock } from "bun:test";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import {
  clearRouteStalls,
  recordRouteStall,
} from "next-vibe/agent/ai-stream/providers/routing/route-stall-breaker";
import type { AgentEnvAvailability } from "next-vibe/agent/availability/env-availability";
import { ApiProvider } from "next-vibe/agent/models/models";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";

import { scopedTranslation } from "../i18n";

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
void mock.module("next-vibe/agent/availability/env-availability", () => ({
  envAvailability: availability,
  getEnvAvailability: (): Promise<AgentEnvAvailability> =>
    Promise.resolve(availability),
}));

const payer: JwtPrivatePayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-0000000000a1",
  leadId: "00000000-0000-4000-8000-0000000000b1",
  roles: [UserPermissionRole.CUSTOMER],
};

afterEach(() => {
  clearRouteStalls();
});

it("serves the model's next route while its first route is held", async () => {
  const { resolveV1Model } = await import("./execution");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const info = mock<EndpointLogger["info"]>();
  const logger = { ...createEndpointLogger(false, defaultLocale), info };

  const first = await resolveV1Model(
    "kimi-k3.1-pro-uncensored",
    payer,
    t,
    logger,
    defaultLocale,
  );
  // OpenUncensored is Kimi K3.1 Pro Uncensored's preferred route (Max 2026-12-08).
  expect(first.ok && first.model.apiProvider).toBe(ApiProvider.OPENUNCENSORED);
  expect(info).not.toHaveBeenCalled();

  recordRouteStall(ApiProvider.OPENUNCENSORED, "kimi-k3.1-pro-uncensored", {
    kind: "busy-on-retry",
  });
  const held = await resolveV1Model(
    "kimi-k3.1-pro-uncensored",
    payer,
    t,
    logger,
    defaultLocale,
  );
  // Its failover is the NanoGPT YetaLabs route.
  expect(held.ok && held.model.providerModel).toBe(
    "yetalabs/kimi-k3.1-pro-abliterated",
  );
  expect(info).toHaveBeenCalledWith(
    "[v1] Route failover after an upstream stall",
    {
      model: "kimi-k3.1-pro-uncensored",
      stalledProvider: ApiProvider.OPENUNCENSORED,
      stalledProviderModel: "kimi-k3.1-pro-uncensored",
      servingProvider: ApiProvider.NANO_GPT,
      servingProviderModel: "yetalabs/kimi-k3.1-pro-abliterated",
    },
  );
});

it("refuses a retired model by name and preserves a working legacy vendor ID", async () => {
  const { resolveV1Model } = await import("./execution");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const logger = createEndpointLogger(false, defaultLocale);
  const retired = await resolveV1Model(
    "glm-5-turbo",
    payer,
    t,
    logger,
    defaultLocale,
  );
  expect(retired).toMatchObject({
    ok: false,
    error: {
      code: "model_retired",
      message:
        "GLM-5 Turbo has been retired. Choose another model to continue.",
    },
  });
  const working = await resolveV1Model(
    "claude-sonnet-4-5-20250929",
    payer,
    t,
    logger,
    defaultLocale,
  );
  expect(working.ok && working.model.id).toBe(ChatModelId.CLAUDE_SONNET_4_5);
});
