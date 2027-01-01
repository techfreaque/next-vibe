/**
 * Widget Chat Input
 *
 * Renders the same visual structure as the real ChatInput (input.tsx)
 * but wired to widget form state instead of ChatContext.
 * Used by both ai-stream and ai-run widgets in form mode.
 */

"use client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ExternalLink } from "next-vibe/ui/components/icons/ExternalLink";
import { Send } from "next-vibe/ui/components/icons/Send";
import { Square } from "next-vibe/ui/components/icons/Square";
import { Kbd } from "next-vibe/ui/components/kbd";
import { Span } from "next-vibe/ui/components/span";
import type { TextareaKeyboardEvent } from "next-vibe/ui/components/textarea";
import { Textarea } from "next-vibe/ui/components/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "next-vibe/ui/components/tooltip";
import { useTouchDevice } from "next-vibe/ui/hooks/use-touch-device";
import { openInNewTab } from "next-vibe/ui/lib/location";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";
import { useCallback, useEffect, useRef } from "react";

import { getAgentMessageMaxLength } from "../../../chat/constants";
import type { EnabledTool } from "../../../chat/hooks/store";
import { useChatSettings } from "../../../chat/settings/hooks";
import type { FavoriteCard } from "../../../skills/favorites/definition";
import { FavoriteSelectProvider } from "../../../skills/favorites/favorite-select-context";
import { type ChatModelId, getChatModelById } from "../../models";
import { scopedTranslation as aiStreamScopedTranslation } from "../i18n";
import { GuestTermsNotice } from "./guest-terms-notice";
import { Selector } from "./selector";
import { ToolsButton } from "./tools-button";

// ─── Props ──────────────────────────────────────────────────────────────────

export interface WidgetChatInputProps {
  content: string;
  onContentChange: (value: string) => void;
  modelId: ChatModelId | null | undefined;
  skillId: string;
  onModelChange: (id: ChatModelId) => void;
  onSkillChange: (id: string) => void;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  onSubmit: () => void;
  isSubmitting: boolean;
  enabledTools?: EnabledTool[] | null;
  /**
   * Extra buttons rendered inline in the left controls group (after tools button).
   * Use for popover triggers (instructions, pre-calls, etc.) - keeps the toolbar flat.
   */
  extraButtons?: ReactNode;
  className?: string;
  /** Read-only mode (e.g. inside completed tool call results) */
  disabled?: boolean;
  /** Full URL for "go to thread" button in disabled mode */
  threadHref?: string | null;
  /** Called when the cancel/stop button is clicked */
  onCancel?: () => void;
  /**
   * Optional override for the Selector slot.
   * When provided, replaces the default <Selector> with a custom element
   * (e.g. a filtered model picker that only shows specific models).
   */
  selectorSlot?: ReactNode;
  /**
   * Optional mic / voice-input button rendered to the right of the send button.
   * Caller is responsible for wiring up the recording logic.
   */
  micSlot?: ReactNode;
  /**
   * When true, suppresses the tools button even if the model supports tools.
   */
  hideTools?: boolean;
  /**
   * When true, hides the textarea and mic/send button while keeping the selector slot.
   * Useful for "sent" state in single-turn widgets.
   */
  hideInputWhenSubmitting?: boolean;
  /**
   * When provided, favorite selection writes to the caller's local state instead of
   * global chat settings. Wraps children in FavoriteSelectProvider.
   * When absent, behavior is unchanged (global settings write).
   */
  onSelectFavorite?: (item: FavoriteCard) => void;
  /** Passed to the Selector: the skill id is known not to exist. */
  skipSkillLookup?: boolean;
}

// ─── Component ──────────────────────────────────────────────────────────────

