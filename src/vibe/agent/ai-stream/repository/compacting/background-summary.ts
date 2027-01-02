/**
 * Background summary: the history summary a turn would block on, made right
 * after the previous reply instead (prod 2026-12-19 ppUNMVzoFQKiG50p: the
 * user waited 33 s for the summary before the first token).
 *
 * Rules (Max/orchestrator 2026-12-19):
 * - Only for an active conversation: the last two user turns came within
 *   BACKGROUND_SUMMARY_ACTIVE_GAP_MS of each other.
 * - Same summarizer as the live path (resolveCompactingModel), never another
 *   model. A turn on a different summarizer does not use it.
 * - Charge at use: the run collects its debits (writer.deferredCharges) and
 *   the turn that uses the summary bills them, exactly like a live summary.
 *   An unused summary is our cost: its provider attempts are tagged
 *   absorption_reason = "background-summary-unused".
 * - Used only when the next turn's history is exactly what it summarized
 *   (same last summary, same messages); any edit, regenerate or branch
 *   switch makes it unused. A retry after a failed summary stays blocking.
 *
 * Process-local: a turn served by another node, or after a restart, runs the
 * live summary as before.
 */

import "server-only";

import { eq, inArray, or } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { Environment } from "next-vibe/env/env-util";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { v4 as uuidv4 } from "uuid";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";

import type { ToolExecutionContext } from "../../../../core/execution-context";
import type { DefaultFolderId } from "../../../../core/execution-context";
import type { AgentEnvAvailability } from "../../../availability/env-availability";
import type { ChatMessage } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import {
  chatMediaNames,
  startChatMediaNames,
} from "../../../chat/storage/chat-media-names";
import type { MessagesWsEmit } from "../../../chat/threads/[threadId]/messages/emitter";
import { ApiProvider } from "../../../models/models";
import type { ChatModelId, ChatModelOption } from "../../models";
import { providerGenerationAttempts } from "../../provider-costs/db";
import { attachmentPartNeedsBridge } from "../context/bridged-attachment";
import { toAiSdkMessages } from "../context/convert";
import { shouldTriggerCompacting } from "../context/token-budget";
import type { CompactingDoneParams } from "../messages/db-writer/compacting";
import type { DeductAndEmitCreditsParams } from "../messages/db-writer/credits";
import type { EmitThreadTitleFn } from "../messages/message-db-writer";
import { getSlowRouteCap } from "../run-state/constants";
import { ToolExecutionContextImpl } from "../run-state/stream";
import type { TurnTiming } from "../timing/turn-timing";
import { runCompactingLLM } from "./core";
import { buildSummarizerMessages } from "./pre-stream";
import { resolveCompactingModel } from "./summarizer-model";
import { absorbSummaryCharge } from "./unpaid-summary";

/** Two user turns this close together make an active conversation. */
export const BACKGROUND_SUMMARY_ACTIVE_GAP_MS = 10 * 60_000;

/** A prepared summary no turn used within this time is dropped (unused). */
export const BACKGROUND_SUMMARY_TTL_MS = 30 * 60_000;

/** Absorption reason of the provider attempts of an unused summary. */
export const BACKGROUND_SUMMARY_ABSORPTION_REASON =
  "background-summary-unused" as const;

export type BackgroundSummaryUnusedReason =
  /** No turn came within BACKGROUND_SUMMARY_TTL_MS. */
  | "expired"
  /** The history moved past the summary (a newer summary or message). */
  | "stale-anchor"
  /** A message it covers was edited, regenerated or is on another branch. */
  | "branch-changed"
  /** The next turn's summarizer is another model. */
  | "model-changed"
  /** The next turn did not need a summary. */
  | "not-needed"
  /** The next turn retries a failed summary or cannot reuse background work. */
  | "blocking-path"
  /** A newer reply prepared a newer summary. */
  | "replaced"
  /** The turn waiting for the summary stopped before using it. */
  | "cancelled"
  | "snapshot-failed"
  /** The summarizer failed; whatever it billed is absorbed. */
  | "failed";

/** A finished background summary, waiting for the next turn. */
export interface PreparedSummary {
  /** Id of the compacting message the using turn writes. */
  id: string;
  threadId: string;
  userId: string;
  summarizerModelId: ChatModelId;
  /** Last successful compacting message it builds on (null: none). */
  baselineCompactingId: string | null;
  /** The messages it summarizes, oldest first. */
  messagesToCompact: ChatMessage[];
  /** What emitCompactingDone writes when a turn uses it. */
  done: CompactingDoneParams;
  codeBlocks?: string[];
  /** Its debits, billed by the using turn. */
  charges: DeductAndEmitCreditsParams[];
  /** Who wrote it and when (performance.now), for the turn that waits. */
  request: {
    apiProvider: string;
    providerModel: string;
    startedAtMs: number;
    endedAtMs: number;
  };
}

