/**
 * The answer text of a turn as it streams in: text and reasoning parts become
 * one assistant message, shown live and saved. A step whose provider attempt is
 * replaced goes back to where it started.
 */

import "server-only";

import { encodeReasoningDelta } from "../../../chat/threads/[threadId]/messages/reasoning-content";
import type { InlineThinkEvent } from "../context/inline-think-splitter";
import { advanceChainTip } from "./chain-tip";
import { joinToPrefix } from "./resume-answer";
import type {
  AssistantPrepResult,
  StreamLoopParams,
  StreamLoopState,
} from "./state";

const THINK_OPEN = "<think>";
const THINK_CLOSE = "</think>";
/** The reader sees an estimated token count about every so many characters. */
const TOKEN_ESTIMATE_EVERY_CHARS = 200;

/** Provider-namespaced reasoning replay data carried on a reasoning-delta
 *  part's providerMetadata. Anthropic streams its signature/redacted-thinking
 *  payload as its own empty-text reasoning-delta (not on reasoning-end). */
export interface ReasoningProviderMetadata {
  readonly anthropic?: {
    readonly signature?: string;
    readonly redactedData?: string;
  };
}

export class AnswerText {
  /** The message at the current step's start, for an attempt that is replaced. */
  private stepStart: {
    content: string;
    messageId: string | null;
    resumedPrefix: string | null;
  } = { content: "", messageId: null, resumedPrefix: null };
  /** The provider's text part started this step (its reasoning is closed). */
  private stepSawText = false;

  private readonly p: StreamLoopParams;

  constructor(private readonly loop: StreamLoopState) {
    this.p = loop.p;
  }

  startStep(): void {
    const { ctx } = this.p;
    this.stepStart = {
      content: ctx.currentAssistantContent,
      messageId: ctx.currentAssistantMessageId,
      resumedPrefix: ctx.resumedPrefix,
    };
    this.stepSawText = false;
  }

  providerTextStarted(): void {
    this.stepSawText = true;
  }

  /** Answer text of the provider. Inline <think>…</think> becomes reasoning, for any model. */
  async push(text: string): Promise<void> {
    await this.apply(this.p.ctx.inlineThink.push(text));
  }

  /** A text block ended: release a held-back partial "<think" as content. */
  async endBlock(): Promise<void> {
    await this.apply(this.p.ctx.inlineThink.flushBuffer());
  }

  /** The text run ended: also close an inline block the model never closed. */
  async endRun(): Promise<void> {
    await this.apply(this.p.ctx.inlineThink.flush());
  }

  private async apply(events: InlineThinkEvent[]): Promise<void> {
    for (const event of events) {
      if (event.type === "text") {
        await this.text(event.text);
      } else if (event.type === "reasoning-start") {
        await this.reasoningStart();
      } else if (event.type === "reasoning-delta") {
        this.reasoningDelta(event.text);
      } else {
        this.reasoningEnd();
      }
    }
  }

  private async text(delta: string): Promise<void> {
    const { ctx, timing, ttsHandler } = this.p;
    if (delta) {
      if (delta.trim().length > 0) {
        ctx.turnHasAnswerText = true;
        ctx.stepHasAnswerText = true;
      }
      if (ctx.currentAssistantMessageId) {
        this.append(ctx.currentAssistantMessageId, delta);
        ctx.lastAssistantMessageId = ctx.currentAssistantMessageId;
        ctx.streamStartTime ??= Date.now();
        timing?.emittedText();
      } else {
        const messageId = await this.createMessage(delta, () => {
          ctx.streamStartTime ??= Date.now();
          timing?.emittedText();
        });
        ttsHandler?.setMessageId(messageId);
        ctx.lastEstimatedTokenEmitLength = 0;
      }
      if (delta.trim().length > 0) {
        ctx.answerContent = ctx.currentAssistantContent;
      }
      ttsHandler?.addDelta(delta);
    }
    this.estimateTokens();
  }

  /** Live only, never saved: the step's end brings the real count. */
  private estimateTokens(): void {
    const { ctx } = this.p;
    const length = ctx.currentAssistantContent.length;
    if (
      ctx.currentAssistantMessageId &&
      length - ctx.lastEstimatedTokenEmitLength >= TOKEN_ESTIMATE_EVERY_CHARS
    ) {
      ctx.lastEstimatedTokenEmitLength = length;
      ctx.dbWriter.emitEstimatedTokens(
        ctx.currentAssistantMessageId,
        length,
        ctx.estimatedInputTokens || undefined,
      );
    }
  }

