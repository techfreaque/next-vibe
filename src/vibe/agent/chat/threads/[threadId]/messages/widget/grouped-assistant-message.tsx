"use client";
import { chatProse } from "next-vibe/agent/chat/design-tokens";
import { getMediaModelName } from "next-vibe/agent/media/media-studio/model-name";
import {
  formatOwnerUsage,
  OwnerUsageFooter,
  usageFooterSources,
} from "next-vibe/agent/usage-meter/footer";
import type { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { Audio } from "next-vibe/ui/components/audio";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Check } from "next-vibe/ui/components/icons/Check";
import { Copy } from "next-vibe/ui/components/icons/Copy";
import { Download } from "next-vibe/ui/components/icons/Download";
import { Image } from "next-vibe/ui/components/image";
import { ExternalLink } from "next-vibe/ui/components/link";
import { ChatAnswerFiles, Markdown } from "next-vibe/ui/components/markdown";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { Video } from "next-vibe/ui/components/video";
import {
  copyImageToClipboard,
  copyToClipboard,
} from "next-vibe/ui/lib/clipboard";
import { downloadFromUrl } from "next-vibe/ui/lib/download";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useWidgetLogger } from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  type JSX,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { FieldValues } from "react-hook-form";

import { getChatModelById } from "../../../../../ai-stream/models";
import type {
  SendMessageParams,
  SendMessageResult,
} from "../../../../../ai-stream/stream/hooks/send-message";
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
import { DeletedMediaPlaceholder } from "../../../../storage/deleted-media-placeholder";
import { withAttachmentLinkVia } from "../../../../storage/signed-file-url-params";
import { useSignedChatFileUrl } from "../../../../storage/use-signed-file-url";
import type { CollapseStateStore } from "../hooks/use-collapse-state";
import { scopedTranslation } from "../i18n";
import { showsOwnerMetering, showsTurnCost } from "../usage-visibility";
import { AssistantMessageActions } from "./assistant-message-actions";
import { RemovedAttachments } from "./attachment-moderation";
import { CompactingMessage } from "./compacting-message";
import {
  buildTurnSegments,
  isCompactDisplay,
  showsToolInAnswersOnly,
  type StepFile,
  type StepImage,
  useDetailsDisplay,
} from "./details-display";
import { useMessageGroupName } from "./embedded-context";
import { ErrorMessageBubble } from "./error-message-bubble";
import { FileAttachments } from "./file-attachments";
import { LoadingIndicator } from "./loading-indicator";
import { MessageAuthorInfo } from "./message-author";
import { type MessageGroup, sumGroupCreditCost } from "./message-grouping";
import { StepsGroup } from "./steps-group";
import { getTurnIndicator } from "./stream-progress";
import { type ToolDecision, ToolDisplay } from "./tool-display";
import { useImageLoadRetry } from "./use-image-load-retry";

type ConfirmationSender = (
  params: SendMessageParams,
) => Promise<SendMessageResult> | void;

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
  batchDecisions: Map<string, ToolDecision>;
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
  primaryId: string;
  decision: ToolDecision | null;
  onConfirm: ((formData: FieldValues) => void) | null;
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
    primaryId,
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
        parentId={primaryId}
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

/**
 * Copy/Download action buttons for generated media (image or audio).
 */
