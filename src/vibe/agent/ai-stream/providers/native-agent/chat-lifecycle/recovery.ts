import "server-only";

import { clearInterval, setInterval } from "node:timers";

import {
  and,
  asc,
  desc,
  eq,
  gte,
  isNotNull,
  isNull,
  like,
  or,
  sql,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { cronTasks } from "next-vibe/tasks/cron/db";
import { resolveTaskOwnerUser } from "next-vibe/tasks/cron/resolve-task-user";
import { CronTaskStatus } from "next-vibe/tasks/enum";
import { v5 } from "uuid";

import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import {
  ownsNativeWalletRun,
  readNativeWalletRun,
} from "@/credits/native-wallet/settlement";
import {
  CREDIT_HOLD_KEEPALIVE_MS,
  CreditRepository,
} from "@/credits/repository";
import { CreditUsageChannel } from "@/credits/usage-channel";
import { runWithChatCreditUsage } from "@/credits/usage-channel-context";

import { chatMessages, chatThreads } from "../../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../../chat/enum";
import { createMessagesEmitter } from "../../../../chat/threads/[threadId]/messages/emitter";
import { stripThinkTags } from "../../../../media/text-to-speech/content-processing";
import { ApiProvider } from "../../../../models/models";
import { isOwnerMetered } from "../../../../usage-meter/policy";
import { AgentUsageMeterRepository } from "../../../../usage-meter/repository";
import { OwnerUsageRun } from "../../../../usage-meter/stream-meter";
import {
  type ChatModelOption,
  chatModelOptionsIndex,
  chatModelOptionsPool,
} from "../../../models";
import { nativeAgentSessions } from "../../../providers/native-agent/db";
import {
  followNativeWorker,
  type NativeWorkerTarget,
  openNativeWorkerJournal,
} from "../../../providers/native-agent/supervision/client";
import { isProcessLive } from "../../../providers/native-agent/supervision/process-identity";
import type {
  NativeAppRun,
  NativeTerminal,
} from "../../../providers/native-agent/supervision/protocol";
import { releaseQueuedRows } from "../../../repository/intake/queue-release";
import { buildSseMessageRow } from "../../../repository/messages/db-writer/sse-row";
import { StreamErrorType } from "../../../repository/run-state/constants";
import { LocalStreamRuns } from "../../../repository/run-state/local-stream-runs";
import { emitStreamingState } from "../../../repository/run-state/streaming-state";
import { STALE_RUN_LOCAL_THRESHOLD_MINUTES } from "../../../stale-runs/constants";
import { scopedTranslation as streamTranslation } from "../../../stream/i18n";
import { finishNativePacingRun } from "../billing/native-admission";
import {
  createNativeRunMeter,
  nativeTurnCostEvent,
} from "../billing/native-run-meter";
import {
  nativeChatFence,
  nativeChatTargets,
  nativeClaimFields,
  nativeClaimGuard,
  type NativeClaimRow,
} from "./claim";
import { scopedTranslation } from "./i18n";
import {
  type NativeProjection,
  projectNativeRecord,
  readNativeCursor,
} from "./projection";
import { flushNativeChatSteers } from "./steer";

/** Let the process exit while this timer is pending (Node timers only). */
function allowProcessExit(timer: number | NodeJS.Timeout): void {
  if (typeof timer !== "number") {
    timer.unref();
  }
}

declare global {
  var __vibeNativeChatFollowers: Set<string> | undefined;
}

const followers = (globalThis.__vibeNativeChatFollowers ??= new Set());

async function findProjection(
  threadId: string,
  runId: string,
  app: NativeAppRun,
  model: ChatModelOption,
): Promise<NativeProjection> {
  if (app.chat) {
    return { ...app.chat, modelId: model.id };
  }
  const [partial] = await db
    .select({
      id: chatMessages.id,
      parentId: chatMessages.parentId,
      sequenceId: chatMessages.sequenceId,
      skill: chatMessages.skill,
    })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.threadId, threadId),
        eq(chatMessages.role, ChatMessageRole.ASSISTANT),
        eq(chatMessages.model, model.id),
        gte(chatMessages.createdAt, new Date(app.createdAt)),
      ),
    )
    .orderBy(asc(chatMessages.createdAt))
    .limit(1);
  const [previous] = partial
    ? []
    : await db
        .select({ id: chatMessages.id, skill: chatMessages.skill })
        .from(chatMessages)
        .where(
          and(
            eq(chatMessages.threadId, threadId),
            sql`${chatMessages.metadata}->>'isQueued' IS DISTINCT FROM 'true'`,
          ),
        )
        .orderBy(desc(chatMessages.createdAt))
        .limit(1);
  const id = v5(`vibe/native-chat/assistant/${threadId}/${runId}`, v5.URL);
  return {
    assistantId: partial?.id ?? id,
    parentId: partial?.parentId ?? previous?.id ?? null,
    sequenceId: partial?.sequenceId ?? id,
    modelId: model.id,
    skill: partial?.skill ?? previous?.skill ?? null,
  };
}