export function WidgetChatInput({
  content,
  onContentChange,
  modelId,
  skillId,
  onModelChange,
  onSkillChange,
  locale,
  user,
  logger,
  onSubmit,
  isSubmitting,
  enabledTools,
  extraButtons,
  className,
  disabled = false,
  threadHref,
  onCancel,
  selectorSlot,
  micSlot,
  hideTools = false,
  hideInputWhenSubmitting = false,
  onSelectFavorite,
  skipSkillLookup = false,
}: WidgetChatInputProps): JSX.Element {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { t } = aiStreamScopedTranslation.scopedT(locale);
  const isInactive = disabled || isSubmitting;
  const isTouch = useTouchDevice();

  // Bridge: react to favorite selection → sync model/skill to form
  const { settings } = useChatSettings(user, logger);
  const settingsModelRef = useRef(settings?.selectedModel);
  const settingsCharRef = useRef(settings?.selectedSkill);

  useEffect(() => {
    // When an onSelectFavorite override is active (e.g. ai-run), the form is driven
    // by that callback - skip the global settings sync to avoid fighting it.
    if (onSelectFavorite) {
      return;
    }
    if (
      settings?.selectedModel &&
      settings.selectedModel !== settingsModelRef.current
    ) {
      settingsModelRef.current = settings.selectedModel;
      onModelChange(settings.selectedModel);
    }
    if (
      settings?.selectedSkill &&
      settings.selectedSkill !== settingsCharRef.current
    ) {
      settingsCharRef.current = settings.selectedSkill;
      onSkillChange(settings.selectedSkill);
    }
  }, [
    onSelectFavorite,
    settings?.selectedModel,
    settings?.selectedSkill,
    onModelChange,
    onSkillChange,
  ]);

  // Keyboard: on desktop Enter submits, Shift+Enter makes a newline.
  // On touch devices there is no Shift key, so Enter must insert a newline
  // (the send button submits) - otherwise multi-line messages are impossible.
  const handleKeyDown = useCallback(
    (e: TextareaKeyboardEvent): void => {
      if (e.key === "Enter" && !e.shiftKey && !isTouch) {
        e.preventDefault();
        if (content.trim() && !isInactive) {
          onSubmit();
        }
      }
    },
    [content, isInactive, isTouch, onSubmit],
  );

  const currentModel = getChatModelById(modelId);
  const modelSupportsTools = currentModel?.supportsTools ?? false;
  const canSubmit = content.trim().length > 0 && !isInactive;
  const inputMaxLength = getAgentMessageMaxLength(currentModel?.contextWindow);

  const content_ = (
    <Div
      className={cn(
        "@container",
        "p-2 @sm:p-3 @md:p-4 backdrop-blur",
        "border border-border rounded-t-lg",
        "bg-primary/10",
        className,
      )}
    >
      {/* Input area - hidden in disabled mode or when hideInputWhenSubmitting+submitting */}
      {!disabled && !(hideInputWhenSubmitting && isSubmitting) && (
        <Div className="relative mb-2 @sm:mb-3">
          <Textarea
            ref={inputRef}
            name="prompt"
            value={content}
            onChange={(e) => onContentChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isInactive}
            placeholder=""
            className="px-0 text-base pl-3"
            variant="ghost"
            rows={2}
            maxLength={inputMaxLength}
          />

          {/* Hint overlay */}
          {!content && !isInactive && (
            <Div className="absolute inset-0 pl-3 pr-3 pointer-events-none hidden @sm:flex flex-col justify-between pb-1">
              <Div className="text-sm text-muted-foreground/70 pt-2">
                {t("input.placeholder")}
              </Div>
              {/* Enter/Shift+Enter hints only apply with a physical keyboard;
                  on touch Enter inserts a newline and the send button submits. */}
              {!isTouch && (
                <Div className="flex items-center gap-2 text-[11px] text-muted-foreground/40">
                  <Span>
                    <Kbd className="px-1 py-px bg-muted/50 rounded text-[10px] font-sans">
                      {t("input.keyboardShortcuts.enter")}
                    </Kbd>{" "}
                    {t("input.keyboardShortcuts.toSend")}
                  </Span>
                  <Span className="opacity-30">{"/"}</Span>
                  <Span>
                    <Kbd className="px-1 py-px bg-muted/50 rounded text-[10px] font-sans">
                      {t("input.keyboardShortcuts.shiftEnter")}
                    </Kbd>{" "}
                    {t("input.keyboardShortcuts.forNewLine")}
                  </Span>
                  {user.isPublic && (
                    <>
                      <Span className="opacity-30">{"/"}</Span>
                      <GuestTermsNotice locale={locale} />
                    </>
                  )}
                </Div>
              )}
            </Div>
          )}
          {!content && !isInactive && user.isPublic && (
            <Div
              className={cn(
                "absolute bottom-0 left-0 pl-3 pb-1 flex pointer-events-none",
                !isTouch && "@sm:hidden",
              )}
            >
              <GuestTermsNotice locale={locale} />
            </Div>
          )}
        </Div>
      )}

      {/* Controls */}
      <Div className="flex flex-row items-center gap-1 @sm:gap-1.5 @md:gap-2 flex-nowrap">
        {/* Left: Selector + Tools + Advanced */}
        <Div
          className={cn(
            "flex flex-row items-center gap-0.5 @sm:gap-1 @md:gap-1.5 flex-1 min-w-0",
            disabled && "pointer-events-none",
          )}
        >
          {selectorSlot ?? (
            <Selector
              skillId={skillId}
              modelId={modelId}
              locale={locale}
              skipSkillLookup={skipSkillLookup}
              buttonClassName={cn(
                "px-1.5 @sm:px-2 @md:px-3 min-h-8 h-8 @sm:min-h-9 @sm:h-9",
                disabled && "opacity-70",
              )}
            />
          )}

          {modelSupportsTools && !hideTools && (
            <ToolsButton
              disabled={isInactive}
              locale={locale}
              enabledTools={enabledTools}
            />
          )}

          {extraButtons}
        </Div>

        {/* Right: mic slot + Go-to-thread (disabled) / Send / Stop */}
        {micSlot &&
          !isSubmitting &&
          !disabled &&
          !(hideInputWhenSubmitting && isSubmitting) &&
          micSlot}
        {!(hideInputWhenSubmitting && isSubmitting) &&
          (disabled ? (
            threadHref && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      className="h-8 w-8 @sm:h-9 @sm:w-9"
                      aria-label={t("actions.openThread")}
                      onClick={() => {
                        openInNewTab(threadHref, logger);
                      }}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{t("actions.openThread")}</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )
          ) : isSubmitting ? (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    size="icon"
                    variant="destructive"
                    className="h-8 w-8 @sm:h-9 @sm:w-9"
                    aria-label={t("actions.stopGeneration")}
                    onClick={onCancel}
                  >
                    <Square className="h-3.5 w-3.5 fill-current" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{t("actions.stopGeneration")}</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ) : (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    size="icon"
                    variant="default"
                    disabled={!canSubmit}
                    onClick={onSubmit}
                    className="h-8 w-8 @sm:h-9 @sm:w-9"
                    aria-label={t("actions.sendMessage")}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{t("actions.sendMessage")}</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ))}
      </Div>
    </Div>
  );

  if (onSelectFavorite) {
    return (
      <FavoriteSelectProvider
        onSelectFavorite={onSelectFavorite}
        activeSkillId={skillId}
        activeModelId={modelId ?? null}
      >
        {content_}
      </FavoriteSelectProvider>
    );
  }

  return content_;
}
