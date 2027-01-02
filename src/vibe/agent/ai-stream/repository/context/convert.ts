/**
 * Message context pipeline — convert stage (single-message conversion, tool
 * grouping, placeholder precedence ladder, dedup/remap).
 */

import "server-only";

import type { ProviderOptions, ToolResultOutput } from "@ai-sdk/provider-utils";
import type { AssistantContent, JSONValue, ModelMessage } from "ai";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import { MAX_UPLOAD_BYTES } from "next-vibe/core/route/body-limit";
import { mapWithConcurrency } from "next-vibe/core/utils/concurrency";
import type { WidgetData } from "next-vibe/core/utils/json";
import { parseError } from "next-vibe/core/utils/parse-error";
import { fetchPublicUrl } from "next-vibe/core/utils/ssrf-guard";
import { STILL_BEING_MADE } from "next-vibe/execute-tool/tool-cancel";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import type { ToolExecutionContext } from "../../../../core/execution-context";
import { DefaultFolderId } from "../../../../core/execution-context";
import type { ChatMessage, MessageMetadata, ToolCall } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { pictureTypeFromStart } from "../../../chat/incognito/file-type-from-name";
import {
  type ChatMediaNames,
  chatMediaNames,
  uploadedAs,
} from "../../../chat/storage/chat-media-names";
import {
  withoutInlineFiles,
  withoutInlineMedia,
} from "../../../chat/storage/inline-media";
import {
  buildStorageFilePath,
  parseStorageFileRef,
} from "../../../chat/storage/storage-url";
import {
  fetchStorageFileBytes,
  linkedFileTooLargeNote,
  parseStorageUrl,
} from "../../../chat/storage/url-utils";
import { withAttachmentRemovalText } from "../../../chat/threads/[threadId]/messages/attachment-moderation";
import {
  creditRefusalIsPrivate,
  isCreditRefusalMessage,
} from "../../../chat/threads/[threadId]/messages/credit-refusal";
import { isSummaryRow } from "../../../chat/threads/[threadId]/messages/live-history";
import { decodeReasoningText } from "../../../chat/threads/[threadId]/messages/reasoning-content";
import {
  compactVideoForVision,
  DESCRIBE_VIDEO_PROBE_THRESHOLD_BYTES,
  isNativeWebVideoMime,
} from "../../../media/describe-video/compact-video";
import {
  compactImageForVision,
  VISION_IMAGE_COMPACT_THRESHOLD_BYTES,
} from "../../../media/shared/compact-vision-image";
import {
  compactAudioForStt,
  probeMediaBytes,
} from "../../../media/shared/ffmpeg";
import { probeImage } from "../../../media/shared/image-ops";
import {
  mediaContentKey,
  PreparedMediaCache,
} from "../../../media/shared/prepared-media-cache";
import { describeAudioContainer } from "../../../media/speech-to-text/audio-container";
import { ApiProvider } from "../../../models/models";
import type { ChatModelOption } from "../../models";
import { LARGE_REMOTE_IMAGE_URL_THRESHOLD_BYTES } from "../../providers/nano-gpt/nano-gpt";
import { thoughtSignatureOptions } from "../../providers/wire/gemini-thought-signature";
import { createMetadataSystemMessage } from "../../system-prompt/builder";
import { createFixtureFetch } from "../../testing/fetch-cache";
import {
  isDocumentMimeType,
  unreadableDocumentNote,
} from "../attachments/attachments";
import { MID_STREAM_SUMMARY_PREFIX } from "../compacting/mid-stream-partition";
import { compactedUserWordsPrompt } from "../compacting/user-words";
import type { AttachmentPreparationTiming } from "../timing/turn-timing-schema";
import {
  decodeAttachmentText,
  stripPromptUnsafeControls,
} from "./attachment-text";
import {
  attachmentsOverNativeCap,
  supportsAttachmentNatively,
} from "./attachments";
import {
  attachmentPartOptions,
  bridgeLabelsFor,
  cachedAttachmentDescription,
  formatBridgedAttachmentText,
  incognitoAttachmentId,
} from "./bridged-attachment";
import {
  extractDocumentTextCached,
  readStoredDocumentForTurn,
} from "./document-text-cache";
import { resolveImageMediaType } from "./image-media-type";
import { InlineMedia, inlineMediaOf } from "./inline-media";
import { leftOutPictureText, namesStoredPicture } from "./media-limits";
import { isNativeToolCall, nativeToolCallText } from "./native-tool-text";
import { shrinkConsumedToolResults } from "./old-tool-result-shrink";
import { noteRepeatedToolResults } from "./repeated-tool-result";
import { collapseRepeatedUserText } from "./repeated-user-text";
import { buildToolResultOutput, toolOutputForModel } from "./tool-output";

// ─── Stage: convert (single-message, tool grouping, ladder, dedup/remap) ───

type UserContentPart =
  | { type: "text"; text: string }
  | {
      type: "image";
      image: string | URL;
      providerOptions?: ProviderOptions;
    }
  | {
      type: "file";
      data: string | URL;
      mediaType: string;
      providerOptions?: ProviderOptions;
    };

const ATTACHMENT_PREPARATION_CONCURRENCY = 4;

/** A larger recording is not read into memory to shrink it: tools cut it. */
const MAX_SHRUNK_AUDIO_BYTES = 200 * 1024 * 1024;

const attachmentDurations = new PreparedMediaCache<number>();

// -- JSON / error helpers (folded from handlers/convert/json-sanitize.ts) --

/**
 * Build the full error message from an already-translated error chain.
 * Repositories store the translated `message`, so no re-translation is needed;
 * this just appends nested causes.
 */
interface StoredErrorMessage {
  message: string;
  cause?: StoredErrorMessage | null;
}

const storedErrorMessage: z.ZodType<StoredErrorMessage> = z.lazy(() =>
  z.object({
    message: z.string(),
    cause: storedErrorMessage.nullish(),
  }),
);

/** "inline" sends media bytes; "estimate" only counts tokens (no reads). */
export type ConversionMediaMode = "inline" | "estimate";

/** What getting one attached picture or video ready for the model took. */
export type MediaPreparation = {
  readonly kind: "image" | "video";
  readonly inputBytes: number;
  readonly outputBytes: number;
  /** Encoding, or waiting for the same encode another turn runs. */
  readonly encodeMs: number;
  /** The part of `encodeMs` spent waiting for a free encoder. */
  readonly encoderWaitMs: number;
};

export interface MediaPreparationOptions {
  /** Ends a running encode when the turn is stopped. */
  readonly signal?: AbortSignal;
  readonly mediaNames?: ChatMediaNames;
  readonly context?: ToolExecutionContext;
  readonly onPrepared?: (preparation: MediaPreparation) => void;
  readonly onAttachmentPrepared?: (timing: AttachmentPreparationTiming) => void;
}

function isTextAttachment(mimeType: string): boolean {
  return (
    mimeType.startsWith("text/") ||
    mimeType === "application/json" ||
    mimeType === "application/xml"
  );
}

function unreadableAttachment(
  filename: string,
  reason: string,
): UserContentPart {
  return {
    type: "text",
    text: `[File: ${filename} — ${reason}. Tell the user, in their language and naming the file, that it could not be read. Do not guess its content.]`,
  };
}

function isBinaryMedia(mimeType: string): boolean {
  return (
    mimeType.startsWith("image/") ||
    mimeType.startsWith("audio/") ||
    mimeType.startsWith("video/")
  );
}

async function compactInlineImage(
  media: InlineMedia,
  declaredMimeType: string | undefined,
  logger: EndpointLogger,
): Promise<{ media: InlineMedia; mediaType: string }> {
  const mediaType = resolveImageMediaType(media.head, declaredMimeType);
  // Below the threshold nothing is decoded.
  if (media.byteLength <= VISION_IMAGE_COMPACT_THRESHOLD_BYTES) {
    return { media, mediaType };
  }
  const compacted = await compactImageForVision(media.bytes, mediaType, logger);
  return {
    media: compacted.compacted ? InlineMedia.fromBytes(compacted.bytes) : media,
    mediaType: compacted.mimeType,
  };
}

function buildErrorChainMessage(error: StoredErrorMessage): string {
  if (error.cause) {
    const causeMessage = buildErrorChainMessage(error.cause);
    return `${error.message}\n\nCause: ${causeMessage}`;
  }
  return error.message;
}

/**
 * Type guard to check if a message is a full ChatMessage (not a simple role/content object)
 */
function isReasoningOnlyAssistant(message: ModelMessage): boolean {
  return (
    message.role === "assistant" &&
    Array.isArray(message.content) &&
    message.content.every((part) => part.type === "reasoning")
  );
}

function isChatMessage(
  message: ChatMessage | { role: ChatMessageRole; content: string },
): message is ChatMessage {
  return "id" in message && "createdAt" in message;
}

/** The taskId an async dispatch stored as its result, if any. */
function storedTaskId(stored: WidgetData | undefined): string | null {
  return stored !== null &&
    stored !== undefined &&
    typeof stored === "object" &&
    !Array.isArray(stored) &&
    !(stored instanceof Date) &&
    typeof stored["taskId"] === "string"
    ? stored["taskId"]
    : null;
}