/** What a summary covers, known before it is written. */
export type PlannedSummary = Pick<
  PreparedSummary,
  "userId" | "summarizerModelId" | "baselineCompactingId" | "messagesToCompact"
>;

/** What the turn about to compact sees. */
export interface PreparedSummaryRequest {
  userId: string;
  summarizerModelId: ChatModelId;
  baselineCompactingId: string | null;
  messagesToCompactIds: readonly string[];
}

/**
 * Whether the turn may use the summary: exactly the same history, summarizer
 * and baseline. Pure, so every refusal reason is testable.
 */
export function matchPreparedSummary(
  prepared: PlannedSummary,
  request: PreparedSummaryRequest,
): "use" | BackgroundSummaryUnusedReason {
  if (prepared.userId !== request.userId) {
    return "branch-changed";
  }
  if (prepared.summarizerModelId !== request.summarizerModelId) {
    return "model-changed";
  }
  if (prepared.baselineCompactingId !== request.baselineCompactingId) {
    return "stale-anchor";
  }
  const covered = prepared.messagesToCompact.map((message) => message.id);
  const sharedPrefix = covered.every(
    (id, index) => request.messagesToCompactIds[index] === id,
  );
  if (!sharedPrefix) {
    return "branch-changed";
  }
  if (request.messagesToCompactIds.length !== covered.length) {
    return "stale-anchor";
  }
  return "use";
}

/** The last two user turns of the branch came close together. */
export function isActiveConversation(
  branchMessages: readonly Pick<ChatMessage, "role" | "createdAt">[],
): boolean {
  const userTurns = branchMessages
    .filter((message) => message.role === ChatMessageRole.USER)
    .map((message) => message.createdAt.getTime())
    .toSorted((a, b) => a - b);
  const last = userTurns.at(-1);
  const previous = userTurns.at(-2);
  return (
    last !== undefined &&
    previous !== undefined &&
    last - previous <= BACKGROUND_SUMMARY_ACTIVE_GAP_MS
  );
}

/**
 * Book an unused summary as our cost: its provider attempts get their own
 * absorption reason (ledgered = false, since no debit carries their ids). A
 * provider without attempt rows gets one here (unpaid-summary.ts).
 */
