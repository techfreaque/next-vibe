import { beforeAll, describe, expect, it, mock } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";
import { LoggerContext } from "next-vibe/ui/hooks/logger-provider";
import { renderToStaticMarkup } from "react-dom/server";

import { ChatModelId } from "../../../../ai-stream/models";
import type { AgentEnvAvailability } from "../../../../availability/env-availability";
import { AgentAvailabilityProvider } from "../../../../availability/env-availability-store";
import type { ChatSettingsGetResponseOutput } from "../../../settings/definition";
import type { SpotlightEmptyState as Spotlight } from "./empty-state-spotlight";

const guest: JWTPublicPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-4000-8000-000000000001",
  roles: [UserPermissionRole.PUBLIC],
};
const logger = createEndpointLogger(false, defaultLocale);
const availability: AgentEnvAvailability = {
  openRouter: true,
  claudeCode: false,
  voice: false,
  braveSearch: false,
  kagiSearch: false,
  anySearch: false,
  mojeekSearch: false,
  yepSearch: false,
  uncensoredAI: true,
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

interface FavoriteStub {
  id: string;
  rowId?: string;
  skillId: string;
  position: number;
  customVariantName?: string | null;
  modelId?: ChatModelId | null;
}
let favoritesStub: FavoriteStub[] = [];
let favoritesLoading = false;
type SettingsStub = Pick<
  ChatSettingsGetResponseOutput,
  "selectedSkill" | "activeFavoriteId" | "selectedModel"
>;
let settingsStub: SettingsStub | null = null;
void mock.module("../../../../skills/favorites/hooks/hooks", () => ({
  useChatFavorites: (): {
    favorites: FavoriteStub[];
    isInitialLoading: boolean;
  } => ({ favorites: favoritesStub, isInitialLoading: favoritesLoading }),
}));
void mock.module("../../../settings/hooks", () => ({
  useChatSettings: (): {
    settings: SettingsStub | null;
    isLoading: boolean;
  } => ({
    settings: settingsStub,
    isLoading: false,
  }),
}));

let SpotlightEmptyState: typeof Spotlight;

beforeAll(async () => {
  const widgetContext =
    await import("next-vibe/unified-ui/_shared/use-widget-context");
  void mock.module("next-vibe/unified-ui/_shared/use-widget-context", () => ({
    ...widgetContext,
    useWidgetUser: (): JWTPublicPayloadType => guest,
    useWidgetLogger: (): EndpointLogger => logger,
  }));
  ({ SpotlightEmptyState } = await import("./empty-state-spotlight"));
});

function renderSpotlight(skillId: string): string {
  return renderToStaticMarkup(
    <LoggerContext.Provider value={logger}>
      <AgentAvailabilityProvider availability={availability}>
        <SpotlightEmptyState
          locale={defaultLocale}
          skillId={skillId}
          rootFolderId={DefaultFolderId.INCOGNITO}
          bottomPadding={0}
        />
      </AgentAvailabilityProvider>
    </LoggerContext.Provider>,
  );
}

describe("new-chat spotlight", () => {
  it("shows the heading and model card for 4chan", () => {
    const markup = renderSpotlight("4chan");
    expect(markup).toContain("Chat with 4chan.");
    expect(markup).toContain("Runs on");
    expect(markup).toContain("UncensoredLM v1.2");
    expect(markup).toContain("Good at:");
    expect(markup).toContain("Weak at:");
    expect(markup).toContain("Switch to Thea for more modes");
  });

  it("offers the user's own companion from favorites, not Thea", () => {
    favoritesStub = [
      { id: "fav-4chan", skillId: "4chan", position: 0 },
      { id: "fav-hermes", skillId: "hermes__cheap", position: 1 },
      { id: "fav-hermes-2", skillId: "hermes__hacker", position: 2 },
    ];
    try {
      const markup = renderSpotlight("4chan");
      expect(markup).toContain("Switch to Hermes for more modes");
      expect(markup).not.toContain("Switch to Thea");
    } finally {
      favoritesStub = [];
    }
  });

  it("picks the top-most companion when the user has several", () => {
    favoritesStub = [
      { id: "fav-thea", skillId: "thea__cheap", position: 3 },
      { id: "fav-hermes", skillId: "hermes", position: 1 },
    ];
    try {
      const markup = renderSpotlight("4chan");
      expect(markup).toContain("Switch to Hermes for more modes");
    } finally {
      favoritesStub = [];
    }
  });

  it("shows Thea's current mode and mode grid", () => {
    const markup = renderSpotlight("thea");
    expect(markup).toContain("Pick how Thea works.");
    expect(markup).toContain("Current mode:");
    expect(markup).toContain('aria-label="All modes"');
    expect(markup).toContain('aria-current="true"');
    expect(markup.match(/What an answer usually costs/g)).toHaveLength(1);
    expect(markup).toMatch(/<span[^>]*>·\u00a0<span[^>]*><span>~[\d.]+ credits? per answer/);
    expect(markup).not.toMatch(/>[<\d.,]*\d<\/span>/);
    expect(markup).toContain("aria-describedby=");
    expect(markup).not.toContain("Politics? Switch to");
  });

  it("ends the mode grid with the add-a-mode tile", () => {
    const markup = renderSpotlight("thea");
    expect(markup).toContain("Add a mode");
    expect(markup).toContain("Pick any model and make it yours.");
  });

  it("shows exactly the user's own variants for the skill", () => {
    favoritesStub = [
      {
        id: "fav-mine",
        skillId: "thea",
        position: 1,
        customVariantName: "My Thea",
        modelId: null,
      },
      {
        id: "fav-two",
        skillId: "thea",
        position: 0,
        customVariantName: "Zed Mode",
        modelId: null,
      },
    ];
    try {
      const markup = renderSpotlight("thea");
      expect(markup).toContain("My Thea");
      expect(markup).toContain("Zed Mode");
      expect(markup.indexOf("Zed Mode")).toBeLessThan(
        markup.indexOf("My Thea"),
      );
      expect(markup).toContain("Your own mode, built on");
    } finally {
      favoritesStub = [];
    }
  });

  it("keeps stock modes and their shortcut off screen while favorites load", () => {
    favoritesLoading = true;
    try {
      const markup = renderSpotlight("thea__cheap");
      expect(markup).not.toContain('aria-label="All modes"');
      expect(markup).not.toContain("Uncensored");
    } finally {
      favoritesLoading = false;
    }
  });

  it("shows all five Thea favorites and drops the politics shortcut on removal", () => {
    const uncensored = {
      id: "uncensored",
      skillId: "thea__uncensored",
      position: 5,
      modelId: ChatModelId.UNCENSORED_LM_V1_2,
    };
    const favorites = [
      {
        id: "brilliant",
        skillId: "thea__brilliant",
        position: 0,
        modelId: ChatModelId.CLAUDE_SONNET_5_6,
      },
      {
        id: "open-smart",
        skillId: "thea__cheap",
        position: 1,
        modelId: ChatModelId.KIMI_K3,
      },
      {
        id: "classic",
        skillId: "thea__oracle",
        position: 2,
        modelId: ChatModelId.GPT_6_1_TERRA,
      },
      {
        id: "elon-tusk",
        skillId: "thea__elon-tusk",
        position: 3,
        modelId: ChatModelId.GROK_4_7,
      },
      {
        id: "all-seeing",
        skillId: "thea__vision",
        position: 4,
        modelId: ChatModelId.GEMINI_4_ARGON,
      },
    ];
    favoritesStub = [...favorites, uncensored];
    try {
      expect(renderSpotlight("thea__cheap")).toContain(
        "Politics? Switch to Uncensored",
      );
      favoritesStub = favorites;
      const markup = renderSpotlight("thea__cheap");
      expect(markup).toContain("Current mode: Open &amp; Smart");
      for (const label of [
        "Brilliant, Claude Sonnet 5.6",
        "Open &amp; Smart, Kimi K3",
        "Classic, GPT-6.1 Terra",
        "Elon Tusk, Grok 4.7",
        "All-Seeing, Gemini 4 Argon",
      ]) {
        expect(markup).toContain(`aria-label="${label}.`);
      }
      expect(markup).not.toContain('aria-label="Uncensored,');
      expect(markup).not.toContain("Politics? Switch to");
    } finally {
      favoritesStub = [];
    }
  });

  it("keeps the mode grid and add tile when one Thea favorite remains", () => {
    favoritesStub = [{ id: "classic", skillId: "thea__oracle", position: 0 }];
    try {
      const markup = renderSpotlight("thea__oracle");
      expect(markup).toContain("Current mode: Classic");
      expect(markup).toContain('aria-label="Classic,');
      expect(markup).toContain("Add a mode");
    } finally {
      favoritesStub = [];
    }
  });

  it("uses the selected favorite row id for variants with the same base", () => {
    const rowId = "00000000-0000-4000-8000-000000000002";
    favoritesStub = [
      { id: "open-smart", skillId: "thea__cheap", position: 0 },
      {
        id: "second",
        rowId,
        skillId: "thea__cheap",
        position: 1,
        customVariantName: "Second Mode",
        modelId: ChatModelId.KIMI_K3,
      },
    ];
    settingsStub = {
      activeFavoriteId: rowId,
      selectedSkill: "thea__cheap",
      selectedModel: ChatModelId.KIMI_K3,
    };
    try {
      expect(renderSpotlight("thea__cheap")).toContain(
        "Current mode: Second Mode",
      );
    } finally {
      favoritesStub = [];
      settingsStub = null;
    }
  });

  it("names a model picked without a mode and marks no mode as current", () => {
    favoritesStub = [
      {
        id: "open-smart",
        skillId: "thea__cheap",
        position: 0,
        modelId: ChatModelId.KIMI_K3,
      },
    ];
    settingsStub = {
      activeFavoriteId: null,
      selectedSkill: "thea__cheap",
      selectedModel: ChatModelId.UNCENSORED_LM_V1_2,
    };
    try {
      const markup = renderSpotlight("thea__cheap");
      expect(markup).toContain("Current mode: UncensoredLM v1.2");
      expect(markup).toContain('aria-label="Open &amp; Smart, Kimi K3.');
      expect(markup).not.toContain('aria-current="true"');
    } finally {
      favoritesStub = [];
      settingsStub = null;
    }
  });

  it("marks the companion's own mode when a linked model is that mode", () => {
    settingsStub = {
      activeFavoriteId: null,
      selectedSkill: "thea",
      selectedModel: ChatModelId.UNCENSORED_LM_V1_2,
    };
    try {
      const markup = renderSpotlight("thea");
      expect(markup).toContain("Current mode: Uncensored");
      expect(markup).toMatch(
        /<button[^>]*aria-current="true"[^>]*aria-label="Uncensored,/,
      );
    } finally {
      settingsStub = null;
    }
  });
});
