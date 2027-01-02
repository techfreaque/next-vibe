import "server-only";

import { and, desc, eq, gt, sql } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { FollowUpTurn } from "next-vibe/execute-tool/repository/background-calls";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";

import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { stripThinkTags } from "../../media/text-to-speech/content-processing";
import type { AiStreamRunPostResponseOutput } from "../run/definition";
import { AiRunOutcome, type AiRunOutcomeValue } from "../run/enum";
import type { AiStreamT } from "../stream/i18n";
import { providerErrorTranslationKey } from "./errors/provider-error-key";
import type { RunFiles } from "./run-files";
import { AbortReason } from "./run-state/constants";
import type { HeadlessAiStreamResult } from "./setup/setup";

/**
 * True when a person's Stop ended the run before it produced output. A run
 * without a parent chat counts too: deleting a chat stops its own run.
 */
export function logHeadlessMissingAssistant(
  logger: EndpointLogger,
  evidence: Record<string, LoggerMetadata> & {
    missingAssistantCause: string;
    streamFailureEvidence: Record<string, LoggerMetadata> & {
      aborted: boolean;
      creditsDeducted: number;
    };
  },
): boolean {
  const failure = evidence.streamFailureEvidence;
  const userCancelledCause: string = AbortReason.USER_CANCELLED;
  if (
    evidence.missingAssistantCause === userCancelledCause &&
    !evidence.providerError &&
    failure.aborted &&
    failure.abortHandled === true &&
    (failure.cancelSource === "cancel-request" ||
      failure.cancelSource === "local-request") &&
    failure.completedSteps === 0 &&
    failure.answerTextStreamed === false &&
    failure.pendingToolCount === 0 &&
    failure.creditsDeducted === 0
  ) {
    logger.info(OperationalOutcome.HEADLESS_USER_CANCELLED, evidence);
    return true;
  }
  // A newer run took over the thread (StreamControl "replacement" source,
  // setup.ts) before this one produced or billed anything. By design a
  // superseded run writes nothing: the replacement owns the thread state and
  // answers there (prod 2026-12-14 nPZhQrlE96Z0Zuwd: abortHandled, 0 steps,
  // 0 credits, no provider request). Anything billed or streamed stays a warn.
  const supersededCause: string = AbortReason.SUPERSEDED;
  if (
    evidence.missingAssistantCause === supersededCause &&
    !evidence.providerError &&
    failure.aborted &&
    failure.abortHandled === true &&
    failure.cancelSource === "replacement" &&
    failure.completedSteps === 0 &&
    failure.answerTextStreamed === false &&
    failure.pendingToolCount === 0 &&
    failure.creditsDeducted === 0
  ) {
    logger.info(OperationalOutcome.HEADLESS_SUPERSEDED, evidence);
    return false;
  }
  if (
    evidence.missingAssistantCause === "provider-failure" &&
    failure.providerFailureRecorded === true &&
    failure.terminalProviderFailure === "error" &&
    !failure.aborted &&
    failure.completedSteps === 0 &&
    failure.answerTextStreamed === false &&
    failure.pendingToolCount === 0 &&
    failure.creditsDeducted === 0
  ) {
    // The failed provider attempt has its own error receipt. Before any
    // output, work or charge, the headless caller receives that failure and
    // there is no assistant answer to write.
    logger.info(OperationalOutcome.HEADLESS_PROVIDER_FAILURE, evidence);
    return false;
  }
  if (
    evidence.missingAssistantCause === "provider-content-filter" &&
    !evidence.streamFailureEvidence.aborted &&
    evidence.streamFailureEvidence.creditsDeducted === 0
  ) {
    logger.info(OperationalOutcome.HEADLESS_CONTENT_FILTER, evidence);
  } else {
    logger.warn(
      "[AI Stream] Headless stream completed with no assistant message written",
      evidence,
    );
  }
  return false;
}

/**
 * What a headless turn cost the person: the credits their wallets lost. The
 * listed credits are for budgets and can be more, free credits cost less.
 */