/**
 * Marks a deferred result in history. The deferred row repeats the dispatch
 * call (same tool, same args), and outside a revival the dispatch itself is
 * folded into it (or compacted away), so the model read it as a second,
 * synchronous call: "wakeUp returned the result inline with no taskId".
 * Same note in every mode and transport.
 */
function deferredDeliveryNote(
  toolCall: ToolCall,
  dispatchTaskIds: ReadonlyMap<string, string>,
): string {
  const taskId =
    (toolCall.originalToolCallId
      ? dispatchTaskIds.get(toolCall.originalToolCallId)
      : undefined) ?? toolCall.remoteTaskId;
  const mode = toolCall.callbackMode ?? "async";
  const args = toolCall.args;
  const innerToolName =
    args !== null &&
    typeof args === "object" &&
    !Array.isArray(args) &&
    !(args instanceof Date) &&
    typeof args["toolName"] === "string"
      ? args["toolName"]
      : null;
  const toolName = innerToolName ?? toolCall.toolName;
  return `[Deferred result] The ${toolName} result above was delivered automatically after its ${mode} dispatch${taskId ? ` (task ${taskId})` : ""} had already returned a taskId. It is that dispatch's outcome, not a new call.`;
}

/**
 * What a wakeUp DISPATCH shows once its deferred result exists in context.
 * Keeps the taskId the dispatch really returned: the model judged phase 1 on
 * it, and a dispatch row rewritten to a bare "completed" made its own earlier
 * (correct) "taskId returned" answer look wrong. The deferred delivery below
 * repeats this call (same tool, same args), so the hint names it as THIS
 * call's result, not a second call the model made.
 */
function resolvedDispatchOutput(toolCall: ToolCall): JSONValue {
  const taskId = storedTaskId(toolCall.result);
  return {
    ...(taskId ? { taskId } : {}),
    status: "completed",
    hint: `${taskId ? `Dispatched as task ${taskId}. ` : ""}The task has completed. Its finished result is the deferred result of THIS same call further below (delivered automatically, not a new call). Do NOT call this tool again; respond using that result.`,
  };
}

/**
 * Decide the tool-result output for one tool call. Precedence ladder:
 * error → resolved wakeUp dispatch → real result → waiting-for-confirmation
 * → wakeUp pending → generic pending placeholder.
 *
 * Tools awaiting confirmation have no result/error yet - emit the
 * waiting_for_confirmation status as a placeholder result so the AI SDK
 * never sees a tool-call without a matching tool-result.
 * A wakeUp DISPATCH whose deferred result already exists later in this
 * context: override whatever the dispatch stored ("...will be injected
 * when complete...") with a TERMINAL "completed — result below" status.
 * Without this the dispatch's own pending hint is the last tool result the
 * model sees and it re-calls the tool. Never override the deferred message
 * itself (isDeferred) — that carries the real result. Transport-agnostic
 * (local/direct/remote-folder).
 *
 * Shared by toAiSdkMessage and toAiSdkMessages so the precedence and hint
 * strings stay identical on both paths.
 */
async function buildOutputForToolCall(
  toolCall: ToolCall,
  logger: EndpointLogger,
  modelConfig: ChatModelOption | undefined,
  isCurrentTurn: boolean | undefined,
  resolvedDispatchToolCallIds: ReadonlySet<string> | undefined,
  fetchImpl: typeof globalThis.fetch,
  mediaNames?: ChatMediaNames,
): Promise<ToolResultOutput | null> {
  const isResolvedDispatch =
    toolCall.callbackMode === "wakeUp" &&
    !toolCall.isDeferred &&
    resolvedDispatchToolCallIds?.has(toolCall.toolCallId) === true;
  return toolCall.error
    ? {
        type: "error-text" as const,
        value: withoutInlineFiles(buildErrorChainMessage(toolCall.error)),
      }
    : isResolvedDispatch
      ? {
          type: "json" as const,
          value: resolvedDispatchOutput(toolCall),
        }
      : toolCall.result
        ? toolOutputForModel(
            await buildToolResultOutput(
              logger,
              toolCall.result,
              toolCall.toolName,
              modelConfig,
              isCurrentTurn,
              fetchImpl,
              mediaNames,
            ),
            mediaNames,
            modelConfig?.contextWindow,
          )
        : toolCall.waitingForConfirmation
          ? {
              type: "json" as const,
              value: {
                status: "waiting_for_confirmation",
                toolName: toolCall.toolName,
              },
            }
          : toolCall.status === "pending" && toolCall.isStopped
            ? {
                type: "json" as const,
                value: { status: "still_being_made", hint: STILL_BEING_MADE },
              }
            : toolCall.callbackMode === "wakeUp"
              ? {
                  type: "json" as const,
                  value: {
                    status: "pending",
                    hint: "Result will be injected into this thread when ready. Do NOT call this tool again.",
                  },
                }
              : {
                  // Fallback: tool call has no result yet (e.g. detach goroutine hasn't
                  // completed when a parallel wakeUp revival fires). Always emit a placeholder
                  // so the AI SDK never sees a tool-call without a matching tool-result.
                  type: "json" as const,
                  value: {
                    status: "pending",
                    hint: "Result not yet available.",
                  },
                };
}

/** A stored Gemini thought signature, replayed only to Gemini routes. */
function replayedSignature(
  toolCall: ToolCall,
  modelConfig: ChatModelOption | undefined,
): { providerOptions: ProviderOptions } | null {
  return modelConfig
    ? thoughtSignatureOptions(
        toolCall.thoughtSignature,
        modelConfig.providerModel,
      )
    : null;
}

/**
 * A stored summary reads like the running turn's own (mid-stream-partition.ts):
 * a system message of its own. As an assistant text the next step's tool calls
 * merged into it, and a later compacting kept the old summary verbatim.
 */
async function summaryMessage(
  content: string | null | undefined,
  files: MessageMetadata["compactedAttachments"],
  mediaNames?: ChatMediaNames,
): Promise<ModelMessage | null> {
  const summary = content?.trim();
  if (!summary) {
    return null;
  }
  // A summary replaced the messages that carried these files: keep each
  // stored file's path so the model can still open it (T-96).
  const lines: string[] = [];
  for (const file of files ?? []) {
    if (
      mediaNames &&
      isBinaryMedia(file.mimeType) &&
      parseStorageFileRef(file.url)
    ) {
      const named = await mediaNames.attachment(file);
      if (named) {
        lines.push(`- ${file.filename} (${file.mimeType}): ${named.name}`);
      }
      continue;
    }
    const ref = parseStorageFileRef(file.url);
    const path = ref
      ? buildStorageFilePath(ref.threadId, ref.filename)
      : file.url;
    lines.push(`- ${file.filename} (${file.mimeType}): ${path}`);
  }
  return {
    role: "system",
    content: [
      `${MID_STREAM_SUMMARY_PREFIX}${summary}`,
      ...(lines.length > 0
        ? [
            `[Files the user shared in the summarized messages. The summary holds none of their content; they are still stored. Pass a reference to a file or image tool to open one.]\n${lines.join("\n")}`,
          ]
        : []),
    ].join("\n\n"),
  };
}

/**
 * Convert ChatMessageRole enum to AI SDK compatible role
 * Converts TOOL messages to proper AI SDK tool result format
 * Converts ERROR -> ASSISTANT (so errors stay in chain)
 * Returns an array when a single DB message needs to be expanded into multiple AI SDK messages (e.g., tool-call + tool-result)
 */