function MediaActions({
  url,
  type,
  locale,
  model,
}: {
  url: string;
  type: "image" | "audio" | "video";
  locale: CountryLanguage;
  model?: string | null;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useWidgetLogger();
  const [copied, setCopied] = useState(false);
  // The download hands the file to the browser's downloader, which on
  // iOS/WebKit fetches it without our cookies: it needs the signed link.
  const downloadUrl = useSignedChatFileUrl(url);

  const handleCopy = useCallback((): void => {
    const reportCopyFailure = (copiedOk: boolean): void => {
      if (!copiedOk) {
        logger.warn("Clipboard write failed", {
          component: "MediaActions",
          operation: type === "image" ? "copyImage" : "copyMediaUrl",
          mediaType: type,
          isSecureContext: globalThis.isSecureContext,
        });
      }
    };
    if (type === "image") {
      void copyImageToClipboard(url, logger).then((copiedOk) => {
        reportCopyFailure(copiedOk);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        return undefined;
      });
    } else {
      // A copied link only works in this browser; the marker names it when a
      // refused cookie-less fetch of it shows up.
      void copyToClipboard(withAttachmentLinkVia(url, "copy"), logger).then(
        (copiedOk) => {
          reportCopyFailure(copiedOk);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
          return undefined;
        },
      );
    }
  }, [url, type, logger]);

  const handleDownload = useCallback((): void => {
    if (!downloadUrl) {
      return;
    }
    const ext = type === "image" ? "jpg" : type === "audio" ? "mp3" : "mp4";
    const filename = `generated-${type}-${Date.now()}.${ext}`;
    downloadFromUrl(filename, downloadUrl);
  }, [downloadUrl, type]);

  if (downloadUrl === null) {
    return null;
  }

  const copyLabel = copied
    ? t("widget.common.generatedMediaActions.copied")
    : t("widget.common.generatedMediaActions.copy");

  const modelName = getMediaModelName(model);

  return (
    <Div className="flex flex-wrap items-center gap-1 mt-1.5">
      <Button
        variant="ghost"
        size="unset"
        onClick={handleCopy}
        title={copyLabel}
        className="flex items-center gap-1 px-1.5 py-0.5 rounded text-xs text-muted-foreground hover:text-foreground"
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-success" />
        ) : (
          <Copy className="h-3.5 w-3.5" />
        )}
        {copyLabel}
      </Button>
      <Button
        variant="ghost"
        size="unset"
        onClick={handleDownload}
        disabled={!downloadUrl}
        title={t("widget.common.generatedMediaActions.download")}
        className="flex items-center gap-1 px-1.5 py-0.5 rounded text-xs text-muted-foreground hover:text-foreground"
      >
        <Download className="h-3.5 w-3.5" />
        {t("widget.common.generatedMediaActions.download")}
      </Button>
      {modelName && (
        <Span className="text-xs text-muted-foreground">{modelName}</Span>
      )}
    </Div>
  );
}

/**
 * Generated image with prompt toggle.
 * Shows the image by default; clicking "Show prompt" swaps it for the refined prompt text.
 */
function GeneratedImageWithPrompt({
  url,
  prompt,
  locale,
  model,
  onError,
}: {
  url: string;
  prompt: string;
  locale: CountryLanguage;
  model?: string | null;
  onError: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [showPrompt, setShowPrompt] = useState(false);
  // A load that fails right after the tab resumed is read once more before
  // the answer shows "unavailable" (prod W02o2NYy06N3aZDj).
  const retry = useImageLoadRetry(url);
  useEffect(() => {
    if (retry.failed) {
      onError();
    }
  }, [retry.failed, onError]);

  return (
    <Div className="mt-2 max-w-lg">
      {showPrompt ? (
        <P className="text-sm text-muted-foreground italic px-1">{prompt}</P>
      ) : (
        <Image
          key={retry.key}
          src={url}
          alt={prompt || "Generated image"}
          unoptimized
          width={1024}
          height={1024}
          onLoad={retry.onLoad}
          onError={retry.onError}
          className="rounded-lg w-full h-auto"
        />
      )}
      <Div className="flex items-center gap-1 mt-1.5">
        <MediaActions url={url} type="image" locale={locale} model={model} />
        {prompt ? (
          <Button
            variant="ghost"
            size="unset"
            onClick={() => setShowPrompt((v) => !v)}
            className="flex items-center gap-1 px-1.5 py-0.5 rounded text-xs text-muted-foreground hover:text-foreground"
          >
            {showPrompt
              ? t("widget.common.generatedMediaActions.hidePrompt")
              : t("widget.common.generatedMediaActions.showPrompt")}
          </Button>
        ) : null}
      </Div>
    </Div>
  );
}

/** An image a tool generated, shown inline in the answer below the steps row. */
function ToolGeneratedImage({
  url,
  prompt,
  locale,
  model,
}: {
  url: string;
  prompt: string;
  locale: CountryLanguage;
  model?: string | null;
}): JSX.Element {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <DeletedMediaPlaceholder locale={locale} unavailable />;
  }
  return (
    <GeneratedImageWithPrompt
      url={url}
      prompt={prompt}
      locale={locale}
      model={model}
      onError={() => setFailed(true)}
    />
  );
}

