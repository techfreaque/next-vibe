/**
 * Models that run on the owner's own subscription, through the CLI that is
 * signed in on this computer.
 */
import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";
import { z } from "zod";

import { ApiProvider } from "../../models/models";
import {
  ChatModelId,
  type ChatModelOption,
  chatModelOptions,
  isChatModelId,
} from "../models";
import type { NativeOptionCli } from "../providers/native-agent/options/schema";
import { scopedTranslation } from "../stream/i18n";

export const { enum: Subscription, options: subscriptionOptions } =
  createEnumOptions(scopedTranslation, {
    CLAUDE: "claude-code",
    CODEX: "codex",
    ANTIGRAVITY: "antigravity",
    OPEN_CODE: "open-code",
  });
export const subscriptionSchema = z.enum(Subscription);
export type SubscriptionValue = z.infer<typeof subscriptionSchema>;

export const subscriptionClis: Record<SubscriptionValue, NativeOptionCli> = {
  [Subscription.CLAUDE]: "claude",
  [Subscription.CODEX]: "codex",
  [Subscription.ANTIGRAVITY]: "agy",
  [Subscription.OPEN_CODE]: "open-code",
};

/** The all-round model of a subscription, for a run that names none. */
const defaultModels: Partial<Record<SubscriptionValue, ChatModelId>> = {
  [Subscription.CLAUDE]: ChatModelId.NATIVE_CLAUDE_SONNET_56,
  [Subscription.CODEX]: ChatModelId.NATIVE_CODEX_SOL,
  [Subscription.ANTIGRAVITY]: ChatModelId.NATIVE_AGY_NEON,
};

interface SubscriptionModel {
  id: ChatModelId;
  cli: string;
  /** The name the CLI itself uses. */
  name: string;
}

export function subscriptionModels(
  subscription?: SubscriptionValue,
): SubscriptionModel[] {
  return chatModelOptions.flatMap(({ id, apiProvider, providerModel }) => {
    const separator = providerModel.indexOf(":");
    const cli = providerModel.slice(0, separator);
    return apiProvider === ApiProvider.NATIVE_AGENT &&
      (!subscription || cli === subscriptionClis[subscription])
      ? [{ id, cli, name: providerModel.slice(separator + 1) }]
      : [];
  });
}

/** The subscription a model runs on. Undefined: it is paid with credits. */
export function subscriptionOfModel(
  modelId: ChatModelId,
): SubscriptionValue | undefined {
  return Object.values(Subscription).find((subscription) =>
    subscriptionModels(subscription).some(({ id }) => id === modelId),
  );
}

/** The same model on the subscription of the owner whose Claude route pays it. */
export function subscriptionTwin(
  route: Pick<ChatModelOption, "apiProvider" | "providerModel"> | undefined,
): ChatModelId | undefined {
  return route?.apiProvider === ApiProvider.CLAUDE_CODE
    ? subscriptionModel(Subscription.CLAUDE, route.providerModel)?.id
    : undefined;
}

/**
 * The model a name means on a subscription: the catalog id or the CLI's own
 * name. Without a name it is the subscription's default.
 */
export function subscriptionModel(
  subscription: SubscriptionValue,
  name?: string,
): SubscriptionModel | undefined {
  const wanted = name ?? defaultModels[subscription];
  return subscriptionModels(subscription).find(
    (model) => model.id === wanted || model.name === wanted,
  );
}

/**
 * Turns "codex:gpt-6.2-sol" and "claude-opus-5-6" into the catalog id. A name
 * that is a catalog id itself stays one: it means the model on credits.
 */
export function modelIdForName(name: string): string {
  return isChatModelId(name)
    ? name
    : (subscriptionModels().find(
        (model) => model.name === name || `${model.cli}:${model.name}` === name,
      )?.id ?? name);
}
