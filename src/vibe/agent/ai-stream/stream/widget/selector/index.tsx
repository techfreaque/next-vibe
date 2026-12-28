"use client";
import { Button } from "next-vibe/ui/components/button";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "next-vibe/ui/components/popover";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";
import { useCallback, useContext, useMemo, useRef, useSyncExternalStore } from "react";

// The server and first client render use the same prefetched skill.
function useIsClient(): boolean {
  return useSyncExternalStore(
    (cb) => cb,
    () => true,
    () => false,
  );
}

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { queryClient, useApiStore } from "next-vibe/unified-ui/hooks/store";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";

import { NEW_MESSAGE_ID, ThreadStreamingState } from "../../../../chat/enum";
import { useChatBootContext } from "../../../../chat/hooks/context";
import { useChatNavigationStore } from "../../../../chat/hooks/use-chat-navigation-store";
import { useModelSelectorState } from "../../../../chat/model-selector-state";
import { ComposerSelectionContext } from "../../../../chat/settings/hooks";
import { isValidSkillLookupId } from "../../../../chat/slugify";
import messagesDefinition, {
  type MessageListResponseOutput,
} from "../../../../chat/threads/[threadId]/messages/definition";
import { useKnownProviderAvailability } from "../../../../env-availability-store";
import {
  CHAT_MESSAGE_PRICE_REFERENCE,
  isOwnerViewer,
} from "../../../../models/models";
import {
  ChatPriceInputTokens,
  ChatPriceRoute,
  ModelCreditDisplay,
  type ModelCreditDisplayProps,
  ViewerModelCreditDisplay,
} from "../../../../models/widget/model-credit-display";
import type { SkillGetResponseOutput } from "../../../../skills/[id]/definition";
import { useSkill } from "../../../../skills/[id]/hooks";
import { NO_SKILL_ID } from "../../../../skills/constants";
import {
  FavoriteSelectProvider,
  useFavoriteSelectOverride,
} from "../../../../skills/favorites/favorite-select-context";
import {
  type ChatModelId,
  type ChatModelOption,
  getChatModelById,
  getChatModelForUser,
  isChatModelId,
  routeLacksImageInput,
} from "../../../models";
import { rowsHoldPicture } from "../../../repository/setup/rows-hold-picture";
import { useChatInputStore } from "../../hooks/input-store";
import { TOUR_DATA_ATTRS } from "../chat-ui/data-attrs";
import { SelectorContent } from "./selector-content";

interface SelectorProps {
  skillId: string;
  modelId: ChatModelId | null | undefined;
  locale: CountryLanguage;
  buttonClassName?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  initialSkillData?: SkillGetResponseOutput | null;
  /** The caller already knows this skill does not exist (e.g. the tool call
   *  that named it was refused as not found): show the stored id, no lookup. */
  skipSkillLookup?: boolean;
}

function estimateBranchInput(
  messages: MessageListResponseOutput["messages"],
  leafMessageId: string,
): number | undefined {
  const branch = new Map(messages.map((message) => [message.id, message]));
  let message = branch.get(leafMessageId);
  const encoder = new TextEncoder();
  let addedTokens = 0;
  while (message) {
    branch.delete(message.id);
    // Bytes also approximate denser non-Latin text better than JS code units.
    addedTokens += Math.ceil(encoder.encode(message.content ?? "").length / 4);
    // The last measured prompt already included its ancestors. This also
    // anchors the estimate when older pages are absent from the client cache.
    const previousInput = message.metadata?.turnTiming?.promptEstimate?.tokens;
    if (previousInput !== undefined && previousInput > 0) {
      return previousInput + addedTokens;
    }
    message = message.parentId ? branch.get(message.parentId) : undefined;
  }
  return addedTokens > 0
    ? CHAT_MESSAGE_PRICE_REFERENCE.inputTokens + addedTokens
    : undefined;
}

/** The end of the shown chat: the chosen branch, else its newest message. */
function shownLeafId(
  messages: MessageListResponseOutput["messages"],
  chosen: string | null,
): string | undefined {
  if (chosen && messages.some(({ id }) => id === chosen)) {
    return chosen;
  }
  let newest = messages[0];
  for (const message of messages) {
    if (newest && message.createdAt >= newest.createdAt) {
      newest = message;
    }
  }
  return newest?.id;
}

