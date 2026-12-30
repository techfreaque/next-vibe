/**
 * Throttle engine - the throttled DB write mechanism behind MessageDbWriter.
 *
 * Owns the `pending` map and the low-level DB content writes. Content updates
 * within THROTTLE_MS are coalesced so rapid deltas don't hammer the DB, and a
 * running answer is written at least once per THROTTLE_MS: a page that reads
 * the thread mid-answer (reload, wake after a long sleep) gets its text from
 * the row. flush() / flushAll() cancel the timer and write immediately -
 * always called before stream ends or on error.
 */

import "server-only";

import { and, eq, type SQL, sql } from "drizzle-orm";
import { postgresSafeText } from "next-vibe/core/utils/json";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  databaseFailureDiagnostics,
  databaseFailureName,
} from "next-vibe/database/error-diagnostics";
import { repeatDatabaseCall } from "next-vibe/database/repeat-call";

import { currentCreditUsageChannel } from "@/credits/usage-channel-context";

import { chatMessages, type MessageMetadata } from "../../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../../chat/enum";
import type { AnswerRun } from "../../run-state/turn-record";
import { writesAnswerRow } from "../../run-state/turn-record";
import { type PendingWrite, THROTTLE_MS, type WriterDeps } from "./shared";
import { buildSseMessageRow } from "./sse-row";

interface StepReceipt {
  stepCreditCost: number;
  answerRun: AnswerRun;
}

export class ThrottleEngine {
  private readonly pending = new Map<string, PendingWrite>();
  /** A later write of the same message takes its entry out again. */
  readonly unsaved = new Map<string, string>();
  /** Set when another server can go on with this turn (run-state/turn-record). */
  recordedRunId: string | null = null;
  /** Finished steps whose receipt is not saved yet, by step number. */
  private readonly receipts = new Map<
    number,
    { calledTools: boolean; saved: StepReceipt }
  >();
  /** The assistant row of each step the consumer has closed. */
  private readonly stepRows = new Map<number, string>();
  /** The step whose rows are being written. */
  private step = 0;
  receiptWrite: Promise<void> = Promise.resolve();
  /** The last row whose model step is finished. */
  lastReceiptMessageId: string | null = null;

  constructor(
    private readonly deps: WriterDeps,
    private readonly writeIntervalMs = THROTTLE_MS,
  ) {}

  /**
   * After each new message is committed to DB, advance any queued messages in
   * the thread so their parentId always points to the latest frontier message.
   *
   * This prevents queued messages from branching off a mid-stream point:
   * as tool calls, tool results, and assistant messages are added, every
   * queued message rolls forward with the chain.
   *
   * Fire-and-forget: never blocks the stream. SSE is emitted per queued
   * message so the client updates position live without a page refresh.
   */
  advanceQueuedMessages(threadId: string, newParentId: string): void {
    if (this.deps.isIncognito) {
      return;
    }
    void (async (): Promise<void> => {
      try {
        const now = new Date();
        // Never move a queued message under its own descendant: when the user
        // replies UNDER a still-queued message, the new stream's frontier
        // descends from it, and re-parenting it there closes a parentId cycle
        // (prod 2026-11-25: the cyclic thread pinned the renderer at 100% CPU).
        // Exclude newParentId and every ancestor of it (cycle-safe walk).
        // Never move a queued message the user already replied under either:
        // the move carried the whole reply subtree onto this stream's branch
        // (prod 2026-12-06, thread 1ef47656: a later chat turned up under
        // an old branch). Such a message is released by the queue processor.
        const queued = await db
          .update(chatMessages)
          .set({ parentId: newParentId, updatedAt: now })
          .where(
            sql`${chatMessages.threadId} = ${threadId}
              AND ${chatMessages.role} = 'user'
              AND ${chatMessages.metadata}->>'isQueued' = 'true'
              AND NOT EXISTS (
                SELECT 1 FROM chat_messages reply
                WHERE reply.parent_id = ${chatMessages.id}
              )
              AND ${chatMessages.id} NOT IN (
                WITH RECURSIVE frontier_ancestors AS (
                  SELECT id, parent_id, ARRAY[id] AS visited, 0 AS depth
                  FROM chat_messages
                  WHERE id = ${newParentId}
                  UNION ALL
                  SELECT m.id, m.parent_id, fa.visited || m.id, fa.depth + 1
                  FROM chat_messages m
                  INNER JOIN frontier_ancestors fa ON m.id = fa.parent_id
                  WHERE m.id != ALL(fa.visited) AND fa.depth < 10000
                )
                SELECT id FROM frontier_ancestors
              )`,
          )
          .returning({
            id: chatMessages.id,
            content: chatMessages.content,
            authorId: chatMessages.authorId,
            authorName: chatMessages.authorName,
            createdAt: chatMessages.createdAt,
            metadata: chatMessages.metadata,
          });
        if (queued.length === 0) {
          return;
        }
        // Emit SSE for each queued message so the client tracks live
        for (const q of queued) {
          this.deps.wsEmit("message-created", {
            urlPathParams: { threadId },
            responseData: {
              streamingState: ThreadStreamingState.STREAMING,
              messages: [
                buildSseMessageRow({
                  ...q,
                  threadId,
                  role: ChatMessageRole.USER,
                  parentId: newParentId,
                  metadata: q.metadata ?? { isQueued: true },
                  updatedAt: now,
                }),
              ],
            },
          });
        }
      } catch (err) {
        this.deps.logger.warn(
          "[MessageDbWriter] Failed to advance queued messages",
          {
            threadId,
            newParentId,
            error: err instanceof Error ? err.message : String(err),
          },
        );
      }
    })();
  }

