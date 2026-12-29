"use client";
import type { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Div } from "next-vibe/ui/components/div";
import { GitBranch } from "next-vibe/ui/components/icons/GitBranch";
import { RotateCcw } from "next-vibe/ui/components/icons/RotateCcw";
import { Square } from "next-vibe/ui/components/icons/Square";
import { Trash2 } from "next-vibe/ui/components/icons/Trash2";
import { Volume2 } from "next-vibe/ui/components/icons/Volume2";
import { X } from "next-vibe/ui/components/icons/X";
import { useTouchDevice } from "next-vibe/ui/hooks/use-touch-device";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useWidgetNavigation } from "next-vibe/unified-ui/_shared/use-widget-context";
import type React from "react";

import { formatCreditPrice } from "@/products/credit-money";

import { mayStreamInRoot } from "../../../../../ai-stream/stream/guest-stream-roots";
import { isClientOnly } from "../../../../../ai-stream/stream/hooks/send-parent";
import { DEFAULT_TTS_VOICE_ID } from "../../../../../media/text-to-speech/constants";
import { useTTSAudio } from "../../../../../media/text-to-speech/hooks";
import { useReadAloudEstimate } from "../../../../../media/text-to-speech/voices/hooks";
import type { ChatMessage } from "../../../../db";
import { MessageReportAction } from "../../report/message-report-action";
import { removeMessage } from "../hooks/update-messages";
import { scopedTranslation } from "../i18n";
import { RemoveAttachmentAction } from "./attachment-moderation";
import { CopyButton } from "./copy-button";
import { useMessageGroupName } from "./embedded-context";
import { MessageActionButton } from "./message-action-button";
import { useCanDeleteMessage } from "./message-delete-permission";

interface UserMessageActionsProps {
  message: ChatMessage;
  locale: CountryLanguage;
  logger: EndpointLogger;
  user: JwtPayloadType;
  onBranch?: (messageId: string) => void;
  onRetry?: (message: ChatMessage) => Promise<void>;
  rootFolderId?: DefaultFolderId;
  className?: string;
}

export function UserMessageActions({
  message,
  locale,
  logger,
  user,
  onBranch,
  onRetry,
  rootFolderId,
  className,
}: UserMessageActionsProps): React.JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const isTouch = useTouchDevice();
  const { groupHover } = useMessageGroupName();
  const { push: navigate } = useWidgetNavigation();

  const ttsText = message.content ?? "";
  // useTTSAudio below reads with the default voice (or the account's cloned
  // read-aloud voice): price it at that rate.
  const ttsCreditCost = useReadAloudEstimate(
    ttsText,
    DEFAULT_TTS_VOICE_ID,
    user,
    logger,
  );

  const {
    isLoading,
    isPlaying,
    playAudio,
    stopAudio,
    cancelLoading,
    currentChunk,
    totalChunks,
  } = useTTSAudio({
    text: ttsText,
    enabled: false,
    isStreaming: false,
    locale,
    user,
    logger,
    messageId: message.id,
  });

  // Editing or retrying starts a model turn; a guest outside incognito gets
  // the sign-up card in the composer instead of a refused request.
  const canStream = mayStreamInRoot(user, rootFolderId);
  const canDelete = useCanDeleteMessage({
    threadId: message.threadId,
    authorId: message.authorId,
    clientOnly: isClientOnly(message),
    rootFolderId,
    user,
  });
  const handleDelete = (): void => {
    if (isClientOnly(message) && rootFolderId) {
      removeMessage(message.threadId, rootFolderId, logger, message.id);
      return;
    }
    void (async (): Promise<void> => {
      const messageIdDefs = await import("../[messageId]/definition");
      navigate(messageIdDefs.default.DELETE, {
        urlPathParams: { threadId: message.threadId, messageId: message.id },
        data: rootFolderId ? { rootFolderId } : undefined,
        renderInModal: true,
        popNavigationOnSuccess: 1,
      });
    })();
  };

  return (
    <Div
      className={cn(
        "flex items-center gap-1",
        "transition-opacity duration-150",
        // Touch devices: always visible but slightly transparent
        // Pointer devices: hidden until hover
        isTouch
          ? "opacity-70 active:opacity-100"
          : `opacity-0 ${groupHover} focus-within:opacity-100`,
        className,
      )}
    >
      <CopyButton
        content={message.content ?? undefined}
        locale={locale}
        logger={logger}
      />

      {/* TTS Play/Stop/Cancel Button */}
      {ttsText && (
        <MessageActionButton
          icon={isLoading ? X : isPlaying ? Square : Volume2}
          onClick={
            isLoading
              ? cancelLoading
              : isPlaying
                ? stopAudio
                : (): void => {
                    void playAudio();
                  }
          }
          title={
            isLoading
              ? totalChunks > 1
                ? `${t("widget.common.userMessageActions.cancelLoading")} (${currentChunk}/${totalChunks})`
                : t("widget.common.userMessageActions.cancelLoading")
              : isPlaying
                ? totalChunks > 1
                  ? `${t("widget.common.userMessageActions.stopAudio")} (${currentChunk}/${totalChunks})`
                  : t("widget.common.userMessageActions.stopAudio")
                : t("widget.common.userMessageActions.playAudio", {
                    cost: formatCreditPrice(ttsCreditCost, locale),
                  })
          }
          className={cn(
            isLoading && "text-orange-400 hover:text-orange-300",
            isPlaying && "text-primary hover:text-primary/80",
          )}
        />
      )}

      {onBranch && canStream && (
        <MessageActionButton
          icon={GitBranch}
          onClick={() => onBranch(message.id)}
          title={t("widget.common.userMessageActions.branch")}
        />
      )}

      {onRetry && canStream && (
        <MessageActionButton
          icon={RotateCcw}
          onClick={(): void => {
            void onRetry(message);
          }}
          title={t("widget.common.userMessageActions.retry")}
        />
      )}

      <RemoveAttachmentAction
        message={message}
        user={user}
        locale={locale}
        rootFolderId={rootFolderId}
      />
      {!isClientOnly(message) && (
        <MessageReportAction
          threadId={message.threadId}
          messageId={message.id}
          rootFolderId={rootFolderId}
        />
      )}
      {canDelete && (
        <MessageActionButton
          icon={Trash2}
          onClick={handleDelete}
          title={t("widget.common.userMessageActions.deleteMessage")}
          variant="destructive"
        />
      )}
    </Div>
  );
}