  /** Open a reasoning block (provider reasoning-start or inline <think>). */
  async reasoningStart(): Promise<void> {
    const { ctx, ttsHandler } = this.p;
    if (ctx.isInReasoningBlock) {
      // Already open (e.g. inline <think> inside provider reasoning): one block.
      return;
    }
    if (this.goesOnInText()) {
      return;
    }
    ctx.isInReasoningBlock = true;
    // A message can carry several reasoning blocks, each with its replay data.
    ctx.currentReasoningSignature = null;
    ctx.currentReasoningRedactedData = null;
    if (ctx.currentAssistantMessageId) {
      this.append(ctx.currentAssistantMessageId, THINK_OPEN);
      ctx.lastAssistantMessageId = ctx.currentAssistantMessageId;
    } else {
      const messageId = await this.createMessage(THINK_OPEN);
      // Speech skips reasoning, but without the id it drops the text after it.
      ttsHandler?.setMessageId(messageId);
    }
  }

  reasoningDelta(
    text: string,
    providerMetadata?: ReasoningProviderMetadata,
  ): void {
    const { ctx } = this.p;
    if (this.goesOnInText()) {
      return;
    }
    if (providerMetadata?.anthropic?.signature) {
      ctx.currentReasoningSignature = providerMetadata.anthropic.signature;
    }
    if (providerMetadata?.anthropic?.redactedData) {
      ctx.currentReasoningRedactedData =
        providerMetadata.anthropic.redactedData;
    }
    if (text && ctx.currentAssistantMessageId) {
      this.append(ctx.currentAssistantMessageId, encodeReasoningDelta(text));
    }
  }

  /** Close the open reasoning block, if any. */
  reasoningEnd(): void {
    const { ctx } = this.p;
    if (!ctx.isInReasoningBlock) {
      return;
    }
    if (ctx.currentAssistantMessageId) {
      this.append(ctx.currentAssistantMessageId, THINK_CLOSE);
    }
    ctx.isInReasoningBlock = false;
  }

  /** A taken-over text goes on: a new thinking block must not split it. */
  private goesOnInText(): boolean {
    return Boolean(this.p.ctx.resumedPrefix);
  }

  /** Show the text live and save it with the next throttled write. */
  private append(messageId: string, delta: string): void {
    const { ctx } = this.p;
    if (ctx.resumedPrefix !== null) {
      ctx.currentAssistantContent = joinToPrefix(
        ctx.currentAssistantContent,
        delta,
      );
      ctx.resumedPrefix = null;
      ctx.dbWriter.emitContentReplaced(messageId, ctx.currentAssistantContent);
      return;
    }
    const content = ctx.currentAssistantContent + delta;
    ctx.dbWriter.emitDeltaAndSchedule(messageId, delta, content);
    ctx.currentAssistantContent = content;
  }

  /** The first part of an answer creates its message below the chain's tip. */
  private async createMessage(
    content: string,
    onEmitted?: () => void,
  ): Promise<string> {
    const { ctx, logger, model, skill, threadId, userId } = this.p;
    const messageId = ctx.getNextAssistantMessageId();
    logger.debug("[AI Stream] Creating ASSISTANT message", {
      messageId,
      parentId: ctx.currentParentId,
      reasoning: content === THINK_OPEN,
    });
    await ctx.dbWriter.emitMessageCreated({
      messageId,
      threadId,
      content,
      onEmitted,
      parentId: ctx.currentParentId,
      userId,
      model,
      skill,
      sequenceId: ctx.sequenceId,
    });
    ctx.currentAssistantMessageId = messageId;
    ctx.currentAssistantContent = content;
    ctx.lastAssistantMessageId = messageId;
    advanceChainTip(ctx, messageId);
    return messageId;
  }

  /**
   * A provider attempt failed after text was shown and the retry on another
   * host follows. Drop what the attempt added and show the step-start content
   * again; the retry's parts then stream in on top. Provider reasoning that was
   * still open stays open (the retry continues it without a new
   * reasoning-start); after text started the provider drops retry reasoning.
   * Returns the length of what stays, null when nothing was shown yet.
   */
  restoreStepStart(): number | null {
    const { ctx } = this.p;
    const messageId = ctx.currentAssistantMessageId;
    if (!messageId) {
      return null;
    }
    const base =
      this.stepStart.messageId === messageId ? this.stepStart.content : "";
    const providerReasoningOpen = ctx.isInReasoningBlock && !this.stepSawText;
    this.stepSawText = false;
    if (base === "") {
      ctx.stepHasAnswerText = false;
      if (ctx.tokenStepCount === 0) {
        ctx.turnHasAnswerText = false;
      }
    }
    ctx.currentAssistantContent = providerReasoningOpen
      ? `${base}${THINK_OPEN}`
      : base;
    ctx.isInReasoningBlock = providerReasoningOpen;
    ctx.lastEstimatedTokenEmitLength = 0;
    ctx.resumedPrefix =
      this.stepStart.messageId === messageId
        ? this.stepStart.resumedPrefix
        : null;
    ctx.dbWriter.emitContentReplaced(messageId, ctx.currentAssistantContent);
    return ctx.currentAssistantContent.length;
  }

