"use client";
import {
  OwnerUsageStat,
  type OwnerUsageSummary,
} from "next-vibe/agent/usage-meter/footer";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ArrowBigDown } from "next-vibe/ui/components/icons/ArrowBigDown";
import { ArrowBigUp } from "next-vibe/ui/components/icons/ArrowBigUp";
import { Bot } from "next-vibe/ui/components/icons/Bot";
import { ImageUp } from "next-vibe/ui/components/icons/ImageUp";
import { Square } from "next-vibe/ui/components/icons/Square";
import { Trash2 } from "next-vibe/ui/components/icons/Trash2";
import { Volume2 } from "next-vibe/ui/components/icons/Volume2";
import { X } from "next-vibe/ui/components/icons/X";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "next-vibe/ui/components/popover";
import { Span } from "next-vibe/ui/components/span";
import { useTouchDevice } from "next-vibe/ui/hooks/use-touch-device";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetItem,
  useWidgetNavigation,
  useWidgetPlatform,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import React from "react";

import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import type { CreditUsageChannelValue } from "@/credits/usage-channel";
import { formatCreditPrice } from "@/products/credit-money";

import { isClientOnly } from "../../../../../ai-stream/stream/hooks/send-parent";
import { DEFAULT_TTS_VOICE_ID } from "../../../../../media/text-to-speech/constants";
import {
  prepareTextForTTS,
  stripThinkTags,
} from "../../../../../media/text-to-speech/content-processing";
import { useTTSAudio } from "../../../../../media/text-to-speech/hooks";
import type { TtsModelId } from "../../../../../media/text-to-speech/models";
import { useReadAloudEstimate } from "../../../../../media/text-to-speech/voices/hooks";
import { ModelPriceHint } from "../../../../../models/widget/model-credit-display";
import { MessageReportAction } from "../../report/message-report-action";
import { messagesUseResourceChannel } from "../constants";
import type messagesDefinition from "../definition";
import { removeMessage } from "../hooks/update-messages";
import { scopedTranslation } from "../i18n";
import { informativeUsageChannel, usageViewSurface } from "../usage-visibility";
import { RemoveAttachmentAction } from "./attachment-moderation";
import { CopyButton } from "./copy-button";
import { useMessageGroupName } from "./embedded-context";
import { MessageActionButton } from "./message-action-button";
import { useCanDeleteMessage } from "./message-delete-permission";
import { SharePictureAction } from "./share-picture/action";
import { useMayContinue } from "./use-may-continue";

interface AssistantMessageActionsProps {
  messageId: string;
  content: string;
  contentMarkdown: string;
  contentText: string;
  locale: CountryLanguage;
  threadId: string;
  rootFolderId: DefaultFolderId | null;
  onAnswerAsModel: ((messageId: string) => void) | null;
  className: string | null;
  logger: EndpointLogger;
  promptTokens: number | null;
  completionTokens: number | null;
  cachedInputTokens: number | null;
  cacheWriteTokens: number | null;
  timeToFirstToken: number | null;
  streamingTime: number | null;
  /** Model of the answer. */
  modelId?: string | null;
  creditCost: number | null;
  includesEarlierTurns?: boolean;
  /** The owner's metered receipt; null for everyone else. */
  ownerUsage: OwnerUsageSummary | null;
  usageChannel?: typeof CreditUsageChannelValue;
  /** Hide TTS and interactive buttons. Used for read-only demos. */
  readOnly: boolean;
  /** User for TTS */
  user: JwtPayloadType;
  /** TTS autoplay setting */
  ttsAutoplay: boolean;
  /** TTS voice preference */
  voiceId: TtsModelId | undefined;
  /** Vote callback - null when voting is not available */
  onVote: ((messageId: string, vote: 1 | -1 | 0) => Promise<void>) | null;
  userVote: "up" | "down" | null;
  voteScore: number;
  /** Gap-fill variants (e.g. transcription, image description) stored on the message */
  variants?: Array<{ modality: string; content: string }> | null;
  /** The input modality of the original user message (audio, image, etc.) */
  inputModality?: string | null;
  /** Pipeline steps for assembled modality pipelines (e.g. stt → tts) */
  pipelineSteps?: Array<{
    type: string;
    modelId: string;
    creditCost: number;
    durationMs?: number;
  }> | null;
}

