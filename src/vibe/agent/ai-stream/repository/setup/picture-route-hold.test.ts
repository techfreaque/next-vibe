/** A picture never falls back to a route that cannot see it. */
import { afterEach, expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { DefaultFolderId } from "../../../../core/execution-context";
import { ChatMessageRole } from "../../../chat/enum";
import * as agentEnvironment from "../../../env";
import { getEnvAvailability } from "../../../availability/env-availability";
import { ApiProvider } from "../../../models/models";
import {
  ChatModelId,
  chatModelOptionsPool,
  routeLacksImageInput,
} from "../../models";
import {
  clearRouteStalls,
  recordProviderModelHold,
} from "../../providers/routing/route-stall-breaker";
import { scopedTranslation } from "../../stream/i18n";
import { CreditValidatorHandler } from "../billing/credit-validator-handler";
import { runModelCreditPhase } from "./model-credit-phase";

const { t: aiStreamT } = scopedTranslation.scopedT(defaultLocale);
const MODEL = ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED;
const user: JwtPayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-0000000000d1",
  leadId: "00000000-0000-4000-8000-0000000000d2",
  roles: [UserPermissionRole.CUSTOMER],
};

async function servingRoute(
  files: File[] | null,
  heldProviders: readonly ApiProvider[],
): Promise<string> {
  for (const route of chatModelOptionsPool) {
    if (route.id === MODEL && heldProviders.includes(route.apiProvider)) {
      recordProviderModelHold(route.apiProvider, route.providerModel, {
        code: "synthetic",
        holdMs: 60_000,
        refusal: {
          status: 503,
          statusText: "Unavailable",
          body: "synthetic",
          contentType: null,
        },
      });
    }
  }
  // The credit check is told the route the turn will run on.
  let route = "none";
  const credits = spyOn(
    CreditValidatorHandler,
    "validateCredits",
  ).mockImplementation(async ({ modelInfo }) => {
    route = modelInfo.apiProvider;
    return fail({
      message: aiStreamT("route.errors.invalidRequestData", { issue: "-" }),
      errorType: ErrorResponseTypes.PAYMENT_ERROR,
    });
  });
  const walletKey = spyOn(
    agentEnvironment,
    "resolveWalletProviderApiKey",
  ).mockReturnValue("fixture-provider-key");
  // A server without provider keys (GitHub) picks its routes the same way.
  const { agentEnv } = agentEnvironment;
  const saved = {
    COMPUTE_CHEAP_API_KEY: agentEnv.COMPUTE_CHEAP_API_KEY,
    OPENUNCENSORED_API_KEY: agentEnv.OPENUNCENSORED_API_KEY,
  };
  Object.assign(agentEnv, {
    COMPUTE_CHEAP_API_KEY: "fixture-provider-key",
    OPENUNCENSORED_API_KEY: "fixture-provider-key",
  });
  try {
    await runModelCreditPhase({
      data: {
        operation: "send",
        rootFolderId: DefaultFolderId.PRIVATE,
        subFolderId: null,
        threadId: crypto.randomUUID(),
        userMessageId: crypto.randomUUID(),
        parentMessageId: null,
        content: "what is on it?",
        role: ChatMessageRole.USER,
        model: MODEL,
        skill: "thea",
        favoriteConfig: null,
        toolConfirmations: null,
        messageHistory: [],
        voiceMode: { enabled: false },
        audioInput: { file: null },
        resumeToken: null,
        timezone: "UTC",
        attachments: files,
        executionContext: { mode: "local" },
      },
      user,
      userId: user.id,
      leadId: user.leadId,
      ipAddress: undefined,
      isIncognito: false,
      relayReceiver: false,
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      aiStreamT,
      availability: {
        ...(await getEnvAvailability()),
        heldRoutes: undefined,
        computeCheap: true,
        nanoGPT: true,
        openUncensored: true,
        uncensoredAI: false,
      },
      onCreditRefusal: () => undefined,
    });
  } finally {
    walletKey.mockRestore();
    Object.assign(agentEnv, saved);
    credits.mockRestore();
  }
  return route;
}

afterEach(() => clearRouteStalls());

const picture = (): File => new File(["x"], "a.png", { type: "image/png" });
const pictureProviders = chatModelOptionsPool
  .filter((route) => route.id === MODEL && !routeLacksImageInput(route))
  .map((route) => route.apiProvider);

it("moves to the next picture route while one is on hold", async () => {
  expect(await servingRoute([picture()], [ApiProvider.NANO_GPT])).toBe(
    ApiProvider.OPENUNCENSORED,
  );
});

it("never answers on the text-only route when every picture route is on hold", async () => {
  expect(await servingRoute([picture()], pictureProviders)).toBe(
    ApiProvider.NANO_GPT,
  );
});

it("keeps text on the text-only route", async () => {
  expect(await servingRoute(null, pictureProviders)).toBe(
    ApiProvider.COMPUTE_CHEAP,
  );
});
