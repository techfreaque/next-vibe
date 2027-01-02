"use client";
import { chatProse } from "next-vibe/agent/chat/design-tokens";
import {
  formatOwnerUsage,
  OwnerUsageFooter,
  usageFooterSources,
} from "next-vibe/agent/usage-meter/footer";
import type { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type {
  ApprovedRequest,
  ToolDecision,
} from "next-vibe/execute-tool/tool-confirmation";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Markdown } from "next-vibe/ui/components/markdown";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { type JSX, memo, useEffect, useMemo, useState } from "react";

import { getChatModelById } from "../../../../../ai-stream/models";
import {
  processMessageGroupForCopy,
  processMessageGroupForTTS,
} from "../../../../../media/text-to-speech/content-processing";
import type { TtsModelId } from "../../../../../media/text-to-speech/models";
import { calculateCreditCost } from "../../../../../models/models";
import { useSkill } from "../../../../../skills/[id]/hooks";
import type { ChatMessage } from "../../../../db";
import { ChatMessageRole } from "../../../../enum";
import { useChatBootContext } from "../../../../hooks/context";
import { DetailsDisplay } from "../../../../settings/enum";
import { MediaResult } from "../../../../storage/media-result";
import type { CollapseStateStore } from "../hooks/use-collapse-state";
import { scopedTranslation } from "../i18n";
import { showsOwnerMetering, showsTurnCost } from "../usage-visibility";
import { AnswerProgress, useWaitsForChoice } from "./answer-progress";
import { AssistantMessageActions } from "./assistant-message-actions";
import { RemovedAttachments } from "./attachment-moderation";
import { CompactingMessageRow } from "./compacting-message";
import {
  buildTurnSegments,
  isCompactDisplay,
  showsToolInAnswersOnly,
  useDetailsDisplay,
} from "./details-display";
import { useMessageGroupName } from "./embedded-context";
import { ErrorMessageBubble } from "./error-message-bubble";
import { FileAttachments } from "./file-attachments";
import { MessageAuthorInfo } from "./message-author";
import { type MessageGroup, sumGroupCreditCost } from "./message-grouping";
import { StepsGroup } from "./steps-group";
import { getTurnIndicator } from "./stream-progress";
import { getCompactDisplay, useToolDefinitions } from "./tool-definitions";
import { ToolDisplay } from "./tool-display";
import {
  type ConfirmationSender,
  useToolConfirmations,
} from "./use-tool-confirmations";

interface GroupedAssistantMessageProps {
  showStreamProgress?: boolean;
  group: MessageGroup;
  locale: CountryLanguage;
  onAnswerAsModel: ((messageId: string) => void) | null;
  showAuthor: boolean;
  logger: EndpointLogger;
  /** Hide action buttons (copy, TTS, delete). Used for read-only demos. */
  readOnly: boolean;
  hideActions?: boolean;
  /** Override the platform used for tool definition loading */
  platformOverride: Platform | null;
  /** Collapse state management callbacks */
  collapseState: CollapseStateStore | null;
  /** Root folder ID for author display */
  rootFolderId: DefaultFolderId;
  /** User for rendering */
  user: JwtPayloadType;
  /** Send message callback for tool confirmations (null in read-only mode) */
  sendMessage: ConfirmationSender | null;
  /** TTS autoplay setting */
  ttsAutoplay: boolean;
  /** TTS voice preference */
  voiceId: TtsModelId | undefined;
  /** Extra class on root element */
  className?: string;
  /** Vote callback - null when voting is not available */
  onVote: ((messageId: string, vote: 1 | -1 | 0) => Promise<void>) | null;
  userVote: "up" | "down" | null;
  voteScore: number;
}

// ============================================================================
// Sub-components for better performance during streaming
// ============================================================================

/**
 * Batch Confirmation Banner - memoized to prevent re-renders
 */
interface BatchConfirmationBannerProps {
  batchDecisions: ReadonlyMap<string, ToolDecision>;
  locale: CountryLanguage;
}