function nativeModel(app: NativeAppRun): ChatModelOption | undefined {
  return (
    (app.chat && chatModelOptionsIndex[app.chat.modelId]) ||
    chatModelOptionsPool.find(
      (model) =>
        (model.apiProvider === ApiProvider.NATIVE_AGENT ||
          model.apiProvider === ApiProvider.CLAUDE_CODE) &&
        (model.providerModel === `${app.cli}:${app.model}` ||
          (app.cli === "claude" && model.providerModel === app.model)),
    )
  );
}

/** A gateway reply closes the preceding assistant bubble in the live writer. */
async function findPostGatewayProjection(params: {
  projection: NativeProjection;
  threadId: string;
  runId: string;
  reply: { callId: string; sequence: number } | null | undefined;
}): Promise<{ projection: NativeProjection; after: number }> {
  const { projection, threadId, runId, reply } = params;
  if (!reply) {
    return { projection, after: 0 };
  }
  const [tool] = await db
    .select({ id: chatMessages.id })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.threadId, threadId),
        eq(chatMessages.sequenceId, projection.sequenceId),
        eq(chatMessages.role, ChatMessageRole.TOOL),
        sql`${chatMessages.metadata}->'toolCall'->>'toolCallId' = ${reply.callId}`,
      ),
    )
    .limit(1);
  if (!tool) {
    return { projection, after: 0 };
  }
  const [existing] = await db
    .select({ id: chatMessages.id })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.threadId, threadId),
        eq(chatMessages.sequenceId, projection.sequenceId),
        eq(chatMessages.role, ChatMessageRole.ASSISTANT),
        eq(chatMessages.parentId, tool.id),
      ),
    )
    .orderBy(asc(chatMessages.createdAt))
    .limit(1);
  return {
    projection: {
      ...projection,
      assistantId:
        existing?.id ??
        v5(
          `vibe/native-chat/assistant/${threadId}/${runId}/${tool.id}`,
          v5.URL,
        ),
      parentId: tool.id,
    },
    after: reply.sequence,
  };
}