function branchHoldsPicture(
  messages: MessageListResponseOutput["messages"],
  leafMessageId: string,
): boolean {
  const byId = new Map(messages.map((message) => [message.id, message]));
  const branch: MessageListResponseOutput["messages"] = [];
  let message = byId.get(leafMessageId);
  while (message) {
    byId.delete(message.id);
    branch.unshift(message);
    message = message.parentId ? byId.get(message.parentId) : undefined;
  }
  return rowsHoldPicture(branch);
}

function subscribeToMessages(onChange: () => void): () => void {
  return queryClient.getQueryCache().subscribe(onChange);
}

export function Selector(props: SelectorProps): JSX.Element {
  const logger = useWidgetLogger();
  const threadId = useChatNavigationStore((state) => state.activeThreadId);
  const leafMessageId = useChatNavigationStore((state) => state.leafMessageId);
  const rootFolderId = useChatNavigationStore(
    (state) => state.currentRootFolderId,
  );
  const { initialMessagesData, initialThreadId } = useChatBootContext();
  // Controlled selectors can act on a different message, so only the composer
  // uses the current branch to estimate a price.
  const composerThread = props.onOpenChange ? null : threadId;
  const bootMessages =
    composerThread && composerThread === initialThreadId
      ? initialMessagesData?.messages
      : undefined;
  // The price is for the next message. Counting a running answer again for
  // every piece of its text would keep the page busy for nothing.
  const counted = useRef<{
    branch: string;
    messages: MessageListResponseOutput["messages"];
  } | null>(null);
  const messages = useSyncExternalStore(
    subscribeToMessages,
    () => {
      if (!composerThread || composerThread === NEW_MESSAGE_ID) {
        return undefined;
      }
      const cached = useApiStore
        .getState()
        .getEndpointData(messagesDefinition.GET, logger, {
          urlPathParams: { threadId: composerThread },
          requestData: { rootFolderId },
        });
      if (!cached?.success) {
        return bootMessages;
      }
      const branch = `${composerThread}:${leafMessageId}`;
      if (
        counted.current?.branch !== branch ||
        cached.data.streamingState !== ThreadStreamingState.STREAMING
      ) {
        counted.current = { branch, messages: cached.data.messages };
      }
      return counted.current.messages;
    },
    () => bootMessages,
  );
  const { tokens, holdsPicture } = useMemo(() => {
    const leafId = messages && shownLeafId(messages, leafMessageId);
    return messages && leafId
      ? {
          tokens: estimateBranchInput(messages, leafId),
          holdsPicture: branchHoldsPicture(messages, leafId),
        }
      : { tokens: undefined, holdsPicture: false };
  }, [messages, leafMessageId]);
  const user = useWidgetUser();
  const availability = useKnownProviderAvailability();
  const attachesPicture = useChatInputStore((state) =>
    state.attachments.some((file) => file.type.startsWith("image/")),
  );
  const needsPictureRoute =
    !props.onOpenChange && (attachesPicture || holdsPicture);
  const priceRoute = useCallback(
    (modelId: string): ChatModelOption | undefined =>
      user && availability && isChatModelId(modelId)
        ? getChatModelForUser(
            modelId,
            user,
            availability,
            needsPictureRoute ? routeLacksImageInput : undefined,
          )
        : undefined,
    [user, availability, needsPictureRoute],
  );
  return (
    <ChatPriceRoute.Provider value={priceRoute}>
      <ChatPriceInputTokens.Provider value={tokens}>
        <SelectorButton {...props} />
      </ChatPriceInputTokens.Provider>
    </ChatPriceRoute.Provider>
  );
}