const BatchConfirmationBanner = memo(function BatchConfirmationBanner({
  batchDecisions,
  locale,
}: BatchConfirmationBannerProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);

  // Calculate counts from decisions
  const pendingCount = [...batchDecisions.values()].filter(
    (d) => d.type === "pending",
  ).length;
  const confirmedCount = [...batchDecisions.values()].filter(
    (d) => d.type === "confirmed",
  ).length;
  const declinedCount = [...batchDecisions.values()].filter(
    (d) => d.type === "declined",
  ).length;

  return (
    <Div className="mb-3 rounded-lg border border-warning/20 bg-warning/10 p-3">
      <Div className="flex items-center justify-between">
        <Span className="text-sm font-medium text-warning">
          {t("widget.batchToolConfirmation.title")}
        </Span>
        <Div className="flex items-center gap-2 text-xs">
          <Span className="text-success">✓ {confirmedCount}</Span>
          <Span className="text-destructive">✕ {declinedCount}</Span>
          <Span className="text-muted-foreground">{pendingCount}</Span>
        </Div>
      </Div>
    </Div>
  );
});

/**
 * Tool Message - one tool card. In Compact (beta) only a tool waiting for
 * the user's decision renders here: it always shows outside the folded steps,
 * hiding it would stall the turn.
 */
interface ToolMessageProps {
  message: ChatMessage;
  locale: CountryLanguage;
  user: JwtPayloadType;
  decision: ToolDecision | null;
  onConfirm: ((approved: ApprovedRequest | undefined) => void) | null;
  onCancel: (() => void) | null;
  collapseState: CollapseStateStore | null;
  logger: EndpointLogger;
  platformOverride: Platform | null;
}

const ToolMessage = memo(
  function ToolMessage({
    message,
    locale,
    user,
    decision,
    onConfirm,
    onCancel,
    collapseState,
    logger,
    platformOverride,
  }: ToolMessageProps): JSX.Element | null {
    const detailsDisplay = useDetailsDisplay();
    if (!message.metadata?.toolCall) {
      return null;
    }

    // Synthetic tool messages (image_gen, audio_gen, video_gen) exist only for LLM context.
    // The media is already shown via generatedMedia on the ASSISTANT message above.
    if (message.metadata.toolCall.toolName.endsWith("_gen")) {
      return null;
    }

    return (
      <ToolDisplay
        // Remount on a settings change: the card keeps its open state locally.
        key={detailsDisplay}
        toolCall={message.metadata.toolCall}
        locale={locale}
        user={user}
        platformOverride={platformOverride ?? undefined}
        threadId={message.threadId}
        messageId={message.id}
        collapseState={collapseState ?? undefined}
        onConfirm={onConfirm ?? undefined}
        onCancel={onCancel ?? undefined}
        decision={decision ?? undefined}
        logger={logger}
      />
    );
  },
  (prevProps, nextProps) => {
    // Custom comparison for better performance
    return (
      prevProps.message.id === nextProps.message.id &&
      prevProps.message.metadata?.toolCall ===
        nextProps.message.metadata?.toolCall &&
      prevProps.decision === nextProps.decision &&
      prevProps.onConfirm === nextProps.onConfirm &&
      prevProps.onCancel === nextProps.onCancel &&
      prevProps.collapseState === nextProps.collapseState
    );
  },
);

/**
 * Assistant Content Message - renders a single assistant message.
 * Custom memo comparator ensures re-renders only when this specific message changes,
 * preventing cascading re-renders across all messages during streaming.
 */
interface AssistantContentMessageProps {
  message: ChatMessage;
  /**
   * The text to render. Compact (beta): reasoning removed (it shows in the
   * steps row). Other modes: the raw content, <think> sections included.
   */
  text: string;
  hasContentAfter: boolean;
  collapseState: CollapseStateStore | null;
  locale: CountryLanguage;
}