export async function toAiSdkMessage(
  message: ChatMessage | { role: ChatMessageRole; content: string },
  logger: EndpointLogger,
  modelConfig?: ChatModelOption,
  isCurrentTurn?: boolean,
  /**
   * toolCallIds of wakeUp DISPATCH messages whose deferred result already exists
   * elsewhere in the same context (computed by toAiSdkMessages from the full
   * message set). A dispatch placeholder in this set renders a TERMINAL
   * "completed — result delivered below" status instead of the "pending / will be
   * injected" hint, so the model never re-calls a tool that already finished.
   * Transport-agnostic: applies identically to local, direct, and remote-folder.
   */
  resolvedDispatchToolCallIds?: ReadonlySet<string>,
  /** Fixture-aware fetch for attachment/media downloads; defaults to live fetch. */
  // oxlint-disable-next-line restricted/restricted-syntax -- live-fetch default for callers without a fixture chain
  fetchImpl: typeof globalThis.fetch = fetch,
  /**
   * Attachments the model takes natively but the request cannot carry
   * (route limit, attachmentsOverNativeCap). A picture is named, with the
   * description it already has, and the model opens it with a tool. Without
   * a tool or a stored file, and for a video, a description is made like for
   * an unsupported modality.
   */
  overNativeCapIds: ReadonlySet<string> = new Set(),
  locale: CountryLanguage = defaultLocale,
  mediaMode: ConversionMediaMode = "inline",
  mediaPreparation: MediaPreparationOptions = {},
): Promise<ModelMessage | ModelMessage[] | null> {
  const content =
    "metadata" in message
      ? withAttachmentRemovalText(message.content, message.metadata, locale)
      : message.content;
  switch (message.role) {
    case ChatMessageRole.USER: {
      // IMPORTANT: Always use array format for user messages for cache stability
      // When cache_control is added via providerOptions, AI SDK transforms string content
      // to array format. Using array format consistently ensures the message structure
      // is identical between first request and history.
      const contentParts: UserContentPart[] = [];

      // Add text content if present
      if (content) {
        // Incognito history is client-supplied and never passed through the
        // database, so it can still carry NUL bytes a provider rejects.
        contentParts.push({
          type: "text",
          text: stripPromptUnsafeControls(content),
        });
      }

      // Check if message has attachments
      if (
        "metadata" in message &&
        message.metadata?.attachments &&
        message.metadata.attachments.length > 0
      ) {
        // Bridgeable = image/audio/video the active model cannot take
        // natively: those reach it as a cached bridge description when one
        // exists (no download, no new bridge call), otherwise as a part
        // tagged with the attachment id so gap-fill caches its description.
        const metadata = message.metadata;
        const attachments = metadata.attachments ?? [];
        const needsBridge = (attachment: {
          id: string;
          mimeType: string;
        }): boolean =>
          modelConfig !== undefined &&
          bridgeLabelsFor(attachment.mimeType) !== null &&
          (!supportsAttachmentNatively(attachment, modelConfig) ||
            overNativeCapIds.has(attachment.id));
        const bridgeableCount = attachments.filter(needsBridge).length;

        const mediaNames = mediaPreparation.mediaNames;
        // A slow file's path lookup should not hold the preparation of its
        // siblings. Record which files were shared after the mapper restores their order.
        interface AttachmentPreparation {
          attachment: (typeof attachments)[number];
          index: number;
          nameMs: number;
          storageMs: number;
          namedFile?: Awaited<ReturnType<ChatMediaNames["resolveAttachment"]>>;
        }
        const prepareAttachment = async (
          entry: AttachmentPreparation,
        ): Promise<UserContentPart[]> => {
          const { attachment, index } = entry;
          const nameStartedAt = performance.now();
          const file =
            isBinaryMedia(attachment.mimeType) &&
            mediaNames &&
            mediaMode === "inline" &&
            (!attachment.url ||
              attachment.url.startsWith("data:") ||
              parseStorageFileRef(attachment.url))
              ? await mediaNames.resolveAttachment(attachment)
              : undefined;
          entry.namedFile = file;
          entry.nameMs =
            file === undefined
              ? 0
              : Math.round(performance.now() - nameStartedAt);
          const parts: UserContentPart[] = [];
          const ownMedia = inlineMediaOf(attachment);
          const isImage = attachment.mimeType.startsWith("image/");
          let authorizedMediaUrl: string | undefined;
          let mediaLabelPart: { type: "text"; text: string } | undefined;
          if (file !== undefined && mediaNames) {
            if (!file) {
              parts.push(
                unreadableAttachment(
                  attachment.filename,
                  ownMedia && mediaNames.uploadHasNoStoredFile(attachment.url)
                    ? "the upload failed"
                    : "the attachment is unavailable",
                ),
              );
              return parts;
            }
            authorizedMediaUrl = file.path;
            const kind = attachment.mimeType.split("/")[0];
            mediaLabelPart = {
              type: "text",
              text: `[Attachment ${index + 1} of ${attachments.length}, ${kind}: ${file.name}${uploadedAs(attachment.filename)}] Use the exact name in media tools.`,
            };
            parts.push(mediaLabelPart);
          } else if (
            modelConfig?.supportsTools &&
            isImage &&
            !mediaNames &&
            mediaMode === "inline"
          ) {
            const ref = parseStorageFileRef(attachment.url);
            if (ref && ref.threadId === message.threadId) {
              const size =
                ownMedia && !needsBridge(attachment)
                  ? await probeImage(ownMedia.bytes)
                  : null;
              parts.push({
                type: "text",
                text: `[Attached image fileUrl: ${buildStorageFilePath(ref.threadId, ref.filename)}]${size ? ` ${size.width}x${size.height} px.` : ""} Copy this exact path if you need to call an image tool.`,
              });
            }
          }
          const mediaKind = attachment.mimeType.startsWith("video/")
            ? "video"
            : attachment.mimeType.startsWith("audio/")
              ? "audio"
              : null;
          const mediaRef = mediaKind
            ? parseStorageFileRef(attachment.url)
            : null;
          const mediaPath =
            !mediaNames && mediaRef && mediaRef.threadId === message.threadId
              ? buildStorageFilePath(mediaRef.threadId, mediaRef.filename)
              : null;
          // Large uploads (chat/uploads, up to 500 MB) are never read into
          // the prompt: the model gets the link and works on the file with
          // tools (concat_video, trim, frames, describe). A recording that is
          // written down or described for the model gets there as a small copy.
          const isLargeMedia =
            mediaKind !== null &&
            !ownMedia &&
            attachment.size > MAX_UPLOAD_BYTES;
          const shrinksAudio =
            isLargeMedia &&
            mediaKind === "audio" &&
            needsBridge(attachment) &&
            attachment.size <= MAX_SHRUNK_AUDIO_BYTES;
          if (isLargeMedia && !shrinksAudio) {
            const megabytes = (attachment.size / (1024 * 1024)).toFixed(1);
            parts.push({
              type: "text",
              text: mediaPath
                ? `[Attached ${mediaKind} "${attachment.filename}" (${megabytes} MB) fileUrl: ${mediaPath}] Too large to show here directly. Copy this exact path to use the file with a ${mediaKind} tool.`
                : `[Attached ${mediaKind} "${attachment.filename}" (${megabytes} MB)] Too large to show here directly.`,
            });
            return parts;
          }
          const mediaLabel =
            modelConfig?.supportsTools && mediaKind && mediaPath
              ? {
                  type: "text" as const,
                  text: `[Attached ${mediaKind} fileUrl: ${mediaPath}] Copy this exact path if you need to call a ${mediaKind} tool.`,
                }
              : null;
          if (mediaLabel) {
            parts.push(mediaLabel);
          }
          const bridgeLabels = needsBridge(attachment)
            ? bridgeLabelsFor(attachment.mimeType)
            : null;
          const cachedDescription = bridgeLabels
            ? cachedAttachmentDescription(
                metadata.variants,
                attachment.id,
                bridgeableCount,
                incognitoAttachmentId(index, attachment.filename),
              )
            : null;
          const label = parts.at(-1);
          if (
            isImage &&
            overNativeCapIds.has(attachment.id) &&
            (mediaNames
              ? mediaNames.offersMediaTools
              : modelConfig?.supportsTools) &&
            namesStoredPicture(label?.type === "text" ? label.text : undefined)
          ) {
            parts.push({
              type: "text",
              text: leftOutPictureText(true, cachedDescription),
            });
            return parts;
          }
          if (bridgeLabels && cachedDescription) {
            parts.push({
              type: "text",
              text: formatBridgedAttachmentText(
                bridgeLabels.label,
                bridgeLabels.descriptor,
                cachedDescription,
              ),
            });
            return parts;
          }
          const partOptions = bridgeLabels
            ? {
                providerOptions: attachmentPartOptions(
                  attachment.id,
                  overNativeCapIds.has(attachment.id),
                  attachment.audioMode,
                  attachment.filename,
                ),
              }
            : {};

          // Counting tokens only: an image, audio or video part counts the
          // same without its bytes, so none are read, resized or re-encoded,
          // also when the message carries them (a new upload, an incognito
          // thread: prod 2026-12-26 8HalJ9ZzSJj7o0aD, two videos and 73 s in
          // the compaction decision, most likely encoding them to count
          // 300 tokens each).
          if (mediaMode === "estimate" && isBinaryMedia(attachment.mimeType)) {
            parts.push(
              attachment.mimeType.startsWith("image/")
                ? { type: "image", image: "", ...partOptions }
                : {
                    type: "file",
                    data: "",
                    mediaType: attachment.mimeType,
                    ...partOptions,
                  },
            );
            return parts;
          }

          // The file, from the attachment itself or from its URL
          let media: InlineMedia | null = null;
          let validatedPublicImageUrl: URL | null = null;
          const loadStartedAt = performance.now();

          if (ownMedia) {
            // This turn's upload, or a document read with the history
            media = ownMedia;
          } else if (authorizedMediaUrl?.startsWith("data:")) {
            const encoded = authorizedMediaUrl.slice(
              authorizedMediaUrl.indexOf(",") + 1,
            );
            media = encoded ? InlineMedia.fromBase64(encoded) : null;
          } else if (attachment.url && parseStorageUrl(attachment.url)) {
            // Message from history, our own storage: read it directly. The URL
            // is a portable host-free path (or a legacy absolute one minted on
            // another host) — never HTTP-fetch our own auth-gated file route.
            const url = authorizedMediaUrl ?? attachment.url;
            const bytes =
              isDocumentMimeType(attachment.mimeType) ||
              isTextAttachment(attachment.mimeType)
                ? await readStoredDocumentForTurn(
                    url,
                    mediaPreparation.context,
                    mediaPreparation.signal,
                  )
                : await fetchStorageFileBytes(
                    url,
                    undefined,
                    fetchImpl,
                    undefined,
                    mediaPreparation.signal,
                  );
            media = bytes && InlineMedia.fromBytes(bytes);
          } else if (attachment.url) {
            // Message from history: fetch from its URL.
            // Incognito history is client-supplied, so the URL is untrusted:
            // fetchPublicUrl refuses non-http(s) schemes (Bun's fetch reads
            // file:// paths), private/loopback hosts and redirects to them.
            try {
              const response = await fetchPublicUrl(attachment.url, fetchImpl, {
                signal: mediaPreparation.signal,
              });
              if (!response) {
                logger.warn(
                  "[MessageConverter] Refused non-public attachment URL",
                  {
                    attachmentId: attachment.id,
                    filename: attachment.filename,
                  },
                );
              } else if (response.ok) {
                // Lazy: fixture-download is server-only.
                const { readBoundedBody } =
                  await import("../../../media/shared/fixture-download");
                const body = await readBoundedBody(response, MAX_UPLOAD_BYTES);
                if (body.tooLarge) {
                  logger.warn(
                    "[MessageConverter] Linked attachment is over the size limit",
                    {
                      attachmentId: attachment.id,
                      maxBytes: MAX_UPLOAD_BYTES,
                      declaredBytes: body.declaredByteLength,
                    },
                  );
                  parts.push({
                    type: "text",
                    text: linkedFileTooLargeNote(attachment.filename),
                  });
                  entry.storageMs = Math.round(
                    performance.now() - loadStartedAt,
                  );
                  return parts;
                } else if (body.data.byteLength > 0) {
                  media = InlineMedia.fromBytes(body.data);
                }
                const resolvedUrl = response.url || attachment.url;
                if (
                  !bridgeLabels &&
                  attachment.mimeType.startsWith("image/") &&
                  modelConfig?.apiProvider === ApiProvider.NANO_GPT &&
                  (media?.byteLength ?? 0) >=
                    LARGE_REMOTE_IMAGE_URL_THRESHOLD_BYTES &&
                  /^https?:\/\//i.test(resolvedUrl)
                ) {
                  validatedPublicImageUrl = new URL(resolvedUrl);
                }
              }
            } catch (error) {
              logger.error(
                "[MessageConverter] Failed to fetch attachment for AI context",
                {
                  attachmentId: attachment.id,
                  filename: attachment.filename,
                  error: parseError(error),
                },
              );
            }
          }

          entry.storageMs = Math.round(performance.now() - loadStartedAt);
          let mediaType = attachment.mimeType;
          if (media && shrinksAudio) {
            const copy = await compactAudioForStt(
              new File([new Uint8Array(media.bytes)], attachment.filename, {
                type: attachment.mimeType,
              }),
              logger,
              mediaPreparation.signal,
            );
            media =
              copy && copy.size <= MAX_UPLOAD_BYTES
                ? InlineMedia.fromBytes(Buffer.from(await copy.arrayBuffer()))
                : null;
            mediaType = copy?.type ?? mediaType;
          }
          if (!media && !mediaPreparation.signal?.aborted) {
            parts.push(
              unreadableAttachment(
                attachment.filename,
                "the file could not be loaded",
              ),
            );
          }
          if (media) {
            if (
              isImage &&
              !pictureTypeFromStart(media.head, attachment.mimeType).startsWith(
                "image/",
              )
            ) {
              // Stored before files were typed by their bytes.
              parts.push(
                unreadableAttachment(
                  attachment.filename,
                  "it is named like a picture, but it is none",
                ),
              );
            } else if (isImage) {
              if (mediaLabelPart) {
                const size = await probeImage(media.bytes);
                if (size) {
                  mediaLabelPart.text += ` ${size.width}x${size.height} px.`;
                }
              }
              // Prefer the validated public URL for large remote images on
              // NanoGPT to avoid multi-MB inline base64 POST bodies; otherwise
              // downscale oversized inline photos (> 1 MiB) so providers never
              // reject 20-30 MB raw uploads or stall on multi-MB JSON bodies.
              if (validatedPublicImageUrl) {
                parts.push({
                  type: "file",
                  data: validatedPublicImageUrl,
                  mediaType: resolveImageMediaType(
                    media.head,
                    attachment.mimeType,
                  ),
                  ...partOptions,
                });
              } else {
                const startedAt = performance.now();
                const inlineImage = await compactInlineImage(
                  media,
                  attachment.mimeType,
                  logger,
                );
                parts.push({
                  type: "image",
                  image: `data:${inlineImage.mediaType};base64,${inlineImage.media.base64}`,
                  ...partOptions,
                });
                mediaPreparation.onPrepared?.({
                  kind: "image",
                  inputBytes: media.byteLength,
                  outputBytes: inlineImage.media.byteLength,
                  encodeMs: Math.round(performance.now() - startedAt),
                  encoderWaitMs: 0,
                });
              }
            } else if (isTextAttachment(attachment.mimeType)) {
              // Text files: decode (UTF-8 or UTF-16) and add as text part
              try {
                const {
                  text: decoded,
                  encoding,
                  removedControlChars,
                } = decodeAttachmentText(media.bytes);
                if (encoding !== "utf-8" || removedControlChars > 0) {
                  logger.info("[MessageConverter] Normalized attachment text", {
                    attachmentId: attachment.id,
                    mimeType: attachment.mimeType,
                    encoding,
                    removedControlChars,
                  });
                }
                parts.push(
                  decoded === null
                    ? unreadableAttachment(
                        attachment.filename,
                        "it is named as a text file but holds binary data",
                      )
                    : {
                        type: "text",
                        text: `\n\n[File: ${attachment.filename}]\n${decoded}\n[End of file]`,
                      },
                );
              } catch (error) {
                logger.error(
                  "[MessageConverter] Failed to decode attachment for AI context",
                  parseError(error),
                  {
                    attachmentId: attachment.id,
                    filename: attachment.filename,
                  },
                );
                parts.push(
                  unreadableAttachment(
                    attachment.filename,
                    "the text could not be decoded",
                  ),
                );
              }
            } else if (
              attachment.mimeType.startsWith("audio/") ||
              attachment.mimeType.startsWith("video/")
            ) {
              // Audio/video: pass as FilePart. Keep `data` a base64 STRING,
              // not a decoded Uint8Array/Buffer - provider SDKs (e.g.
              // @openrouter/ai-sdk-provider's convertUint8ArrayToBase64)
              // re-encode a Uint8Array by concatenating one character per
              // byte in a loop, which builds a deeply-nested cons string that
              // can throw "Maximum call stack size exceeded" on large audio
              // files. A string is passed through as-is by that same
              // provider code, skipping the buggy re-encode entirely.
              // Downscale oversized inline videos and normalize non-MP4/WebM
              // containers to H.264 MP4 before sending to video-capable models.
              // A file the model gets as a description stays as uploaded: the
              // bridge prepares it for the model that watches it.
              const original = media;
              // The limit counts base64 characters, four for three bytes.
              const prepareVideo =
                !bridgeLabels &&
                mediaKind === "video" &&
                (!isNativeWebVideoMime(attachment.mimeType) ||
                  Math.ceil(original.byteLength / 3) * 4 >=
                    DESCRIBE_VIDEO_PROBE_THRESHOLD_BYTES);
              const part = {
                type: "file" as const,
                // Set by the encode below when there is one.
                data: prepareVideo ? "" : original.base64,
                mediaType,
                ...partOptions,
              };
              parts.push(part);
              const measureAudio = mediaLabel !== null && mediaKind === "audio";
              if (prepareVideo || measureAudio) {
                const { bytes } = original;
                let duration: number | null | undefined;
                if (prepareVideo) {
                  const compacted = await compactVideoForVision(
                    bytes,
                    attachment.mimeType,
                    logger,
                    mediaPreparation.signal,
                  );
                  duration = compacted.durationSeconds;
                  part.data = compacted.compacted
                    ? compacted.bytes.toString("base64")
                    : original.base64;
                  if (compacted.compacted) {
                    part.mediaType = compacted.mimeType;
                  }
                  mediaPreparation.onPrepared?.({
                    kind: "video",
                    inputBytes: bytes.byteLength,
                    outputBytes: compacted.bytes.byteLength,
                    encodeMs: compacted.transcodeMs,
                    encoderWaitMs: compacted.workspaceWaitMs ?? 0,
                  });
                } else {
                  duration = await attachmentDurations.get(
                    mediaContentKey(bytes, attachment.mimeType),
                    async () => {
                      const { container } = describeAudioContainer(bytes);
                      if (
                        container === "unknown" &&
                        bytes.toString("ascii", 0, 4) !== "fLaC"
                      ) {
                        return { value: 0, size: 0 };
                      }
                      const { probe } = await probeMediaBytes(
                        bytes,
                        logger,
                        mediaPreparation.signal,
                      ).catch((error: Error) => {
                        logger.error(
                          "[MessageConverter] Could not measure audio duration",
                          {
                            error: parseError(error),
                          },
                        );
                        return { probe: null };
                      });
                      if (!probe) {
                        return null;
                      }
                      const seconds = probe.audio
                        ? probe.audio.durationSeconds || probe.durationSeconds
                        : 0;
                      return { value: seconds, size: 0 };
                    },
                  );
                }
                if (mediaLabel && duration && duration > 0) {
                  mediaLabel.text += ` Duration: ${duration.toFixed(3)} seconds.`;
                }
              }
            } else if (isDocumentMimeType(attachment.mimeType)) {
              // Documents (PDF, DOCX, XLSX): Extract text content
              try {
                const docBuffer = media.bytes;
                const extracted = await extractDocumentTextCached(
                  docBuffer,
                  attachment.mimeType,
                  logger,
                );
                if (extracted.text !== null) {
                  parts.push({
                    type: "text",
                    text: `\n\n[File: ${attachment.filename}]\n${stripPromptUnsafeControls(extracted.text)}\n[End of file]`,
                  });
                } else {
                  // An unreadable file was already logged by its extractor
                  // (error row, or the broken-upload outcome); this warning is
                  // for files that parsed and hold no text (prod 12-18: one
                  // broken PDF added a second row on every turn).
                  if (extracted.reason === "empty") {
                    logger.warn(
                      "[MessageConverter] No text extracted from document",
                      {
                        attachmentId: attachment.id,
                        mimeType: attachment.mimeType,
                        sizeBytes: docBuffer.byteLength,
                        holds: extracted.holds ?? null,
                      },
                    );
                  }
                  // The model must SEE that a file was attached and unreadable
                  // — silently dropping it makes the AI deny the upload ever
                  // happened instead of telling the user what went wrong.
                  parts.push({
                    type: "text",
                    text: unreadableDocumentNote(
                      attachment.filename,
                      attachment.mimeType,
                      extracted.cause,
                    ),
                  });
                }
              } catch (error) {
                logger.error(
                  "[MessageConverter] Failed to extract document text",
                  parseError(error),
                  {
                    attachmentId: attachment.id,
                    filename: attachment.filename,
                  },
                );
                parts.push(
                  unreadableAttachment(
                    attachment.filename,
                    "the document text could not be extracted",
                  ),
                );
              }
            } else {
              parts.push(
                unreadableAttachment(
                  attachment.filename,
                  "its content is in no format this chat can read",
                ),
              );
            }
          }
          return parts;
        };
        // Public downloads use the fixture chain in order.
        const hasLinkedFiles = attachments.some(
          ({ url }) => url && !url.startsWith("data:") && !parseStorageUrl(url),
        );
        const preparedAttachments = await mapWithConcurrency(
          [...attachments.entries()],
          hasLinkedFiles ? 1 : ATTACHMENT_PREPARATION_CONCURRENCY,
          async ([index, attachment]) => {
            const startedAt = performance.now();
            const entry: AttachmentPreparation = {
              index,
              attachment,
              nameMs: 0,
              storageMs: 0,
            };
            const parts = await prepareAttachment(entry);
            if (mediaPreparation.onAttachmentPrepared) {
              const { mimeType, size } = attachment;
              const kind =
                bridgeLabelsFor(mimeType)?.label ??
                (mimeType === "application/pdf"
                  ? "pdf"
                  : isDocumentMimeType(mimeType)
                    ? "document"
                    : isTextAttachment(mimeType)
                      ? "text"
                      : "other");
              mediaPreparation.onAttachmentPrepared({
                kind,
                bytes: size,
                firstMessage: message.parentId === null,
                modelHasVision: modelConfig?.inputs.includes("image"),
                nameMs: entry.nameMs,
                storageMs: entry.storageMs,
                conversionMs: Math.max(
                  0,
                  Math.round(performance.now() - startedAt) -
                    entry.nameMs -
                    entry.storageMs,
                ),
              });
            }
            return {
              parts,
              namedFile: entry.namedFile,
              filename: attachment.filename,
            };
          },
        );
        for (const { parts, namedFile, filename } of preparedAttachments) {
          if (mediaNames && namedFile) {
            mediaNames.shareAttachment(namedFile, filename);
          }
          contentParts.push(...parts);
        }
      }

      // Return array format (even for text-only messages for consistency)
      // NOTE: We return the raw array here. cache_control is added later in toAiSdkMessages
      // by directly embedding it in the last text part (not via providerOptions) to ensure
      // consistent format between current messages and history messages.
      return { content: contentParts, role: "user" };
    }
    case ChatMessageRole.ASSISTANT: {
      if ("metadata" in message && isSummaryRow(message)) {
        return summaryMessage(
          content,
          message.metadata?.compactedAttachments,
          mediaMode === "inline" ? mediaPreparation.mediaNames : undefined,
        );
      }
      const assistantParts: Array<Exclude<AssistantContent, string>[number]> =
        [];

      // Extract <think>...</think> blocks as a proper `reasoning` part instead
      // of stripping them - re-sent to the AI as structured reasoning history
      // (with its provider signature, when captured) rather than discarded.
      // An unclosed trailing <think> (stream interrupted mid-reasoning) has no
      // matching close tag - drop it, it never got to a stable final form.
      const rawContent = content ?? "";
      const reasoningMatches = [
        ...rawContent.matchAll(/<think>([\s\S]*?)<\/think>/g),
      ];
      const reasoningText = reasoningMatches
        .map((m) => decodeReasoningText(m[1]))
        .join("\n\n")
        .trim();
      const strippedContent = rawContent
        .replaceAll(/<think>[\s\S]*?<\/think>/g, "")
        .replace(/<think>[\s\S]*$/i, "")
        .trim();

      if (reasoningText) {
        const reasoningSignature =
          "metadata" in message
            ? message.metadata?.reasoningSignature
            : undefined;
        const reasoningRedactedData =
          "metadata" in message
            ? message.metadata?.reasoningRedactedData
            : undefined;
        assistantParts.push({
          type: "reasoning",
          text: reasoningText,
          // Only attach provider-namespaced replay data when we actually
          // captured a signature/redacted payload for it - an untagged
          // reasoning part (o1-style/DeepSeek models) is valid on its own.
          ...(reasoningSignature || reasoningRedactedData
            ? {
                providerOptions: {
                  anthropic: {
                    ...(reasoningSignature
                      ? { signature: reasoningSignature }
                      : {}),
                    ...(reasoningRedactedData
                      ? { redactedData: reasoningRedactedData }
                      : {}),
                  },
                },
              }
            : {}),
        });
      }

      if (strippedContent) {
        assistantParts.push({ type: "text", text: strippedContent });
      }

      // Add generated image so the model can see its own previous output.
      // Fetch + base64 encode (same pattern as user attachments) for reliability
      // across providers that may not accept raw CDN URLs.
      const generatedMedia =
        "metadata" in message ? message.metadata?.generatedMedia : undefined;
      if (
        mediaMode === "estimate" &&
        generatedMedia?.url &&
        generatedMedia.type === "image"
      ) {
        assistantParts.push({
          type: "file",
          data: "",
          mediaType: generatedMedia.mimeType ?? "image/png",
        });
      } else if (generatedMedia?.url) {
        const names = mediaPreparation.mediaNames;
        const file = await names?.made(
          generatedMedia.url,
          generatedMedia.mimeType,
        );
        if (file) {
          const size =
            generatedMedia.width && generatedMedia.height
              ? ` ${generatedMedia.width}x${generatedMedia.height} px.`
              : "";
          assistantParts.push({
            type: "text",
            text: `[Generated ${generatedMedia.type}: ${file.name}]${size} Pass this to ${generatedMedia.type} tools as is.`,
          });
        }
        const bytes =
          generatedMedia.type === "image" &&
          (!names || file || !parseStorageFileRef(generatedMedia.url))
            ? await fetchStorageFileBytes(
                file?.path ?? generatedMedia.url,
                undefined,
                fetchImpl,
              )
            : null;
        if (bytes) {
          const inlineImage = await compactInlineImage(
            InlineMedia.fromBytes(bytes),
            generatedMedia.mimeType,
            logger,
          );
          assistantParts.push({
            type: "file",
            data: inlineImage.media.base64,
            mediaType: inlineImage.mediaType,
          });
          // The pixels alone give the model no link: asked to crop or edit
          // its own image, it wrote a file id that was never stored, with
          // the thread segment right (prod nQggUZqhZt5Gu3kb /
          // cWRxS6g6y8Mljm7U 2026-12-18, crop_image 404). Name the exact
          // path, as for the user's attached images.
          const generatedRef = parseStorageFileRef(generatedMedia.url);
          if (!names && modelConfig?.supportsTools && generatedRef) {
            assistantParts.push({
              type: "text",
              text: `[Generated image fileUrl: ${buildStorageFilePath(generatedRef.threadId, generatedRef.filename)}] Copy this exact path if you need to call an image tool.`,
            });
          }
        }
      }

      if (assistantParts.length === 0) {
        return null;
      }
      // OpenAI-compatible routes cannot carry a file in an assistant message
      // and drop it; a reply that was only an image would then go out with
      // no content, which strict upstreams reject.
      if (
        assistantParts.some((part) => part.type === "file") &&
        !assistantParts.some((part) => part.type === "text")
      ) {
        assistantParts.push({
          type: "text",
          text: "[You generated the attached image in this reply.]",
        });
      }
      // Preserve string format for text-only to avoid unnecessary format changes
      // that could affect prompt caching. Use array only when images are present.
      if (assistantParts.length === 1 && assistantParts[0]?.type === "text") {
        return { content: assistantParts[0].text, role: "assistant" };
      }
      return { content: assistantParts, role: "assistant" };
    }
    case ChatMessageRole.SYSTEM:
      return { content: message.content ?? "", role: "system" };
    case ChatMessageRole.TOOL:
      // Convert TOOL messages to proper AI SDK format
      if ("metadata" in message && message.metadata?.toolCall) {
        const toolCall = message.metadata.toolCall;
        // Always return BOTH: ASSISTANT with tool-call AND TOOL with tool-result.
        // See buildOutputForToolCall for the placeholder precedence ladder.
        const output: ToolResultOutput | null = await buildOutputForToolCall(
          toolCall,
          logger,
          modelConfig,
          isCurrentTurn,
          resolvedDispatchToolCallIds,
          fetchImpl,
          mediaPreparation.mediaNames,
        );

        if (output !== null) {
          return [
            {
              role: "assistant",
              content: [
                {
                  type: "tool-call",
                  toolCallId: toolCall.toolCallId,
                  toolName: toolCall.toolName,
                  input: toolCall.rawArgs ?? toolCall.args,
                  ...replayedSignature(toolCall, modelConfig),
                },
              ],
            },
            {
              role: "tool",
              content: [
                {
                  type: "tool-result",
                  toolCallId: toolCall.toolCallId,
                  toolName: toolCall.toolName,
                  output,
                },
              ],
            },
          ];
        }
        // No result, no error, not waiting - tool-call only (shouldn't normally happen)
        return {
          role: "assistant",
          content: [
            {
              type: "tool-call",
              toolCallId: toolCall.toolCallId,
              toolName: toolCall.toolName,
              input: toolCall.rawArgs ?? toolCall.args,
              ...replayedSignature(toolCall, modelConfig),
            },
          ],
        };
      }
      // Skip TOOL messages without toolCall metadata
      logger.error(
        "[MessageConverter] TOOL message without toolCall metadata",
        {
          messageId: isChatMessage(message) ? message.id : "unknown",
        },
      );
      return null;
    case ChatMessageRole.ERROR: {
      // ERROR messages contain serialized MessageResponseType
      if (!message.content) {
        return {
          content: "",
          role: "assistant",
        };
      }

      // Quick check: if it doesn't look like JSON, skip parsing
      const trimmedContent = message.content.trim();
      if (!trimmedContent.startsWith("{")) {
        // Plain text error message (e.g. "Generation was stopped...")
        return {
          content: message.content,
          role: "assistant",
        };
      }

      try {
        const errorData = storedErrorMessage.safeParse(
          JSON.parse(message.content),
        );
        if (!errorData.success) {
          return { content: message.content, role: "assistant" };
        }

        return {
          content: buildErrorChainMessage(errorData.data),
          role: "assistant",
        };
      } catch (error) {
        logger.error("[MessageConverter] Failed to deserialize error message", {
          error: parseError(error),
          content: message.content,
        });
        return {
          content: message.content,
          role: "assistant",
        };
      }
    }
  }
  return null;
}

