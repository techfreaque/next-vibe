/**
 * Tolerant Zod schemas for chat messages and their metadata.
 *
 * Message metadata has accumulated many shapes over time (legacy incognito
 * localStorage threads, old DB rows, removed model ids). Parsing is therefore
 * tolerant on three levels:
 *  - metadata FIELD doesn't match its schema → the field is dropped
 *  - metadata as a whole is garbage → replaced with `{}`
 *  - a MESSAGE doesn't match the core shape → the message is skipped
 * A message-history parse never throws; it returns whatever parsed correctly.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import type { DefaultFolderId } from "next-vibe/core/execution-context";
import {
  allowanceRefusalSchema,
  type ErrorResponseType,
  ErrorResponseTypes,
  failInline,
} from "next-vibe/core/route/response.schema";
import { WidgetDataSchema } from "next-vibe/core/utils/json";
import { CallbackModeDB } from "next-vibe/execute-tool/constants";
import { z } from "zod";

import { CreditUsageChannel } from "@/credits/usage-channel";

import type { ChatModelId } from "../ai-stream/models";
import { NATIVE_CLIS } from "../ai-stream/providers/native-agent/tool-name";
import type { MessageVariant } from "../ai-stream/repository/model-choice/modality-resolver";
import {
  providerFailureDetailSchema,
  turnTimingSchema,
} from "../ai-stream/repository/timing/turn-timing-schema";
import { audioAttachmentModeSchema } from "../ai-stream/stream/audio-attachment-mode";
import { ttsLanguageSchema } from "../media/shared/speech-language";
import type { Modality } from "../models/enum";
import type { FavoriteConfig } from "../skills/favorites/db";
import { usageMeterMetadataSchema } from "../usage-meter/schema";
import type { ChatMessage, MessageMetadata, ToolCall } from "./db";
import { ChatMessageRole } from "./enum";
import { removedAttachmentSchema } from "./threads/[threadId]/messages/attachment-moderation";
import { QUEUE_DELIVERIES } from "./threads/[threadId]/messages/queue-delivery";

/**
 * Field-level tolerance: a metadata field that doesn't match its schema is
 * dropped (parsed as undefined) instead of failing the whole message.
 */
const tolerant = <T extends z.ZodType>(
  schema: T,
): z.ZodCatch<z.ZodOptional<T>> => schema.optional().catch(undefined);

/**
 * Stored ids whose enum churns over time (model ids get added/removed
 * constantly). Validated as "is a string" only — strict enum validation would
 * drop every message that references a since-removed id.
 */
const legacyToleratedId = <T extends string>(): z.ZodType<T> =>
  z.custom<T>((v) => typeof v === "string");

const modalitySchema: z.ZodType<Modality> = z.enum([
  "text",
  "audio",
  "image",
  "video",
]);

const bridgeTypeSchema = z.enum(["stt", "vision", "translation", "tts"]);

/**
 * A stored tool error in the shape everything that shows it relies on. Old rows
 * hold a bare string, or an object without `errorType`.
 */
const toolErrorSchema: z.ZodType<ErrorResponseType> = z.union([
  // Framework-produced structured error; branded translation keys make a
  // structural Zod schema impossible — guard the shape only.
  z.custom<ErrorResponseType>(
    (v) =>
      typeof v === "object" &&
      v !== null &&
      "errorType" in v &&
      typeof v.errorType === "object" &&
      v.errorType !== null &&
      "errorKey" in v.errorType,
  ),
  z
    .union([
      z.string().transform((message) => ({ message })),
      z.object({ message: z.string().optional() }),
    ])
    .transform(({ message }) =>
      failInline({
        message: message ?? "",
        errorType: ErrorResponseTypes.UNKNOWN_ERROR,
      }),
    ),
]);