export function AssistantMessageActions({
  messageId,
  content,
  contentMarkdown,
  contentText,
  locale,
  threadId,
  rootFolderId,
  onAnswerAsModel,
  className,
  logger,
  promptTokens,
  completionTokens,
  cachedInputTokens,
  cacheWriteTokens,
  timeToFirstToken,
  streamingTime,
  modelId,
  creditCost,
  includesEarlierTurns,
  ownerUsage,
  usageChannel,
  readOnly,
  user,
  ttsAutoplay,
  voiceId,
  onVote,
  userVote,
  voteScore,
  pipelineSteps,
}: AssistantMessageActionsProps): React.JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const isTouch = useTouchDevice();
  const { groupHover } = useMessageGroupName();
  const { push: navigate } = useWidgetNavigation();
  const channelLabel = informativeUsageChannel(
    usageChannel,
    usageViewSurface(useWidgetPlatform()),
  );

  // Check if this message is currently streaming
  const liveMessage = useWidgetItem<typeof messagesDefinition.GET>()(
    (d) => d?.messages ?? [],
    (m) => m.id,
    messageId,
  );
  const isMessageStreaming = liveMessage?.metadata?.isStreaming ?? false;
  const mayContinue = useMayContinue(user, rootFolderId, threadId);
  const canDelete = useCanDeleteMessage({
    threadId,
    authorId: liveMessage?.authorId,
    clientOnly: !!liveMessage && isClientOnly(liveMessage),
    rootFolderId,
    user,
  });

  const handleDelete = (): void => {
    if (liveMessage && isClientOnly(liveMessage) && rootFolderId) {
      removeMessage(threadId, rootFolderId, logger, messageId);
      return;
    }
    void (async (): Promise<void> => {
      const messageIdDefs = await import("../[messageId]/definition");
      navigate(messageIdDefs.default.DELETE, {
        urlPathParams: { threadId, messageId },
        data: rootFolderId ? { rootFolderId } : undefined,
        renderInModal: true,
        popNavigationOnSuccess: 1,
      });
    })();
  };

  // Prepare content for TTS (strip think tags, markdown, convert line breaks)
  const ttsText = prepareTextForTTS(stripThinkTags(content));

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
    enabled: ttsAutoplay,
    isStreaming: isMessageStreaming,
    voiceId,
    locale,
    user,
    logger,
    messageId,
  });

  // Same voice and chunking useTTSAudio bills with. Read-only replies
  // (story demos with a placeholder user) never query the account's voices.
  const ttsCreditCost = useReadAloudEstimate(
    ttsText,
    voiceId ?? DEFAULT_TTS_VOICE_ID,
    user,
    logger,
    { enabled: !readOnly },
  );

  return (
    <Div
      className={cn(
        // Phones: no gaps, so buttons and stats share one line.
        "flex items-center gap-0 sm:gap-1 min-w-0 max-w-full",
        "transition-opacity duration-150",
        // Touch devices: always visible but slightly transparent
        // Pointer devices: hidden until hover
        isTouch
          ? "opacity-70 active:opacity-100"
          : `opacity-0 ${groupHover} focus-within:opacity-100`,
        className,
      )}
    >
      {/* Voting buttons */}
      {onVote && (
        <Div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="unset"
            onClick={() => onVote(messageId, userVote === "up" ? 0 : 1)}
            className={cn(
              "flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-primary/10 transition-all",
              userVote === "up"
                ? "text-primary"
                : "text-muted-foreground hover:text-primary",
            )}
            title={t("widget.common.assistantMessageActions.upvote")}
            disabled={readOnly}
          >
            <ArrowBigUp
              className={cn("h-3.5 w-3.5", userVote === "up" && "fill-current")}
            />
          </Button>
          {voteScore !== 0 && (
            <Span
              className={cn(
                "text-xs font-medium min-w-5 text-center",
                voteScore > 0 && "text-primary",
                voteScore < 0 && "text-destructive",
              )}
            >
              {voteScore > 0 ? `+${voteScore}` : voteScore}
            </Span>
          )}
          <Button
            variant="ghost"
            size="unset"
            onClick={() => onVote(messageId, userVote === "down" ? 0 : -1)}
            className={cn(
              "flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-destructive/10 transition-all",
              userVote === "down"
                ? "text-destructive"
                : "text-muted-foreground hover:text-destructive",
            )}
            title={t("widget.common.assistantMessageActions.downvote")}
            disabled={readOnly}
          >
            <ArrowBigDown
              className={cn(
                "h-3.5 w-3.5",
                userVote === "down" && "fill-current",
              )}
            />
          </Button>
        </Div>
      )}

      <CopyButton
        content={content}
        contentMarkdown={contentMarkdown}
        contentText={contentText}
        locale={locale}
        logger={logger}
      />

      {/* TTS Play/Stop/Cancel Button */}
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
              ? `${t("widget.common.assistantMessageActions.cancelLoading")} (${currentChunk}/${totalChunks})`
              : t("widget.common.assistantMessageActions.cancelLoading")
            : isPlaying
              ? totalChunks > 1
                ? `${t("widget.common.assistantMessageActions.stopAudio")} (${currentChunk}/${totalChunks})`
                : t("widget.common.assistantMessageActions.stopAudio")
              : t("widget.common.assistantMessageActions.playAudio", {
                  cost: formatCreditPrice(ttsCreditCost, locale),
                })
        }
        className={cn(
          isLoading && "text-orange-400 hover:text-orange-300",
          isPlaying && "text-primary hover:text-primary/80",
        )}
        disabled={readOnly}
      />

      {onAnswerAsModel && mayContinue && (
        <MessageActionButton
          icon={Bot}
          onClick={() => onAnswerAsModel(messageId)}
          title={t("widget.common.assistantMessageActions.answerAsAI")}
          disabled={readOnly}
        />
      )}

      {liveMessage && (
        <RemoveAttachmentAction
          message={liveMessage}
          user={user}
          locale={locale}
          rootFolderId={rootFolderId ?? undefined}
        />
      )}
      <MessageReportAction
        threadId={threadId}
        messageId={messageId}
        rootFolderId={rootFolderId}
      />
      {canDelete && (!readOnly || rootFolderId === DefaultFolderId.PUBLIC) && (
        <MessageActionButton
          icon={Trash2}
          onClick={handleDelete}
          title={t("widget.common.assistantMessageActions.deleteMessage")}
          variant="destructive"
        />
      )}
      {!readOnly && (
        <SharePictureAction
          messageId={messageId}
          threadId={threadId}
          locale={locale}
        >
          {({ label, open }) => (
            <MessageActionButton icon={ImageUp} onClick={open} title={label} />
          )}
        </SharePictureAction>
      )}

      {/* Stats - right-aligned: credits + tokens inline, details in hover popovers */}
      {(ownerUsage !== null ||
        channelLabel !== null ||
        (creditCost !== null && creditCost !== undefined) ||
        (promptTokens !== null && promptTokens !== undefined) ||
        (completionTokens !== null && completionTokens !== undefined)) && (
        <StatsBar
          locale={locale}
          modelId={modelId}
          creditCost={creditCost ?? null}
          crowded={
            rootFolderId !== null && messagesUseResourceChannel(rootFolderId)
          }
          includesEarlierTurns={includesEarlierTurns}
          ownerUsage={ownerUsage}
          channelLabel={channelLabel}
          promptTokens={promptTokens ?? null}
          completionTokens={completionTokens ?? null}
          cachedInputTokens={cachedInputTokens ?? null}
          cacheWriteTokens={cacheWriteTokens ?? null}
          timeToFirstToken={timeToFirstToken}
          streamingTime={streamingTime}
          pipelineSteps={pipelineSteps}
          t={t}
        />
      )}
    </Div>
  );
}

