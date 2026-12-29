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
import settingsDefinition, {
  type ChatSettingsGetResponseOutput,
} from "./definition";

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
  // A settings fetch that raced the write may have restored the old model
  seedCache();
  return "applied";
}