export const toolCallSchema: z.ZodType<ToolCall> = z.object({
  toolCallId: z.string(),
  toolName: z.string(),
  native: tolerant(
    z.object({ cli: z.enum(NATIVE_CLIS), tool: z.string().trim().min(1) }),
  ),
  args: WidgetDataSchema,
  rawArgs: tolerant(WidgetDataSchema),
  thoughtSignature: tolerant(z.string().min(1)),
  result: WidgetDataSchema.optional(),
  error: tolerant(toolErrorSchema),
  executionTime: z.number().optional(),
  creditsUsed: z.number().optional(),
  requiresConfirmation: z.boolean().optional(),
  isConfirmed: z.boolean().optional(),
  isDeclined: tolerant(z.boolean()),
  isStopped: tolerant(z.boolean()),
  waitingForConfirmation: z.boolean().optional(),
  status: z.enum(["pending", "completed", "failed"]).optional(),
  remoteTaskId: z.string().optional(),
  callbackMode: z.enum(CallbackModeDB).optional(),
  originalToolCallId: z.string().optional(),
  isDeferred: z.boolean().optional(),
  isPartial: z.boolean().optional(),
  isInputStreaming: z.boolean().optional(),
  argsText: z.string().optional(),
  remoteInstanceId: z.string().optional(),
  pendingCallId: z.string().optional(),
  pendingCallInline: z.boolean().optional(),
  pendingCallDeadlineAt: tolerant(z.number().int().positive()),
});

/** For reads that hand out a stored row without parsing all of it. */
export function readStoredToolCall(toolCall: ToolCall): ToolCall {
  if (toolCall.error === undefined) {
    return toolCall;
  }
  const error = toolErrorSchema.safeParse(toolCall.error).data;
  return error === toolCall.error ? toolCall : { ...toolCall, error };
}

const attachmentSchema = z.object({
  id: z.string(),
  url: z.string(),
  filename: z.string(),
  mimeType: z.string(),
  size: z.number(),
  audioMode: tolerant(audioAttachmentModeSchema),
  data: z.string().optional(),
  unavailable: tolerant(z.boolean()),
});

const generatedMediaSchema = z.object({
  type: z.enum(["image", "video", "audio"]),
  url: z.string().optional(),
  prompt: z.string(),
  modelId: z.string(),
  width: z.number().optional(),
  height: z.number().optional(),
  durationSeconds: z.number().optional(),
  mimeType: z.string().optional(),
  creditCost: z.number().optional(),
  status: z.enum(["pending", "complete", "failed"]).optional(),
});

const messageVariantSchema: z.ZodType<MessageVariant> = z.object({
  modality: modalitySchema,
  content: z.string(),
  modelId: legacyToleratedId<MessageVariant["modelId"]>(),
  creditCost: z.number().optional(),
  createdAt: z.string(),
  bridgeType: bridgeTypeSchema.optional(),
  attachmentId: z.string().optional(),
});

const pipelineStepSchema = z.object({
  type: z.enum(["stt", "tts", "vision", "translation", "routing", "gap-fill"]),
  modelId: legacyToleratedId<ChatModelId>(),
  creditCost: z.number().optional(),
  durationMs: z.number().optional(),
});

const queuedSettingsSchema = z.object({
  model: legacyToleratedId<ChatModelId>(),
  skill: z.string(),
  rootFolderId: legacyToleratedId<DefaultFolderId>(),
  subFolderId: z.string().nullable(),
  voiceMode: z.object({
    enabled: z.boolean(),
    language: tolerant(ttsLanguageSchema),
  }),
  // Full favorite snapshot; validated structurally by the ai-stream request
  // schema when it's actually used — here a shape guard suffices.
  favoriteConfig: z
    .custom<FavoriteConfig>((v) => typeof v === "object" && v !== null)
    .nullable(),
  timezone: z.string(),
  recording: tolerant(
    z.object({
      id: z.string(),
      filename: z.string(),
      mimeType: z.string(),
      size: z.number(),
      language: z.string().optional(),
    }),
  ),
});

