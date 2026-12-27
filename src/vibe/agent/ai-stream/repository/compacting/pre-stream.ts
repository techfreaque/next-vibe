/**
 * Compacting Handler
 * Executes history compacting as a sub-stream operation
 */

import "server-only";

import {
  APICallError,
  type ModelMessage,
  RetryError,
  type streamText,
} from "ai";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";
import { v4 as uuidv4 } from "uuid";

import type { ToolExecutionContext } from "../../../../core/execution-context";
import type { DefaultFolderId } from "../../../../core/execution-context";
import type { ChatMessage } from "../../../chat/db";
import { chatMediaNames } from "../../../chat/storage/chat-media-names";
import { MessagesRepository } from "../../../chat/threads/[threadId]/messages/repository";
import { scopedTranslation as noticeTranslation } from "../../compaction/i18n";
import type { ChatModelId, ChatModelOption } from "../../models";
import type { AiStreamT } from "../../stream/i18n";
import { toAiSdkMessages } from "../context/convert";
import { isStreamAbort } from "../core/constants";
import { modelFamilyPausedMessage } from "../core/route-refusal-failover";
import type { ToolExecutionContextImpl } from "../core/stream";
import { providerErrorTranslationKey } from "../errors/provider-error-key";
import { compactedPrompt, publishCompactedCode } from "./artifacts";
import {
  absorbUnusedSummary,
  type PreparedSummary,
} from "./background-summary";
import {
  buildCompactingInstructions,
  runCompactingLLM,
  withCompactingPreservationRules,
} from "./core";
import type { SaveCompactingState } from "./notice";
import { compactedUserWordsPrompt } from "./user-words";

/**
 * Compacting Handler
 * Manages the compacting sub-stream operation
 */
