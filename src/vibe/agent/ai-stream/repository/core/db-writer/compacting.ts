/**
 * Compacting writes - the compacting message lifecycle (created / delta /
 * failed / done) with SSE emits, DB persistence and credit deduction.
 */

import "server-only";

import { eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import type {
  UsageAttribution,
  UsageCacheTokens,
  UsageUpstreamCost,
} from "@/credits/db";
import { toLedgerCredits } from "@/credits/precision";
import { currentCreditUsageChannel } from "@/credits/usage-channel-context";

import { chatMessages, type MessageMetadata } from "../../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../../chat/enum";
import { MessagesRepository } from "../../../../chat/threads/[threadId]/messages/repository";
import type { ChatModelId } from "../../../models";
import {
  deductAndEmitCredits,
  type DeductAndEmitCreditsParams,
} from "./credits";
import type { DbWriterState } from "./shared";
import { buildSseMessageRow } from "./sse-row";

/**
 * Emit MESSAGE_CREATED SSE for a compacting message and insert to DB.
 */
export async function emitCompactingMessageCreated(
  w: DbWriterState,
  params: {
    messageId: string;
    threadId: string;
    parentId: string | null;
    sequenceId: string;
    model: ChatModelId;
    skill: string | null;
    userId: string | undefined;
    messagesToCompact: Array<{ createdAt: Date; id: string }>;
    createdAt: Date;
    containsMediaReferences: boolean;
    keptMessageIds?: string[];
    /** Summarized messages when messagesToCompact does not list them. */
    compactedMessageCount?: number;
  },
): Promise<void> {
  const {
    messageId,
    threadId,
    parentId,
    sequenceId,
    model,
    skill,
    messagesToCompact,
    createdAt,
    containsMediaReferences,
    keptMessageIds,
    compactedMessageCount = messagesToCompact.length,
  } = params;

  // SSE
  w.deps.wsEmit("message-created", {
    urlPathParams: { threadId },
    responseData: {
      streamingState: ThreadStreamingState.STREAMING,
      messages: [
        buildSseMessageRow({
          id: messageId,
          threadId,
          role: ChatMessageRole.ASSISTANT,
          isAI: true,
          content: "",
          parentId,
          sequenceId: sequenceId ?? null,
          model: model ?? null,
          skill: skill ?? null,
          metadata: {
            isCompacting: true,
            isStreaming: true,
            compactedMessageCount,
            ...(containsMediaReferences && { containsMediaReferences: true }),
            ...(keptMessageIds && { keptMessageIds }),
          },
          createdAt,
          updatedAt: createdAt,
        }),
      ],
    },
  });

  // DB
  if (!w.deps.isIncognito) {
    await db.insert(chatMessages).values({
      id: messageId,
      threadId,
      role: ChatMessageRole.ASSISTANT,
      content: null,
      parentId,
      sequenceId,
      authorId: params.userId ?? null,
      model,
      skill: skill ?? null,
      isAI: true,
      metadata: {
        isCompacting: true,
        compactedMessageCount,
        ...(messagesToCompact.length > 0 && {
          compactedTimeRange: {
            start: messagesToCompact[0]?.createdAt.toISOString() ?? "",
            end:
              messagesToCompact[
                messagesToCompact.length - 1
              ]?.createdAt.toISOString() ?? "",
          },
          originalMessageIds: messagesToCompact.map((m) => m.id),
        }),
        ...(containsMediaReferences && { containsMediaReferences: true }),
        ...(keptMessageIds && { keptMessageIds }),
      },
      createdAt,
    });
    // Roll any queued messages forward to this new frontier
    w.engine.advanceQueuedMessages(threadId, messageId);
  }
}

/**
 * Mark a compacting message as failed: emits SSE so live clients exit loading state,
 * and updates DB so the next session shows the failed state.
 * Sets metadata.compactingFailed = true and errorMessage so the UI can show a failed state,
 * and the next send can detect it and retry compacting as a sibling.
 */
export async function emitCompactingFailed(
  w: DbWriterState,
  params: {
    messageId: string;
    errorMessage: string;
  },
): Promise<void> {
  const { messageId, errorMessage } = params;

  // SSE: notify live clients immediately so the loading spinner clears
  w.deps.wsEmit("compacting-done", {
    urlPathParams: { threadId: w.lastThreadId ?? "" },
    responseData: {
      messages: [
        {
          id: messageId,
          content: "",
          metadata: {
            isCompacting: true,
            isStreaming: false,
            compactingFailed: true,
          },
        },
      ],
    },
  });

  if (w.deps.isIncognito) {
    return;
  }
  await db
    .update(chatMessages)
    .set({
      metadata: sql`metadata || ${JSON.stringify({ isCompacting: true, isStreaming: false, compactingFailed: true })}::jsonb`,
      errorMessage,
    })
    .where(eq(chatMessages.id, messageId));
}

/**
 * Emit COMPACTING_DELTA SSE event.
 */
export function emitCompactingDelta(
  w: DbWriterState,
  messageId: string,
  delta: string,
): void {
  w.deps.wsEmit("compacting-delta", {
    urlPathParams: { threadId: w.lastThreadId ?? "" },
    responseData: {
      messages: [
        { id: messageId, content: delta, metadata: { isStreaming: true } },
      ],
    },
  });
}

/** A finished summary: what emitCompactingDone writes, emits and bills. */
export interface CompactingDoneParams {
  messageId: string;
  threadId: string;
  content: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  uncachedInputTokens: number;
  tokenUsage?: UsageCacheTokens;
  model: ChatModelId;
  apiProvider?: UsageAttribution["apiProvider"];
  messagesToCompact: Array<{ createdAt: Date; id: string }>;
  user: JwtPayloadType;
  creditCost: number;
  /** Wallet settlement already attempted when the wire stream finished. */
  settledCreditCost?: number | null;
  /** The prepared summary's charges, billed when this turn uses the summary. */
  deferredCharges?: readonly DeductAndEmitCreditsParams[];
  /** The summary's own credit hold, deleted inside its debit. */
  settlesHoldIds?: readonly string[];
  /** Stored files of the summarized messages (media-recovery.ts). */
  compactedAttachments?: Array<{
    id: string;
    url: string;
    filename: string;
    mimeType: string;
    size: number;
  }>;
  /** The user's own words of the summarized part (user-words.ts). */
  compactedUserMessages?: MessageMetadata["compactedUserMessages"];
  /** Real upstream cost behind creditCost (actual-cost models). */
  upstreamCost?: UsageUpstreamCost;
  /** Provider request/generation ID(s) for matching provider dashboard charges. */
  providerJob?: {
    providerJobId?: string;
    providerJobIds?: string[];
  };
}

/**
 * The debit of a finished summary. One definition for the live summary and a
 * background summary billed when a turn uses it (background-summary.ts).
 */
export function compactingDoneCharge(
  params: CompactingDoneParams,
): DeductAndEmitCreditsParams {
  return {
    user: params.user,
    amount: params.creditCost,
    feature: `compacting-${params.model}`,
    type: "model",
    model: params.model,
    apiProvider: params.apiProvider,
    tokenUsage: params.tokenUsage,
    upstreamCost: params.upstreamCost,
    providerJob: params.providerJob,
    settlesHoldIds: params.settlesHoldIds,
    meterChargeKey: `compacting:${params.messageId}`,
    meterMessageId: params.messageId,
    meterTokens: {
      inputTokens: params.inputTokens,
      outputTokens: params.outputTokens,
      cachedInputTokens: params.tokenUsage?.cachedInputTokens ?? 0,
      cacheWriteTokens: params.tokenUsage?.cacheWriteTokens ?? 0,
    },
  };
}

/**
 * Finalize compacting: update DB, emit TOKENS_UPDATED, deduct + emit credits, emit COMPACTING_DONE.
 */
export async function emitCompactingDone(
  w: DbWriterState,
  params: CompactingDoneParams,
): Promise<void> {
  const {
    messageId,
    content,
    inputTokens,
    outputTokens,
    totalTokens,
    messagesToCompact,
  } = params;

  if (!w.deps.isIncognito) {
    await MessagesRepository.updateMessageContent({
      messageId,
      content,
      logger: w.deps.logger,
    });
  }

  const pendingCharges =
    params.deferredCharges ??
    (params.settledCreditCost === undefined
      ? [compactingDoneCharge(params)]
      : []);
  let credits = params.deferredCharges ? 0 : (params.settledCreditCost ?? 0);
  let settled =
    Boolean(params.deferredCharges) || params.settledCreditCost !== null;
  for (const charge of pendingCharges) {
    const deducted = await deductAndEmitCredits(w, {
      ...charge,
      user: params.user,
    });
    if (deducted === null) {
      settled = false;
    } else {
      credits += deducted;
    }
  }
  const creditCost = settled ? toLedgerCredits(credits) : undefined;
  const usageChannel = currentCreditUsageChannel()?.channel;
  const usageMetadata = {
    promptTokens: inputTokens,
    completionTokens: outputTokens,
    ...(creditCost !== undefined && { creditCost }),
    ...(usageChannel !== undefined && { usageChannel }),
  };

  if (!w.deps.isIncognito) {
    // The archive is owned by this message. Older references do not own
    // their files. The normal message deletion path purges owned attachments.
    const archive = params.compactedAttachments?.find(
      (file) => file.id === messageId,
    );
    await db
      .update(chatMessages)
      .set({
        metadata: sql`coalesce(${chatMessages.metadata}, '{}'::jsonb) || ${JSON.stringify(
          {
            isCompacting: true,
            isStreaming: false,
            ...params.tokenUsage,
            ...usageMetadata,
            ...(messagesToCompact.length > 0 && {
              compactedMessageCount: messagesToCompact.length,
              compactedTimeRange: {
                start: messagesToCompact[0]?.createdAt.toISOString() ?? "",
                end:
                  messagesToCompact[
                    messagesToCompact.length - 1
                  ]?.createdAt.toISOString() ?? "",
              },
              originalMessageIds: messagesToCompact.map((m) => m.id),
            }),
            ...(params.compactedAttachments?.length && {
              compactedAttachments: params.compactedAttachments,
            }),
            ...(params.compactedUserMessages?.length && {
              compactedUserMessages: params.compactedUserMessages,
            }),
            ...(archive && { attachments: [archive] }),
          },
        )}::jsonb`,
      })
      .where(eq(chatMessages.id, messageId));
  }

  // SSE: TOKENS_UPDATED
  w.deps.wsEmit("tokens-updated", {
    urlPathParams: { threadId: params.threadId },
    responseData: {
      messages: [
        {
          id: messageId,
          metadata: {
            ...usageMetadata,
            totalTokens,
            cachedInputTokens: params.tokenUsage?.cachedInputTokens ?? 0,
            cacheWriteTokens: params.tokenUsage?.cacheWriteTokens,
            timeToFirstToken: undefined,
            finishReason: "stop",
          },
        },
      ],
    },
  });

  // SSE: COMPACTING_DONE
  w.deps.wsEmit("compacting-done", {
    urlPathParams: { threadId: params.threadId },
    responseData: {
      messages: [
        {
          id: messageId,
          content,
          metadata: {
            isCompacting: true,
            ...(messagesToCompact.length > 0 && {
              compactedMessageCount: messagesToCompact.length,
            }),
            ...(params.compactedAttachments?.length && {
              compactedAttachments: params.compactedAttachments,
            }),
            ...(params.compactedUserMessages?.length && {
              compactedUserMessages: params.compactedUserMessages,
            }),
            isStreaming: false,
          },
        },
      ],
    },
  });
}
