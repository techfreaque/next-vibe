"use client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Send } from "next-vibe/ui/components/icons/Send";
import { X } from "next-vibe/ui/components/icons/X";
import { Textarea } from "next-vibe/ui/components/textarea";
import { H2, P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";
import { useState } from "react";

import { Selector } from "../../../../../ai-stream/stream/widget/selector/index";
import { useProviderAvailability } from "../../../../../availability/env-availability-store";
import { useChatSettings } from "../../../../settings/hooks";
import { ChatSettingsRepositoryClient } from "../../../../settings/repository-client";
import type { MessagesTranslationKey } from "../i18n";
import { scopedTranslation } from "../i18n";

interface ModelSkillSelectorModalProps {
  titleKey: MessagesTranslationKey;
  descriptionKey: MessagesTranslationKey;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
  confirmLabelKey?: MessagesTranslationKey;
  isLoading?: boolean;
  showInput?: boolean;
  inputValue?: string;
  onInputChange?: (value: string) => void;
  inputPlaceholderKey?: MessagesTranslationKey;
  locale: CountryLanguage;
  logger: EndpointLogger;
  user: JwtPayloadType;
}

export function ModelSkillSelectorModal({
  titleKey,
  descriptionKey,
  onConfirm,
  onCancel,
  confirmLabelKey,
  isLoading = false,
  showInput = false,
  inputValue = "",
  onInputChange,
  inputPlaceholderKey,
  locale,
  logger,
  user,
}: ModelSkillSelectorModalProps): JSX.Element {
  // Get settings directly (no context dependency for model/skill)
  const availability = useProviderAvailability();
  const { settings } = useChatSettings(user, logger);
  const defaults = ChatSettingsRepositoryClient.getDefaults(user, availability);
  const selectedModel = settings
    ? settings.selectedModel
    : defaults.selectedModel;
  const selectedSkill = settings?.selectedSkill ?? defaults.selectedSkill;

  const { t } = scopedTranslation.scopedT(locale);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectorOpen, setSelectorOpen] = useState(false);
  const title = t(titleKey);
  const description = t(descriptionKey);
  const finalConfirmLabel = confirmLabelKey
    ? t(confirmLabelKey)
    : t("widget.common.send");
  const inputPlaceholder = inputPlaceholderKey
    ? t(inputPlaceholderKey)
    : t("widget.common.send");

  const handleConfirm = async (): Promise<void> => {
    setIsSubmitting(true);
    try {
      await onConfirm();
    } finally {
      setIsSubmitting(false);
    }
  };

  const isDisabled = isLoading || isSubmitting;

  return (
    <Div className="w-full max-h-[min(800px,calc(100dvh-180px))] overflow-y-auto relative z-10">
      <Div
        className={cn(
          "p-4 bg-background",
          "border border-border rounded-lg shadow-lg",
          "w-full",
        )}
      >
        {/* Header */}
        <Div className="mb-4">
          <H2 className="border-0 pb-0 text-sm font-medium mb-1">{title}</H2>
          <P className="text-xs text-muted-foreground">{description}</P>
        </Div>

        {/* Input field (for Answer as AI) */}
        {showInput && (
          <Div className="mb-4">
            <Textarea
              value={inputValue}
              onChange={(e) => onInputChange?.(e.target.value)}
              placeholder={inputPlaceholder}
              rows={3}
              className="w-full min-h-[80px]"
            />
          </Div>
        )}

        {/* Selectors & Actions - ALL IN ONE LINE */}
        <Div className="flex flex-row items-center gap-1 sm:gap-1.5 md:gap-2 flex-nowrap">
          {/* Left side: Combined Skill + Model Selector */}
          <Div className="flex flex-row items-center gap-0.5 sm:gap-1 md:gap-1.5 flex-1 min-w-0">
            <Selector
              skillId={selectedSkill}
              modelId={selectedModel}
              locale={locale}
              buttonClassName="px-1.5 sm:px-2 md:px-3 min-h-8 h-8 sm:min-h-9 sm:h-9"
              open={selectorOpen}
              onOpenChange={setSelectorOpen}
            />
          </Div>

          {/* Right side: Cancel & Confirm Buttons */}
          <Div className="flex flex-row items-center gap-1 sm:gap-1.5 md:gap-2 shrink-0">
            <Button
              onClick={onCancel}
              disabled={isDisabled}
              size="icon"
              variant="destructive"
              className="h-8 w-8 sm:h-9 sm:w-9 shrink-0"
              title={t("widget.common.cancel")}
            >
              <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={isDisabled}
              size="icon"
              variant="default"
              className="h-8 w-8 sm:h-9 sm:w-9 shrink-0"
              title={
                isDisabled ? t("widget.common.sending") : finalConfirmLabel
              }
            >
              <Send className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Button>
          </Div>
        </Div>
      </Div>
    </Div>
  );
}