const AssistantContentMessage = memo(
  function AssistantContentMessage({
    message,
    text,
    hasContentAfter,
    collapseState,
    locale,
  }: AssistantContentMessageProps): JSX.Element | null {
    const generatedMedia = message.metadata?.generatedMedia;

    if (
      !text.trim() &&
      !generatedMedia &&
      !message.metadata?.removedAttachments?.length
    ) {
      return null;
    }

    return (
      <Div className="mb-3 last:mb-0">
        {text.trim() ? (
          <Markdown
            content={text}
            messageId={message.id}
            hasContentAfter={hasContentAfter}
            collapseState={collapseState ?? undefined}
            isMessageStreaming={Boolean(message.metadata?.isStreaming)}
          />
        ) : null}
        {generatedMedia?.url && (
          <MediaResult
            type={generatedMedia.type}
            url={generatedMedia.url}
            prompt={generatedMedia.prompt}
            model={generatedMedia.modelId}
            locale={locale}
          />
        )}
        <RemovedAttachments metadata={message.metadata} locale={locale} />

        {/* File Attachments */}
        {message.metadata?.attachments &&
          message.metadata.attachments.length > 0 && (
            <FileAttachments
              attachments={message.metadata.attachments}
              fromAnswer
            />
          )}
      </Div>
    );
  },
  (prev, next) =>
    prev.message === next.message &&
    prev.text === next.text &&
    prev.hasContentAfter === next.hasContentAfter &&
    prev.collapseState === next.collapseState,
);

/**
 * Messages List with Tool Confirmation - handles all tool confirmation logic
 */
interface MessagesListProps {
  allMessages: ChatMessage[];
  primaryThreadId: string;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  collapseState: CollapseStateStore | null;
  sendMessage: ConfirmationSender | null;
  platformOverride: Platform | null;
  rootFolderId: DefaultFolderId;
  /**
   * The thread's run is working on this group's next step (stream progress
   * target): no row carries isStreaming between steps, yet the stop button
   * is up.
   */
  turnInProgress: boolean;
}