  /**
   * Ensure an ASSISTANT message exists and finalize any open reasoning block.
   */
  async ensureMessage(
    initialParentId: string | null,
  ): Promise<AssistantPrepResult> {
    const { ctx, threadId, model, skill, userId, logger } = this.p;
    const {
      currentAssistantContent,
      isInReasoningBlock,
      sequenceId,
      dbWriter,
    } = ctx;

    let { currentAssistantMessageId } = ctx;
    let currentParentId = initialParentId;

    // Tool call event without preceding text/reasoning - create placeholder ASSISTANT message
    // CRITICAL: Must CREATE the message in DB so TOOL messages can reference it as parent_id
    if (!currentAssistantMessageId) {
      currentAssistantMessageId = ctx.getNextAssistantMessageId();
      currentParentId = currentAssistantMessageId;

      logger.debug(
        "[AI Stream] Creating placeholder ASSISTANT message for tool-call parent chain",
        {
          messageId: currentAssistantMessageId,
          reason: "Tool call without preceding text/reasoning",
          parentId: initialParentId,
        },
      );

      await dbWriter.emitPlaceholderAssistantMessage({
        messageId: currentAssistantMessageId,
        threadId,
        parentId: initialParentId,
        userId,
        model,
        skill,
        sequenceId,
      });
      // The placeholder is this step's assistant message: it becomes the tip,
      // so the tool row chains under it instead of beside it.
      advanceChainTip(ctx, currentAssistantMessageId);

      logger.debug("[AI Stream] Created placeholder ASSISTANT message", {
        messageId: currentAssistantMessageId,
        threadId,
      });
    }

    if (ctx.resumedPrefix !== null) {
      // The answer goes on with a tool call instead of text.
      ctx.resumedPrefix = null;
      dbWriter.emitContentReplaced(
        currentAssistantMessageId,
        currentAssistantContent,
      );
    }

    let newAssistantContent = currentAssistantContent;
    let newIsInReasoningBlock = isInReasoningBlock;

    // Finalize current ASSISTANT message before creating tool message
    if (currentAssistantMessageId) {
      // If reasoning block is still open, close it before tool call
      if (isInReasoningBlock) {
        newAssistantContent += THINK_CLOSE;
        dbWriter.emitClosingDelta(currentAssistantMessageId, THINK_CLOSE);
        newIsInReasoningBlock = false;

        logger.debug(
          "[AI Stream] ⏱️ Reasoning interrupted by tool call → </think>",
          {
            messageId: currentAssistantMessageId,
          },
        );
      }

      // Flush pending writes and write final ASSISTANT content before tool message
      if (newAssistantContent) {
        await dbWriter.flushContent(
          currentAssistantMessageId,
          newAssistantContent,
        );
      }

      logger.debug("Finalized ASSISTANT message before tool call", {
        messageId: currentAssistantMessageId,
        contentLength: newAssistantContent.length,
      });
    }

    return {
      currentAssistantMessageId,
      currentAssistantContent: newAssistantContent,
      isInReasoningBlock: newIsInReasoningBlock,
      currentParentId,
    };
  }

  /** The message is complete: what follows starts a new one. */
  async close(): Promise<void> {
    const { ctx } = this.p;
    if (ctx.currentAssistantMessageId && ctx.currentAssistantContent) {
      await this.loop.finalizeAssistant({
        currentAssistantMessageId: ctx.currentAssistantMessageId,
        currentAssistantContent: ctx.currentAssistantContent,
        isInReasoningBlock: ctx.isInReasoningBlock,
        finishReason: null,
        totalTokens: null,
        promptTokens: null,
        completionTokens: null,
      });
    }
    ctx.currentAssistantMessageId = null;
    ctx.currentAssistantContent = "";
    ctx.isInReasoningBlock = false;
  }
}
