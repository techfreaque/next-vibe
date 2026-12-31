"use client";

/** The saved coding agent, resolved to what a person sees and what pays. */
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatTimestamp } from "next-vibe/core/i18n/core/localization-utils";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";
import { useCallback, useMemo } from "react";

import {
  type ChatModelId,
  getBestChatModel,
  getChatModelById,
  getOwnerChatPriceRoute,
  isChatModelId,
  isRetiredChatModel,
} from "../../ai-stream/models";
import {
  Subscription,
  subscriptionModel,
  subscriptionOfModel,
  subscriptionTwin,
  type SubscriptionValue,
} from "../../ai-stream/run/subscription";
import { useProviderAvailability } from "../../availability/env-availability-store";
import { useSkill } from "../../skills/[id]/hooks";
import { VIBE_CODER_SKILL_ID } from "../../skills/constants";
import codingAgentDefinitions, {
  type CodingQuota,
  type CodingSubscription,
} from "../../skills/favorites/coding-agent/definition";
import type { FavoriteCard } from "../../skills/favorites/definition";
import { useChatFavorites } from "../../skills/favorites/hooks/hooks";
import { distinctFavorites } from "../../skills/favorites/identical";
import { getVariantLabel } from "../../skills/favorites/variant-label";
import { pickSkillVariant } from "../../skills/variants/pick-variant";
import { parseSkillId } from "../slugify";
import {
  type CodingAgentPreference,
  readCodingAgentPreference,
} from "./coding-agent-preference";
import { useChatSettings } from "./hooks";
import type { SettingsT } from "./i18n";

/** The list says which subscription runs it, so the name does not repeat it. */
export function codingModelName(modelId: ChatModelId): string {
  const { name } = getChatModelById(modelId);
  return subscriptionOfModel(modelId) ? name.replace(/ \([^)]*\)$/, "") : name;
}

export interface CodingAgentView {
  /** Null while nothing can run: the favorite or the model is gone. */
  modelId: ChatModelId | null;
  title: string | null;
  icon: IconKey | null;
  /** The model behind a favorite whose name does not say it. */
  detail: string | null;
  /** The subscription that pays, with its model. Null: credits pay. */
  paidBy: { provider: SubscriptionValue; modelId: ChatModelId } | null;
  problem: "favoriteGone" | "modelGone" | "openCodeGone" | null;
}

export interface CodingAgentData {
  view: CodingAgentView | null;
  preference: CodingAgentPreference | null;
  favorites: FavoriteCard[];
  paidBy: (modelId: ChatModelId) => CodingAgentView["paidBy"];
  defaultModelId: ChatModelId | null;
  subscriptions: CodingSubscription[] | undefined;
  suggestedFolder: string | undefined;
  subscriptionsFailed: boolean;
  reload: () => void;
  save: (preference: CodingAgentPreference) => Promise<string | null>;
}