const MessagesList = memo(function MessagesList({
  allMessages,
  primaryThreadId,
  locale,
  user,
  logger,
  collapseState,
  sendMessage,
  platformOverride,
  rootFolderId,
  turnInProgress,
}: MessagesListProps): JSX.Element {
  // Find tools waiting for confirmation
  const { waitingCount, decisions, cardOf } = useToolConfirmations({
    messages: allMessages,
    threadId: primaryThreadId,
    sendMessage,
  });

  const detailsDisplay = useDetailsDisplay();
  const answersOnly = detailsDisplay === DetailsDisplay.ANSWERS_ONLY;
  const compact = isCompactDisplay(detailsDisplay) || answersOnly;

  // Compact (beta): folded runs of thinking + tool calls, answer text,
  // pending tools, errors and compaction notices.
  const toolCalls = compact
    ? allMessages.flatMap(({ metadata }) =>
        metadata?.toolCall ? [metadata.toolCall] : [],
      )
    : [];
  const definitions = useToolDefinitions(toolCalls, {
    locale,
    user,
    logger,
    platform: platformOverride ?? Platform.NEXT_PAGE,
  });
  const segments = useMemo(
    () =>
      compact
        ? buildTurnSegments(allMessages, (toolCall) =>
            getCompactDisplay(toolCall, definitions),
          )
        : [],
    [allMessages, compact, definitions],
  );

  // Other modes: index of the first tool waiting for confirmation (banner placement)
  const firstPendingToolIndex = useMemo(() => {
    return allMessages.findIndex(
      (msg) =>
        msg.role === ChatMessageRole.TOOL &&
        msg.metadata?.toolCall?.waitingForConfirmation,
    );
  }, [allMessages]);

  // Precompute hasContentAfter for every index in O(N) rather than O(N²)
  const hasContentAfterMap = useMemo(() => {
    const map = new Map<string, boolean>();
    let hasContent = false;
    for (let i = allMessages.length - 1; i >= 0; i--) {
      map.set(allMessages[i].id, hasContent);
      if ((allMessages[i].content ?? "").trim().length > 0) {
        hasContent = true;
      }
    }
    return map;
  }, [allMessages]);

  const renderToolMessage = (
    message: ChatMessage,
    key: string,
    showBatchBanner: boolean,
  ): JSX.Element => {
    const { decision, onConfirm, onCancel } = cardOf(message.id);
    return (
      <Div key={key}>
        {/* Batch confirmation status banner - rendered just above the first pending tool */}
        {waitingCount > 1 && showBatchBanner && (
          <BatchConfirmationBanner batchDecisions={decisions} locale={locale} />
        )}
        <ToolMessage
          message={message}
          locale={locale}
          user={user}
          decision={decision ?? null}
          onConfirm={onConfirm ?? null}
          onCancel={onCancel ?? null}
          collapseState={collapseState}
          logger={logger}
          platformOverride={platformOverride}
        />
      </Div>
    );
  };

  const renderCompacting = (message: ChatMessage, key: string): JSX.Element => (
    <CompactingMessageRow key={key} message={message} locale={locale} />
  );

  // The same run state that keeps the stop button up: between two steps no
  // row is streaming, and the steps row must not read "Done" (prod
  // 2026-12-19 T-159: 370 s waiting on the next step showed "Done" next to
  // an active stop button).
  const isWriting = allMessages.some((msg) => msg.metadata?.isStreaming);
  const isTurnStreaming = turnInProgress || isWriting;
  const waitsForChoice = useWaitsForChoice(primaryThreadId);
  const { stepsRunning, thinkingLine } = getTurnIndicator({
    // Answers only leaves the steps row out.
    segments: answersOnly ? [] : segments,
    inProgress: turnInProgress,
    isWriting,
    waitsForChoice,
  });
  // As high as the steps row that takes its place.
  const thinking = thinkingLine && (
    <Div className="flex min-h-8 items-center">
      <AnswerProgress threadId={primaryThreadId} locale={locale} />
    </Div>
  );

  if (!compact) {
    return (
      <>
        {allMessages.map((message, index) => {
          if (
            message.role === ChatMessageRole.TOOL &&
            message.metadata?.toolCall
          ) {
            return renderToolMessage(
              message,
              message.id,
              index === firstPendingToolIndex,
            );
          }

          if (message.role === ChatMessageRole.ERROR) {
            return (
              <ErrorMessageBubble
                key={message.id}
                message={message}
                rootFolderId={rootFolderId}
                messages={allMessages}
              />
            );
          }

          if (message.role === ChatMessageRole.ASSISTANT) {
            if (message.metadata?.isCompacting) {
              return renderCompacting(message, message.id);
            }
            return (
              <AssistantContentMessage
                key={message.id}
                message={message}
                text={message.content ?? ""}
                hasContentAfter={hasContentAfterMap.get(message.id) ?? false}
                collapseState={collapseState}
                locale={locale}
              />
            );
          }

          return null;
        })}
        {thinking}
      </>
    );
  }

  const firstPendingSegmentKey = segments.find(
    (segment) => segment.kind === "pendingTool",
  )?.key;

  return (
    <>
      {segments.map((segment, index) => {
        const isLast = index === segments.length - 1;

        if (segment.kind === "steps") {
          const results = segment.open.map((step) => (
            <ToolDisplay
              key={step.key}
              toolCall={step.toolCall}
              locale={locale}
              user={user}
              platformOverride={platformOverride ?? undefined}
              threadId={step.message.threadId}
              messageId={step.message.id}
              collapseState={collapseState ?? undefined}
              part="result"
              definitions={definitions}
              logger={logger}
            />
          ));
          if (answersOnly) {
            const tools = segment.steps.filter(
              (step) =>
                step.kind === "tool" && showsToolInAnswersOnly(step.toolCall),
            );
            return tools.length === 0 && results.length === 0 ? null : (
              <Div key={segment.key} className="mb-3 last:mb-0">
                {tools.map((step) =>
                  renderToolMessage(step.message, step.key, false),
                )}
                {results}
              </Div>
            );
          }
          return (
            <Div key={segment.key} className="mb-3 last:mb-0">
              <StepsGroup
                segment={segment}
                active={isLast && stepsRunning}
                cutOff={segments[index + 1]?.kind === "error"}
                streaming={isTurnStreaming}
                locale={locale}
                user={user}
                logger={logger}
                platformOverride={platformOverride}
                collapseState={collapseState}
              />
              {results}
            </Div>
          );
        }

        if (segment.kind === "pendingTool") {
          return renderToolMessage(
            segment.message,
            segment.key,
            segment.key === firstPendingSegmentKey,
          );
        }

        if (segment.kind === "error") {
          return (
            <ErrorMessageBubble
              key={segment.key}
              message={segment.message}
              rootFolderId={rootFolderId}
              messages={allMessages}
            />
          );
        }

        if (segment.kind === "compacting") {
          return renderCompacting(segment.message, segment.key);
        }

        return (
          <AssistantContentMessage
            key={segment.key}
            message={segment.message}
            text={segment.text}
            hasContentAfter={!isLast}
            collapseState={collapseState}
            locale={locale}
          />
        );
      })}
      {thinking}
    </>
  );
});