/** Images the tools of a steps run generated: part of the answer, never folded. */
function StepImages({
  images,
  locale,
}: {
  images: StepImage[];
  locale: CountryLanguage;
}): JSX.Element {
  return (
    <Div className="mt-1">
      {images.map((image) => (
        <ToolGeneratedImage
          key={image.key}
          url={image.url}
          prompt={image.prompt}
          model={image.model}
          locale={locale}
        />
      ))}
    </Div>
  );
}

/** Download links of a steps run's tool results: part of the answer, never folded. */
function StepFiles({ files }: { files: StepFile[] }): JSX.Element {
  return (
    <Div className="mt-2 flex flex-wrap gap-2" data-testid="step-files">
      {files.map((file) => (
        <ExternalLink
          key={file.key}
          href={file.url}
          download={file.name}
          target="_blank"
          rel="noopener noreferrer"
          title={file.name}
          className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-border bg-muted/40 px-3 py-1.5 text-sm font-medium text-primary hover:bg-muted"
        >
          <Download className="h-3.5 w-3.5 shrink-0" />
          <Span className="truncate">{file.name}</Span>
        </ExternalLink>
      ))}
    </Div>
  );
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
    const mediaUrl = generatedMedia?.url;
    const [failedUrl, setFailedUrl] = useState<string>();
    const handleMediaError = (): void => setFailedUrl(mediaUrl);
    const playbackUrl = useSignedChatFileUrl(
      generatedMedia?.type === "audio" || generatedMedia?.type === "video"
        ? mediaUrl
        : null,
    );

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
        {/* Generated Media (image / audio / video) */}
        {mediaUrl &&
        (failedUrl === mediaUrl ||
          ((generatedMedia?.type === "audio" ||
            generatedMedia?.type === "video") &&
            playbackUrl === null)) ? (
          <DeletedMediaPlaceholder locale={locale} unavailable />
        ) : generatedMedia ? (
          generatedMedia.type === "image" && generatedMedia.url ? (
            <GeneratedImageWithPrompt
              url={generatedMedia.url}
              prompt={generatedMedia.prompt ?? ""}
              model={generatedMedia.modelId}
              locale={locale}
              onError={handleMediaError}
            />
          ) : generatedMedia.type === "audio" && generatedMedia.url ? (
            <Div className="mt-2 w-full">
              <Audio
                src={playbackUrl ?? undefined}
                controls
                className="w-full"
                onError={handleMediaError}
              />
              <MediaActions
                url={generatedMedia.url}
                model={generatedMedia.modelId}
                type="audio"
                locale={locale}
              />
            </Div>
          ) : generatedMedia.type === "video" && generatedMedia.url ? (
            <Div className="mt-2 max-w-lg">
              <Video
                src={playbackUrl ?? undefined}
                controls
                onError={handleMediaError}
                className="rounded-lg w-full h-auto"
              />
              <MediaActions
                url={generatedMedia.url}
                model={generatedMedia.modelId}
                type="video"
                locale={locale}
              />
            </Div>
          ) : null
        ) : null}
        <RemovedAttachments metadata={message.metadata} locale={locale} />

        {/* File Attachments */}
        {message.metadata?.attachments &&
          message.metadata.attachments.length > 0 && (
            <FileAttachments attachments={message.metadata.attachments} />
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
  primaryId: string;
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
  primaryId,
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
  const toolsWaitingForConfirmation = useMemo(
    () =>
      allMessages
        .filter(
          (msg) =>
            msg.role === ChatMessageRole.TOOL &&
            msg.metadata?.toolCall?.waitingForConfirmation,
        )
        .map((msg) => ({
          messageId: msg.id,
          parentId: msg.parentId,
          toolCall: msg.metadata!.toolCall!,
        })),
    [allMessages],
  );

  const hasToolWaitingForConfirmation = toolsWaitingForConfirmation.length > 0;

  // Confirmation state - used for both single and multiple tools
  const [batchDecisions, setBatchDecisions] = useState<
    Map<string, ToolDecision>
  >(new Map());

  // Track if we've already submitted to prevent double submission
  const hasSubmittedRef = useRef(false);

  // Initialize/update batch decisions when tools arrive (adjusted during render).
  // Runs whenever the tool list changes so that tools arriving after the
  // first one (sequential streaming) are also added to the batch map.
  const hasNewTools = toolsWaitingForConfirmation.some(
    (tool) => !batchDecisions.has(tool.messageId),
  );
  if (hasNewTools) {
    const next = new Map(batchDecisions);
    for (const tool of toolsWaitingForConfirmation) {
      if (!next.has(tool.messageId)) {
        next.set(tool.messageId, { type: "pending" });
      }
    }
    setBatchDecisions(next);
  }

  const setBatchDecision = useCallback(
    (messageId: string, decision: ToolDecision): void => {
      const next = new Map(batchDecisions);
      next.set(messageId, decision);
      setBatchDecisions(next);
      if (!sendMessage || hasSubmittedRef.current) {
        return;
      }

      const toolConfirmations = toolsWaitingForConfirmation.flatMap((tool) => {
        const choice = next.get(tool.messageId);
        return !choice || choice.type === "pending"
          ? []
          : [
              {
                messageId: tool.messageId,
                confirmed: choice.type === "confirmed",
                updatedArgs:
                  choice.type === "confirmed" ? choice.updatedArgs : undefined,
              },
            ];
      });
      if (
        toolConfirmations.length === 0 ||
        toolConfirmations.length !== toolsWaitingForConfirmation.length
      ) {
        return;
      }

      hasSubmittedRef.current = true;
      // All decisions share the assistant parent that issued their tool calls.
      const parentId = toolsWaitingForConfirmation[0]?.parentId ?? undefined;
      void Promise.resolve(
        sendMessage({
          content: "",
          attachments: [],
          threadId: primaryThreadId,
          parentId,
          toolConfirmations,
        }),
      ).then((result) => {
        hasSubmittedRef.current = false;
        if (result?.success === false) {
          setBatchDecisions((current) => {
            const reset = new Map(current);
            for (const confirmation of toolConfirmations) {
              reset.set(confirmation.messageId, { type: "pending" });
            }
            return reset;
          });
        }
        return undefined;
      });
    },
    [batchDecisions, toolsWaitingForConfirmation, sendMessage, primaryThreadId],
  );

  const handleBatchConfirm = useCallback(
    (messageId: string, formData: FieldValues): void => {
      const updatedArgs: Record<string, string | number | boolean | null> = {};
      for (const [key, value] of Object.entries(formData)) {
        if (value === null) {
          updatedArgs[key] = null;
        } else if (
          typeof value === "string" ||
          typeof value === "number" ||
          typeof value === "boolean"
        ) {
          updatedArgs[key] = value;
        }
      }
      setBatchDecision(messageId, { type: "confirmed", updatedArgs });
    },
    [setBatchDecision],
  );

  const handleBatchCancel = useCallback(
    (messageId: string): void =>
      setBatchDecision(messageId, { type: "declined" }),
    [setBatchDecision],
  );

  // Create stable callback references for tool handlers
  const createConfirmHandler = useCallback(
    (messageId: string): ((formData: FieldValues) => void) => {
      return (formData: FieldValues): void => {
        handleBatchConfirm(messageId, formData);
      };
    },
    [handleBatchConfirm],
  );

  const createCancelHandler = useCallback(
    (messageId: string): (() => void) => {
      return (): void => {
        handleBatchCancel(messageId);
      };
    },
    [handleBatchCancel],
  );

  const detailsDisplay = useDetailsDisplay();
  const answersOnly = detailsDisplay === DetailsDisplay.ANSWERS_ONLY;
  const compact = isCompactDisplay(detailsDisplay) || answersOnly;

  // Compact (beta): folded runs of thinking + tool calls, answer text,
  // pending tools, errors and compaction notices.
  const segments = useMemo(
    () => (compact ? buildTurnSegments(allMessages) : []),
    [allMessages, compact],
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
    const decision = hasToolWaitingForConfirmation
      ? (batchDecisions.get(message.id) ?? null)
      : null;
    return (
      <Div key={key}>
        {/* Batch confirmation status banner - rendered just above the first pending tool */}
        {toolsWaitingForConfirmation.length > 1 && showBatchBanner && (
          <BatchConfirmationBanner
            batchDecisions={batchDecisions}
            locale={locale}
          />
        )}
        <ToolMessage
          message={message}
          locale={locale}
          user={user}
          primaryId={primaryId}
          decision={decision}
          onConfirm={
            hasToolWaitingForConfirmation
              ? createConfirmHandler(message.id)
              : null
          }
          onCancel={
            hasToolWaitingForConfirmation
              ? createCancelHandler(message.id)
              : null
          }
          collapseState={collapseState}
          logger={logger}
          platformOverride={platformOverride}
        />
      </Div>
    );
  };

  const renderCompacting = (message: ChatMessage, key: string): JSX.Element => {
    const { metadata, content } = message;
    const isFailed = metadata?.compactingFailed === true;
    // Use metadata.isStreaming during live session (set by COMPACTING_DELTA/DONE handlers).
    // Fall back to !content for page refresh where metadata.isStreaming is not persisted.
    const isStreaming =
      !isFailed &&
      (metadata?.isStreaming === true ||
        (metadata?.isStreaming === undefined && !content));
    return (
      <CompactingMessage
        key={key}
        content={content ?? ""}
        isStreaming={isStreaming}
        isFailed={isFailed}
        compactedMessageCount={metadata?.compactedMessageCount}
        completionTokens={metadata?.completionTokens}
        creditCost={metadata?.creditCost}
        locale={locale}
      />
    );
  };

  // The same run state that keeps the stop button up: between two steps no
  // row is streaming, and the steps row must not read "Done" (prod
  // 2026-12-19 T-159: 370 s waiting on the next step showed "Done" next to
  // an active stop button).
  const isWriting = allMessages.some((msg) => msg.metadata?.isStreaming);
  const isTurnStreaming = turnInProgress || isWriting;
  const { stepsRunning, thinkingLine } = getTurnIndicator({
    // Answers only leaves the steps row out.
    segments: answersOnly ? [] : segments,
    inProgress: turnInProgress,
    isWriting,
  });
  // As high as the steps row that takes its place.
  const thinking = thinkingLine && (
    <Div className="flex min-h-8 items-center">
      <LoadingIndicator
        label={scopedTranslation
          .scopedT(locale)
          .t("generationProgress.thinking")}
      />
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
          if (answersOnly) {
            const tools = segment.steps.filter(
              (step) =>
                step.kind === "tool" && showsToolInAnswersOnly(step.toolCall),
            );
            if (
              tools.length === 0 &&
              segment.images.length === 0 &&
              segment.files.length === 0
            ) {
              return null;
            }
            return (
              <Div key={segment.key} className="mb-3 last:mb-0">
                {tools.map((step) =>
                  renderToolMessage(step.message, step.key, false),
                )}
                {segment.images.length > 0 && (
                  <StepImages images={segment.images} locale={locale} />
                )}
                {segment.files.length > 0 && (
                  <StepFiles files={segment.files} />
                )}
              </Div>
            );
          }
          return (
            <Div key={segment.key} className="mb-3 last:mb-0">
              <StepsGroup
                segment={segment}
                active={isLast && stepsRunning}
                streaming={isTurnStreaming}
                locale={locale}
                user={user}
                logger={logger}
                platformOverride={platformOverride}
                collapseState={collapseState}
                primaryId={primaryId}
              />
              {segment.images.length > 0 && (
                <StepImages images={segment.images} locale={locale} />
              )}
              {segment.files.length > 0 && <StepFiles files={segment.files} />}
            </Div>
          );
        }

        if (segment.kind === "pendingTool") {
          if (
            answersOnly &&
            segment.toolCall.isInputStreaming &&
            !segment.toolCall.waitingForConfirmation &&
            !showsToolInAnswersOnly(segment.toolCall)
          ) {
            return null;
          }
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
          <ChatAnswerFiles enabled={!isGroupStreaming && !hideActions}>
            <MessagesList
              allMessages={allMessages}
              primaryId={primary.id}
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
          </ChatAnswerFiles>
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