/**
 * The history without the thinking of turns before the latest user message.
 * The thinking of the running turn stays: its tool loop needs it.
 */
export function withoutEarlierThinking(
  messages: readonly ModelMessage[],
): ModelMessage[] {
  const latestUser = messages.findLastIndex((msg) => msg.role === "user");
  return messages.map((msg, index) =>
    msg.role === "assistant" &&
    typeof msg.content !== "string" &&
    index < latestUser
      ? {
          ...msg,
          content: msg.content.filter((part) => part.type !== "reasoning"),
        }
      : msg,
  );
}

/**
 * Convert array of ChatMessages to AI SDK format
 * Properly handles multiple consecutive TOOL messages by combining them into a single assistant message
 * Adds cache_control to enable Anthropic prompt caching via OpenRouter
 */
export async function toAiSdkMessages(
  chatHistory: ChatMessage[],
  logger: EndpointLogger,
  timezone: string,
  rootFolderId: DefaultFolderId,
  modelConfig: ChatModelOption | undefined,
  isRevival: boolean | undefined,
  toolExecutionContext: ToolExecutionContext,
  locale: CountryLanguage = defaultLocale,
  /**
   * "estimate": the result only feeds a token count (compacting decision):
   * stored images, audio and video are not read (prod 2026-12-19: the
   * decision re-read and resized a thread's 34 images, up to 4 s before
   * the first token).
   */
  mediaMode: ConversionMediaMode = "inline",
  onMediaPrepared?: (preparation: MediaPreparation) => void,
  onAttachmentPrepared?: (timing: AttachmentPreparationTiming) => void,
): Promise<ModelMessage[]> {
  let messages = chatHistory;
  if (toolExecutionContext.memoryDisabled) {
    const { cortexToolNames, isCortexToolCall } =
      await import("../../../cortex/_shared/tool-names");
    const names = await cortexToolNames();
    messages = chatHistory.filter(
      ({ metadata }) =>
        !metadata?.toolCall || !isCortexToolCall(metadata.toolCall, names),
    );
  }
  // One fixture-aware fetch per conversion pass (attachment/media downloads).
  const fetchImpl = createFixtureFetch(toolExecutionContext, logger);
  const result: ModelMessage[] = [];
  const mediaNames =
    mediaMode === "inline" ? chatMediaNames(toolExecutionContext) : undefined;

  // Track sequenceIds for which we have already emitted a metadata system message.
  // Each logical AI turn shares a sequenceId across its placeholder ASSISTANT + TOOL chain.
  // We only emit one [Context:] system message per sequenceId so sequential tool calls
  // that share a sequenceId don't produce redundant system messages between each pair.
  const emittedMetadataSequenceIds = new Set<string>();

  // Pre-pass (non-revival only): collect toolCallIds superseded by a deferred result.
  // In revival context we show the full history instead of suppressing the original.
  const supersededToolCallIds = new Set<string>();
  if (!isRevival) {
    for (const msg of messages) {
      if (
        msg.role === ChatMessageRole.TOOL &&
        "metadata" in msg &&
        msg.metadata?.toolCall?.originalToolCallId &&
        msg.metadata.toolCall.isDeferred
      ) {
        supersededToolCallIds.add(msg.metadata.toolCall.originalToolCallId);
      }
    }
  }

  // ALL modes (revival included): collect the original toolCallIds that a deferred
  // result has already delivered. Revival keeps the original placeholder visible
  // (so the AI sees the STEP_OK dispatch turn), but the placeholder must NOT render
  // its "Result will be injected when ready — do NOT call again" PENDING hint once
  // the deferred result exists: that reads as "still waiting" and the model
  // re-dispatches the tool. Marking the original as resolved lets us render a
  // terminal "completed, result delivered below" status instead.
  const resolvedDispatchToolCallIds = new Set<string>();
  // Media beyond what one request to this route holds.
  const overNativeCapIds = attachmentsOverNativeCap(messages, modelConfig);
  // taskId each async dispatch returned, keyed by its toolCallId - named in
  // the note that marks the deferred delivery (see deferredDeliveryNote).
  const dispatchTaskIds = new Map<string, string>();
  for (const msg of messages) {
    const dispatchCall =
      msg.role === ChatMessageRole.TOOL && "metadata" in msg
        ? msg.metadata?.toolCall
        : undefined;
    const dispatchTaskId = dispatchCall?.isDeferred
      ? null
      : storedTaskId(dispatchCall?.result);
    if (dispatchCall && dispatchTaskId) {
      dispatchTaskIds.set(dispatchCall.toolCallId, dispatchTaskId);
    }
  }
  for (const msg of messages) {
    if (
      msg.role === ChatMessageRole.TOOL &&
      "metadata" in msg &&
      msg.metadata?.toolCall?.originalToolCallId &&
      msg.metadata.toolCall.isDeferred
    ) {
      resolvedDispatchToolCallIds.add(msg.metadata.toolCall.originalToolCallId);
    }
  }

  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    // Other participants can see replies generated from this history.
    if (
      msg &&
      creditRefusalIsPrivate(rootFolderId) &&
      isCreditRefusalMessage(msg)
    ) {
      continue;
    }

    // A native agent's built-in tool (its own Bash, Edit...): bounded text,
    // never a tool pair the next model would try to call.
    if (
      msg?.role === ChatMessageRole.TOOL &&
      "metadata" in msg &&
      msg.metadata?.toolCall &&
      isNativeToolCall(msg.metadata.toolCall)
    ) {
      result.push({
        role: "assistant",
        content: nativeToolCallText(msg.metadata.toolCall),
      });
      continue;
    }

    // Check if this is the start of a TOOL message sequence (multiple consecutive tool calls)
    if (
      msg.role === ChatMessageRole.TOOL &&
      "metadata" in msg &&
      msg.metadata?.toolCall
    ) {
      // Look ahead to find all TOOL messages in this step.
      // Empty placeholder ASSISTANT messages (no content) between tools do NOT
      // break the group - they are just DB artifacts from sequential tool calls.
      // Non-revival: non-empty ASSISTANT between a fully-superseded group and a deferred
      // result is also skipped (handles "dispatched" intermediate response).
      // Revival: non-empty ASSISTANT is a hard boundary - the AI needs to see the full
      // prior-turn context (e.g. STEP_OK) before the deferred result.
      const toolMessages: ChatMessage[] = [msg];
      let j = i + 1;
      while (j < messages.length) {
        const next = messages[j];
        if (
          next?.role === ChatMessageRole.TOOL &&
          "metadata" in next &&
          next.metadata?.toolCall &&
          !isNativeToolCall(next.metadata.toolCall)
        ) {
          // Another tool message - add to group
          toolMessages.push(next);
          j++;
        } else if (
          next?.role === ChatMessageRole.ASSISTANT &&
          (!next.content || !next.content.trim())
        ) {
          // Empty placeholder ASSISTANT - skip over it (don't add to toolMessages)
          j++;
        } else if (
          !isRevival &&
          next?.role === ChatMessageRole.ASSISTANT &&
          next.content?.trim() &&
          toolMessages.every(
            (t) =>
              "metadata" in t &&
              supersededToolCallIds.has(t.metadata!.toolCall!.toolCallId) &&
              !t.metadata!.toolCall!.isDeferred,
          )
        ) {
          // Non-revival: skip intermediate "dispatched" assistant so deferred joins the group.
          j++;
        } else {
          // Real content boundary - stop
          break;
        }
      }

      // Skip ahead past all consumed messages (tools + skipped empty assistants)
      i = j - 1;

      // Toolless models (supportsTools:false — native image gen): OMIT
      // prior-turn structured tool groups entirely. Empirically proven
      // (2026-07-04, gemini-3-pro-image-preview): with structured tool turns
      // in history the model imitates them — it emits a (dead) tool call on
      // EVERY native-generation ask regardless of prompt, system note,
      // tool_choice:"none", or image-only modality; with them omitted it
      // generates natively, AND an explicit "call the tool" prompt still
      // yields a structured tool call (the loop executes those). The current
      // turn's own in-flight calls/results ride the SDK step state, not this
      // history conversion, so tool-driven turns are unaffected.
      if (modelConfig?.supportsTools === false) {
        continue;
      }

      // This tool group is the "current turn" if it ends at the last message in the array.
      // Current-turn images are fetched as base64; history images become URL stubs.
      const isCurrentTurn = j - 1 === messages.length - 1;

      // The step's own ASSISTANT message (text and/or reasoning, no calls yet)
      // takes the tool calls: one assistant message per step. A separate
      // calls-only message after a reasoning-only one would leave the first
      // with neither text nor calls, which OpenAI-compatible routes send as
      // content null and strict upstreams reject ("The content field is a
      // required field.").
      const lastResultMsg = result[result.length - 1];
      const stepAssistant =
        lastResultMsg?.role === "assistant" &&
        (typeof lastResultMsg.content === "string" ||
          lastResultMsg.content.every((part) => part.type !== "tool-call"))
          ? lastResultMsg
          : null;

      // Build tool call content array for assistant message
      const toolCallContent: Array<{
        type: "tool-call";
        toolCallId: string;
        toolName: string;
        input: WidgetData;
        providerOptions?: ProviderOptions;
      }> = [];

      // Build separate tool result messages (one per tool call with result)
      const toolResultMessages: ModelMessage[] = [];

      // One note per deferred result in this group (pushed after the results).
      const deferredNotes: string[] = [];

      // Seen toolCallIds → their args, to keep ids unique (API rejects
      // non-unique IDs) while telling true copies from provider id reuse.
      const seenToolCallIds = new Map<string, string>();

      for (const toolMsg of toolMessages) {
        const toolCall = toolMsg.metadata!.toolCall!;

        // Non-revival: a deferred result row supersedes its original pending
        // message. Emit only the deferred row so each toolCallId appears
        // exactly once in the converted batch.
        if (
          !isRevival &&
          !toolCall.isDeferred &&
          supersededToolCallIds.has(toolCall.toolCallId)
        ) {
          continue;
        }

        // In revival context: use a fresh synthetic toolCallId for deferred results so the
        // AI SDK doesn't see duplicate IDs (the original pending call already used this ID).
        // This lets revival AI see: [original pending call] → [STEP_OK response] → [deferred final result]
        // giving it full context about the async lifecycle.
        // In non-revival context: original is superseded (stripped), so deferred uses its real ID.
        let effectiveToolCallId =
          isRevival && toolCall.isDeferred && toolCall.originalToolCallId
            ? `deferred-${toolCall.toolCallId}`
            : toolCall.toolCallId;

        // Duplicate toolCallIds must never reach the provider (API rejects
        // non-unique IDs). Two cases:
        //  - the SAME call stored twice (same args AND same outcome) → drop
        //    the copy. Args alone are not enough: a retry of the same call
        //    after an error has identical args but a different result, and
        //    dropping it would erase what the model actually got back.
        //  - DIFFERENT calls sharing an id: providers that number calls per
        //    response ("execute-tool_0", "functions.x:0") reuse ids across
        //    steps, and consecutive tool-only steps land in one group here.
        //    Dropping those erased real history - give the later one a
        //    unique id instead (call + result stay paired: both use
        //    effectiveToolCallId below). Suffix is [A-Za-z0-9_-] only so it
        //    stays valid for Anthropic's tool_use id pattern.
        const argsKey = JSON.stringify({
          args: toolCall.rawArgs ?? toolCall.args ?? null,
          result: toolCall.result ?? null,
          error: toolCall.error ?? null,
        });
        const seenArgs = seenToolCallIds.get(effectiveToolCallId);
        if (seenArgs !== undefined) {
          if (seenArgs === argsKey) {
            logger.warn(
              "[MessageConverter] Same tool call stored twice in batch - dropping the copy",
              {
                toolCallId: effectiveToolCallId,
                toolName: toolCall.toolName,
                messageId: isChatMessage(toolMsg) ? toolMsg.id : "unknown",
              },
            );
            continue;
          }
          let suffix = 2;
          while (seenToolCallIds.has(`${effectiveToolCallId}_dup${suffix}`)) {
            suffix++;
          }
          logger.debug(
            "[MessageConverter] Provider reused a toolCallId across steps - renaming later call",
            {
              toolCallId: effectiveToolCallId,
              renamedTo: `${effectiveToolCallId}_dup${suffix}`,
              toolName: toolCall.toolName,
            },
          );
          effectiveToolCallId = `${effectiveToolCallId}_dup${suffix}`;
        }

        seenToolCallIds.set(effectiveToolCallId, argsKey);

        // Add tool call to assistant message content.
        toolCallContent.push({
          type: "tool-call",
          toolCallId: effectiveToolCallId,
          toolName: toolCall.toolName,
          input: toolCall.rawArgs ?? toolCall.args,
          ...replayedSignature(toolCall, modelConfig),
        });

        if (toolCall.isDeferred) {
          deferredNotes.push(deferredDeliveryNote(toolCall, dispatchTaskIds));
        }

        // Create tool result message.
        // See buildOutputForToolCall for the placeholder precedence ladder.
        const output: ToolResultOutput | null = await buildOutputForToolCall(
          toolCall,
          logger,
          modelConfig,
          isCurrentTurn,
          resolvedDispatchToolCallIds,
          fetchImpl,
          mediaNames,
        );

        if (output !== null) {
          toolResultMessages.push({
            role: "tool",
            content: [
              {
                type: "tool-result",
                toolCallId: effectiveToolCallId,
                toolName: toolCall.toolName,
                output,
              },
            ],
          });
        }
      }

      // Every tool message in the group was a superseded original (its
      // deferred result lives in a later group) - nothing to emit here.
      if (toolCallContent.length === 0) {
        continue;
      }

      if (stepAssistant) {
        // Merge tool calls into the step's assistant message
        // AI SDK format: assistant message can have text, reasoning and tool-calls
        result[result.length - 1] = {
          role: "assistant",
          content: [
            ...(typeof stepAssistant.content === "string"
              ? [{ type: "text" as const, text: stepAssistant.content }]
              : stepAssistant.content),
            ...toolCallContent,
          ],
        };
        logger.debug(
          "[MessageConverter] Merged tool calls into text assistant message",
          {
            toolCount: toolMessages.length,
            resultCount: toolResultMessages.length,
          },
        );
      } else {
        // Create new assistant message with just tool calls
        // AI SDK format: assistant message with only tool-call content parts
        result.push({
          role: "assistant",
          content: toolCallContent,
        });
        logger.debug(
          "[MessageConverter] Created assistant message with tool calls",
          {
            toolCount: toolMessages.length,
            resultCount: toolResultMessages.length,
          },
        );
      }

      // Add all TOOL result messages (one message per result)
      // AI SDK format: separate tool message for each tool result
      result.push(...toolResultMessages);
      if (deferredNotes.length > 0) {
        result.push({ role: "system", content: deferredNotes.join("\n") });
      }

      continue;
    }

    // Convert the message first - some messages (empty assistant with no tool calls)
    // return null and should be fully skipped including their metadata system message.
    // toAiSdkMessage can return a single message, an array of messages, or null
    const converted = await toAiSdkMessage(
      msg,
      logger,
      modelConfig,
      undefined,
      resolvedDispatchToolCallIds,
      fetchImpl,
      overNativeCapIds,
      locale,
      mediaMode,
      {
        signal: toolExecutionContext.abortSignal,
        context: toolExecutionContext,
        onPrepared: onMediaPrepared,
        onAttachmentPrepared,
        mediaNames,
      },
    );
    if (
      isSummaryRow(msg) &&
      // Incognito rows come from the browser: ids in them prove nothing.
      rootFolderId !== DefaultFolderId.INCOGNITO &&
      converted !== null &&
      !Array.isArray(converted) &&
      converted.role === "system"
    ) {
      // Always at this place behind the summary, so the cached prefix holds.
      const userWords = await compactedUserWordsPrompt(
        msg.threadId,
        msg.metadata?.compactedUserMessageIds,
        logger,
      );
      if (userWords) {
        converted.content = `${converted.content}\n\n${userWords}`;
      }
    }
    if (converted === null) {
      // Message was filtered (e.g. empty assistant) - skip metadata injection too
      // to avoid orphaned system messages that could confuse the provider.
      continue;
    }
    // Reasoning with no answer and no tool calls (a turn that stopped after
    // thinking): providers drop unsigned reasoning, so the message would go out
    // with no content at all and strict upstreams reject the whole request.
    // Followed by this step's tool calls it stays: the calls merge into it.
    const nextMsg = messages[i + 1];
    if (
      !Array.isArray(converted) &&
      isReasoningOnlyAssistant(converted) &&
      nextMsg?.role !== ChatMessageRole.TOOL
    ) {
      continue;
    }

    // Inject metadata system message before user/assistant messages.
    // Only for full ChatMessage objects (not simple { role, content } objects).
    // Only emit once per sequenceId - sequential tool calls share a sequenceId across
    // their placeholder ASSISTANT + TOOL chain, so we skip duplicate injections.
    if (
      isChatMessage(msg) &&
      (msg.role === ChatMessageRole.USER ||
        msg.role === ChatMessageRole.ASSISTANT)
    ) {
      const seqKey = msg.sequenceId ?? msg.id;
      if (!emittedMetadataSequenceIds.has(seqKey)) {
        emittedMetadataSequenceIds.add(seqKey);
        const metadataContent = createMetadataSystemMessage(
          msg,
          rootFolderId,
          timezone,
          logger,
        );
        result.push({
          role: "system",
          content: metadataContent,
        });
      }
    }

    // What the user typed stays as typed, also a page with a picture in it.
    if (!Array.isArray(converted)) {
      const typed = converted.role === "user";
      const readable = async (text: string): Promise<string> =>
        mediaNames
          ? await mediaNames.modelText(text, typed)
          : typed
            ? text
            : withoutInlineFiles(text);
      if (typeof converted.content === "string") {
        converted.content = await readable(converted.content);
      } else if (converted.role === "assistant" || converted.role === "user") {
        for (const part of converted.content) {
          if (part.type === "text") {
            part.text = await readable(part.text);
          }
        }
      }
    }

    // Add the converted message(s)
    if (Array.isArray(converted)) {
      result.push(...converted);
    } else {
      result.push(converted);
    }
  }

  // Provider invariant pass: tool_use IDs must be unique within one request,
  // but some providers (e.g. kimi) number tool calls per RESPONSE - two turns
  // that each call the same tool re-use the same ID string
  // (functions.tool-help:0). Those are distinct real calls, so later
  // occurrences are REMAPPED to a unique suffix (and their adjacent
  // tool-results patched to match) - never dropped, the model keeps the
  // full call/result history. A tool-result whose call is entirely absent
  // (orphan) is invalid at the provider; dropping its LAST part drops the
  // message itself right here — the final array is valid by construction,
  // with no trailing cleanup sweep.
  //
  // NOTE (toolless models, supportsTools:false — native image gen): structured
  // tool-call/tool-result parts stay UNFLATTENED even for these models. The
  // provider (OpenRouter/Google) accepts them with zero declared tools AND
  // passes the model's own emitted tool calls through (native_finish_reason
  // UNEXPECTED_TOOL_CALL) — T11c depends on exactly that. An experiment that
  // flattened tool history into bracketed text made the model imitate the
  // BRACKET TEXT in its reply instead of emitting structured calls — worse.
  // What actually keeps native generation on track is the trailing-system
  // reorder (appendTrailingSystemMessages: the user ask stays LAST) plus not
  // declaring tool schemas on the request (setup.ts toolsOverride gate).
  const globalSeenToolCallIds = new Set<string>();
  const pendingRemap = new Map<string, string>();
  const finalMessages: ModelMessage[] = [];
  for (let k = 0; k < result.length; k++) {
    const msg = result[k];
    if (msg.role === "assistant" && Array.isArray(msg.content)) {
      let changed = false;
      const remapped: typeof msg.content = [];
      for (const [p, part] of msg.content.entries()) {
        if (part.type !== "tool-call") {
          remapped.push(part);
          continue;
        }
        // The one place every stored call passes on its way to a model or a
        // token count: a file it used goes out as a name, never as its bytes.
        const parsed = z.json().safeParse(part.input);
        const toolPart = parsed.success
          ? {
              ...part,
              input: mediaNames
                ? await mediaNames.modelJson(parsed.data, true)
                : withoutInlineMedia(parsed.data),
            }
          : part;
        changed ||= toolPart !== part;
        if (globalSeenToolCallIds.has(toolPart.toolCallId)) {
          const newId = `${toolPart.toolCallId}#h${String(k)}-${String(p)}`;
          pendingRemap.set(toolPart.toolCallId, newId);
          globalSeenToolCallIds.add(newId);
          changed = true;
          logger.debug(
            "[MessageConverter] Remapped provider-reused toolCallId in history",
            { from: toolPart.toolCallId, to: newId },
          );
          remapped.push({ ...toolPart, toolCallId: newId });
          continue;
        }
        globalSeenToolCallIds.add(toolPart.toolCallId);
        remapped.push(toolPart);
      }
      finalMessages.push(changed ? { ...msg, content: remapped } : msg);
      continue;
    }
    if (msg.role === "tool" && Array.isArray(msg.content)) {
      let changed = false;
      const keptParts: typeof msg.content = [];
      for (const part of msg.content) {
        if (part.type !== "tool-result") {
          keptParts.push(part);
          continue;
        }
        const remappedId = pendingRemap.get(part.toolCallId);
        if (remappedId) {
          // This result belongs to the most recent remapped call - the
          // original call's own result already passed through earlier.
          pendingRemap.delete(part.toolCallId);
          changed = true;
          keptParts.push({ ...part, toolCallId: remappedId });
          continue;
        }
        if (!globalSeenToolCallIds.has(part.toolCallId)) {
          logger.warn("[MessageConverter] Removing orphaned tool-result", {
            toolCallId: part.toolCallId,
          });
          changed = true;
          continue;
        }
        keptParts.push(part);
      }
      if (keptParts.length === 0) {
        // Every part was an orphaned tool-result — the message has no valid
        // representation at the provider; skip it entirely.
        continue;
      }
      finalMessages.push(changed ? { ...msg, content: keptParts } : msg);
      continue;
    }
    finalMessages.push(msg);
  }
  // A large text the user sent several times goes out once (the newest
  // copy): see context/repeated-user-text.ts.
  // A turn that produced nothing (an error placeholder, a refused send's
  // empty answer) carries no information for the model: an empty user or
  // assistant message is dropped, never sent as a prompt message. Prod
  // 2026-12-19 17:20 (eqEh4C17): two empty error turns rode along with the
  // refused copies of a 696k-char text.
  const history = modelConfig?.features.dropsEarlierThinking
    ? withoutEarlierThinking(finalMessages)
    : finalMessages;
  const withContent = history.filter(
    (msg) =>
      (msg.role !== "user" && msg.role !== "assistant") ||
      (typeof msg.content === "string"
        ? msg.content.length > 0
        : msg.content.length > 0),
  );
  const collapsed = collapseRepeatedUserText(withContent);
  if (collapsed.collapsedParts > 0) {
    logger.info("[MessageConverter] Collapsed repeated user text", {
      collapsedParts: collapsed.collapsedParts,
      savedChars: collapsed.savedChars,
    });
  }
  // Shortened here as in every later step: see old-tool-result-shrink.ts.
  return shrinkConsumedToolResults(noteRepeatedToolResults(collapsed.messages))
    .messages;
}