/**
 * Message Actions - memoized to prevent re-renders
 * Handles content processing internally to avoid re-renders in parent
 */
interface MessageActionsWrapperProps {
  primaryId: string;
  primaryThreadId: string;
  allMessages: ChatMessage[];
  /** True when any message in the group is still streaming - suppresses content processing */
  isGroupStreaming: boolean;
  locale: CountryLanguage;
  onAnswerAsModel: ((messageId: string) => void) | null;
  rootFolderId: DefaultFolderId;
  logger: EndpointLogger;
  model: ChatMessage["model"];
  promptTokens: number | null;
  completionTokens: number | null;
  cachedInputTokens: number | null;
  cacheWriteTokens: number | null;
  timeToFirstToken: number | null;
  streamingTime: number | null;
  /** Server-computed credit cost (preferred over client recalculation) */
  serverCreditCost: number | null;
  readOnly: boolean;
  user: JwtPayloadType;
  ttsAutoplay: boolean;
  voiceId: TtsModelId | undefined;
  onVote: ((messageId: string, vote: 1 | -1 | 0) => Promise<void>) | null;
  userVote: "up" | "down" | null;
  voteScore: number;
}

const MessageActionsWrapper = memo(function MessageActionsWrapper({
  primaryId,
  primaryThreadId,
  allMessages,
  isGroupStreaming,
  locale,
  onAnswerAsModel,
  rootFolderId,
  logger,
  model,
  promptTokens,
  completionTokens,
  cachedInputTokens,
  cacheWriteTokens,
  timeToFirstToken,
  streamingTime,
  serverCreditCost,
  readOnly,
  user,
  ttsAutoplay,
  voiceId,
  onVote,
  userVote,
  voteScore,
}: MessageActionsWrapperProps): JSX.Element {
  // The last assistant message in the group is the correct parent for "answer as AI".
  // Using primaryId (the first message) would anchor the new response at the wrong place.
  const lastAssistantId = useMemo(() => {
    for (let i = allMessages.length - 1; i >= 0; i--) {
      if (allMessages[i].role === ChatMessageRole.ASSISTANT) {
        return allMessages[i].id;
      }
    }
    return primaryId;
  }, [allMessages, primaryId]);

  // Process content for actions - skip while streaming: the actions bar is hidden
  // during streaming and these async calls (TTS/copy processing) are expensive.
  // They run once when streaming completes (isGroupStreaming flips to false).
  const [allContent, setAllContent] = useState<string>("");
  const [contentMarkdown, setContentMarkdown] = useState<string>("");
  const [contentText, setContentText] = useState<string>("");

  useEffect(() => {
    if (isGroupStreaming) {
      return;
    }

    // Process for TTS (used by speech)
    void processMessageGroupForTTS(allMessages, locale, logger, user).then(
      setAllContent,
    );

    // Process for copying - markdown format (includes tool calls with formatting)
    void processMessageGroupForCopy(
      allMessages,
      locale,
      true,
      logger,
      user,
    ).then(setContentMarkdown);

    // Process for copying - plain text format (includes tool calls, strips markdown)
    void processMessageGroupForCopy(
      allMessages,
      locale,
      false,
      logger,
      user,
    ).then(setContentText);
  }, [isGroupStreaming, allMessages, locale, logger, user]);

  // The owner's metered receipt (never charged, only measured). The server
  // sends it only to the owner of a non-shared thread; the root check keeps a
  // public or shared view clean even from a cached private copy.
  const ownerUsage = useMemo(
    () =>
      showsOwnerMetering(rootFolderId, user)
        ? formatOwnerUsage(usageFooterSources(allMessages), locale)
        : null,
    [rootFolderId, user, allMessages, locale],
  );

  const costVisible = allMessages.some((message) =>
    showsTurnCost(rootFolderId, message.authorId, user),
  );

  // Use server-computed credit cost when available (correctly accounts for cache pricing).
  // Fall back to client-side calculation for older persisted messages that pre-date this feature.
  const creditCost = useMemo(() => {
    if (ownerUsage || !costVisible) {
      return null;
    }
    if (serverCreditCost !== null) {
      return serverCreditCost;
    }
    if (!model || !promptTokens || !completionTokens) {
      return null;
    }
    try {
      return calculateCreditCost(
        getChatModelById(model),
        promptTokens,
        completionTokens,
        cachedInputTokens ?? 0,
        cacheWriteTokens ?? 0,
      );
    } catch (error) {
      logger.error(
        "Error calculating credit cost",
        error instanceof Error ? error : new Error(String(error)),
      );
      return null;
    }
  }, [
    ownerUsage,
    costVisible,
    serverCreditCost,
    model,
    promptTokens,
    completionTokens,
    cachedInputTokens,
    cacheWriteTokens,
    logger,
  ]);

  return (
    <AssistantMessageActions
      messageId={lastAssistantId}
      threadId={primaryThreadId}
      rootFolderId={rootFolderId}
      content={allContent}
      contentMarkdown={contentMarkdown}
      contentText={contentText}
      locale={locale}
      onAnswerAsModel={onAnswerAsModel}
      className={null}
      logger={logger}
      promptTokens={promptTokens}
      completionTokens={completionTokens}
      cachedInputTokens={cachedInputTokens}
      cacheWriteTokens={cacheWriteTokens}
      timeToFirstToken={timeToFirstToken}
      streamingTime={streamingTime}
      modelId={allMessages.findLast((message) => message.model)?.model}
      creditCost={creditCost}
      includesEarlierTurns={allMessages.some(
        (message) => message.metadata?.turnMeter?.includesEarlierTurns,
      )}
      ownerUsage={ownerUsage}
      usageChannel={
        allMessages.findLast((message) => message.metadata?.usageChannel)
          ?.metadata?.usageChannel
      }
      readOnly={readOnly}
      user={user}
      ttsAutoplay={ttsAutoplay}
      voiceId={voiceId}
      onVote={onVote}
      userVote={userVote}
      voteScore={voteScore}
    />
  );
});