  /**
   * A model step is finished and costs this much. The SDK reports it before or
   * after the consumer wrote the step's rows, so both count the steps.
   */
  async noteStepReceipt(
    step: number,
    params: {
      credits: number;
      calledTools: boolean;
      apiProvider: AnswerRun["apiProvider"];
    },
  ): Promise<void> {
    const runId = this.recordedRunId;
    if (!runId || this.deps.isIncognito) {
      return;
    }
    this.receipts.set(step, {
      calledTools: params.calledTools,
      saved: {
        stepCreditCost: params.credits,
        answerRun: { runId, apiProvider: params.apiProvider },
      },
    });
    const messageId = this.stepRows.get(step);
    if (messageId) {
      await this.saveReceipt(step, messageId);
    }
  }

  /** Every row of the current step is written; the next one begins. */
  async closeStep(messageId: string | null): Promise<void> {
    const step = this.step++;
    if (messageId && this.recordedRunId) {
      this.stepRows.set(step, messageId);
      await this.saveReceipt(step, messageId);
    }
  }

  /**
   * The receipt of a step without tool calls goes out with its whole text, in
   * one write. A step with tools is finished once their rows are there.
   */
  private takeReceipt(messageId: string): StepReceipt | undefined {
    const receipt = this.receipts.get(this.step);
    if (!receipt || receipt.calledTools) {
      return undefined;
    }
    this.receipts.delete(this.step);
    this.lastReceiptMessageId = messageId;
    return receipt.saved;
  }

  private saveReceipt(step: number, messageId: string): Promise<void> {
    const receipt = this.receipts.get(step);
    if (receipt) {
      this.receipts.delete(step);
      this.lastReceiptMessageId = messageId;
      this.receiptWrite = this.writeReceipt(messageId, receipt.saved);
    }
    return this.receiptWrite;
  }

  private async writeReceipt(
    messageId: string,
    receipt: StepReceipt,
  ): Promise<void> {
    try {
      await repeatDatabaseCall(
        "step receipt",
        () =>
          db
            .update(chatMessages)
            .set({
              metadata: sql`coalesce(${chatMessages.metadata}, '{}'::jsonb) || ${JSON.stringify(receipt)}::jsonb`,
            })
            .where(this.ownRow(messageId)),
        this.deps.logger,
        { messageId },
      );
    } catch (err) {
      this.deps.logger.error("[MessageDbWriter] Failed to save step receipt", {
        messageId,
        error: parseError(err).message,
      });
    }
  }

  private ownRow(messageId: string): SQL | undefined {
    return and(
      eq(chatMessages.id, messageId),
      this.recordedRunId ? writesAnswerRow(this.recordedRunId) : undefined,
    );
  }

  noteUnsaved(messageId: string, reason: string): void {
    this.unsaved.set(messageId, reason);
  }

  noteSaved(messageId: string): void {
    this.unsaved.delete(messageId);
  }