export async function absorbUnusedSummary(
  prepared: Pick<PreparedSummary, "id" | "charges">,
  reason: BackgroundSummaryUnusedReason,
  logger: EndpointLogger,
): Promise<void> {
  const generationIds = prepared.charges.flatMap((charge) =>
    charge.type === "model"
      ? [
          ...(charge.providerJob?.providerJobIds ?? []),
          ...(charge.providerJob?.providerJobId
            ? [charge.providerJob.providerJobId]
            : []),
        ]
      : [],
  );
  const credits = prepared.charges.reduce(
    (sum, charge) => sum + charge.amount,
    0,
  );
  for (const charge of prepared.charges) {
    if (charge.type === "model") {
      await absorbSummaryCharge(
        charge,
        {
          messageId: prepared.id,
          startedAt: new Date(),
          absorptionReason: BACKGROUND_SUMMARY_ABSORPTION_REASON,
        },
        logger,
      );
    }
  }
  try {
    const tagged = await db
      .update(providerGenerationAttempts)
      .set({
        absorptionReason: BACKGROUND_SUMMARY_ABSORPTION_REASON,
        ledgered: false,
      })
      .where(
        or(
          eq(providerGenerationAttempts.messageId, prepared.id),
          generationIds.length > 0
            ? inArray(providerGenerationAttempts.generationId, generationIds)
            : undefined,
        ),
      )
      .returning({ id: providerGenerationAttempts.id });
    logger.info("[Compacting] Background summary unused, cost absorbed", {
      summaryId: prepared.id,
      reason,
      charges: prepared.charges.length,
      credits,
      generationIds,
      taggedAttempts: tagged.length,
    });
  } catch (error) {
    logger.error("[Compacting] Could not tag an unused background summary", {
      summaryId: prepared.id,
      reason,
      generationIds,
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

/** Never keeps the process alive on its own (credit-holds.ts unrefTimer). */
function unrefTimer(handle: number | { unref?: () => void }): void {
  if (typeof handle === "object") {
    handle.unref?.();
  }
}

interface StoreEntry {
  userId: string;
  plan: Promise<PlannedSummary | null>;
  result: Promise<PreparedSummary | null>;
  expiry: ReturnType<typeof setTimeout>;
}

/** Prepared summaries by thread (at most one per thread). */
export class BackgroundSummaryStore {
  private readonly entries = new Map<string, StoreEntry>();

  constructor(
    private readonly deps: {
      absorb: (
        prepared: PreparedSummary,
        reason: BackgroundSummaryUnusedReason,
        logger: EndpointLogger,
      ) => Promise<void>;
      ttlMs: number;
    },
  ) {}

  /** Keep the summary a run is preparing for this thread. */
  put(
    threadId: string,
    userId: string,
    result: Promise<PreparedSummary | null>,
    logger: EndpointLogger,
    plan: Promise<PlannedSummary | null> = result,
  ): void {
    this.discard(threadId, "replaced", logger);
    const expiry = setTimeout(() => {
      if (this.entries.get(threadId)?.result === result) {
        this.discard(threadId, "expired", logger);
      }
    }, this.deps.ttlMs);
    unrefTimer(expiry);
    this.entries.set(threadId, { userId, plan, result, expiry });
    void this.releaseWhenEmpty(threadId, result);
  }

  /**
   * Most replies need no summary. The timer carries the async context of its
   * turn, so waiting out the ttl kept every finished turn in memory with it.
   */
  private async releaseWhenEmpty(
    threadId: string,
    result: Promise<PreparedSummary | null>,
  ): Promise<void> {
    const prepared = await result;
    const entry = this.entries.get(threadId);
    if (!prepared && entry?.result === result) {
      this.entries.delete(threadId);
      clearTimeout(entry.expiry);
    }
  }

  /** A summary is being prepared or waits for this thread. */
  has(threadId: string): boolean {
    return this.entries.has(threadId);
  }

  /**
   * The summary for the turn about to compact, or null (the turn runs the
   * live summary). Waits for one still being made only if it fits: it started
   * earlier than a new one would. Anything not used is booked as unused.
   */
  async take(
    threadId: string,
    request: PreparedSummaryRequest,
    logger: EndpointLogger,
    signal: AbortSignal,
    timing?: Pick<TurnTiming, "recordCompactionProvider">,
  ): Promise<PreparedSummary | null> {
    const entry = this.entries.get(threadId);
    if (!entry || signal.aborted) {
      return null;
    }
    this.entries.delete(threadId);
    clearTimeout(entry.expiry);
    // The summary started outside this turn. Stop waiting on the turn's
    // signal, then account for the unused summary if it eventually finishes.
    const cancelled = Promise.withResolvers<null>();
    const onAbort = (): void => cancelled.resolve(null);
    signal.addEventListener("abort", onAbort, { once: true });
    const waitStartedAt = performance.now();
    // Waiting for a summary this turn must refuse only delays its own one
    // (prod 2027-01-02 r1VohPNv: 24 s after a model switch).
    const plan = await Promise.race([entry.plan, cancelled.promise]);
    const verdict = plan ? matchPreparedSummary(plan, request) : "use";
    const prepared =
      verdict === "use"
        ? await Promise.race([entry.result, cancelled.promise])
        : null;
    signal.removeEventListener("abort", onAbort);
    if (signal.aborted) {
      void this.absorbWhenDone(entry.result, "cancelled", logger);
      return null;
    }
    if (verdict !== "use") {
      void this.absorbWhenDone(entry.result, verdict, logger);
    }
    if (!prepared) {
      return null;
    }
    // A summary still being written is the supplier's time for this turn too
    // (prod 2027-01-01 r1VohPNv: 39 s of it read as our own compaction).
    const { apiProvider, providerModel, startedAtMs, endedAtMs } =
      prepared.request;
    const supplierMs = Math.round(
      endedAtMs - Math.max(startedAtMs, waitStartedAt),
    );
    if (supplierMs > 0) {
      timing?.recordCompactionProvider({
        apiProvider,
        providerModel,
        estimatedInputTokens: prepared.done.inputTokens,
        inputMessageCount: prepared.messagesToCompact.length,
        requestedReasoningEffort: null,
        elapsedMs: supplierMs,
        sdkProviderMs: supplierMs,
        summaryChars: prepared.done.content.length,
      });
    }
    logger.info("[Compacting] Using the background summary", {
      summaryId: prepared.id,
      threadId,
      coveredMessages: prepared.messagesToCompact.length,
      charges: prepared.charges.length,
    });
    return prepared;
  }

  /** Drop this thread's summary; once finished it is booked as unused. */
  discard(
    threadId: string,
    reason: BackgroundSummaryUnusedReason,
    logger: EndpointLogger,
  ): void {
    const entry = this.entries.get(threadId);
    if (!entry) {
      return;
    }
    this.entries.delete(threadId);
    clearTimeout(entry.expiry);
    void this.absorbWhenDone(entry.result, reason, logger);
  }

  private async absorbWhenDone(
    result: Promise<PreparedSummary | null>,
    reason: BackgroundSummaryUnusedReason,
    logger: EndpointLogger,
  ): Promise<void> {
    const prepared = await result;
    if (prepared) {
      await this.deps.absorb(prepared, reason, logger);
    }
  }
}

export const backgroundSummaries = new BackgroundSummaryStore({
  absorb: absorbUnusedSummary,
  ttlMs: BACKGROUND_SUMMARY_TTL_MS,
});

export interface BackgroundSummaryParams {
  threadId: string;
  user: JwtPayloadType;
  userId: string;
  /** Tip of the branch after the reply: the next user message's parent. */
  lastMessageId: string;
  model: ChatModelId;
  modelConfig: ChatModelOption;
  threadProviderModel: Parameters<
    typeof resolveCompactingModel
  >[0]["threadProviderModel"];
  availability: AgentEnvAvailability;
  skill: string | null;
  systemPrompt: string;
  tools: Parameters<typeof shouldTriggerCompacting>[0]["tools"];
  compactTrigger: number;
  /** Credits left after the reply (the summary's affordability gate). */
  remainingCredits: number;
  timezone: string;
  rootFolderId: DefaultFolderId;
  locale: CountryLanguage;
  logger: EndpointLogger;
  toolExecutionContext: ToolExecutionContext;
  wsEmit: MessagesWsEmit;
  emitTitle: EmitThreadTitleFn;
}

/**
 * After a reply: start the next turn's summary in the background when that
 * turn would block on one. Never throws, never delays the reply.
 */
export function scheduleBackgroundSummary(
  params: BackgroundSummaryParams,
): void {
  // Test runs replay recorded provider calls by order: an extra summary call
  // would shift every later recording. Fixture threads never prepare one.
  if (
    coreEnv.NODE_ENV === Environment.TEST ||
    params.toolExecutionContext.fixtureScopeId ||
    params.threadId.startsWith("e2e:")
  ) {
    return;
  }
  if (
    params.modelConfig.apiProvider === ApiProvider.NATIVE_AGENT ||
    params.modelConfig.apiProvider === ApiProvider.CLAUDE_CODE ||
    // Keep NanoGPT on demand unless the route has a measured latency cap.
    (params.modelConfig.apiProvider === ApiProvider.NANO_GPT &&
      getSlowRouteCap(params.modelConfig) === undefined) ||
    params.compactTrigger === Number.MAX_SAFE_INTEGER
  ) {
    return;
  }
  const plan = Promise.withResolvers<PlannedSummary | null>();
  const result = prepareBackgroundSummary(params, plan.resolve).catch(
    (error: Error): null => {
      params.logger.error("[Compacting] Background summary crashed", {
        threadId: params.threadId,
        error: error instanceof Error ? error.message : String(error),
      });
      return null;
    },
  );
  // A run that ends before it has a plan has none.
  void result.then(() => plan.resolve(null));
  backgroundSummaries.put(
    params.threadId,
    params.userId,
    result,
    params.logger,
    plan.promise,
  );
}

async function prepareBackgroundSummary(
  params: BackgroundSummaryParams,
  announce: (plan: PlannedSummary) => void,
): Promise<PreparedSummary | null> {
  const { logger, threadId, user, userId, toolExecutionContext } = params;
  const check = await shouldTriggerCompacting({
    threadId,
    currentUserMessageId: null,
    userId,
    parentMessageId: params.lastMessageId,
    isIncognito: false,
    systemPrompt: params.systemPrompt,
    tools: params.tools,
    modelConfig: params.modelConfig,
    timezone: params.timezone,
    rootFolderId: params.rootFolderId,
    locale: params.locale,
    logger,
    compactTrigger: params.compactTrigger,
    anticipateNextUser: true,
    toolExecutionContext,
  });
  // The next turn still checks the actual prompt and confirms the same branch.
  if (
    !check.shouldCompact ||
    check.failedCompactingMessage ||
    !isActiveConversation(check.branchMessages)
  ) {
    return null;
  }
  const summarizer = resolveCompactingModel({
    modelConfig: params.modelConfig,
    threadProviderModel: params.threadProviderModel,
    user,
    availability: params.availability,
    logger,
    toolExecutionContext,
  });
  if (!chatMediaNames(toolExecutionContext)) {
    startChatMediaNames(toolExecutionContext, user, params.locale, logger);
  }
  const historyMessages = await toAiSdkMessages(
    check.branchMessages,
    logger,
    params.timezone,
    params.rootFolderId,
    summarizer.modelConfig,
    undefined,
    toolExecutionContext,
  );
  // An attachment the summarizer cannot read needs the turn's bridge (a
  // separate billed call): that history keeps the live summary.
  const needsBridge = historyMessages.some(
    (message) =>
      Array.isArray(message.content) &&
      message.content.some((part) =>
        attachmentPartNeedsBridge(part, summarizer.modelConfig.inputs),
      ),
  );
  if (needsBridge) {
    return null;
  }

  const planned: PlannedSummary = {
    userId,
    summarizerModelId: summarizer.modelConfig.id,
    baselineCompactingId: check.lastCompactingMessage?.id ?? null,
    messagesToCompact: check.messagesToCompact,
  };
  announce(planned);
  const id = uuidv4();
  const compactingMessages = await buildSummarizerMessages({
    historyMessages,
    compactingMessageId: id,
    createdAt: new Date(),
    model: params.model,
    skill: params.skill,
    timezone: params.timezone,
    logger,
  });
  const ctx = new ToolExecutionContextImpl({
    sequenceId: uuidv4(),
    initialParentId: null,
    initialAssistantMessageId: uuidv4(),
    isIncognito: false,
    logger,
    creditsT: creditsScopedTranslation.scopedT(params.locale).t,
    locale: params.locale,
    wsEmit: params.wsEmit,
    emitTitle: params.emitTitle,
    streamRunId: undefined,
    toolExecutionContext,
  });
  const charges: DeductAndEmitCreditsParams[] = [];
  ctx.dbWriter.deferredCharges = charges;
  const captured: { done: CompactingDoneParams | null; codeBlocks?: string[] } =
    { done: null };
  const startedAt = performance.now();
  const outcome = await runCompactingLLM({
    compactingMessages,
    providerModel: summarizer.providerModel,
    modelConfig: summarizer.modelConfig,
    remainingCredits: params.remainingCredits,
    triggerTokens: params.compactTrigger,
    promptTokens: check.totalTokens,
    model: params.model,
    compactingMessageId: id,
    threadId,
    isIncognito: false,
    messagesToCompact: check.messagesToCompact,
    attachmentMessages: check.branchMessages.filter(
      (message) => !message.metadata?.compactingFailed,
    ),
    user,
    abortSignal: new AbortController().signal,
    ctx,
    logger,
    toolExecutionContext,
    background: {
      onDone: (done, codeBlocks): void => {
        captured.done = done;
        captured.codeBlocks = codeBlocks;
      },
    },
  });
  const endedAt = performance.now();
  const done = captured.done;
  const finished =
    outcome.status === "done" ||
    (outcome.status === "no-finish" && outcome.interruption === null);
  if (!finished || !done || !done.content.trim()) {
    const failure = { id, charges };
    if (outcome.status === "input-unaffordable") {
      logger.info("[Compacting] Background summary skipped for credits", {
        threadId,
        summaryId: id,
      });
    } else {
      logger.error("[Compacting] Background summary failed", {
        threadId,
        summaryId: id,
        status: outcome.status,
        model: summarizer.modelConfig.id,
        error:
          outcome.status === "stream-error" || outcome.status === "exception"
            ? outcome.error.message
            : null,
      });
    }
    if (charges.length > 0) {
      await absorbUnusedSummary(failure, "failed", logger);
    }
    return null;
  }
  logger.info("[Compacting] Background summary ready", {
    threadId,
    summaryId: id,
    model: summarizer.modelConfig.id,
    coveredMessages: check.messagesToCompact.length,
    promptTokens: done.inputTokens,
    summaryTokens: done.outputTokens,
    elapsedMs: Math.round(performance.now() - startedAt),
  });
  return {
    id,
    threadId,
    ...planned,
    done,
    codeBlocks: captured.codeBlocks,
    charges,
    request: {
      apiProvider: summarizer.modelConfig.apiProvider,
      providerModel: summarizer.modelConfig.providerModel,
      startedAtMs: startedAt,
      endedAtMs: endedAt,
    },
  };
}