export function useCodingAgent(): CodingAgentData {
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const locale = useWidgetLocale();
  const availability = useProviderAvailability();
  const { settings, updateSettings } = useChatSettings(user, logger);
  const { favorites: allFavorites, isInitialLoading } = useChatFavorites(
    logger,
    { activeFavoriteId: null },
  );
  const setup = useEndpoint(
    codingAgentDefinitions,
    { read: { queryOptions: { staleTime: 60_000 } } },
    logger,
    user,
  );
  const skill = useSkill(VIBE_CODER_SKILL_ID, user, logger);
  const defaultSelection = pickSkillVariant(
    skill.read.data?.variants,
    null,
  )?.modelSelection;
  const defaultModelId = useMemo(
    () =>
      defaultSelection
        ? (getBestChatModel(defaultSelection, user, availability)?.id ?? null)
        : null,
    [defaultSelection, user, availability],
  );
  const coderFavorites = useMemo(
    () =>
      allFavorites.filter(
        ({ skillId }) => parseSkillId(skillId).skillId === VIBE_CODER_SKILL_ID,
      ),
    [allFavorites],
  );
  const preference = settings?.codingAgent ?? null;

  const paidBy = useCallback(
    (modelId: ChatModelId): CodingAgentView["paidBy"] => {
      // The owner's ordinary Claude models can run on their subscription too.
      const onSubscription = subscriptionOfModel(modelId)
        ? modelId
        : subscriptionTwin(getOwnerChatPriceRoute(modelId, user, availability));
      const provider = onSubscription && subscriptionOfModel(onSubscription);
      return provider ? { provider, modelId: onSubscription } : null;
    },
    [user, availability],
  );

  const view = useMemo((): CodingAgentView | null => {
    if (!settings) {
      return null;
    }
    const gone = (
      problem: NonNullable<CodingAgentView["problem"]>,
      title: string | null = null,
    ): CodingAgentView => ({
      modelId: null,
      title,
      icon: null,
      detail: null,
      paidBy: null,
      problem,
    });
    const of = (modelId: ChatModelId, name?: string): CodingAgentView => {
      const model = codingModelName(modelId);
      if (isRetiredChatModel(modelId)) {
        return gone("modelGone", model);
      }
      return {
        modelId,
        title: name ?? model,
        icon: getChatModelById(modelId).icon,
        detail: name && name !== model ? model : null,
        paidBy: paidBy(modelId),
        problem: null,
      };
    };
    const { favoriteId, model, provider } =
      readCodingAgentPreference(preference);
    if (favoriteId) {
      const favorite = coderFavorites.find(({ id }) => id === favoriteId);
      if (!favorite) {
        return isInitialLoading ? null : gone("favoriteGone");
      }
      return favorite.modelId
        ? of(favorite.modelId, getVariantLabel(favorite, locale) ?? undefined)
        : gone("modelGone", getVariantLabel(favorite, locale));
    }
    if (model) {
      return isChatModelId(model) ? of(model) : gone("modelGone", model);
    }
    if (provider === Subscription.OPEN_CODE) {
      return gone("openCodeGone");
    }
    const modelId = provider ? subscriptionModel(provider)?.id : defaultModelId;
    return modelId ? of(modelId) : null;
  }, [
    settings,
    preference,
    coderFavorites,
    isInitialLoading,
    defaultModelId,
    locale,
    paidBy,
  ]);

  return {
    view,
    preference,
    favorites: useMemo(
      () => distinctFavorites(coderFavorites),
      [coderFavorites],
    ),
    paidBy,
    defaultModelId,
    subscriptions: setup.read?.data?.subscriptions,
    suggestedFolder: setup.read?.data?.suggestedFolder,
    subscriptionsFailed: Boolean(setup.read?.error),
    reload: () => void setup.read?.refetch(),
    save: async (codingAgent) =>
      (await updateSettings({ codingAgent }))?.message ?? null,
  };
}

/** What the subscription of a model has left. Null: not known. */
export function quotaOfModel(
  subscriptions: readonly CodingSubscription[] | undefined,
  modelId: ChatModelId,
): CodingQuota | null {
  return (
    subscriptions
      ?.flatMap(({ models }) => models)
      .find(({ id }) => id === modelId)?.quota ?? null
  );
}

const NEARLY_USED_UP_PERCENT = 5;

export function isNearlyUsedUp(quota: CodingQuota | null): boolean {
  return (
    Boolean(quota?.exhaustedUntil) ||
    (quota?.weeklyLeftPercent ?? 100) <= NEARLY_USED_UP_PERCENT
  );
}

/** "62% left this week", or when a used-up quota comes back. */
export function quotaText(
  quota: CodingQuota | null,
  locale: CountryLanguage,
  t: SettingsT,
): string | null {
  if (quota?.exhaustedUntil) {
    return t("post.codingAgent.quota.usedUp", {
      time: formatTimestamp(quota.exhaustedUntil, locale),
    });
  }
  return quota?.weeklyLeftPercent === null || !quota
    ? null
    : t("post.codingAgent.quota.left", { percent: quota.weeklyLeftPercent });
}