  private noteFailedWrite(what: string, messageId: string, err: Error): void {
    this.noteUnsaved(messageId, databaseFailureName(err));
    this.deps.logger.error(what, {
      messageId,
      error: err.message,
      ...databaseFailureDiagnostics(err),
    });
  }

  /** Schedule a throttled DB write. */
  scheduleUpdate(messageId: string, content: string): void {
    if (this.deps.isIncognito) {
      return;
    }

    const state = this.pending.get(messageId) ?? {
      messageId,
      content,
      timer: null,
      inflightPromise: null,
    };
    state.content = content;
    this.pending.set(messageId, state);
    // A running timer keeps its time. Restarting it with every delta (until
    // 2026-12-27) wrote nothing while a model streamed without a 300 ms pause:
    // a page that read the thread mid-answer showed text with a hole.
    if (state.timer !== null) {
      return;
    }
    state.timer = setTimeout(() => {
      state.timer = null;
      const previous = state.inflightPromise ?? Promise.resolve();
      state.inflightPromise = previous.then(() =>
        // Untrimmed: content-delta offsets count from this text's start.
        this.writeContent(messageId, state.content || null),
      );
    }, this.writeIntervalMs);
  }

  /** Cancel timer and write immediately. Removes from pending map. */
  async flush(messageId: string): Promise<void> {
    if (this.deps.isIncognito) {
      return;
    }
    const state = this.pending.get(messageId);
    if (!state) {
      return;
    }
    if (state.timer !== null) {
      clearTimeout(state.timer);
      state.timer = null;
    }
    if (state.inflightPromise) {
      await state.inflightPromise;
    }
    await this.writeNow(messageId, state.content);
    this.pending.delete(messageId);
  }

  /** Flush all pending messages. Call at stream end. */
  async flushAll(): Promise<void> {
    if (this.deps.isIncognito) {
      return;
    }
    await Promise.all([...this.pending.keys()].map((id) => this.flush(id)));
    await this.receiptWrite;
  }

  /**
   * Flush all pending writes then write final content (for tool-call boundaries).
   * Does NOT emit any SSE events.
   */
  async flushContent(messageId: string, content: string): Promise<void> {
    if (this.deps.isIncognito) {
      return;
    }
    await this.flush(messageId);
    await this.writeNow(messageId, content);
  }

  /** Direct DB write without throttling. */
  async writeNow(messageId: string, content: string): Promise<void> {
    if (this.deps.isIncognito) {
      return;
    }
    await this.writeContent(messageId, content.trim() || null);
  }

  private async writeContent(
    messageId: string,
    content: string | null,
  ): Promise<void> {
    try {
      const saved = await repeatDatabaseCall(
        "message content",
        () =>
          db
            .update(chatMessages)
            .set({
              content: content && postgresSafeText(content),
              updatedAt: new Date(),
            })
            .where(this.ownRow(messageId))
            .returning({ id: chatMessages.id }),
        this.deps.logger,
        { messageId },
      );
      if (saved.length > 0) {
        this.noteSaved(messageId);
      }
    } catch (err) {
      this.noteFailedWrite(
        "[MessageDbWriter] Failed to update message content",
        messageId,
        parseError(err),
      );
    }
  }