export function headlessCreditCost(
  turn: Pick<
    HeadlessAiStreamResult,
    "totalCreditsCharged" | "totalCreditsDeducted"
  >,
): number | null {
  return turn.totalCreditsCharged ?? turn.totalCreditsDeducted ?? null;
}

/**
 * Whether the caller got its answer. Read from how the last step ended, never
 * from the text. Undefined when the peer that ran the turn did not report it.
 */
function outcomeOfRun(
  turn: HeadlessAiStreamResult,
): AiRunOutcomeValue | undefined {
  if (turn.answerOutcome === AiRunOutcome.ANSWERED) {
    return turn.answerOutcome;
  }
  return turn.providerFailureFinishReason || turn.providerErrorText
    ? AiRunOutcome.STOPPED_BY_PROVIDER
    : turn.answerOutcome;
}

/**
 * The run's result with the follow-up turns that answered its wakeUp calls:
 * the thread's newest answer and what all turns cost, each as its own meter
 * settled it.
 */
export async function withFollowUpTurns(
  first: HeadlessAiStreamResult,
  followUps: readonly FollowUpTurn[],
  threadId: string,
): Promise<HeadlessAiStreamResult> {
  const turns = [first, ...followUps];
  const total = (
    credits: (turn: Omit<FollowUpTurn, "turnId">) => number | undefined,
  ): number => turns.reduce((sum, turn) => sum + (credits(turn) ?? 0), 0);
  const run: HeadlessAiStreamResult = {
    ...first,
    totalCreditsDeducted: total((turn) => turn.totalCreditsDeducted),
    totalCreditsCharged: total(
      (turn) => turn.totalCreditsCharged ?? turn.totalCreditsDeducted,
    ),
    budgetCreditsUsed: total((turn) => turn.budgetCreditsUsed),
    ...(first.steps !== undefined && {
      steps: turns.reduce((sum, turn) => sum + (turn.steps ?? 0), 0),
    }),
  };
  const later = await db
    .select({ id: chatMessages.id, content: chatMessages.content })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.threadId, threadId),
        eq(chatMessages.role, ChatMessageRole.ASSISTANT),
        gt(
          chatMessages.createdAt,
          sql`(SELECT m.created_at FROM ${chatMessages} m WHERE m.id = ${first.lastAiMessageId})`,
        ),
      ),
    )
    .orderBy(desc(chatMessages.createdAt));
  const [latest] = later;
  // "I started it" is no result when the turn that had to report it failed.
  const failed = followUps.findLast(
    (turn) => turn.providerErrorText || turn.providerFailureFinishReason,
  );
  if (!latest && failed) {
    return {
      ...run,
      lastAiMessageContent: null,
      providerErrorText: failed.providerErrorText,
      errorText: failed.errorText,
      providerFailureFinishReason: failed.providerFailureFinishReason,
      answerOutcome: failed.answerOutcome,
    };
  }
  return latest
    ? {
        ...run,
        lastAiMessageId: latest.id,
        lastAiMessageContent:
          later.find(({ content }) => stripThinkTags(content ?? ""))?.content ??
          first.lastAiMessageContent,
        assistantMessageWritten: true,
        providerErrorText: null,
        errorText: null,
        providerFailureFinishReason: null,
        answerOutcome: followUps.at(-1)?.answerOutcome ?? first.answerOutcome,
      }
    : run;
}

/**
 * Shape the headless turn result into the ai-run response: read the last
 * assistant message + tokens from the DB (in-memory content for incognito),
 * strip think-tags, fetch thread metadata, and attach the pre-call summary.
 */
