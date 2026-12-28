"use client";

import { platform } from "next-vibe/core/env-client";
import { Button } from "next-vibe/ui/components/button";
import type { DivRefObject } from "next-vibe/ui/components/div";
import { Div } from "next-vibe/ui/components/div";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { P } from "next-vibe/ui/components/typography";
import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next-vibe/ui/hooks/use-navigation";
import { useSafeAreaInsets } from "next-vibe/ui/hooks/use-safe-area-insets";
import { getCurrentUrl } from "next-vibe/ui/lib/location";
import {
  useWidgetLocale,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useEffect, useEffectEvent } from "react";

import { NEW_MESSAGE_ID } from "../../../chat/enum";
import { useChatNavigationStore } from "../../../chat/hooks/use-chat-navigation-store";
import { resolveLinkedChatModel } from "../../../chat/settings/link-model";
import { ThreadSelectionProvider } from "../../../chat/settings/thread-selection-provider";
import { useProviderAvailability } from "../../../env-availability-store";
import { ModelSelectionType } from "../../../skills/enum";
import { ChatCompactionNotice } from "../../compaction/widget";
import {
  endedChatModelRoute,
  freeOfferAlternatives,
} from "../../model-retirement";
import {
  filterChatModels,
  isChatModelId,
  isRetiredChatModel,
} from "../../models";
import { PREFILL_MODEL_PARAM } from "../hooks/use-query-prefill";
import { scopedTranslation } from "../i18n";
import { ChatInput } from "./input";
import { ModelRetirementNotice } from "./model-retirement-notice";

function refreshWhenPauseEnds(until: number, refresh: () => void): () => void {
  const timer = setTimeout(refresh, Math.max(0, until - Date.now()));
  return () => clearTimeout(timer);
}

function ChatInputWithLinkedModel(): JSX.Element {
  const threadId = useChatNavigationStore((state) => state.activeThreadId);
  const search = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const availability = useProviderAvailability();
  const raw = search.get(PREFILL_MODEL_PARAM);
  const selection =
    (!threadId || threadId === NEW_MESSAGE_ID) && raw !== null
      ? resolveLinkedChatModel(raw, user, availability)
      : undefined;
  const pausedUntil =
    selection?.status === "unavailable"
      ? selection.request.pausedUntil
      : undefined;
  const refreshRoute = useEffectEvent(() => router.refresh());
  useEffect(() => {
    if (pausedUntil === undefined) {
      return undefined;
    }
    return refreshWhenPauseEnds(pausedUntil, () => refreshRoute());
  }, [pausedUntil]);

  if (selection?.status !== "unavailable" && selection?.status !== "unknown") {
    return <ChatInput />;
  }
  const { t } = scopedTranslation.scopedT(locale);
  const alternatives = filterChatModels(
    { selectionType: ModelSelectionType.FILTERS },
    user,
    availability,
  );
  const knownId = isChatModelId(selection.id) ? selection.id : null;
  const ended = knownId
    ? endedChatModelRoute(knownId, availability, user)
    : undefined;
  const retired =
    knownId && (isRetiredChatModel(knownId) || ended) ? knownId : null;
  const chooseModel = (id: string): void => {
    const current = URL.parse(getCurrentUrl());
    const params = new URLSearchParams(
      current?.pathname === pathname ? current.search : search,
    );
    params.set(PREFILL_MODEL_PARAM, id);
    router.push(`${pathname}?${params}`, { scroll: false });
  };
  const label =
    selection.status === "unavailable" ? selection.request.name : selection.id;
  return (
    <Div className="mb-3 flex flex-col gap-3 rounded-xl border bg-card p-4">
      {retired && (
        <ModelRetirementNotice
          modelId={retired}
          ended={ended}
          onSelect={chooseModel}
        />
      )}
      <Select
        key={selection.id}
        defaultOpen={
          alternatives.length > 0 &&
          (!retired || freeOfferAlternatives(retired).length === 0)
        }
        value={selection.id}
        disabled={!alternatives.length}
        onValueChange={chooseModel}
      >
        <SelectTrigger className="w-full">
          <SelectValue>{label}</SelectValue>
        </SelectTrigger>
        <SelectContent position="popper" className="max-h-72">
          {alternatives.map((model) => (
            <SelectItem key={model.id} value={model.id}>
              {model.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {!retired && (
        <P className="text-sm text-muted-foreground">
          {t(
            selection.status === "unavailable"
              ? "route.errors.modelUnavailableHere"
              : "route.errors.unknownLinkedModel",
            { model: label },
          )}
        </P>
      )}
      <Button type="button" disabled className="self-end">
        {t("actions.sendMessage")}
      </Button>
    </Div>
  );
}

interface ChatInputContainerProps {
  inputContainerRef: React.RefObject<DivRefObject | null>;
}

/**
 * Container wrapper for the chat input component.
 * Handles positioning, safe area insets, and pointer events for web/native.
 *
 * On web: Absolutely positioned at bottom with pointer-events management
 * On native: Regular flex layout with safe area bottom padding
 */
export function ChatInputContainer({
  inputContainerRef,
}: ChatInputContainerProps): JSX.Element {
  const insets = useSafeAreaInsets();

  return (
    <Div
      ref={inputContainerRef}
      className={
        platform.isReactNative
          ? "w-full z-20"
          : "absolute bottom-0 left-0 right-0 z-20 pointer-events-none"
      }
    >
      <Div
        style={
          platform.isReactNative
            ? { paddingBottom: insets.bottom || 16 }
            : undefined
        }
      >
        <Div
          className={
            platform.isReactNative
              ? "max-w-3xl mx-auto px-3 sm:px-4 md:px-8 lg:px-10"
              : "max-w-3xl mx-auto px-3 sm:px-4 md:px-8 lg:px-10 pointer-events-auto"
          }
        >
          <ChatCompactionNotice />
          <ThreadSelectionProvider>
            <ChatInputWithLinkedModel />
          </ThreadSelectionProvider>
        </Div>
      </Div>
    </Div>
  );
}