  /** Build a partial MessageMetadata object from token fields, omitting nulls/zeros. */
  private static buildTokenMetadata(tokens: {
    promptTokens: number | null;
    completionTokens: number | null;
    finishReason: string | null;
    cachedInputTokens?: number | null;
    cacheWriteTokens?: number | null;
    timeToFirstToken?: number | null;
    streamingTime?: number | null;
    turnTiming?: MessageMetadata["turnTiming"];
    turnMeter?: MessageMetadata["turnMeter"];
    creditCost?: number | null;
    reasoningSignature?: string;
    reasoningRedactedData?: string;
  }): Partial<MessageMetadata> {
    const meta: Partial<MessageMetadata> = {};
    if (tokens.promptTokens !== null) {
      meta.promptTokens = tokens.promptTokens;
    }
    if (tokens.completionTokens !== null) {
      meta.completionTokens = tokens.completionTokens;
    }
    if (tokens.finishReason) {
      meta.finishReason = tokens.finishReason;
    }
    if (
      tokens.cachedInputTokens !== null &&
      tokens.cachedInputTokens !== undefined
    ) {
      meta.cachedInputTokens = tokens.cachedInputTokens;
    }
    if (
      tokens.cacheWriteTokens !== null &&
      tokens.cacheWriteTokens !== undefined &&
      tokens.cacheWriteTokens > 0
    ) {
      meta.cacheWriteTokens = tokens.cacheWriteTokens;
    }
    if (
      tokens.timeToFirstToken !== null &&
      tokens.timeToFirstToken !== undefined
    ) {
      meta.timeToFirstToken = tokens.timeToFirstToken;
    }
    if (tokens.streamingTime !== null && tokens.streamingTime !== undefined) {
      meta.streamingTime = tokens.streamingTime;
    }
    if (tokens.creditCost !== null && tokens.creditCost !== undefined) {
      meta.creditCost = tokens.creditCost;
      meta.usageChannel = currentCreditUsageChannel()?.channel;
    }
    if (tokens.turnTiming) {
      meta.turnTiming = tokens.turnTiming;
    }
    if (tokens.turnMeter) {
      meta.turnMeter = tokens.turnMeter;
    }
    if (tokens.reasoningSignature) {
      meta.reasoningSignature = tokens.reasoningSignature;
    }
    if (tokens.reasoningRedactedData) {
      meta.reasoningRedactedData = tokens.reasoningRedactedData;
    }
    return meta;
  }

  /** Write token metadata only (no content update). Used when content was already flushed. */
  async writeTokenMetadataOnly(
    messageId: string,
    tokens: {
      promptTokens: number | null;
      completionTokens: number | null;
      finishReason: string | null;
      cachedInputTokens?: number | null;
      cacheWriteTokens?: number | null;
      timeToFirstToken?: number | null;
      streamingTime?: number | null;
      turnTiming?: MessageMetadata["turnTiming"];
      turnMeter?: MessageMetadata["turnMeter"];
      creditCost?: number | null;
    },
  ): Promise<void> {
    if (this.deps.isIncognito) {
      return;
    }
    try {
      const tokenMetadata = ThrottleEngine.buildTokenMetadata(tokens);
      if (Object.keys(tokenMetadata).length === 0) {
        return;
      }

      await repeatDatabaseCall(
        "message tokens",
        () =>
          db
            .update(chatMessages)
            .set({
              metadata: sql`coalesce(${chatMessages.metadata}, '{}'::jsonb) || ${JSON.stringify(tokenMetadata)}::jsonb`,
              updatedAt: new Date(),
            })
            .where(this.ownRow(messageId)),
        this.deps.logger,
        { messageId },
      );
    } catch (err) {
      this.deps.logger.error(
        "[MessageDbWriter] Failed to write token metadata",
        {
          messageId,
          error: err instanceof Error ? err.message : String(err),
        },
      );
    }
  }

  /** Write final content and token metadata in a single DB update. */
  async writeContentAndTokens(
    messageId: string,
    content: string,
    tokens: {
      promptTokens: number | null;
      completionTokens: number | null;
      finishReason: string | null;
      cachedInputTokens?: number | null;
      cacheWriteTokens?: number | null;
      timeToFirstToken?: number | null;
      creditCost?: number | null;
      reasoningSignature?: string;
      reasoningRedactedData?: string;
    },
  ): Promise<void> {
    if (this.deps.isIncognito) {
      return;
    }
    try {
      const tokenMetadata = {
        ...ThrottleEngine.buildTokenMetadata(tokens),
        ...this.takeReceipt(messageId),
      };

      const saved = await repeatDatabaseCall(
        "final message content",
        () =>
          db
            .update(chatMessages)
            .set({
              content: postgresSafeText(content.trim()) || null,
              ...(Object.keys(tokenMetadata).length > 0 && {
                metadata: sql`coalesce(${chatMessages.metadata}, '{}'::jsonb) || ${JSON.stringify(tokenMetadata)}::jsonb`,
              }),
              updatedAt: new Date(),
            })
            .where(this.ownRow(messageId))
            .returning({ id: chatMessages.id }),
        this.deps.logger,
        { messageId },
      );
      if (saved.length > 0) {
        this.noteSaved(messageId);
      }
    } catch (err) {
      this.noteFailedWrite(
        "[MessageDbWriter] Failed to write content and token metadata",
        messageId,
        parseError(err),
      );
    }
  }
}