async function finishNativeChat(params: {
  target: NativeWorkerTarget;
  app: NativeAppRun;
  thread: NativeClaimRow;
  projection: NativeProjection;
  model: ChatModelOption;
  terminal: NativeTerminal;
  gatewayPending: boolean;
  identity: NonNullable<Awaited<ReturnType<typeof resolveTaskOwnerUser>>>;
  logger: EndpointLogger;
}): Promise<void> {
  const {
    target,
    app,
    projection,
    thread,
    model,
    terminal,
    gatewayPending,
    identity,
    logger,
  } = params;
  const fence = target.key;
  const { user, locale } = identity;
  const [active] = await db
    .select({ id: chatThreads.id })
    .from(chatThreads)
    .where(nativeClaimGuard(fence));
  if (!active) {
    return;
  }
  await flushNativeChatSteers({
    thread,
    user,
    logger,
    targets: [target],
    answerId: projection.assistantId,
  });
  const meter = createNativeRunMeter(model);
  const journal = openNativeWorkerJournal(target);
  if (!meter || !journal) {
    return;
  }
  let workerClaimed: boolean;
  try {
    workerClaimed = journal.workerPid() !== null;
    meter.noteSeedChars(app.seedChars);
    let cursor = 0;
    let evidence = false;
    for (
      let page = journal.read(cursor);
      page.length > 0;
      page = journal.read(cursor)
    ) {
      for (const { sequence, entry } of page) {
        cursor = sequence;
        if (entry.type === "steered" || entry.type === "settled") {
          continue;
        }
        if (
          evidence ||
          entry.type !== "turn-end" ||
          entry.costUsd !== undefined ||
          entry.finalText
        ) {
          meter.observe(nativeTurnCostEvent(entry, app.priorCostUsd));
          evidence = true;
        }
      }
    }
  } finally {
    journal.close();
  }
  const reading = meter.reading();
  const ownerMetered = app.chat?.ownerMetered ?? isOwnerMetered(user, "local");
  const needsWalletReconciliation =
    reading.requestCount > 0 && !ownerMetered && !app.walletReceipts;
  if (!ownerMetered && app.walletReceipts) {
    const [reply] = await db
      .select({ content: chatMessages.content })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.id, projection.assistantId),
          eq(chatMessages.threadId, thread.id),
          eq(chatMessages.role, ChatMessageRole.ASSISTANT),
        ),
      );
    const assistantMessageId = stripThinkTags(reply?.content ?? "").trim()
      ? projection.assistantId
      : undefined;
    const debit = await runWithChatCreditUsage(
      thread.rootFolderId,
      thread.id,
      user.leadId,
      { channel: CreditUsageChannel.WEB },
      () =>
        CreditRepository.deductCreditsForModelUsage(
          user,
          reading.credits,
          model.id,
          logger,
          creditsTranslation.scopedT(locale).t,
          locale,
          {
            upstreamCostUsd: 0,
            fallbackCostUsd: reading.usd,
            upstreamProvider: null,
            billingBasis: "token_price",
            requestType: "chat-turn",
          },
          model.apiProvider,
          {
            cachedInputTokens: reading.cachedInputTokens,
            cacheWriteTokens: reading.cacheWriteTokens,
          },
          undefined,
          undefined,
          { runId: fence.runId, threadId: fence.threadId },
          undefined,
          undefined,
          assistantMessageId,
        ),
    );
    if (!debit.success) {
      logger.error("[NativeChat] Recovered wallet debit failed", {
        threadId: thread.id,
        runId: fence.runId,
        error: debit.message,
      });
      return;
    }
  } else if (needsWalletReconciliation) {
    logger.error(
      "[NativeChat] Recovered wallet settlement needs reconciliation",
      {
        threadId: thread.id,
        runId: fence.runId,
        requestCount: reading.requestCount,
      },
    );
  } else if (reading.requestCount > 0) {
    const usage = new OwnerUsageRun({
      runId: fence.runId,
      actorId: fence.ownerKey,
      model,
    });
    usage.bindNativeMeter(() => reading);
    const measurement = await usage.measure({
      modelId: model.id,
      provider: model.apiProvider,
      mainTurn: true,
      listedCredits: reading.credits,
      settlement:
        terminal.status === "completed" && !gatewayPending
          ? "completed-turn"
          : "ended-early",
    });
    await AgentUsageMeterRepository.record({
      runId: fence.runId,
      chargeKey: "turn",
      actorId: fence.ownerKey,
      threadId: thread.id,
      messageId: projection.assistantId,
      feature: model.id,
      modelId: model.id,
      measurement,
    });
  }
  const pacingFinished = await finishNativePacingRun({
    providerModel: model.providerModel,
    runId: fence.runId,
    threadId: fence.threadId,
    actorId: fence.ownerKey,
    reading: reading.requestCount > 0 || !workerClaimed ? reading : null,
    locale,
    logger,
  });
  if (!pacingFinished) {
    return;
  }
  const updatedAt = new Date();
  const { PendingCalls } =
    await import("next-vibe/execute-tool/repository/pending-calls");
  const hasPendingCall = await PendingCalls.hasForThread(thread.id);
  const result = await db.transaction(async (tx) => {
    const [current] = await tx
      .select({ state: chatThreads.streamingState })
      .from(chatThreads)
      .where(nativeClaimGuard(fence))
      .for("no key update");
    if (!current) {
      return null;
    }
    const [task] = await tx
      .select({ id: cronTasks.id })
      .from(cronTasks)
      .where(
        and(
          sql`${cronTasks.taskInput}->>'threadId' = ${thread.id}`,
          or(
            eq(cronTasks.lastExecutionStatus, CronTaskStatus.RUNNING),
            and(
              eq(cronTasks.enabled, true),
              like(cronTasks.routeId, "resume-stream%"),
            ),
          ),
        ),
      )
      .limit(1);
    const [approval] = await tx
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.threadId, thread.id),
          eq(chatMessages.role, ChatMessageRole.TOOL),
          eq(chatMessages.sequenceId, projection.sequenceId),
          sql`${chatMessages.metadata}->'toolCall'->>'requiresConfirmation' = 'true'`,
          sql`${chatMessages.metadata}->'toolCall'->>'waitingForConfirmation' IS DISTINCT FROM 'false'`,
          sql`${chatMessages.metadata}->'toolCall'->>'isConfirmed' IS DISTINCT FROM 'true'`,
        ),
      )
      .limit(1);
    const state =
      task || hasPendingCall
        ? ThreadStreamingState.WAITING
        : ThreadStreamingState.IDLE;
    const [assistant] = await tx
      .update(chatMessages)
      .set({
        metadata: sql`coalesce(${chatMessages.metadata}, '{}'::jsonb) || ${JSON.stringify(
          {
            isStreaming: false,
            promptTokens: reading.inputTokens,
            completionTokens: reading.outputTokens,
            cachedInputTokens: reading.cachedInputTokens,
            cacheWriteTokens: reading.cacheWriteTokens,
            totalTokens: reading.inputTokens + reading.outputTokens,
            ...(needsWalletReconciliation
              ? { nativeWalletSettlement: { runId: fence.runId, reading } }
              : {}),
          },
        )}::jsonb`,
        updatedAt,
      })
      .where(
        and(
          eq(chatMessages.id, projection.assistantId),
          eq(chatMessages.threadId, thread.id),
        ),
      )
      .returning();
    const incomplete =
      gatewayPending ||
      terminal.status === "failed" ||
      terminal.status === "lost" ||
      terminal.status === "resume-mismatch";
    const content = scopedTranslation.scopedT(locale).t("lost");
    const [error] =
      incomplete && !approval
        ? await tx
            .insert(chatMessages)
            .values({
              id: v5(
                `vibe/native-chat/lost/${thread.id}/${fence.runId}`,
                v5.URL,
              ),
              threadId: thread.id,
              role: ChatMessageRole.ERROR,
              content,
              parentId: assistant?.id ?? null,
              sequenceId: projection.sequenceId,
              errorType: StreamErrorType.STREAM_INTERRUPTED,
            })
            .onConflictDoNothing({ target: chatMessages.id })
            .returning()
        : [];
    await tx
      .update(nativeAgentSessions)
      .set({ status: "dirty", leaseRunId: null, updatedAt })
      .where(
        and(
          eq(nativeAgentSessions.threadId, thread.id),
          eq(nativeAgentSessions.leaseRunId, fence.runId),
        ),
      );
    const cancelled = current.state === ThreadStreamingState.ABORTING;
    const released = cancelled
      ? await releaseQueuedRows(tx, thread.id, "turn-ended", updatedAt)
      : [];
    await tx
      .update(chatThreads)
      .set({
        streamingState: state,
        streamingRunId: null,
        streamingHeartbeatAt: null,
        updatedAt,
      })
      .where(nativeClaimGuard(fence));
    return {
      assistant,
      error,
      state,
      approval: !!approval,
      cancelled,
      released,
    };
  });
  if (!result) {
    return;
  }
  const emit = createMessagesEmitter(logger, user, {
    threadId: thread.id,
    rootFolderId: thread.rootFolderId,
  });
  await emitStreamingState({
    threadId: thread.id,
    state: result.state,
    logger,
    user,
    rootFolderId: thread.rootFolderId,
    subFolderId: thread.folderId,
    updatedAt,
  });
  const rows = [result.assistant, result.error].flatMap((row) =>
    row ? [buildSseMessageRow({ ...row, metadata: row.metadata ?? {} })] : [],
  );
  if (rows.length > 0) {
    emit("message-created", {
      responseData: { messages: rows, streamingState: result.state },
    });
  }
  for (const row of result.released) {
    emit("message-created", {
      responseData: {
        messages: [
          buildSseMessageRow({
            ...row,
            threadId: thread.id,
            role: ChatMessageRole.USER,
            updatedAt,
            metadata: { ...row.metadata, isQueued: false },
          }),
        ],
        streamingState: result.state,
      },
    });
  }
  emit("stream-finished", { responseData: { streamingState: result.state } });

  if (
    !result.cancelled &&
    !gatewayPending &&
    terminal.status === "completed" &&
    result.state === ThreadStreamingState.IDLE &&
    !result.approval &&
    !needsWalletReconciliation
  ) {
    const { processNextQueuedMessage } =
      await import("../../../repository/intake/queue");
    await processNextQueuedMessage(
      thread.id,
      logger,
      user,
      locale,
      streamTranslation.scopedT(locale).t,
      thread.rootFolderId,
      0,
    );
  }
}

