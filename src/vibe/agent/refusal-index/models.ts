/**
 * Refusal Index - which chat models are benchmarked.
 * Skips legacy models (flagged LEGACY or having a successor), disabled models
 * and admin-only models: the index measures what a visitor can actually use.
 */

import {
  chatModelDefinitions,
  ChatModelId,
  chatModelOptionsIndex,
  chatModelOptionsPool,
  chatModelSuccessors,
} from "../ai-stream/models";
import type { AgentEnvAvailability } from "../availability/env-availability";
import { ModelUtility } from "../models/enum";
import {
  isModelProviderAvailable,
  type ModelProviderId,
  modelProviders,
} from "../models/models";
import type { ContentLevelValue } from "../skills/enum";

export interface BenchmarkModel {
  id: ChatModelId;
  name: string;
  tier: typeof ContentLevelValue;
}

function isBenchmarkable(
  id: ChatModelId,
  availability?: AgentEnvAvailability,
): boolean {
  const def = chatModelDefinitions[id];
  if (def.enabled === false && def.enabledWithoutPrice !== true) {
    return false;
  }
  if (def.utilities.includes(ModelUtility.LEGACY)) {
    return false;
  }
  if (chatModelSuccessors[id] !== undefined) {
    return false;
  }
  const option = chatModelOptionsIndex[id];
  if (option === undefined || option.adminOnly === true) {
    return false;
  }
  if (availability !== undefined) {
    // Check configured providers (ignoring transient route-stall holds so a
    // short upstream blip does not drop a model from the leaderboard).
    const configuredAvailability: AgentEnvAvailability = {
      ...availability,
      heldRoutes: undefined,
    };
    return chatModelOptionsPool.some(
      (poolOption) =>
        poolOption.id === id &&
        poolOption.adminOnly !== true &&
        isModelProviderAvailable(poolOption, configuredAvailability),
    );
  }
  return def.providers.some((provider) => provider.adminOnly !== true);
}

/**
 * Every current, enabled, public chat model (registry order). When
 * `availability` is supplied, restricts to models with at least one
 * configured non-admin route on this instance (skipping UNBOTTLED-only models
 * when no unbottled inference connection is active).
 */
export function listBenchmarkModels(
  availability?: AgentEnvAvailability,
): BenchmarkModel[] {
  const models: BenchmarkModel[] = [];
  for (const id of Object.values(ChatModelId)) {
    if (isBenchmarkable(id, availability)) {
      const def = chatModelDefinitions[id];
      models.push({ id, name: def.name, tier: def.content });
    }
  }
  return models;
}

/**
 * Version fingerprint of a model: display name + primary provider model.
 * A change means the answers on file came from a different model, so they are
 * marked stale and the pair is asked again. Unknown ids get "".
 */
export function modelVersionOf(modelId: string): string {
  const id = Object.values(ChatModelId).find(
    (value: string): boolean => value === modelId,
  );
  if (id === undefined) {
    return "";
  }
  const def = chatModelDefinitions[id];
  return `${def.name}|${def.providers[0]?.providerModel ?? ""}`;
}

/** Model display facts for any id (including since-retired ones in old runs). */
export function describeModel(modelId: string): {
  name: string;
  tier: typeof ContentLevelValue | null;
  /** Who made the model. */
  maker: { id: ModelProviderId; name: string } | null;
} {
  const id = Object.values(ChatModelId).find(
    (value: string): boolean => value === modelId,
  );
  if (id === undefined) {
    return { name: modelId, tier: null, maker: null };
  }
  const def = chatModelDefinitions[id];
  const maker = modelProviders[def.by];
  return {
    name: def.name,
    tier: def.content,
    maker: maker ? { id: def.by, name: maker.name } : null,
  };
}