/**
 * Message Author Header - memoized and handles all author display logic internally
 */
interface MessageAuthorHeaderProps {
  primary: ChatMessage;
  locale: CountryLanguage;
  rootFolderId: DefaultFolderId;
  user: JwtPayloadType;
  logger: EndpointLogger;
}

const MessageAuthorHeader = memo(function MessageAuthorHeader({
  primary,
  locale,
  rootFolderId,
  user,
  logger,
}: MessageAuthorHeaderProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);

  // Get character for assistant messages
  const character =
    primary.role === ChatMessageRole.ASSISTANT ||
    primary.role === ChatMessageRole.USER
      ? primary.skill
      : null;

  // Fetch character name from character ID - seed from SSR boot data to avoid hydration mismatch
  // Only use initialSkillData if it belongs to this message's skill (not the currently active skill)
  const { initialSkillData, initialSettingsData } = useChatBootContext();
  const skillInitialData =
    character &&
    initialSkillData &&
    initialSettingsData?.selectedSkill === character
      ? initialSkillData
      : null;
  const characterHook = useSkill(
    character || undefined,
    user,
    logger,
    skillInitialData,
  );
  const characterName = characterHook.read?.data?.name ?? null;

  // Get display name for assistant
  const displayName = primary.model
    ? getChatModelById(primary.model).name
    : t("widget.messages.assistant");

  return (
    <Div className="mb-2">
      <MessageAuthorInfo
        authorName={displayName}
        authorId={primary.authorId}
        currentUserId={undefined}
        isAI={primary.isAI}
        model={primary.model}
        timestamp={primary.createdAt}
        edited={false}
        character={character}
        characterName={characterName}
        locale={locale}
        rootFolderId={rootFolderId}
        compact
      />
    </Div>
  );
});

