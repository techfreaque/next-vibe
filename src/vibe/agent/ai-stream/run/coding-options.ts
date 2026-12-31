/** What a person can set for a model that does coding work. Browser-safe. */
import { type ChatModelId, getChatModelById } from "../models";
import {
  getNativeCliCapabilities,
  getSupportedEffortsForModel,
} from "../providers/native-agent/options/capabilities";
import type {
  NativeReasoningEffort,
  NativeSandboxMode,
} from "../providers/native-agent/options/schema";
import { effortsOf } from "../repository/reasoning-effort";
import {
  subscriptionClis,
  subscriptionModel,
  subscriptionOfModel,
} from "./subscription";

interface CodingOptions {
  hasFolder: boolean;
  sandboxes: readonly NativeSandboxMode[];
  efforts: readonly NativeReasoningEffort[];
}

export function codingOptionsOf(modelId: ChatModelId): CodingOptions {
  const subscription = subscriptionOfModel(modelId);
  if (!subscription) {
    return {
      hasFolder: false,
      sandboxes: [],
      efforts: effortsOf(getChatModelById(modelId)),
    };
  }
  const cli = subscriptionClis[subscription];
  const { supportsRepoCwd, supportedSandboxes } = getNativeCliCapabilities(cli);
  const model = subscriptionModel(subscription, modelId);
  return {
    hasFolder: supportsRepoCwd,
    sandboxes: supportsRepoCwd ? supportedSandboxes : [],
    efforts: model ? getSupportedEffortsForModel(cli, model.name) : [],
  };
}