export const messageMetadataSchema: z.ZodType<MessageMetadata> = z.object({
  // Token and generation info
  generationTime: tolerant(z.number()),
  promptTokens: tolerant(z.number()),
  completionTokens: tolerant(z.number()),
  totalTokens: tolerant(z.number()),
  cachedInputTokens: tolerant(z.number()),
  cacheWriteTokens: tolerant(z.number()),
  timeToFirstToken: tolerant(z.number()),
  turnTiming: tolerant(turnTimingSchema),
  turnMeter: tolerant(
    z.object({
      turnCreditsUsed: z.number(),
      turnCreditsCharged: z.number(),
      turnCreditLimit: z.number().nullable(),
      includesEarlierTurns: tolerant(z.literal(true)),
    }),
  ),
  creditCost: tolerant(z.number()),
  usageChannel: tolerant(z.enum(CreditUsageChannel)),
  isRunOrder: tolerant(z.boolean()),
  memoryDisabled: tolerant(z.boolean()),
  usageMeter: tolerant(usageMeterMetadataSchema),
  stepCreditCost: tolerant(z.number()),
  finishReason: tolerant(z.string()),
  streamingTime: tolerant(z.number()),
  streamError: tolerant(
    z.object({
      key: z.string(),
      status: z.number(),
      allowance: tolerant(allowanceRefusalSchema),
      reportedSetupRequestId: tolerant(
        z.string().regex(/^[A-Za-z0-9_-]{8,64}$/),
      ),
      runId: tolerant(z.uuid()),
      cause: tolerant(z.string().max(120)),
      refusal: tolerant(providerFailureDetailSchema),
    }),
  ),
  clientStreamFailure: tolerant(
    z.object({
      key: z.string(),
      status: z.number(),
      requestId: tolerant(z.string().regex(/^[A-Za-z0-9_-]{8,64}$/)),
      expected: tolerant(z.boolean()),
      reportedByTransport: tolerant(z.boolean()),
    }),
  ),
  turnStepLimit: tolerant(z.number().int().positive()),
  turnCreditLimit: tolerant(
    z.object({ limit: z.number().positive(), used: z.number().nonnegative() }),
  ),

  // Streaming / reasoning flags
  isReasoning: tolerant(z.boolean()),
  isStreaming: tolerant(z.boolean()),
  isOptimistic: tolerant(z.boolean()),
  isLocalOnly: tolerant(z.boolean()),
  isTranscribing: tolerant(z.boolean()),
  isUploadingAttachments: tolerant(z.boolean()),

  // Provider-issued reasoning replay data (e.g. Anthropic extended-thinking
  // signature / redacted-thinking payload). Required alongside the <think>
  // text to re-send a valid reasoning block as history on the next turn -
  // without it, the provider rejects or silently discards replayed reasoning.
  reasoningSignature: tolerant(z.string()),
  reasoningRedactedData: tolerant(z.string()),

  // Tool call
  toolCall: tolerant(toolCallSchema),

  // Compacting
  isCompacting: tolerant(z.boolean()),
  compactingFailed: tolerant(z.boolean()),
  compactedMessageCount: tolerant(z.number()),
  compactedTokenCount: tolerant(z.number()),
  compactedTimeRange: tolerant(
    z.object({ start: z.string(), end: z.string() }),
  ),
  originalMessageIds: tolerant(z.array(z.string())),
  /** Messages a mid-stream summary did not cover (chat/threads/[threadId]/messages/live-history.ts). */
  keptMessageIds: tolerant(z.array(z.string())),
  containsMediaReferences: tolerant(z.boolean()),
  /** Stored files of the summarized messages: the model keeps their paths. */
  compactedAttachments: tolerant(z.array(attachmentSchema)),
  /** Messages of the user the model keeps word for word: ids, never text. */
  compactedUserMessageIds: tolerant(z.array(z.string())),

  // Attachments
  attachments: tolerant(z.array(attachmentSchema)),
  removedAttachments: tolerant(z.array(removedAttachmentSchema)),

  // Chunk boundaries
  hasOlderHistory: tolerant(z.boolean()),
  hasNewerHistory: tolerant(z.boolean()),
  newerAnchorId: tolerant(z.string().nullable()),

  // Voting
  voterIds: tolerant(z.array(z.string())),
  voteDetails: tolerant(
    z.array(
      z.object({
        userId: z.string(),
        vote: z.enum(["up", "down"]),
        timestamp: z.number(),
      }),
    ),
  ),

  // Generated media
  generatedMedia: tolerant(generatedMediaSchema),

  // Modality provenance & pipeline
  inputModality: tolerant(modalitySchema),
  outputModality: tolerant(modalitySchema),
  pipelineSteps: tolerant(z.array(pipelineStepSchema)),
  variants: tolerant(z.array(messageVariantSchema)),
  gapFillStatus: tolerant(
    z
      .object({ bridgeType: bridgeTypeSchema, modality: modalitySchema })
      .nullable(),
  ),

  // Queue
  isQueued: tolerant(z.boolean()),
  queueDelivery: tolerant(z.enum(QUEUE_DELIVERIES)),
  queuedSettings: tolerant(queuedSettingsSchema),
  startingRunId: tolerant(z.string()),
  startAttempts: tolerant(z.number()),
});