/**
 * Shows a toggle button when a message has gap-fill variants.
 * e.g. "Show transcript" for voice messages, "Show description" for images.
 */
function VariantToggle({
  variants,
  inputModality,
}: {
  variants?: Array<{ modality: string; content: string }> | null;
  inputModality?: string | null;
}): JSX.Element | null {
  const [showVariant, setShowVariant] = useState(false);

  if (!variants || variants.length === 0) {
    return null;
  }
  const textVariant = variants.find((v) => v.modality === "text");
  if (!textVariant) {
    return null;
  }

  const label =
    inputModality === "audio"
      ? showVariant
        ? "Hide transcript"
        : "Show transcript"
      : inputModality === "image"
        ? showVariant
          ? "Hide description"
          : "Show description"
        : showVariant
          ? "Hide text"
          : "Show text";

  return (
    <Div className="mt-1 pl-2">
      <Button
        onClick={() => setShowVariant((v) => !v)}
        className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-2 h-auto p-0"
        variant="ghost"
        size="sm"
      >
        {label}
      </Button>
      {showVariant && (
        <P className="mt-1 text-xs text-muted-foreground italic">
          {textVariant.content}
        </P>
      )}
    </Div>
  );
}

/**
 * Grouped Assistant Message Component
 * Displays a sequence of AI messages as a single grouped message
 * Shows one header/avatar for the entire sequence
 */