export class CompactingHandler {
  /**
   * Execute compacting operation as a sub-stream
   */
  static async executeCompacting(params: {
    saveCompactingState?: SaveCompactingState;
    messagesToCompact: ChatMessage[];
    branchMessages: ChatMessage[];
    currentUserMessage: ChatMessage | null;
    userMessageAuthor?: Pick<ChatMessage, "authorId" | "authorName">;
    threadId: string;
    parentId: string | null;
    sequenceId: string;
    ctx: ToolExecutionContextImpl;
    isIncognito: boolean;
    userId: string | undefined;
    user: JwtPayloadType;
    model: ChatModelId;
    modelConfig: ChatModelOption;
    creditBalance: number;
    /** The trigger this compaction ran on; the summary's length follows it. */
    triggerTokens: number;
    skill: string | null;
    providerModel: Parameters<typeof streamText>[0]["model"];
    abortSignal: AbortSignal;
    logger: EndpointLogger;
    timezone: string;
    rootFolderId: DefaultFolderId;
    compactingMessageCreatedAt: Date;
    t: AiStreamT;
    /** Pre-gap-filled history messages. When provided, skip internal MessageConverter call. */
    preFilledHistoryMessages?: Parameters<typeof streamText>[0]["messages"];
    /** Fixture chain of the calling stream — attachment/media downloads bind it. */
    toolExecutionContext: ToolExecutionContext;
  }): Promise<
    | {
        success: true;
        compactedSummary: string;
        compactingMessageId: string;
      }
    | {
        success: false;
        compactingMessageId: string;
        failureCause:
          | "snapshot-failed"
          | "input-context-exceeded"
          | "input-unaffordable"
          | "empty"
          | "stream-error"
          | "exception"
          | "outer-stream"
          | "compacting-deadline"
          | "stream-abort"
          | "no-finish"
          | "route-paused";
        /** The text the user was shown, when it is more than the generic one. */
        userMessage?: string;
      }
  > {
    const {
      messagesToCompact,
      branchMessages,
      threadId,
      parentId,
      sequenceId,
      ctx,
      userId,
      user,
      model,
      skill,
      providerModel,
      abortSignal,
      logger,
      timezone,
      rootFolderId,
      compactingMessageCreatedAt,
      t,
    } = params;

    const compactingMessageId = uuidv4();

    // Use pre-gap-filled messages if provided (avoids re-conversion + gap fill is already done)
    const historyMessages = params.preFilledHistoryMessages
      ? params.preFilledHistoryMessages
      : await toAiSdkMessages(
          branchMessages,
          logger,
          timezone,
          rootFolderId,
          undefined,
          undefined,
          params.toolExecutionContext,
        );

    const compactingMessages = await buildSummarizerMessages({
      historyMessages,
      compactingMessageId,
      createdAt: compactingMessageCreatedAt,
      model,
      skill,
      timezone,
      logger,
    });

    await CompactingHandler.placeCompactingMessage({
      compactingMessageId,
      messagesToCompact,
      currentUserMessage: params.currentUserMessage,
      userMessageAuthor: params.userMessageAuthor,
      threadId,
      parentId,
      sequenceId,
      ctx,
      isIncognito: params.isIncognito,
      userId,
      model,
      skill,
      createdAt: compactingMessageCreatedAt,
      logger,
    });

    const outcome = await runCompactingLLM({
      saveCompactingState: params.saveCompactingState,
      compactingMessages,
      providerModel,
      modelConfig: params.modelConfig,
      remainingCredits:
        params.creditBalance - ctx.dbWriter.totalCreditsDeducted,
      triggerTokens: params.triggerTokens,
      model,
      compactingMessageId,
      threadId,
      isIncognito: params.isIncognito,
      messagesToCompact,
      attachmentMessages: branchMessages.filter(
        (message) =>
          message.id !== params.currentUserMessage?.id &&
          !message.metadata?.compactingFailed,
      ),
      user,
      abortSignal,
      ctx,
      logger,
      toolExecutionContext: params.toolExecutionContext,
    });

    switch (outcome.status) {
      case "snapshot-failed": {
        const message = noticeTranslation
          .scopedT(ctx.locale)
          .t("notice.saveFailed");
        await ctx.dbWriter.emitCompactingFailed({
          messageId: compactingMessageId,
          errorMessage: message,
        });
        ctx.dbWriter.emitError(
          fail({
            message,
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
          ctx.lastParentId,
        );
        return {
          success: false,
          compactingMessageId,
          failureCause: "snapshot-failed",
          userMessage: message,
        };
      }
      case "route-paused": {
        // The provider paused this model's family and no other route took
        // the summary; the route-refusal failover logged the failure. The
        // user reads until when and picks another model.
        const message = modelFamilyPausedMessage(t, outcome.hold, model);
        await ctx.dbWriter.emitCompactingFailed({
          messageId: compactingMessageId,
          errorMessage: message,
        });
        ctx.dbWriter.emitError(
          fail({
            message,
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
          ctx.lastParentId,
        );
        return {
          success: false,
          compactingMessageId,
          failureCause: outcome.status,
          userMessage: message,
        };
      }
      case "input-context-exceeded": {
        const message = t("errors.compactingStreamErrorExpensive", {
          tokens: outcome.inputTokens.toString(),
        });
        await ctx.dbWriter.emitCompactingFailed({
          messageId: compactingMessageId,
          errorMessage: message,
        });
        ctx.dbWriter.emitError(
          fail({ message, errorType: ErrorResponseTypes.BAD_REQUEST }),
          ctx.lastParentId,
        );
        return {
          success: false,
          compactingMessageId,
          failureCause: outcome.status,
          userMessage: message,
        };
      }
      case "input-unaffordable": {
        const message = t("errors.insufficientCredits");
        await ctx.dbWriter.emitCompactingFailed({
          messageId: compactingMessageId,
          errorMessage: message,
        });
        ctx.dbWriter.emitError(
          fail({ message, errorType: ErrorResponseTypes.PAYMENT_REQUIRED }),
          ctx.lastParentId,
          user,
        );
        return {
          success: false,
          compactingMessageId,
          failureCause: outcome.status,
        };
      }
      case "empty": {
        // Empty summary is worse than no compacting — it would erase context.
        // Treat it as a failure so the stream stops rather than continuing with
        // a blank "summary" that discards the entire conversation history.
        logger.error(
          "[Compacting] LLM produced no text output - treating as compacting failure",
          {
            inputTokens: outcome.inputTokens,
            outputTokens: outcome.outputTokens,
            reasoningTokens: outcome.reasoningTokens,
            finishReason: outcome.finishReason,
            model,
            apiProvider: outcome.apiProvider,
            providerModel: outcome.providerModel,
            providerRequestId: outcome.providerRequestId,
            streamFailureEvidence: {
              reasoningChars: outcome.reasoningChars,
              toolCallCount: outcome.toolCallCount,
            },
          },
        );
        await ctx.dbWriter.emitCompactingFailed({
          messageId: compactingMessageId,
          errorMessage: "Compacting LLM produced no text output",
        });
        ctx.dbWriter.emitError(
          fail({
            message: t("errors.compactingStreamError"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
          ctx.lastParentId,
        );
        return {
          success: false,
          compactingMessageId,
          failureCause: outcome.status,
        };
      }
      case "stream-error": {
        const errorObj = outcome.error;
        logger.error("[Compacting] Stream error", errorObj, outcome.evidence);

        await ctx.dbWriter.emitCompactingFailed({
          messageId: compactingMessageId,
          errorMessage: errorObj.message,
        });

        const lastAttempt = RetryError.isInstance(errorObj)
          ? errorObj.lastError
          : errorObj;
        const upstream = APICallError.isInstance(lastAttempt)
          ? lastAttempt
          : null;
        const upstreamReason =
          providerErrorTranslationKey(
            upstream?.responseBody ?? null,
            upstream?.statusCode,
          ) ??
          providerErrorTranslationKey(
            lastAttempt instanceof Error
              ? lastAttempt.message
              : errorObj.message,
          );
        const userMessage =
          upstreamReason === "errors.contextTooLong"
            ? t("errors.compactingStreamError")
            : t(upstreamReason ?? "errors.compactingException");

        ctx.dbWriter.emitError(
          fail({
            message: userMessage,
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
          ctx.lastParentId,
        );

        return {
          success: false,
          compactingMessageId,
          failureCause: outcome.status,
          userMessage,
        };
      }
      case "exception": {
        const errorObj = outcome.error;
        logger.error(
          "[Compacting] Failed to compact history",
          errorObj,
          outcome.evidence,
        );

        await ctx.dbWriter.emitCompactingFailed({
          messageId: compactingMessageId,
          errorMessage: errorObj.message,
        });

        ctx.dbWriter.emitError(
          fail({
            message: t("errors.compactingException"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
          ctx.lastParentId,
        );

        return {
          success: false,
          compactingMessageId,
          failureCause: outcome.status,
        };
      }
      case "no-finish": {
        if (outcome.interruption === null && outcome.compactedSummary.trim()) {
          return {
            success: true,
            compactedSummary: outcome.compactedSummary,
            compactingMessageId,
          };
        }
        if (outcome.interruption === "outer-stream") {
          const reason: Error | undefined =
            abortSignal.reason instanceof Error
              ? abortSignal.reason
              : undefined;
          const abort = reason && isStreamAbort(reason) ? reason : undefined;
          const interruptMeta = {
            ...outcome.diagnostics,
            threadId,
            compactingMessageId,
            abortReason: abort?.reason ?? null,
            cancelSource: abort?.cancelSource ?? null,
            streamFailureEvidence: {
              ...outcome.diagnostics.streamFailureEvidence,
              parentStep: ctx.tokenStepCount,
              storedHistoryCount: messagesToCompact.length,
              summarizerMessageCount: compactingMessages.length,
              creditsAlreadyDeducted: ctx.dbWriter.totalCreditsDeducted,
            },
          };
          if (abort?.endedByCaller) {
            logger.info(
              OperationalOutcome.COMPACTING_USER_CANCELLED,
              interruptMeta,
            );
          } else {
            logger.warn(
              "[Compacting] Parent stream interrupted summarization",
              interruptMeta,
            );
          }
          await ctx.dbWriter.emitCompactingFailed({
            messageId: compactingMessageId,
            errorMessage: "Interrupted",
          });
          return {
            success: false,
            compactingMessageId,
            failureCause: outcome.interruption,
          };
        }
        logger.error("[Compacting] Summarizer stream ended before finish", {
          interruption: outcome.interruption,
          ...outcome.diagnostics,
        });
        await ctx.dbWriter.emitCompactingFailed({
          messageId: compactingMessageId,
          errorMessage:
            outcome.interruption === "compacting-deadline"
              ? "Compacting summary request timed out"
              : "Stream ended before producing a complete summary",
        });
        ctx.dbWriter.emitError(
          fail({
            message: t("errors.compactingException"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
          ctx.lastParentId,
        );
        return {
          success: false,
          compactingMessageId,
          failureCause: outcome.interruption ?? outcome.status,
        };
      }
      case "done":
        return {
          success: true,
          compactedSummary: outcome.compactedSummary,
          compactingMessageId,
        };
      default: {
        const exhaustive: never = outcome;
        return exhaustive;
      }
    }
  }

  /**
   * Insert the compacting message above the new user message and re-parent
   * that message under it: effectiveParent -> compacting -> user -> AI. Shared
   * by a live summary and a background summary the turn uses.
   */
  static async placeCompactingMessage(params: {
    compactingMessageId: string;
    messagesToCompact: ChatMessage[];
    currentUserMessage: ChatMessage | null;
    userMessageAuthor?: Pick<ChatMessage, "authorId" | "authorName">;
    threadId: string;
    parentId: string | null;
    sequenceId: string;
    ctx: ToolExecutionContextImpl;
    isIncognito: boolean;
    userId: string | undefined;
    model: ChatModelId;
    skill: string | null;
    createdAt: Date;
    logger: EndpointLogger;
  }): Promise<void> {
    const {
      compactingMessageId,
      messagesToCompact,
      currentUserMessage,
      threadId,
      ctx,
      userId,
      model,
      skill,
      logger,
    } = params;
    // Check if any message being compacted has generated media or variants
    const containsMediaReferences = messagesToCompact.some(
      (m) =>
        (m.metadata?.generatedMedia !== null &&
          m.metadata?.generatedMedia !== undefined) ||
        (m.metadata?.variants !== null &&
          m.metadata?.variants !== undefined &&
          m.metadata.variants.length > 0),
    );

    // Emit MESSAGE_CREATED SSE + insert to DB
    await ctx.dbWriter.emitCompactingMessageCreated({
      messageId: compactingMessageId,
      threadId,
      parentId: params.parentId,
      sequenceId: params.sequenceId,
      model,
      skill: skill ?? null,
      userId,
      messagesToCompact,
      createdAt: params.createdAt,
      containsMediaReferences,
    });

    // Re-parent user message: compacting inserted itself before the user message,
    // so update the user message's parentId → compactingMessageId.
    // This fixes both the DB record and the client SSE event so the chain is:
    //   effectiveParentMessage → compacting → user → AI
    if (currentUserMessage && !params.isIncognito) {
      await MessagesRepository.reparentUserMessage({
        messageId: currentUserMessage.id,
        threadId,
        newParentId: compactingMessageId,
        logger,
      });
      // Mirror the compacting insert + user re-parent to peers when this is a
      // REMOTE-folder owned thread. The live relay already delivered the
      // PRE-reparent user message to the caller; without this push the caller's
      // mirror keeps the stale parent and the compacting node orphans into a
      // branch. pushThreadSync no-ops for non-mirrored threads.
      if (userId) {
        const { pushThreadSync } =
          await import("../../../chat/threads/sync-provider");
        await pushThreadSync(threadId, userId, logger);
      }
    }
    if (currentUserMessage) {
      ctx.dbWriter.emitUserMessageCreated({
        messageId: currentUserMessage.id,
        threadId,
        content: currentUserMessage.content ?? "",
        parentId: compactingMessageId,
        model,
        skill: skill,
        author: params.userMessageAuthor,
        metadata: currentUserMessage.metadata ?? undefined,
      });
    }
  }

  /**
   * Use a summary made in the background after the previous reply
   * (background-summary.ts): the compacting message is written with the
   * stored text and the summary is billed now, exactly as a live summary
   * would have been. The first token no longer waits for the summarizer.
   */
  static async applyPreparedSummary(params: {
    prepared: PreparedSummary;
    saveCompactingState?: SaveCompactingState;
    currentUserMessage: ChatMessage | null;
    userMessageAuthor?: Pick<ChatMessage, "authorId" | "authorName">;
    threadId: string;
    parentId: string | null;
    sequenceId: string;
    ctx: ToolExecutionContextImpl;
    isIncognito: boolean;
    userId: string | undefined;
    user: JwtPayloadType;
    model: ChatModelId;
    skill: string | null;
    compactingMessageCreatedAt: Date;
    logger: EndpointLogger;
  }): Promise<
    | { success: true; compactedSummary: string; compactingMessageId: string }
    | {
        success: false;
        compactingMessageId: string;
        failureCause: "snapshot-failed";
        userMessage: string;
      }
  > {
    const { prepared, ctx, user } = params;
    if (
      params.saveCompactingState &&
      !(await params.saveCompactingState(prepared.id, prepared.done.content))
    ) {
      await absorbUnusedSummary(prepared, "snapshot-failed", params.logger);
      const message = noticeTranslation
        .scopedT(ctx.locale)
        .t("notice.saveFailed");
      ctx.dbWriter.emitError(
        fail({ message, errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR }),
        ctx.lastParentId,
      );
      return {
        success: false,
        compactingMessageId: prepared.id,
        failureCause: "snapshot-failed",
        userMessage: message,
      };
    }
    await CompactingHandler.placeCompactingMessage({
      compactingMessageId: prepared.id,
      messagesToCompact: prepared.messagesToCompact,
      currentUserMessage: params.currentUserMessage,
      userMessageAuthor: params.userMessageAuthor,
      threadId: params.threadId,
      parentId: params.parentId,
      sequenceId: params.sequenceId,
      ctx,
      isIncognito: params.isIncognito,
      userId: params.userId,
      model: params.model,
      skill: params.skill,
      createdAt: params.compactingMessageCreatedAt,
      logger: params.logger,
    });
    const published = await publishCompactedCode(
      prepared.done,
      prepared.codeBlocks ?? [],
      params.isIncognito,
      user,
      params.logger,
    );
    await ctx.dbWriter.emitCompactingDone({
      ...published,
      threadId: params.threadId,
      user,
      deferredCharges: prepared.charges,
      settlesHoldIds: undefined,
    });
    const prompt = compactedPrompt(
      published,
      prepared.codeBlocks,
      await compactedUserWordsPrompt(
        params.threadId,
        published.compactedUserMessageIds,
        params.logger,
      ),
    );
    const context = ctx.dbWriter.toolExecutionContext;
    const names = chatMediaNames(context);
    return {
      success: true,
      compactedSummary: names ? await names.modelText(prompt) : prompt,
      compactingMessageId: prepared.id,
    };
  }
}

/**
 * The summarizer's input: the history, then provenance, then the ask.
 *
 * The summarization ASK must be the LAST message. A trailing system/context
 * message after it makes the model treat the request as "continue the
 * conversation" — and because the history is full of structured tool turns,
 * it imitates them and emits a (dead) tool call instead of prose, finishing
 * with reasoning + a tool-call part and ZERO text (empty summary). Keeping
 * the user instruction last is the same principle the toolless native-gen
 * path relies on (see convert.ts appendTrailingSystemMessages): the ask
 * stays LAST so the model answers it. Provenance context therefore precedes
 * the instruction.
 */
export async function buildSummarizerMessages(params: {
  historyMessages: ModelMessage[];
  compactingMessageId: string;
  createdAt: Date;
  model: ChatModelId;
  skill: string | null;
  timezone: string;
  logger: EndpointLogger;
}): Promise<ModelMessage[]> {
  const { CONTEXT_LINE_PREFIX, formatAbsoluteTimestamp } =
    await import("../../system-prompt/builder");
  const shortId = params.compactingMessageId.slice(-8);
  const timestamp = formatAbsoluteTimestamp(
    params.createdAt,
    params.timezone,
    params.logger,
  );

  const compactingModeContext = `${CONTEXT_LINE_PREFIX}ID:${shortId} | Posted:${timestamp} | Mode:auto-compacting]`;
  const compactingInstructions = buildCompactingInstructions();

  const metadataParts: string[] = [`ID:${shortId}`];
  metadataParts.push(`Model:${params.model}`);
  if (params.skill) {
    metadataParts.push(`Skill:${params.skill}`);
  }
  metadataParts.push(`Mode:compacting`);
  metadataParts.push(`Posted:${timestamp}`);
  const finalContextMessage = `${CONTEXT_LINE_PREFIX}${metadataParts.join(" | ")}]`;

  return withCompactingPreservationRules([
    ...params.historyMessages,
    { role: "system" as const, content: compactingModeContext },
    { role: "system" as const, content: finalContextMessage },
    { role: "user" as const, content: compactingInstructions },
  ]);
}