export function StatsBar({
  locale,
  modelId,
  creditCost,
  crowded,
  includesEarlierTurns,
  ownerUsage,
  channelLabel,
  promptTokens,
  completionTokens,
  cachedInputTokens,
  cacheWriteTokens,
  timeToFirstToken,
  streamingTime,
  pipelineSteps,
  t,
}: {
  locale: CountryLanguage;
  /** Model of the answer: its price box explains the cost. */
  modelId?: string | null;
  creditCost: number | null;
  /** Public and shared rows carry one more button (Report). */
  crowded: boolean;
  includesEarlierTurns?: boolean;
  ownerUsage: OwnerUsageSummary | null;
  /** Already filtered by informativeUsageChannel: null when it adds nothing. */
  channelLabel: typeof CreditUsageChannelValue | null;
  promptTokens: number | null;
  completionTokens: number | null;
  cachedInputTokens: number | null;
  cacheWriteTokens: number | null;
  timeToFirstToken: number | null;
  streamingTime: number | null;
  pipelineSteps?: Array<{
    type: string;
    modelId: string;
    creditCost: number;
    durationMs?: number;
  }> | null;
  t: ReturnType<typeof scopedTranslation.scopedT>["t"];
}): React.JSX.Element {
  const numberLocale = toIntlLocale(locale);

  const cachedPercent =
    cachedInputTokens && promptTokens && cachedInputTokens <= promptTokens
      ? Math.round((cachedInputTokens / promptTokens) * 100)
      : null;

  const hasTimingData = timeToFirstToken !== null || streamingTime !== null;
  const hasCost = ownerUsage !== null || creditCost !== null;
  const costText =
    creditCost !== null &&
    `${formatCreditPrice(creditCost, locale)} ${t(
      includesEarlierTurns
        ? "widget.common.assistantMessageActions.creditsAcrossTurns"
        : "widget.common.assistantMessageActions.credits",
    )}`;
  const totalTokens = (promptTokens ?? 0) + (completionTokens ?? 0);

  return (
    <Div className="text-xs text-muted-foreground ml-auto flex min-w-0 items-center gap-1 overflow-hidden pl-1 sm:gap-1.5 sm:pl-0 whitespace-nowrap">
      {ownerUsage !== null && <OwnerUsageStat summary={ownerUsage} />}
      {creditCost !== null && (
        <Span>
          {modelId ? (
            <ModelPriceHint modelId={modelId} locale={locale}>
              {costText}
            </ModelPriceHint>
          ) : (
            costText
          )}
        </Span>
      )}
      {channelLabel !== null && (
        <Span>
          {hasCost && "• "}
          {creditsTranslation.scopedT(locale).t(channelLabel)}
        </Span>
      )}

      {(promptTokens !== null || completionTokens !== null) && (
        <Popover hint>
          <PopoverTrigger asChild>
            <Span className="text-muted-foreground/70 cursor-pointer hover:text-muted-foreground transition-colors">
              {(hasCost || channelLabel !== null) && "• "}
              {/* Narrow screens: compact count (14K) so the row fits. */}
              {/* Server and browser ICU spell it differently (en-GB 14k/14K). */}
              <Span className="sm:hidden" suppressHydrationWarning>
                {new Intl.NumberFormat(numberLocale, {
                  notation: "compact",
                }).format(totalTokens)}
              </Span>
              <Span className="hidden sm:inline">
                {totalTokens.toLocaleString(numberLocale)}
              </Span>
              <Span className={cn(crowded && hasCost && "hidden sm:inline")}>
                {" "}
                {t("widget.common.assistantMessageActions.tokens")}
              </Span>
              {cachedPercent !== null && (
                <Span className="hidden sm:inline">
                  {` · ${cachedPercent}% ${t("widget.common.assistantMessageActions.cached")}`}
                </Span>
              )}
            </Span>
          </PopoverTrigger>
          <PopoverContent
            side="top"
            align="end"
            sideOffset={6}
            className="w-auto min-w-40 p-0 text-xs"
          >
            <Div className="flex flex-col gap-1.5 p-3">
              <Div className="flex justify-between gap-4">
                <Span className="text-muted-foreground">
                  {t("widget.common.assistantMessageActions.inputTokens")}
                </Span>
                <Span className="font-mono tabular-nums">
                  {(promptTokens ?? 0).toLocaleString(numberLocale)}
                </Span>
              </Div>
              <Div className="flex justify-between gap-4">
                <Span className="text-muted-foreground">
                  {t("widget.common.assistantMessageActions.outputTokens")}
                </Span>
                <Span className="font-mono tabular-nums">
                  {(completionTokens ?? 0).toLocaleString(numberLocale)}
                </Span>
              </Div>
              {cachedInputTokens !== null && cachedInputTokens > 0 && (
                <Div className="flex justify-between gap-4">
                  <Span className="text-emerald-500/80">
                    {t("widget.common.assistantMessageActions.cachedTokens")}
                  </Span>
                  <Span className="font-mono tabular-nums text-emerald-500/80">
                    {cachedInputTokens.toLocaleString(numberLocale)}
                    {cachedPercent !== null && ` (${cachedPercent}%)`}
                  </Span>
                </Div>
              )}
              {cacheWriteTokens !== null && cacheWriteTokens > 0 && (
                <Div className="flex justify-between gap-4">
                  <Span className="text-sky-500/80">
                    {t(
                      "widget.common.assistantMessageActions.cacheWriteTokens",
                    )}
                  </Span>
                  <Span className="font-mono tabular-nums text-sky-500/80">
                    {cacheWriteTokens.toLocaleString(numberLocale)}
                  </Span>
                </Div>
              )}
              {/* Narrow screens hide the timing item in the row; its
                  numbers move here so nothing is lost. */}
              {timeToFirstToken !== null && (
                <Div className="flex justify-between gap-4 sm:hidden">
                  <Span className="text-muted-foreground">
                    {t(
                      "widget.common.assistantMessageActions.timeToFirstTokenTitle",
                    )}
                  </Span>
                  <Span className="font-mono tabular-nums">
                    {(timeToFirstToken / 1000).toFixed(2)}s
                  </Span>
                </Div>
              )}
              {streamingTime !== null && (
                <Div className="flex justify-between gap-4 sm:hidden">
                  <Span className="text-muted-foreground">
                    {t(
                      "widget.common.assistantMessageActions.streamingTimeTitle",
                    )}
                  </Span>
                  <Span className="font-mono tabular-nums">
                    {(streamingTime / 1000).toFixed(2)}s
                  </Span>
                </Div>
              )}
            </Div>
          </PopoverContent>
        </Popover>
      )}

      {hasTimingData && (
        <Popover hint>
          <PopoverTrigger asChild>
            <Span className="hidden sm:inline text-muted-foreground/70 cursor-pointer hover:text-muted-foreground transition-colors">
              •{" "}
              {timeToFirstToken !== null
                ? t("widget.common.assistantMessageActions.timeToFirstToken", {
                    seconds: (timeToFirstToken / 1000).toFixed(1),
                  })
                : t("widget.common.assistantMessageActions.streamingTime", {
                    seconds: ((streamingTime ?? 0) / 1000).toFixed(1),
                  })}
            </Span>
          </PopoverTrigger>
          <PopoverContent
            side="top"
            align="end"
            sideOffset={6}
            className="w-auto min-w-40 p-0 text-xs"
          >
            <Div className="flex flex-col gap-1.5 p-3">
              {timeToFirstToken !== null && (
                <Div className="flex justify-between gap-4">
                  <Span className="text-muted-foreground">
                    {t(
                      "widget.common.assistantMessageActions.timeToFirstTokenTitle",
                    )}
                  </Span>
                  <Span className="font-mono tabular-nums">
                    {(timeToFirstToken / 1000).toFixed(2)}s
                  </Span>
                </Div>
              )}
              {streamingTime !== null && (
                <Div className="flex justify-between gap-4">
                  <Span className="text-muted-foreground">
                    {t(
                      "widget.common.assistantMessageActions.streamingTimeTitle",
                    )}
                  </Span>
                  <Span className="font-mono tabular-nums">
                    {(streamingTime / 1000).toFixed(2)}s
                  </Span>
                </Div>
              )}
              {pipelineSteps && pipelineSteps.length > 0 && (
                <Div className="flex justify-between gap-4 pt-1 border-t border-border/50">
                  <Span className="text-muted-foreground">
                    {t("widget.common.assistantMessageActions.pipeline")}
                  </Span>
                  <Span className="text-right">
                    {pipelineSteps.map((s) => s.type).join(" → ")}
                  </Span>
                </Div>
              )}
            </Div>
          </PopoverContent>
        </Popover>
      )}

      {pipelineSteps && pipelineSteps.length > 0 && !hasTimingData && (
        <Span className="text-muted-foreground/70 before:content-['·'] before:mr-1">
          {pipelineSteps.map((s) => s.type).join(" → ")}
        </Span>
      )}
    </Div>
  );
}