function SelectorButton({
  skillId,
  modelId,
  locale,
  buttonClassName,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  initialSkillData,
  skipSkillLookup = false,
}: SelectorProps): JSX.Element {
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const composer = useContext(ComposerSelectionContext);
  const existingOverride = useFavoriteSelectOverride();

  const sharedOpen = useModelSelectorState((s) => s.modelSelectorOpen);
  const setModelSelectorOpen = useModelSelectorState(
    (s) => s.setModelSelectorOpen,
  );

  // Controlled when the parent passes state, else the shared selector store
  const popoverOpen = controlledOnOpenChange ? controlledOpen : sharedOpen;
  const setPopoverOpen = controlledOnOpenChange ?? setModelSelectorOpen;

  const isClient = useIsClient();
  const isModelOnly = skillId === NO_SKILL_ID;
  const { initialSettingsData } = useChatBootContext();
  const bootSkill =
    skillId === (initialSettingsData?.selectedSkill ?? "thea")
      ? initialSkillData
      : null;
  // Saved tool cards can carry a model-invented skill reference (display name
  // or path). Those can never match GET /skills/[id], so show the stored text
  // instead of issuing a lookup that 404s on every page load.
  const shouldLookupSkill =
    !isModelOnly && !skipSkillLookup && isValidSkillLookupId(skillId);
  const skill = useSkill(
    shouldLookupSkill ? skillId : undefined,
    user,
    logger,
    bootSkill,
  );
  const currentSkill = isClient ? (skill.read?.data ?? bootSkill) : bootSkill;
  const currentModel = useMemo(() => getChatModelById(modelId), [modelId]);
  const displaySkillName = !isModelOnly
    ? (currentSkill?.name ??
      (!shouldLookupSkill && skillId.trim() ? skillId : null))
    : null;

  const priceProps: Omit<ModelCreditDisplayProps, "modelId"> = {
    locale,
    variant: "text",
    interactive: false,
    showMoney: false,
    className:
      "shrink-0 text-[11px] leading-5 text-muted-foreground tabular-nums",
  };

  return (
    <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          disabled={composer?.ready === false && !existingOverride}
          variant="ghost"
          size={"sm"}
          className={cn(
            "h-9 min-w-0 max-w-full justify-start gap-2 rounded-lg px-1.5 text-sm font-normal hover:bg-accent touch-manipulation",
            buttonClassName,
          )}
          data-tour={TOUR_DATA_ATTRS.MODEL_SELECTOR}
        >
          {/* Avatar: the character if one is active, otherwise the model. */}
          <Span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
            {!isModelOnly && currentSkill?.icon ? (
              <Icon icon={currentSkill.icon} className="h-3.5 w-3.5" />
            ) : currentModel?.icon ? (
              <Icon icon={currentModel.icon} className="h-3.5 w-3.5" />
            ) : null}
          </Span>

          {/* Who + which brain - truncates, never disappears */}
          <Span className="flex min-w-0 items-center gap-2">
            {displaySkillName ? (
              <>
                <Span className="truncate font-medium leading-5">
                  {displaySkillName}
                </Span>
                {currentModel?.name && (
                  <Span className="flex min-w-0 items-center gap-1.5 text-xs leading-5 text-muted-foreground">
                    {currentModel.icon ? (
                      <Icon
                        icon={currentModel.icon}
                        className="h-3.5 w-3.5 shrink-0 opacity-80"
                      />
                    ) : null}
                    <Span className="truncate">{currentModel.name}</Span>
                  </Span>
                )}
              </>
            ) : (
              <Span className="truncate font-medium leading-5">
                {currentModel?.name}
              </Span>
            )}
          </Span>

          {modelId &&
            currentModel &&
            (user && isOwnerViewer(user) ? (
              <ViewerModelCreditDisplay
                {...priceProps}
                modelId={modelId}
                user={user}
              />
            ) : (
              <ModelCreditDisplay {...priceProps} modelId={modelId} />
            ))}
          <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        className="p-0 w-[480px] max-w-[calc(100vw-10px)] max-h-[85dvh] overflow-y-auto"
        align="start"
        side="top"
        sideOffset={8}
        avoidCollisions={true}
        collisionPadding={8}
      >
        {/* Only render content when popover is open - so we don't fetch data until needed */}
        {popoverOpen &&
          (composer && !existingOverride ? (
            <FavoriteSelectProvider
              activeSkillId={modelId ? skillId : null}
              activeModelId={modelId ?? null}
              activeFavoriteId={composer.selection.activeFavoriteId}
              onSelectFavorite={(item) => {
                void composer.selectFavorite(item);
              }}
            >
              <SelectorContent locale={locale} />
            </FavoriteSelectProvider>
          ) : (
            <SelectorContent locale={locale} />
          ))}
      </PopoverContent>
    </Popover>
  );
}
