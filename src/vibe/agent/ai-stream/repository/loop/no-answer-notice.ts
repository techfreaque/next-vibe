/** Tells the person why a turn has no answer. */

import "server-only";

import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import {
  type AllowanceRefusal,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";

import { publicFailureReason } from "../../providers/wire/provider-failure-detail";
import { isProviderRequestFailureLogged } from "../../providers/wire/provider-failure-receipt";
import { RESPONSE_SHAPE_METADATA_KEY } from "../../providers/wire/streaming-tool-call-processor";
import type { AiStreamTranslationKey } from "../../stream/i18n";
import { failureText } from "../errors/failure-text";
import { StreamErrorType } from "../run-state/constants";
import type { CompletedStream, CompletedTurn } from "./completed-turn";
import type { StreamLoopState } from "./state";
import type { TurnPause } from "./turn-pause";

/** What the notices depend on once the turn is charged. */
export interface AnswerNotice {
  pausedAt: TurnPause | null;
  checkpointedToolStep: boolean;
  budgetMessage: TranslatedKeyType;
  /** Set when a shared or daily limit, not the wallet, ended the turn. */
  budgetAllowance: AllowanceRefusal | undefined;
  budgetMessageKey: "errors.creditBudgetReached" | "errors.insufficientCredits";
  /** The last affordable step went to the answer. */
  balanceAnswer: boolean;
  emptyAnswerKey: AiStreamTranslationKey;
  walletCreditCost: number;
  toolLoopFailureEvidence: ReturnType<
    StreamLoopState["p"]["ctx"]["toolLoopFailureEvidence"]
  >;
}

/** The turn wrote a message, but the balance, a failure or silence cut it off. */
export async function showMissingAnswer(
  state: StreamLoopState,
  turn: CompletedTurn,
  notice: AnswerNotice,
  { streamResult, completion }: CompletedStream,
): Promise<void> {
  const { ctx, t, threadId, user, logger, model, modelConfig } = state.p;
  const {
    finishReason,
    usage,
    reasoningTokens,
    providerFailed,
    providerKey,
    refused,
    preserveAnswer,
    providerStepEvidence,
    terminalRequestId,
    isEmptyAnswer,
    finalAnswerMissing,
  } = turn;
  const {
    pausedAt,
    checkpointedToolStep,
    budgetMessage,
    budgetAllowance,
    balanceAnswer,
    emptyAnswerKey,
    walletCreditCost,
    toolLoopFailureEvidence,
  } = notice;
  const { emptyStepAfterTools } = ctx;
  // The wallet ran out: the tool loop stopped before a step it could not
  // pay. Say so instead of leaving a cut-off (or blank) reply unexplained.
  // Output itself is never capped by the balance (see
  // StreamLoop.stepOutputBudget).
  const budgetCut =
    !providerFailed && !refused && (ctx.creditBudgetStopped || balanceAnswer);
  if (budgetCut) {
    logger.info("[AI Stream] Turn cut short by the remaining balance", {
      // Class: where the budget cut and whether an answer survived. The
      // thread, model, step count and token caps are per occurrence and
      // stay out of the fingerprint (2026-11-27: 26 rows, one per model).
      refusalDetail: {
        threadId,
        model,
        steps: ctx.tokenStepCount,
        maxOutputTokens: ctx.creditBudgetOutputTokens,
        configuredOutputModalities: modelConfig.outputs,
      },
      finishReason: finishReason ?? null,
      loopStopped: ctx.creditBudgetStopped,
      budgetCutStage: balanceAnswer ? "answer-step" : "next-step-input",
      budgetNextInputTokens: ctx.creditBudgetNextStep?.inputTokens ?? null,
      budgetNextRequiredCredits:
        ctx.creditBudgetNextStep?.requiredCredits ?? null,
      budgetNextRemainingCredits:
        ctx.creditBudgetNextStep?.remainingCredits ?? null,
      balanceEvidence: {
        gate: ctx.creditBudgetNextStep?.poolRefusal
          ? "pool-reservation"
          : "turn-budget",
        ...ctx.creditBudgetNextStep?.poolRefusal,
        spendableCreditsAtStart: state.p.creditBalance,
        creditsAlreadyDeducted: ctx.dbWriter.totalCreditsDeducted,
        lastReportedPromptTokens: ctx.lastStepInputTokens,
        completedUpstreamCostSteps: ctx.upstreamCostSteps,
        completedFallbackCostSteps: ctx.upstreamCostMissingSteps,
      },
      isEmptyAnswer,
      errorKey: ErrorResponseTypes.PAYMENT_REQUIRED.errorKey,
      creditCost: walletCreditCost,
    });
    await ctx.dbWriter.emitErrorMessage({
      threadId,
      errorType: StreamErrorType.STREAM_ERROR,
      error: fail({
        message: budgetMessage,
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        allowance: budgetAllowance,
      }),
      content: budgetMessage,
      parentId: ctx.lastParentId,
      sequenceId: ctx.lastSequenceId,
      user,
    });
  } else if (
    pausedAt === null &&
    !preserveAnswer &&
    ((isEmptyAnswer && !checkpointedToolStep) || providerFailed) &&
    !refused
  ) {
    // The turn created a message but never answered (reasoning-only, or
    // tool calls with no reply): without this the user sees a
    // blank/thinking-only bubble with a charge. content-filter already
    // showed its own message.
    const errorKey = providerFailed
      ? (providerKey ?? "errors.streamError")
      : emptyAnswerKey;
    const errorText = failureText(
      t,
      errorKey,
      ctx.lastProviderErrorText,
      modelConfig.apiProvider,
    );
    const errorMessageId = crypto.randomUUID();
    if (isEmptyAnswer) {
      const [rawFinishReason, toolCalls, finalProviderMetadata] =
        await Promise.all([
          completion
            ? completion.rawFinishReason
            : streamResult.rawFinishReason,
          completion ? completion.toolCalls : streamResult.toolCalls,
          completion
            ? completion.providerMetadata
            : streamResult.providerMetadata,
        ]);
      // After a provider error part the error-part row already names the
      // provider, model and failure (prod 12-11: grok-4.7 "Stream ended
      // before a terminal response event" logged both). One event, one
      // row: the turn-level detail stays as info next to it.
      // A missing final answer after tool results is an error of the
      // serving route: the turn looked complete from the earlier text.
      // The stream wrapper logged this request's failure as an
      // unrecovered error row (prod 2026-12-17 23:03: NanoGPT "empty
      // response after its retries" w7mY, the failover route answered
      // empty too, then this line was ZkKw for the same request).
      const logEmptyAnswer =
        ctx.lastProviderErrorText !== null ||
        isProviderRequestFailureLogged(terminalRequestId)
          ? logger.info.bind(logger)
          : finalAnswerMissing
            ? logger.error.bind(logger)
            : logger.warn.bind(logger);
      logEmptyAnswer(
        finalAnswerMissing
          ? "[AI Stream] Final step after tool results returned no answer"
          : "[AI Stream] Turn ended without answer text",
        {
          ...(emptyStepAfterTools !== null && finalAnswerMissing
            ? {
                emptyFinalStep: {
                  route: `${emptyStepAfterTools.apiProvider}:${emptyStepAfterTools.providerModel}`,
                  stepIndex: emptyStepAfterTools.stepIndex,
                  finishReason: emptyStepAfterTools.finishReason,
                  outputTokens: emptyStepAfterTools.outputTokens,
                  toolCallCount: 0,
                  earlierStepText: true,
                  // Which results the empty step answered: a silent
                  // side-effect call after the answer, or a lookup that
                  // owed it (prod 2026-12-18 08:43 B_xos_dz: GPT-6.1 Terra
                  // on AI/ML API, 4 tokens after two tool calls).
                  answeredToolNames:
                    emptyStepAfterTools.answeredToolNames?.join(",") ?? null,
                },
              }
            : {}),
          threadId,
          model,
          apiProvider: modelConfig.apiProvider,
          providerModel: modelConfig.providerModel,
          finishReason: finishReason ?? null,
          rawFinishReason: rawFinishReason ?? null,
          offeredToolCount: Object.keys(state.p.tools ?? {}).length,
          sdkReportedToolCallCount: toolCalls.length,
          steps: ctx.tokenStepCount,
          // Requests that brought nothing: 2 when the answer was asked twice.
          emptySteps: ctx.emptyModelSteps,
          outputTokens: usage.outputTokens,
          reasoningTokens,
          creditCost: walletCreditCost,
          providerStepEvidence,
          // Prompt-engineered routes: where the final step's output went
          // (reasoning field, whitespace, unclosed <think>, tool markup).
          responseShape:
            finalProviderMetadata?.[RESPONSE_SHAPE_METADATA_KEY] ?? null,
          streamFailureEvidence: {
            ...toolLoopFailureEvidence,
            errorMessageId,
            presentedErrorKey: errorKey,
            providerFailureKey: providerKey,
            sawProviderErrorPart: ctx.lastProviderErrorText !== null,
            assistantContentChars: ctx.currentAssistantContent.length,
          },
          stepLimitReached: ctx.reachedTurnStepLimit,
          forcedAnswerStep: ctx.forcedAnswerStepUsed,
        },
      );
    }
    await ctx.dbWriter.emitErrorMessage({
      threadId,
      messageId: errorMessageId,
      errorType: StreamErrorType.STREAM_ERROR,
      error: fail({
        message: errorText,
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
      content: errorText,
      parentId: ctx.lastParentId,
      sequenceId: ctx.lastSequenceId,
      user,
      causeKey: errorKey,
      refusal: {
        ...(providerFailed
          ? publicFailureReason(state.p.timing?.latestProviderFailure())
          : {}),
        providerRoute: {
          model: modelConfig.id,
          apiProvider: modelConfig.apiProvider,
          providerModel: modelConfig.providerModel,
        },
      },
    });
  }
}

/** The provider wrote nothing: closes the pending message and says why. */
export async function showEmptyStream(
  state: StreamLoopState,
  turn: CompletedTurn,
  notice: AnswerNotice,
  { streamResult, completion }: CompletedStream,
): Promise<void> {
  const { ctx, t, threadId, user, logger, model, modelConfig } = state.p;
  const {
    finishReason,
    usage,
    reasoningTokens,
    providerMeta,
    providerFailed,
    providerKey,
    refused,
    preserveAnswer,
    providerStepEvidence,
    isEmptyAnswer,
  } = turn;
  const {
    pausedAt,
    checkpointedToolStep,
    budgetMessage,
    budgetAllowance,
    budgetMessageKey,
    emptyAnswerKey,
    walletCreditCost,
    toolLoopFailureEvidence,
  } = notice;
  // Provider returned an empty stream - no text was generated.
  // Emit CONTENT_DONE on the pre-generated ID so the frontend closes the pending slot,
  // then show an error bubble so the user knows something went wrong.
  // finishReason "error" means the provider's error part was already logged
  // (with its cause); "content-filter" is the provider refusing the prompt.
  // Neither is a bug of ours - only an unexplained empty stream is an error.
  const explained = finishReason === "error" || refused;
  const emptyKey = providerFailed
    ? (providerKey ?? "errors.streamError")
    : ctx.creditBudgetStopped
      ? budgetMessageKey
      : isEmptyAnswer || walletCreditCost > 0
        ? emptyAnswerKey
        : "errors.noResponse";
  const errorMessageId = crypto.randomUUID();
  const rawFinishReason = completion
    ? completion.rawFinishReason
    : await Promise.resolve(streamResult.rawFinishReason).catch(() => null);
  // providerError carries the error part that preceded the empty stream
  // (if any) so this line is self-explanatory without correlating rows.
  const emptyStreamMeta = {
    threadId,
    model,
    apiProvider: modelConfig.apiProvider,
    providerModel: modelConfig.providerModel,
    providerError: ctx.lastProviderErrorText,
    totalTokens: usage.totalTokens,
    outputTokens: usage.outputTokens,
    reasoningTokens,
    finishReason: finishReason ?? null,
    maxOutputTokens: ctx.creditBudgetOutputTokens,
    configuredOutputModalities: modelConfig.outputs,
    loopStopped: ctx.creditBudgetStopped,
    // Prompt-engineered routes: where output tokens went when no text
    // arrived (reasoning field, whitespace, unclosed <think>, tool markup).
    responseShape: providerMeta?.[RESPONSE_SHAPE_METADATA_KEY] ?? null,
    providerStepEvidence,
    streamFailureEvidence: {
      ...toolLoopFailureEvidence,
      errorMessageId:
        preserveAnswer || pausedAt !== null || checkpointedToolStep || refused
          ? null
          : errorMessageId,
      presentedErrorKey:
        preserveAnswer || pausedAt !== null || checkpointedToolStep || refused
          ? null
          : emptyKey,
      nativeFinishReason:
        rawFinishReason && /^[a-z0-9._-]{1,80}$/i.test(rawFinishReason)
          ? rawFinishReason
          : null,
      providerFailureKey: providerKey,
      writerSawAssistant: ctx.dbWriter.lastAssistantMessageId !== null,
      threadGoneWrites: ctx.dbWriter.threadGoneWrites,
      turnHadAnswerText: ctx.turnHasAnswerText,
      turnHadOutputTokens: usage.outputTokens > 0,
    },
  };
  if (checkpointedToolStep) {
    logger.debug(
      "[AI Stream] Tool step completed at deploy drain boundary",
      emptyStreamMeta,
    );
  } else if (pausedAt !== null) {
    logger.debug(
      "[AI Stream] Paused after tool rounds without assistant text",
      emptyStreamMeta,
    );
  } else if (finishReason === "content-filter") {
    // Already reported once, with these fields, by
    // "[AI Stream] Provider content filter triggered" above.
    logger.debug(
      "[AI Stream] Content-filtered empty stream (reported above)",
      emptyStreamMeta,
    );
  } else if (finishReason === "error" && ctx.lastProviderErrorText !== null) {
    // The provider's error part ended the stream and its row is already
    // logged (with the same provider and request): one provider event,
    // one row. Prod 2026-12-17 12:11: one NanoGPT 503 on Gemini 4 Neon
    // was the receipt, the error part and this warning (Z5ov).
    logger.info(
      "[AI Stream] Empty stream after the provider error part (reported above)",
      emptyStreamMeta,
    );
  } else if (explained) {
    logger.warn(
      "[AI Stream] Provider returned empty stream - no assistant message created",
      emptyStreamMeta,
    );
  } else {
    logger.error(
      "[AI Stream] Provider returned empty stream - no assistant message created",
      emptyStreamMeta,
    );
  }
  ctx.dbWriter.emitContentDoneRaw({
    messageId: ctx.preGeneratedAssistantMessageId,
    content: "",
    totalTokens: null,
    finishReason: finishReason ?? null,
  });
  // A content filter already emitted its specific error above. All other
  // empty streams need a visible explanation, including balance caps.
  if (
    !refused &&
    !preserveAnswer &&
    pausedAt === null &&
    !checkpointedToolStep
  ) {
    const emptyMessage =
      emptyKey === budgetMessageKey
        ? budgetMessage
        : failureText(
            t,
            emptyKey,
            ctx.lastProviderErrorText,
            modelConfig.apiProvider,
          );
    await ctx.dbWriter.emitErrorMessage({
      threadId,
      messageId: errorMessageId,
      errorType: StreamErrorType.STREAM_ERROR,
      error: fail({
        message: emptyMessage,
        allowance: emptyKey === budgetMessageKey ? budgetAllowance : undefined,
        errorType:
          emptyKey === "errors.creditBudgetReached" ||
          emptyKey === "errors.insufficientCredits"
            ? ErrorResponseTypes.PAYMENT_REQUIRED
            : providerFailed ||
                emptyKey === "errors.outputLimitBeforeAnswerBilled" ||
                emptyKey === "errors.outputLimitBeforeAnswerFree"
              ? ErrorResponseTypes.EXTERNAL_SERVICE_ERROR
              : ErrorResponseTypes.INTERNAL_ERROR,
      }),
      content: emptyMessage,
      parentId: ctx.lastParentId,
      sequenceId: ctx.lastSequenceId,
      user,
      causeKey: emptyKey,
      refusal: {
        ...(providerFailed
          ? publicFailureReason(state.p.timing?.latestProviderFailure())
          : {}),
        providerRoute: {
          model: modelConfig.id,
          apiProvider: modelConfig.apiProvider,
          providerModel: modelConfig.providerModel,
        },
      },
    });
  }
}
