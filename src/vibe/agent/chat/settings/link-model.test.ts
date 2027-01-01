import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";

import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import * as chunkReload from "next-vibe/logger/chunk-reload";
import type { EndpointLogger } from "next-vibe/logger/types";
import { storage } from "next-vibe/ui/lib/storage";
import { apiClient } from "next-vibe/unified-ui/hooks/store";

import {
  ChatModelId,
  chatModelOptionsPool,
  isChatModelId,
} from "../../ai-stream/models";
import { buildPrefillUrl } from "../../ai-stream/stream/hooks/use-query-prefill";
import { envAvailability } from "../../availability/env-availability";
import { STORAGE_KEYS } from "../constants";
import {
  adoptGuestLinkedModel,
  applyLinkedChatModel,
  chatModelPausedUntil,
} from "./link-model";
import { ChatSettingsRepositoryClient } from "./repository-client";

// oxlint-disable-next-line restricted/restricted-syntax -- test fixture text
const chunkFailMessage = "Failed to save settings — Loading chunk 111787 failed." as TranslatedKeyType;
// oxlint-disable-next-line restricted/restricted-syntax -- test fixture text
const serverFailMessage = "Failed to save settings — internal error" as TranslatedKeyType;

const testUser: JwtPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-4000-8000-000000000002",
  roles: [],
};

function chatModelIn(value: string | undefined): ChatModelId | null {
  return value !== undefined && isChatModelId(value) ? value : null;
}

function makeLogger(): {
  logger: EndpointLogger;
  error: ReturnType<typeof mock>;
} {
  const error = mock(() => undefined);
  return {
    error,
    logger: {
      isDebugEnabled: false,
      error,
      warn: () => undefined,
      info: () => undefined,
      debug: () => undefined,
      vibe: () => undefined,
    },
  };
}