/**
 * Coerce AI SDK multi-part content (arrays / plain objects sent by incognito
 * tool messages) to a JSON string; plain strings and null pass through.
 */
const messageContentSchema = z
  .union([
    z.string(),
    z.array(WidgetDataSchema),
    z.record(z.string(), WidgetDataSchema),
    z.null(),
  ])
  .transform((v) =>
    typeof v === "string" || v === null ? v : JSON.stringify(v),
  );

/**
 * One client-supplied (incognito) chat message, parsed into a full
 * `ChatMessage`. Core identity fields (id, threadId, role) must be valid —
 * anything else is tolerated: bad optional fields fall back to null/defaults,
 * garbage metadata becomes `{}`.
 */
export const chatMessageTolerantSchema = z
  .object({
    id: z.string(),
    threadId: z.string(),
    role: z.enum(ChatMessageRole),
    content: messageContentSchema.nullish().catch(null),
    parentId: z.string().nullish().catch(null),
    sequenceId: z.string().nullish().catch(null),
    authorId: z.string().nullish().catch(null),
    authorName: z.string().nullish().catch(null),
    isAI: z.boolean().catch(false),
    model: legacyToleratedId<ChatModelId>().nullish().catch(null),
    skill: z.string().nullish().catch(null),
    errorType: z.string().nullish().catch(null),
    errorMessage: z
      .union([z.string(), WidgetDataSchema])
      .transform((v) => (typeof v === "string" ? v : JSON.stringify(v)))
      .nullish()
      .catch(null),
    errorCode: z.string().nullish().catch(null),
    metadata: messageMetadataSchema.catch({}),
    upvotes: z.number().nullish().catch(null),
    downvotes: z.number().nullish().catch(null),
    createdAt: dateSchema.nullish().catch(null),
    updatedAt: dateSchema.nullish().catch(null),
  })
  .transform((m): ChatMessage => ({
    id: m.id,
    threadId: m.threadId,
    role: m.role,
    content: m.content ?? null,
    parentId: m.parentId ?? null,
    sequenceId: m.sequenceId ?? null,
    authorId: m.authorId ?? null,
    authorName: m.authorName ?? null,
    isAI: m.isAI,
    model: m.model ?? null,
    skill: m.skill ?? null,
    errorType: m.errorType ?? null,
    errorMessage: m.errorMessage ?? null,
    errorCode: m.errorCode ?? null,
    metadata: m.metadata,
    upvotes: m.upvotes ?? 0,
    downvotes: m.downvotes ?? 0,
    createdAt: m.createdAt ?? new Date(),
    updatedAt: m.updatedAt ?? new Date(),
  }));

/**
 * Tolerant message-history parse: every item that matches the core message
 * shape parses into a typed `ChatMessage`; legacy/unknown shapes are skipped.
 * Never throws.
 */
export function parseMessageHistory(
  items: readonly ChatMessage[] | null | undefined,
): ChatMessage[] {
  if (!items) {
    return [];
  }
  return items.flatMap((item) => {
    const parsed = chatMessageTolerantSchema.safeParse(item);
    return parsed.success ? [parsed.data] : [];
  });
}

/**
 * Request-schema form of the tolerant history parse. The array item is an
 * input-side placeholder only — parseMessageHistory revalidates every item
 * and skips the ones that don't parse.
 */
export const messageHistoryTolerantSchema = z
  .array(z.custom<ChatMessage>(() => true))
  .optional()
  .nullable()
  .transform((items): ChatMessage[] => parseMessageHistory(items));