/** Recover only a worker already present on disk. This module has no launch entry point. */
export function attachNativeChat(
  thread: NativeClaimRow,
  locale: CountryLanguage,
  logger: EndpointLogger,
  stale = false,
): boolean {
  const fence = nativeChatFence(thread);
  if (!fence) {
    return false;
  }
  const target = nativeChatTargets(fence).at(-1);
  if (!target) {
    return false;
  }
  const local = LocalStreamRuns.get(thread.id);
  if (local?.runId === fence.runId || followers.has(fence.runId)) {
    return true;
  }
  const journal = openNativeWorkerJournal(target);
  const savedApp = journal?.appRun();
  const ownerAlive =
    savedApp !== null &&
    savedApp !== undefined &&
    isProcessLive(savedApp.ownerProcess);
  const gateway = ownerAlive ? undefined : journal?.gatewayState();
  journal?.close();
  if ((!savedApp && !stale) || ownerAlive) {
    return true;
  }
  followers.add(fence.runId);
  void (async (): Promise<void> => {
    const [lease] = savedApp
      ? []
      : await db
          .select({
            cli: nativeAgentSessions.cli,
            model: nativeAgentSessions.model,
            updatedAt: nativeAgentSessions.updatedAt,
          })
          .from(nativeAgentSessions)
          .where(
            and(
              eq(nativeAgentSessions.threadId, thread.id),
              eq(nativeAgentSessions.leaseRunId, fence.runId),
            ),
          )
          .limit(1);
    const app =
      savedApp ??
      (lease
        ? {
            cli: lease.cli,
            model: lease.model,
            ownerProcess: "",
            gateway: false,
            walletReceipts: false,
            seedChars: 0,
            createdAt: lease.updatedAt.getTime(),
          }
        : null);
    if (!app) {
      logger.error(
        "[NativeChat] Detached run has no application journal or session lease",
        {
          threadId: thread.id,
          runId: fence.runId,
        },
      );
      return;
    }
    const identity = await resolveTaskOwnerUser(
      { type: "user", userId: fence.ownerKey },
      locale,
      logger,
    );
    const model = nativeModel(app);
    if (!identity || !model) {
      logger.error(
        "[NativeChat] Could not restore native run identity or model",
        {
          threadId: thread.id,
          runId: fence.runId,
        },
      );
      return;
    }
    const { projection, after: gatewayCursor } =
      await findPostGatewayProjection({
        projection: await findProjection(thread.id, fence.runId, app, model),
        threadId: thread.id,
        runId: fence.runId,
        reply: gateway?.lastReply,
      });
    const after = Math.max(
      gatewayCursor,
      await readNativeCursor(projection.assistantId, fence, target.key.attempt),
    );
    let terminal: NativeTerminal | undefined;
    const detach = new AbortController();
    const walletRun = app.walletReceipts
      ? await readNativeWalletRun(fence.runId)
      : undefined;
    const holdIds =
      walletRun &&
      ownsNativeWalletRun(walletRun, {
        runId: fence.runId,
        threadId: fence.threadId,
        actorId: fence.ownerKey,
        modelId: model.id,
      })
        ? walletRun.holdIds
        : [];
    const refreshHolds = async (): Promise<void> => {
      const [current] = await db
        .select({ id: chatThreads.id })
        .from(chatThreads)
        .where(nativeClaimGuard(fence));
      if (!current) {
        detach.abort();
        return;
      }
      await CreditRepository.extendCreditHolds(holdIds, logger);
    };
    const keepAlive =
      holdIds.length > 0
        ? setInterval(() => {
            void refreshHolds().catch((error: Error) => {
              logger.error("[NativeChat] Recovered hold keepalive failed", {
                runId: fence.runId,
                error: parseError(error),
              });
            });
          }, CREDIT_HOLD_KEEPALIVE_MS)
        : null;
    if (keepAlive) {
      allowProcessExit(keepAlive);
    }
    try {
      await followNativeWorker(target, {
        after,
        detachSignal: detach.signal,
        settleUnclaimed: () =>
          stale ||
          Date.now() >=
            app.createdAt + STALE_RUN_LOCAL_THRESHOLD_MINUTES * 60_000,
        onRecord: async (record) => {
          if (record.entry.type === "settled") {
            terminal = record.entry;
          }
          const status = await projectNativeRecord({
            fence,
            thread,
            attempt: target.key.attempt,
            projection,
            record,
            user: identity.user,
            logger,
          });
          if (status === "superseded") {
            detach.abort();
          }
        },
      });
    } finally {
      if (keepAlive) {
        clearInterval(keepAlive);
      }
    }
    if (!detach.signal.aborted && !terminal) {
      const currentJournal = openNativeWorkerJournal(target);
      try {
        terminal = currentJournal?.terminal();
      } finally {
        currentJournal?.close();
      }
    }
    if (!detach.signal.aborted && terminal) {
      await finishNativeChat({
        target,
        app,
        thread,
        projection,
        model,
        terminal,
        gatewayPending: gateway?.pending ?? false,
        identity,
        logger,
      });
    }
  })()
    .catch((error: Error) => {
      logger.error("[NativeChat] Recovery failed", {
        threadId: thread.id,
        runId: fence.runId,
        error: parseError(error),
      });
    })
    .finally(() => followers.delete(fence.runId));
  return true;
}

/** Boot scan follows current local claims immediately, without a stale heartbeat grace period. */
export async function recoverNativeChatsAtBoot(
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<number> {
  const threads = await db
    .select(nativeClaimFields)
    .from(chatThreads)
    .where(
      and(
        isNotNull(chatThreads.streamingRunId),
        isNotNull(chatThreads.userId),
        isNull(chatThreads.loopInstanceId),
        isNull(chatThreads.originInstanceId),
        or(
          eq(chatThreads.streamingState, ThreadStreamingState.STREAMING),
          eq(chatThreads.streamingState, ThreadStreamingState.ABORTING),
        ),
      ),
    );
  return threads.filter((thread) => attachNativeChat(thread, locale, logger))
    .length;
}