describe("applyLinkedChatModel & buildPrefillUrl", () => {
  const spies: Array<{ mockRestore: () => void }> = [];

  afterEach(() => {
    while (spies.length > 0) {
      spies.pop()?.mockRestore();
    }
  });

  it("returns reloading without duplicate error log or refetch when a chunk reload is pending (prod Gebn-z72wz5ZcBHo)", async () => {
    const { logger, error } = makeLogger();
    const updateSpy = spyOn(apiClient, "updateEndpointData").mockImplementation(
      () => undefined,
    );
    const mutateSpy = spyOn(apiClient, "mutate").mockResolvedValue(
      fail({
        message: chunkFailMessage,
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      }),
    );
    const refetchSpy = spyOn(apiClient, "refetchEndpoint").mockResolvedValue(
      undefined,
    );
    const reloadSpy = spyOn(
      chunkReload,
      "isChunkReloadPending",
    ).mockReturnValue(true);
    spies.push(updateSpy, mutateSpy, refetchSpy, reloadSpy);

    const outcome = await applyLinkedChatModel({
      modelId: ChatModelId.GPT_5_MINI,
      fallbackSettings: null,
      user: testUser,
      logger,
      locale: "en-GLOBAL",
    });

    expect(outcome).toBe("reloading");
    expect(error).not.toHaveBeenCalled();
    expect(refetchSpy).not.toHaveBeenCalled();
  });

  it("logs and refetches on a genuine non-reload settings failure", async () => {
    const { logger, error } = makeLogger();
    const updateSpy = spyOn(apiClient, "updateEndpointData").mockImplementation(
      () => undefined,
    );
    const mutateSpy = spyOn(apiClient, "mutate").mockResolvedValue(
      fail({
        message: serverFailMessage,
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      }),
    );
    const refetchSpy = spyOn(apiClient, "refetchEndpoint").mockResolvedValue(
      undefined,
    );
    const reloadSpy = spyOn(
      chunkReload,
      "isChunkReloadPending",
    ).mockReturnValue(false);
    spies.push(updateSpy, mutateSpy, refetchSpy, reloadSpy);

    const outcome = await applyLinkedChatModel({
      modelId: ChatModelId.GPT_5_MINI,
      fallbackSettings: null,
      user: testUser,
      logger,
      locale: "en-GLOBAL",
    });

    expect(outcome).toBe("failed");
    expect(error).toHaveBeenCalledWith(
      "Failed to apply linked chat model",
      expect.objectContaining({
        modelId: ChatModelId.GPT_5_MINI,
        message: serverFailMessage,
      }),
    );
    expect(refetchSpy).toHaveBeenCalledTimes(1);
  });

  it("returns applied and reads the settings again when the save succeeds", async () => {
    const { logger, error } = makeLogger();
    const updateSpy = spyOn(apiClient, "updateEndpointData").mockImplementation(
      () => undefined,
    );
    const mutateSpy = spyOn(apiClient, "mutate").mockResolvedValue(
      success({}),
    );
    const refetchSpy = spyOn(apiClient, "refetchEndpoint").mockResolvedValue(
      undefined,
    );
    spies.push(updateSpy, mutateSpy, refetchSpy);

    const outcome = await applyLinkedChatModel({
      modelId: ChatModelId.GPT_5_MINI,
      fallbackSettings: null,
      user: testUser,
      logger,
      locale: "en-GLOBAL",
    });

    expect(outcome).toBe("applied");
    expect(error).not.toHaveBeenCalled();
    expect(refetchSpy).toHaveBeenCalledTimes(1);
  });

  describe("a guest who signs in after opening a link", () => {
    const account: JwtPayloadType = {
      isPublic: false,
      id: "00000000-0000-4000-8000-000000000001",
      leadId: testUser.leadId,
      roles: [],
    };
    const linked = ChatModelId.GPT_5_MINI;

    async function signInWith(
      stored: Record<string, string>,
      saved = true,
    ): Promise<{
      sent: string[];
      stored: Map<string, string>;
    }> {
      const { logger } = makeLogger();
      const items = new Map(Object.entries(stored));
      const sent: string[] = [];
      spies.push(
        spyOn(storage, "getItem").mockImplementation(async (key) =>
          items.get(key) ?? null,
        ),
        spyOn(storage, "setItem").mockImplementation(async (key, value) => {
          items.set(key, value);
        }),
        spyOn(storage, "removeItem").mockImplementation(async (key) => {
          items.delete(key);
        }),
        spyOn(
          ChatSettingsRepositoryClient,
          "loadLocalSettings",
        ).mockImplementation(async (user, availability) => ({
          ...ChatSettingsRepositoryClient.getDefaults(user, availability),
          selectedModel: chatModelIn(items.get("guest-model")),
        })),
        spyOn(apiClient, "updateEndpointData").mockReturnValue(undefined),
        spyOn(apiClient, "refetchEndpoint").mockResolvedValue(undefined),
        spyOn(apiClient, "mutate").mockImplementation(
          async (endpoint, log, user, data) => {
            sent.push(JSON.stringify(data));
            return saved
              ? success({})
              : fail({
                  message: serverFailMessage,
                  errorType: ErrorResponseTypes.INTERNAL_ERROR,
                });
          },
        ),
      );
      const params = {
        fallbackSettings: null,
        user: account,
        logger,
        locale: "en-GLOBAL" as const,
        availability: { ...envAvailability, nanoGPT: true },
      };
      await adoptGuestLinkedModel(params);
      if (saved) {
        await adoptGuestLinkedModel(params);
      }
      return { sent, stored: items };
    }

    it("keeps the linked model, once", async () => {
      const { sent, stored } = await signInWith({
        [STORAGE_KEYS.GUEST_LINKED_MODEL]: linked,
        "guest-model": linked,
      });
      expect(sent).toEqual([
        JSON.stringify({ activeFavoriteId: null, selectedModel: linked }),
      ]);
      expect(stored.has(STORAGE_KEYS.GUEST_LINKED_MODEL)).toBe(false);
    });

    it("leaves the account alone when the guest picked another model after it", async () => {
      const { sent } = await signInWith({
        [STORAGE_KEYS.GUEST_LINKED_MODEL]: linked,
        "guest-model": ChatModelId.KIMI_K3,
      });
      expect(sent).toEqual([]);
    });

    it("tries again on the next chat when the save failed", async () => {
      const { stored } = await signInWith(
        {
          [STORAGE_KEYS.GUEST_LINKED_MODEL]: linked,
          "guest-model": linked,
        },
        false,
      );
      expect(stored.get(STORAGE_KEYS.GUEST_LINKED_MODEL)).toBe(linked);
    });
  });

  it("preserves ?model= while stripping other prefill params when preserveModel is true", () => {
    expect(
      buildPrefillUrl(
        "/en-GLOBAL/threads/incognito/new",
        "?q=hello&model=gpt-5-mini&skill=coder&ref=abc&keep=1",
        { preserveModel: true },
      ),
    ).toBe("/en-GLOBAL/threads/incognito/new?model=gpt-5-mini&keep=1");

    expect(
      buildPrefillUrl(
        "/en-GLOBAL/threads/incognito/new",
        "?model=gpt-5-mini&keep=1",
      ),
    ).toBe("/en-GLOBAL/threads/incognito/new?keep=1");
  });
});

describe("chatModelPausedUntil", () => {
  const everyProvider = {
    ...envAvailability,
    unbottledForce: false,
    openRouter: true,
    nanoGPT: true,
    aimlApi: true,
    veniceAI: true,
  };
  const routes = chatModelOptionsPool.filter(
    (route) => route.id === ChatModelId.GLM_5_3_UNCENSORED,
  );
  const pausedRoutes = (count: number, until: number): typeof everyProvider => ({
    ...everyProvider,
    heldRoutes: routes.slice(0, count).map(({ apiProvider, providerModel }) => ({
      apiProvider,
      providerModel,
      until,
      code: "model_overloaded",
    })),
  });

  it("holds a send only while no route of the model can answer", () => {
    const paused = (
      availability: typeof everyProvider,
      id: string = ChatModelId.GLM_5_3_UNCENSORED,
    ): boolean => chatModelPausedUntil(id, availability, testUser) !== undefined;
    const later = Date.now() + 60_000;

    expect(routes.length).toBeGreaterThan(1);
    expect(paused(everyProvider)).toBe(false);
    expect(paused(pausedRoutes(1, later))).toBe(false);
    expect(paused(pausedRoutes(routes.length, later))).toBe(true);
    expect(paused(pausedRoutes(routes.length, Date.now() - 1))).toBe(false);
    expect(paused(pausedRoutes(routes.length, later), "own-model-1")).toBe(
      false,
    );
  });
});
