/**
 * Model selection from links (`/threads/<folder>/new?model=<id>`).
 *
 * Applies a linked model exactly like "use this model without saving a
 * favorite" does in the selector flow: activeFavoriteId → null,
 * selectedModel → the model. Works for guests (localStorage) and signed-in
 * users (API) through the settings endpoint.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { isChunkReloadPending } from "next-vibe/logger/chunk-reload";
import type { EndpointLogger } from "next-vibe/logger/types";
import { storage } from "next-vibe/ui/lib/storage";
import { apiClient } from "next-vibe/unified-ui/hooks/store";

import {
  chatModelDefinitions,
  type ChatModelId,
  getBestChatModel,
  isChatModelId,
} from "../../ai-stream/models";
import type { AgentEnvAvailability } from "../../availability/env-availability";
import { isRouteProviderPaused } from "../../availability/route-availability";
import { resolveRequestedModel } from "../../models/selection/requested-model";
import { ModelSelectionType } from "../../skills/enum";
import { STORAGE_KEYS } from "../constants";
import settingsDefinition, {
  type ChatSettingsGetResponseOutput,
} from "./definition";
import { ChatSettingsRepositoryClient } from "./repository-client";

const chatCatalog = new Map<string, (typeof chatModelDefinitions)[ChatModelId]>(
  Object.entries(chatModelDefinitions),
);

export function resolveLinkedChatModel(
  raw: string,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): ReturnType<typeof resolveRequestedModel<{ id: ChatModelId; name: string }>> {
  const definition = chatCatalog.get(raw);
  const model = isChatModelId(raw)
    ? getBestChatModel(
        { selectionType: ModelSelectionType.MANUAL, manualModelId: raw },
        user,
        availability,
      )
    : null;
  const holds = definition?.providers.flatMap(
    ({ apiProvider, providerModel }) => {
      if (!providerModel) {
        return [];
      }
      const hold = isRouteProviderPaused(
        { apiProvider, providerModel },
        availability,
      );
      return hold ? [hold.until] : [];
    },
  );
  const catalog = definition
    ? {
        [raw]: {
          name: definition.name,
          ...(holds?.length && { pausedUntil: Math.min(...holds) }),
        },
      }
    : {};
  return resolveRequestedModel(raw, model ? [model] : [], catalog);
}

/** Every route of the model that this person could use is paused by its provider. */
export function isChatModelPaused(
  modelId: string,
  availability: AgentEnvAvailability,
  user: JwtPayloadType,
): boolean {
  const selection = resolveLinkedChatModel(modelId, user, availability);
  return (
    selection.status === "unavailable" &&
    selection.request.pausedUntil !== undefined
  );
}

export type ApplyLinkedChatModelOutcome = "applied" | "reloading" | "failed";

/**
 * Make `modelId` the chat model. `fallbackSettings` seeds the settings cache
 * when the chat has not loaded it yet (SSR settings), so the composer shows
 * the linked model on first paint instead of flashing the old one.
 */
export async function applyLinkedChatModel(params: {
  modelId: ChatModelId;
  fallbackSettings: ChatSettingsGetResponseOutput | null;
  user: JwtPayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
}): Promise<ApplyLinkedChatModelOutcome> {
  const { modelId, fallbackSettings, user, logger, locale } = params;

  const seedCache = (): void => {
    apiClient.updateEndpointData(settingsDefinition.GET, logger, (oldData) => {
      const base = oldData?.success ? oldData.data : fallbackSettings;
      if (base === null) {
        return oldData;
      }
      return success({
        ...base,
        activeFavoriteId: null,
        selectedModel: modelId,
      });
    });
  };

  seedCache();
  const response = await apiClient.mutate(
    settingsDefinition.POST,
    logger,
    user,
    { activeFavoriteId: null, selectedModel: modelId },
    undefined,
    locale,
  );
  if (!response.success) {
    // A ChunkLoadError inside settings/POST already scheduled a page reload via
    // mutation-executor -> handleChunkLoadFailure (prod Gebn-z72wz5ZcBHo).
    // Skip redundant error logging and let the caller keep `?model=` in the URL
    // so the reloaded page applies the linked model cleanly.
    if (isChunkReloadPending()) {
      return "reloading";
    }
    logger.error("Failed to apply linked chat model", {
      modelId,
      message: response.message,
    });
    await apiClient.refetchEndpoint(settingsDefinition.GET, logger);
    return "failed";
  }
  // A guest and an incognito chat have no settings from the server, so there was
  // nothing to seed, and a read that began before the save holds the old model.
  await apiClient.refetchEndpoint(settingsDefinition.GET, logger);
  if (user.isPublic) {
    await storage.setItem(STORAGE_KEYS.GUEST_LINKED_MODEL, modelId, logger);
  } else {
    await storage.removeItem(STORAGE_KEYS.GUEST_LINKED_MODEL, logger);
  }
  return "applied";
}

/**
 * Guest settings stay in the browser when somebody signs up or logs in. The
 * model a link chose moves to the account once, unless the guest picked
 * another one after it.
 */
export async function adoptGuestLinkedModel(
  params: Omit<Parameters<typeof applyLinkedChatModel>[0], "modelId"> & {
    availability: AgentEnvAvailability;
  },
): Promise<void> {
  const { user, logger, availability } = params;
  const linked = await storage.getItem(STORAGE_KEYS.GUEST_LINKED_MODEL, logger);
  if (user.isPublic || linked === null) {
    return;
  }
  // Removed before the save, so a second run finds nothing to adopt.
  await storage.removeItem(STORAGE_KEYS.GUEST_LINKED_MODEL, logger);
  const guest = await ChatSettingsRepositoryClient.loadLocalSettings(
    user,
    availability,
    logger,
  );
  const selection = resolveLinkedChatModel(linked, user, availability);
  if (
    selection.status !== "ready" ||
    guest.selectedModel !== selection.model.id
  ) {
    return;
  }
  const outcome = await applyLinkedChatModel({
    ...params,
    modelId: selection.model.id,
  });
  if (outcome !== "applied") {
    await storage.setItem(STORAGE_KEYS.GUEST_LINKED_MODEL, linked, logger);
  }
}
