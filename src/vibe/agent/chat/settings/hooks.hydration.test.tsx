/// <reference path="../../../unified-ui/hooks/jsdom.d.ts" />

import { expect, it, mock } from "bun:test";
import { JSDOM } from "jsdom";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { act, type JSX } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";

import { ChatModelId, getChatModelById } from "../../ai-stream/models";
import type { AgentEnvAvailability } from "../../env-availability";
import {
  AgentAvailabilityProvider,
  useProviderAvailability,
} from "../../env-availability-store";
import type { ChatSettingsGetResponseOutput } from "./definition";
import { ChatSettingsRepositoryClient } from "./repository-client";

const user: JwtPrivatePayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-000000000001",
  leadId: "00000000-0000-4000-8000-000000000002",
  roles: [UserPermissionRole.CUSTOMER],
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
  nanoGPT: false,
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
const logger = createEndpointLogger(false, defaultLocale);
const serverModel = getChatModelById(ChatModelId.KIMI_K3);
const linkedModel = getChatModelById(ChatModelId.DEEPSEEK_V4_1_FLASH);
const serverSettings = {
  ...ChatSettingsRepositoryClient.getDefaults(user, availability),
  selectedModel: serverModel.id,
};
let cachedSettings: ChatSettingsGetResponseOutput = serverSettings;
let underage = false;

void mock.module("next-vibe/unified-ui/hooks/use-endpoint", () => ({
  useEndpoint: (): {
    read: { data: ChatSettingsGetResponseOutput; isLoading: boolean };
  } => ({ read: { data: cachedSettings, isLoading: false } }),
}));
void mock.module("../../models/uncensored-consent/hooks", () => ({
  useUncensoredConsent: (): { underage: boolean } => ({ underage }),
}));

function ProviderLabel(): JSX.Element {
  return <span>{useProviderAvailability().openRouter ? "open" : "closed"}</span>;
}

it("keeps each SSR reader bound to its enclosing availability provider", () => {
  const html = renderToString(
    <AgentAvailabilityProvider availability={availability}>
      <AgentAvailabilityProvider
        availability={{ ...availability, openRouter: false }}
      >
        <ProviderLabel />
      </AgentAvailabilityProvider>
      <ProviderLabel />
    </AgentAvailabilityProvider>,
  );
  expect(html).toBe("<span>closed</span><span>open</span>");
});

it("hydrates the SSR model label before displaying a linked model from the live cache", async () => {
  const { useChatSettings } = await import("./hooks");

  function ModelLabel(): JSX.Element {
    const { settings } = useChatSettings(user, logger, serverSettings);
    return <span>{getChatModelById(settings?.selectedModel)?.name}</span>;
  }

  const app = (
    <AgentAvailabilityProvider availability={availability}>
      <ModelLabel />
    </AgentAvailabilityProvider>
  );

  const dom = new JSDOM("<!doctype html><body></body>");
  const globals = ["window", "document", "IS_REACT_ACT_ENVIRONMENT"];
  const previousGlobals = globals.map(
    (key): [string, PropertyDescriptor | undefined] => [
      key,
      Object.getOwnPropertyDescriptor(globalThis, key),
    ],
  );
  const container = dom.window.document.createElement("div");
  dom.window.document.body.append(container);
  container.innerHTML = renderToString(app);
  const serverLabel = container.firstElementChild;
  expect(serverLabel?.textContent).toBe(serverModel.name);

  // The parent consumes the model link while the composer is still dehydrated.
  cachedSettings = { ...serverSettings, selectedModel: linkedModel.id };
  const recoverableErrors: string[] = [];
  let root: ReturnType<typeof hydrateRoot> | undefined;
  try {
    Object.assign(globalThis, {
      window: dom.window,
      document: dom.window.document,
      IS_REACT_ACT_ENVIRONMENT: true,
    });
    await act(async () => {
      root = hydrateRoot(container, app, {
        onRecoverableError: (error) => {
          recoverableErrors.push(String(error));
        },
      });
    });

    expect(recoverableErrors).toEqual([]);
    expect(container.firstElementChild).toBe(serverLabel);
    expect(serverLabel?.textContent).toBe(linkedModel.name);
  } finally {
    await act(async () => root?.unmount());
    for (const [key, descriptor] of previousGlobals) {
      if (descriptor) {
        Object.defineProperty(globalThis, key, descriptor);
      } else {
        Reflect.deleteProperty(globalThis, key);
      }
    }
    cachedSettings = serverSettings;
    dom.window.close();
  }
});

it("filters the boot snapshot and live cache through the same underage policy", async () => {
  const { useChatSettings } = await import("./hooks");
  const uncensoredSettings = {
    ...serverSettings,
    selectedModel: ChatModelId.GLM_5_3_UNCENSORED,
  };
  const availableModels = { ...availability, nanoGPT: true };

  function ModelLabels(): JSX.Element {
    const boot = useChatSettings(user, logger, uncensoredSettings);
    const live = useChatSettings(user, logger);
    return (
      <>
        <span>{getChatModelById(boot.settings?.selectedModel)?.name}</span>
        <span>{getChatModelById(live.settings?.selectedModel)?.name}</span>
      </>
    );
  }

  underage = true;
  cachedSettings = uncensoredSettings;
  try {
    const markup = renderToString(
      <AgentAvailabilityProvider availability={availableModels}>
        <ModelLabels />
      </AgentAvailabilityProvider>,
    );
    expect(markup).toBe(
      `<span>${serverModel.name}</span><span>${serverModel.name}</span>`,
    );
  } finally {
    underage = false;
    cachedSettings = serverSettings;
  }
});
