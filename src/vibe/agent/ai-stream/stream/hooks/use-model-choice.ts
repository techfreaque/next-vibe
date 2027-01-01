"use client";

import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next-vibe/ui/hooks/use-navigation";
import { getCurrentUrl } from "next-vibe/ui/lib/location";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEffect, useEffectEvent, useLayoutEffect } from "react";

import { useProviderAvailability } from "../../../availability/env-availability-store";
import { NEW_MESSAGE_ID } from "../../../chat/enum";
import { useChatBootContext } from "../../../chat/hooks/context";
import { useModelSelectorState } from "../../../chat/hooks/model-selector-state";
import { useChatStore } from "../../../chat/hooks/store";
import { useChatNavigationStore } from "../../../chat/hooks/use-chat-navigation-store";
import { useChatSettings } from "../../../chat/settings/hooks";
import {
  chatModelPausedUntil,
  resolveLinkedChatModel,
} from "../../../chat/settings/link-model";
import {
  endedChatModelRoute,
  freeOfferEndedMessage,
  modelPausedMessage,
} from "../../../models/selection/model-retirement";
import { isChatModelId, isRetiredChatModel } from "../../models";
import { chatModelDefinitions } from "../../models-definitions";
import { scopedTranslation } from "../i18n";
import { buildPrefillUrl, PREFILL_MODEL_PARAM } from "./use-query-prefill";

/**
 * The model this chat asks for cannot answer: a link names an unknown or
 * unavailable one, the chat's own model was retired, or a message was held
 * because its provider paused it. Opens the picker once
 * and returns the sentence it shows, or null when nothing is left to choose.
 * No other model is ever taken in its place.
 */
export function useModelChoice(): string | null {
  const threadId = useChatNavigationStore((state) => state.activeThreadId);
  const canPost = useChatStore((state) =>
    threadId ? state.threads[threadId]?.canPost !== false : true,
  );
  const search = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const locale = useWidgetLocale();
  const availability = useProviderAvailability();
  const { initialSettingsData } = useChatBootContext();
  const { settings } = useChatSettings(user, logger, initialSettingsData);
  const { t } = scopedTranslation.scopedT(locale);

  const raw =
    !threadId || threadId === NEW_MESSAGE_ID
      ? search.get(PREFILL_MODEL_PARAM)
      : null;
  const linked =
    raw === null ? undefined : resolveLinkedChatModel(raw, user, availability);
  const linkFails =
    linked?.status === "unavailable" || linked?.status === "unknown";
  const modelId = linkFails ? linked.id : (settings?.selectedModel ?? null);

  const goneSentence = (id: string): string | null => {
    if (!isChatModelId(id)) {
      return null;
    }
    const ended = endedChatModelRoute(id, availability, user);
    return isRetiredChatModel(id) || ended
      ? (freeOfferEndedMessage(id, locale, ended) ??
          t("errors.modelRetired", { model: chatModelDefinitions[id].name }))
      : null;
  };
  const heldFor = useModelSelectorState((state) => state.heldForPausedModel);
  const heldUntil =
    modelId !== null && modelId === heldFor && isChatModelId(modelId)
      ? chatModelPausedUntil(modelId, availability, user)
      : undefined;
  let sentence: string | null = null;
  if (canPost && modelId !== null) {
    sentence = goneSentence(modelId);
    if (sentence === null && linked?.status === "unavailable") {
      sentence = t("route.errors.modelUnavailableHere", {
        model: linked.request.name,
      });
    } else if (sentence === null && linked?.status === "unknown") {
      sentence = t("route.errors.unknownLinkedModel", { model: linked.id });
    } else if (
      sentence === null &&
      heldUntil !== undefined &&
      isChatModelId(modelId)
    ) {
      sentence = `${chatModelDefinitions[modelId].name}: ${modelPausedMessage(heldUntil, locale)}`;
    }
  }

  const pausedUntil =
    linked?.status === "unavailable" ? linked.request.pausedUntil : heldUntil;
  const refreshRoute = useEffectEvent(() => router.refresh());
  useEffect(() => {
    if (pausedUntil === undefined) {
      return undefined;
    }
    const timer = setTimeout(
      () => refreshRoute(),
      Math.max(0, pausedUntil - Date.now()),
    );
    return (): void => clearTimeout(timer);
  }, [pausedUntil]);

  // Before the first paint, so that no send slips through in between.
  const open = sentence !== null;
  useLayoutEffect(() => {
    useModelSelectorState.setState({ modelChoiceOpen: open });
    return (): void =>
      useModelSelectorState.setState({ modelChoiceOpen: false });
  }, [open]);
  const openedFor = open ? `${threadId ?? NEW_MESSAGE_ID}:${modelId}` : null;
  useEffect(() => {
    if (openedFor !== null) {
      useModelSelectorState.getState().setModelSelectorOpen(true);
    }
  }, [openedFor]);

  // A pick answers the link: it leaves the address and the pick is the model.
  const answerLink = useEffectEvent(() => {
    if (!linkFails) {
      return;
    }
    const current = URL.parse(getCurrentUrl());
    router.replace(
      buildPrefillUrl(
        pathname,
        current?.pathname === pathname ? current.search : search.toString(),
      ),
      { scroll: false },
    );
  });
  useEffect(
    () =>
      useModelSelectorState.subscribe((state, before) => {
        if (state.modelPicks !== before.modelPicks) {
          answerLink();
        }
      }),
    [],
  );

  return sentence;
}