export async function shapeRunResult(params: {
  headlessResult: HeadlessAiStreamResult;
  isIncognito: boolean;
  headlessThreadMode: "none" | "new" | "append";
  preCallResults: Array<{
    routeId: string;
    success: boolean;
    error?: string;
  }>;
  /** Undefined when the chat is not stored. */
  files: RunFiles | undefined;
  logger: EndpointLogger;
  t: AiStreamT;
}): Promise<ResponseType<AiStreamRunPostResponseOutput>> {
  const {
    headlessResult,
    isIncognito,
    headlessThreadMode,
    preCallResults,
    files,
    logger,
    t,
  } = params;
  const { lastAiMessageId, threadId, lastAiMessageContent } = headlessResult;

  // Incognito → messages aren't persisted; use in-memory content directly.
  // Persistent modes → DB read also provides token metadata.
  let rawText: string | null = lastAiMessageContent ?? null;
  let promptTokens: number | null = null;
  let completionTokens: number | null = null;
  const creditCost = headlessCreditCost(headlessResult);
  const providerError = headlessResult.providerErrorText ?? null;
  const providerFailure = headlessResult.providerFailureFinishReason;
  const contentFiltered = providerFailure === "content-filter";
  const providerFailed = Boolean(providerFailure || providerError);
  const providerErrorKey = providerErrorTranslationKey(providerError);
  // With no assistant write, lastAiMessageId may be a committed user,
  // error or previous-turn message for callers that need a continuation ID.
  // Only this run's own visible text can turn a provider failure into a partial answer.
  if (
    providerFailed &&
    (!stripThinkTags(rawText ?? "") ||
      providerErrorKey === "errors.antigravityToolPermissionDenied")
  ) {
    const denialCode = contentFiltered
      ? "ai-run-provider-content-filtered"
      : providerErrorKey
        ? `ai-run-${providerErrorKey.replace(/^errors\./, "")}`
        : "ai-run-provider-stream-error";
    return withRouteFailureSource(
      fail({
        message: contentFiltered
          ? t("errors.contentFiltered")
          : providerErrorKey
            ? t(providerErrorKey)
            : (headlessResult.errorText ?? t("errors.streamError")),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
      "handler-result",
      denialCode,
      {
        contentFiltered,
        providerFailure: providerFailure ?? null,
        providerErrorKey: providerErrorKey ?? null,
        providerError,
        threadId,
      },
    );
  }

  if (!isIncognito && headlessResult.assistantMessageWritten !== false) {
    const [aiMessage] = await db
      .select({
        content: chatMessages.content,
        metadata: chatMessages.metadata,
      })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.id, lastAiMessageId),
          eq(chatMessages.role, ChatMessageRole.ASSISTANT),
        ),
      )
      .limit(1);

    const stored = aiMessage?.content;
    if (!providerFailed && stored && stripThinkTags(stored)) {
      rawText = stored;
    }
    promptTokens = aiMessage?.metadata?.promptTokens ?? null;
    completionTokens = aiMessage?.metadata?.completionTokens ?? null;
  }

  const text = rawText ? stripThinkTags(rawText) : null;
  const resultThreadId =
    (headlessThreadMode !== "none" ? threadId : null) ?? null;

  let threadTitle: string | null = null;
  let threadCreatedAt: string | null = null;
  if (resultThreadId) {
    const [thread] = await db
      .select({ title: chatThreads.title, createdAt: chatThreads.createdAt })
      .from(chatThreads)
      .where(eq(chatThreads.id, resultThreadId))
      .limit(1);
    threadTitle = thread?.title ?? null;
    threadCreatedAt = thread?.createdAt?.toISOString() ?? null;
  }

  logger.debug("[AiStreamRun] Complete", {
    lastAiMessageId,
    threadId: resultThreadId,
    textLength: text?.length ?? 0,
    promptTokens,
    completionTokens,
  });

  const outcome = outcomeOfRun(headlessResult);

  return success({
    ...(outcome && { outcome }),
    ...(headlessResult.steps !== undefined && { steps: headlessResult.steps }),
    text,
    ...(headlessResult.errorText && { endedEarly: headlessResult.errorText }),
    ...files,
    threadId: resultThreadId,
    lastAiMessageId: headlessThreadMode !== "none" ? lastAiMessageId : null,
    threadTitle,
    threadCreatedAt,
    promptTokens,
    completionTokens,
    creditCost,
    preCallResults: preCallResults.map((r) => ({
      routeId: r.routeId,
      success: r.success,
      error: r.error ?? null,
    })),
  });
}