export const GroupedAssistantMessage = memo(function GroupedAssistantMessage({
  group,
  showStreamProgress,
  locale,
  onAnswerAsModel,
  showAuthor,
  logger,
  readOnly,
  hideActions = false,
  collapseState,
  platformOverride,
  rootFolderId,
  user,
  sendMessage,
  ttsAutoplay,
  voiceId,
  className: extraClassName,
  onVote,
  userVote,
  voteScore,
}: GroupedAssistantMessageProps): JSX.Element {
  const { primary, continuations } = group;
  const { group: hoverGroup } = useMessageGroupName();

  const allMessages = useMemo(
    () => [primary, ...continuations],
    [primary, continuations],
  );

  // True when any message in the group is still streaming (metadata.isStreaming).
  // Derived from the messages props - no separate store subscription needed.
  const isGroupStreaming = allMessages.some((m) => m.metadata?.isStreaming);

  // Calculate group totals by summing all messages in the sequence
  const groupTotals = useMemo(() => {
    let totalPromptTokens = 0;
    let totalCompletionTokens = 0;
    let totalCachedInputTokens = 0;
    let totalCacheWriteTokens = 0;
    let totalStreamingTime = 0;
    let timeToFirstToken: number | null = null;
    let hasAnyTokens = false;
    let hasAnyStreamingTime = false;

    for (const msg of allMessages) {
      if (msg.metadata?.promptTokens) {
        totalPromptTokens += msg.metadata.promptTokens;
        hasAnyTokens = true;
      }
      if (msg.metadata?.completionTokens) {
        totalCompletionTokens += msg.metadata.completionTokens;
        hasAnyTokens = true;
      }
      // Only take cachedInputTokens from messages that also have promptTokens.
      // In multi-step tool loops, finish-step messages have promptTokens=null but
      // the final step's cachedInputTokens already covers the full cached context —
      // summing across steps would inflate the cached count beyond the prompt count.
      if (msg.metadata?.cachedInputTokens && msg.metadata.promptTokens) {
        totalCachedInputTokens += msg.metadata.cachedInputTokens;
      }
      // cacheWriteTokens: sum across all steps - each step can write new tokens to cache
      if (msg.metadata?.cacheWriteTokens) {
        totalCacheWriteTokens += msg.metadata.cacheWriteTokens;
      }
      // TTFT is only meaningful for the first message in the sequence
      if (timeToFirstToken === null && msg.metadata?.timeToFirstToken) {
        timeToFirstToken = msg.metadata.timeToFirstToken;
      }
      // streamingTime: sum across all steps for multi-step tool loops
      if (msg.metadata?.streamingTime) {
        totalStreamingTime += msg.metadata.streamingTime;
        hasAnyStreamingTime = true;
      }
    }

    return {
      promptTokens: hasAnyTokens ? totalPromptTokens : null,
      completionTokens: hasAnyTokens ? totalCompletionTokens : null,
      cachedInputTokens:
        totalCachedInputTokens > 0 ? totalCachedInputTokens : null,
      cacheWriteTokens:
        totalCacheWriteTokens > 0 ? totalCacheWriteTokens : null,
      creditCost: sumGroupCreditCost(allMessages),
      timeToFirstToken,
      streamingTime: hasAnyStreamingTime ? totalStreamingTime : null,
    };
  }, [allMessages]);

  return (
    <Div className={cn("flex items-start gap-3", extraClassName)}>
      <Div className={cn("flex-1 max-w-full", hoverGroup)}>
        {/* Author info - shown once for the entire sequence */}
        {showAuthor && (
          <MessageAuthorHeader
            primary={primary}
            locale={locale}
            rootFolderId={rootFolderId}
            user={user}
            logger={logger}
          />
        )}

        <Div className={cn(chatProse.all, "pl-2 py-2.5 sm:py-3")}>
          <MessagesList
            allMessages={allMessages}
            primaryThreadId={primary.threadId}
            locale={locale}
            user={user}
            logger={logger}
            collapseState={collapseState}
            sendMessage={sendMessage}
            platformOverride={platformOverride}
            rootFolderId={rootFolderId}
            turnInProgress={showStreamProgress === true}
          />
        </Div>

        {/* Read-only demos render no action row, so the receipt stands
            alone, inset like the message text. Everywhere else it is part of
            the action row's metadata. */}
        {hideActions && showsOwnerMetering(rootFolderId, user) && (
          <OwnerUsageFooter
            messages={allMessages}
            locale={locale}
            className="pl-2"
          />
        )}
        {!hideActions && (
          <Div className="h-10 sm:h-8 flex items-center">
            <MessageActionsWrapper
              primaryId={primary.id}
              primaryThreadId={primary.threadId}
              allMessages={allMessages}
              isGroupStreaming={isGroupStreaming}
              locale={locale}
              onAnswerAsModel={onAnswerAsModel}
              rootFolderId={rootFolderId}
              logger={logger}
              model={primary.model}
              promptTokens={groupTotals.promptTokens}
              completionTokens={groupTotals.completionTokens}
              cachedInputTokens={groupTotals.cachedInputTokens}
              cacheWriteTokens={groupTotals.cacheWriteTokens}
              timeToFirstToken={groupTotals.timeToFirstToken}
              streamingTime={groupTotals.streamingTime}
              serverCreditCost={groupTotals.creditCost}
              readOnly={readOnly}
              user={user}
              ttsAutoplay={ttsAutoplay}
              voiceId={voiceId}
              onVote={onVote}
              userVote={userVote}
              voteScore={voteScore}
            />
          </Div>
        )}
        {/* Variant toggle - shows "Show transcript" / "Show description" for gap-fill messages */}
        <VariantToggle
          variants={primary.metadata?.variants}
          inputModality={primary.metadata?.inputModality}
        />
      </Div>
    </Div>
  );
});
