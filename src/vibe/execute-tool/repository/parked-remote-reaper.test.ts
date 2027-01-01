/**
 * Parked remote-call reaper.
 *
 * Prod 2026-10-30..12-15: 46 AI runs parked for a peer's result that never
 * came (the peer was offline, or the parking process restarted and took the
 * deadline timer with it). Nothing ever failed them. The reaper must fail
 * exactly those, revive the runs it settles on time, settle an old backlog
 * without starting turns, leave live calls alone, and never fire a parked
 * task twice.
 */

import { afterAll, beforeAll, describe, expect, it, spyOn } from "bun:test";
import { eq, inArray, like } from "drizzle-orm";

import { chatMessages, chatThreads } from "../../agent/chat/db";
import { ChatMessageRole } from "../../agent/chat/enum";
import { DefaultFolderId } from "../../core/execution-context";
import { defaultLocale } from "../../core/i18n/core/config";
import { ErrorResponseTypes, fail } from "../../core/route/response.schema";
import { db } from "../../database";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { createEndpointLogger } from "../../logger/server";
import { scopedTranslation } from "../../platforms/ai/i18n";
import { remoteConnections } from "../../remote-connection/db";
import { SyncScopeSchema } from "../../remote-connection/schema";
import {
  type PeerPresence,
  PeerPresenceRepository,
} from "../../remote-connection/peer-presence";
import { cronTasks } from "../../tasks/cron/db";
import { CronTasksRepository } from "../../tasks/cron/repository";
import { CronTaskStatus } from "../../tasks/enum";
import { resolveTestAdminUser } from "../../tooling/testing/testing-suite/resolve-test-user";
import { CallbackMode } from "../constants";
import { scopedTranslation as revivalTranslation } from "../revival/i18n";
import { RevivalRepository } from "../revival/repository";
import { pendingCallResults } from "../db";
import { TaskCompletion } from "./completion";
import { PARKED_RESUME_TASK_PREFIX } from "./task-id";
import { pendingResultKey } from "./inbound-guards";
import {
  connectionForCallId,
  ParkedRemoteCallReaper,
  REMOTE_CALL_EXPIRED_MESSAGE,
} from "./parked-remote-reaper";
import { PendingCalls } from "./pending-calls";
import { REMOTE_PEER_LOST_MESSAGE } from "./remote-peer-lost";
import { RemoteDispatch } from "./remote";
import * as resultHandler from "./result-handler";
import { ResultSignals } from "./result-signals";

const MIN = 60_000;
const tag = crypto.randomUUID().slice(0, 8);
const offlinePeer = `reaper-off-${tag}`;
const livePeer = `reaper-live-${tag}`;
const offlinePeerUserId = crypto.randomUUID();
const livePeerUserId = crypto.randomUUID();
const remoteRunThreadId = crypto.randomUUID();
const remoteRunToolMessageId = crypto.randomUUID();
const directRemoteToolMessageId = crypto.randomUUID();
const awaitToolMessageId = crypto.randomUUID();
const callIdFor = (peer: string, name: string): string =>
  `remote-ws-${peer}-call-${name}-${tag}`;
const calls = {
  offlineFresh: callIdFor(offlinePeer, "fresh"),
  offlineBacklog: callIdFor(offlinePeer, "backlog"),
  racedBacklog: callIdFor(offlinePeer, "raced-backlog"),
  liveExpired: callIdFor(livePeer, "expired"),
  liveUnbounded: callIdFor(livePeer, "unbounded"),
  liveUnboundedDirect: callIdFor(livePeer, "unbounded-direct"),
  liveUnboundedAwait: callIdFor(livePeer, "unbounded-await"),
  resultBeforeRevival: callIdFor(livePeer, "received"),
  receivedBacklog: callIdFor(livePeer, "received-backlog"),
  failedReceiptBacklog: callIdFor(livePeer, "failed-receipt-backlog"),
  liveFresh: callIdFor(livePeer, "fresh"),
  settledOld: callIdFor(livePeer, "settled"),
};
const parkedId = (callId: string): string =>
  `${PARKED_RESUME_TASK_PREFIX}${callId}`;

const live: PeerPresence = {
  state: "live",
  reason: "peer-socket-live",
  liveSockets: 1,
  lastSeenAgeMs: 1_000,
};
const offline: PeerPresence = {
  state: "offline",
  reason: "peer-socket-closed",
  liveSockets: 0,
  lastSeenAgeMs: null,
};

describe("parked remote-call reaper", () => {
  let admin: JwtPrivatePayloadType;
  const logger = createEndpointLogger(false, defaultLocale);

  async function park(
    callId: string,
    ageMinutes: number,
    toolMessageId: string | null = null,
  ): Promise<void> {
    await TaskCompletion.parkResumeStreamTask({
      taskId: callId,
      callbackMode: CallbackMode.WAKE_UP,
      threadId: crypto.randomUUID(),
      toolMessageId,
      leafMessageId: null,
      modelId: null,
      skillId: null,
      favoriteId: null,
      subAgentDepth: 0,
      ownerUserId: admin.id,
      selfInstanceId: null,
      logger,
    });
    const at = new Date(Date.now() - ageMinutes * MIN);
    await db
      .update(cronTasks)
      .set({ createdAt: at, updatedAt: at })
      .where(eq(cronTasks.id, parkedId(callId)));
  }

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    for (const [instanceId, remoteUserId] of [
      [offlinePeer, offlinePeerUserId],
      [livePeer, livePeerUserId],
    ] as const) {
      await db.insert(remoteConnections).values({
        userId: admin.id,
        instanceId,
        remoteUrl: "http://localhost:3999",
        token: "",
        leadId: admin.leadId,
        isActive: true,
        isReverseEntry: true,
        transportMode: "reverse-ws",
        remoteTransportMode: "direct-http",
        remoteUserId,
        syncScope: SyncScopeSchema.parse({}),
      });
    }
    await park(calls.offlineFresh, 2);
    await park(calls.offlineBacklog, 3 * 24 * 60);
    await park(calls.racedBacklog, 3 * 24 * 60);
    await park(calls.liveExpired, 18);
    await db.insert(chatThreads).values({
      id: remoteRunThreadId,
      userId: admin.id,
      rootFolderId: DefaultFolderId.PRIVATE,
      title: "Parked remote run fixture",
    });
    await db.insert(chatMessages).values({
      id: remoteRunToolMessageId,
      threadId: remoteRunThreadId,
      role: ChatMessageRole.TOOL,
      metadata: {
        toolCall: {
          toolCallId: calls.liveUnbounded,
          toolName: "execute-tool",
          args: { toolName: `${livePeer}__ai-run` },
        },
      },
    });
    await park(calls.liveUnbounded, 18, remoteRunToolMessageId);
    await db.insert(chatMessages).values({
      id: awaitToolMessageId,
      threadId: remoteRunThreadId,
      role: ChatMessageRole.TOOL,
      metadata: {
        toolCall: {
          toolCallId: crypto.randomUUID(),
          toolName: "await-task",
          args: { taskId: calls.liveUnboundedAwait },
        },
      },
    });
    PendingCalls.register({
      callId: calls.liveUnboundedAwait,
      instanceId: livePeer,
      toolName: "ai-run",
      threadId: null,
      toolMessageId: null,
      userId: admin.id,
      deadlineMs: RemoteDispatch.pendingDeadlineMs(0),
      onDeadline: async () => undefined,
    });
    await RemoteDispatch.storePendingCallId(awaitToolMessageId, calls.liveUnboundedAwait, logger);
    PendingCalls.discard(calls.liveUnboundedAwait);
    await park(calls.liveUnboundedAwait, 18, awaitToolMessageId);
    await db.insert(chatMessages).values({
      id: directRemoteToolMessageId,
      threadId: remoteRunThreadId,
      role: ChatMessageRole.TOOL,
      metadata: {
        toolCall: {
          toolCallId: calls.liveUnboundedDirect,
          toolName: `${livePeer}__ai-run`,
          args: {},
        },
      },
    });
    await park(calls.liveUnboundedDirect, 18, directRemoteToolMessageId);
    // The peer committed its result but did not revive the park. The sweep
    // should use the result immediately while the peer and call are still live.
    await park(calls.resultBeforeRevival, 2);
    await park(calls.receivedBacklog, 45);
    await park(calls.failedReceiptBacklog, 46);
    await db.insert(pendingCallResults).values(
      [calls.resultBeforeRevival, calls.receivedBacklog].map((callId) => ({
        callId: pendingResultKey(admin.id, callId),
        status: "completed" as const,
        output: { result: { recovered: true } },
      })),
    );
    await db.insert(pendingCallResults).values({
      callId: pendingResultKey(admin.id, calls.failedReceiptBacklog),
      status: "failed",
      output: { message: "Remote endpoint refused the request" },
    });
    await park(calls.liveFresh, 2);
    await park(calls.settledOld, 3 * 24 * 60);
    await db
      .update(cronTasks)
      .set({
        taskInput: {
          threadId: crypto.randomUUID(),
          callbackMode: CallbackMode.WAKE_UP,
          wakeUpTaskId: calls.settledOld,
          wakeUpStatus: "completed",
        },
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * MIN),
      })
      .where(eq(cronTasks.id, parkedId(calls.settledOld)));
  });

  afterAll(async () => {
    await db.delete(chatThreads).where(eq(chatThreads.id, remoteRunThreadId));
    await db.delete(pendingCallResults).where(
      inArray(pendingCallResults.callId, [
        pendingResultKey(admin.id, calls.resultBeforeRevival),
        pendingResultKey(admin.id, calls.receivedBacklog),
        pendingResultKey(admin.id, calls.failedReceiptBacklog),
      ]),
    );
    await db
      .delete(cronTasks)
      .where(like(cronTasks.id, `${PARKED_RESUME_TASK_PREFIX}%${tag}`));
    await db
      .delete(remoteConnections)
      .where(inArray(remoteConnections.instanceId, [offlinePeer, livePeer]));
  });

  it("matches a callId to the longest connection label it was sent over", () => {
    const peers = [
      {
        instanceId: "atlas",
        isActive: true,
        transportMode: "reverse-ws" as const,
        remoteTransportMode: null,
        remoteUserId: null,
      },
      {
        instanceId: "atlas-be9df79a",
        isActive: true,
        transportMode: "reverse-ws" as const,
        remoteTransportMode: null,
        remoteUserId: null,
      },
    ];
    expect(
      connectionForCallId("remote-ws-atlas-be9df79a-call-1-abc", peers)
        ?.instanceId,
    ).toBe("atlas-be9df79a");
    expect(
      connectionForCallId("remote-ws-atlas-call-1-abc", peers)?.instanceId,
    ).toBe("atlas");
    expect(connectionForCallId("remote-ws-hermes-call-1", peers)).toBeNull();
  });

  it("keeps receipts for local and reconciled parked calls until revival can recover", async () => {
    const localCall = callIdFor(livePeer, "local-receipt");
    const reconciledCall = callIdFor(livePeer, "reconciled-receipt");
    const localKey = pendingResultKey(admin.id, localCall);
    const reconciledKey = pendingResultKey(admin.id, reconciledCall);
    const output = { result: { recovered: true } };
    const fire = spyOn(TaskCompletion, "enableAndFireParkedResumeTask").mockResolvedValue(false);
    const signal = spyOn(ResultSignals, "deliver").mockImplementation(() => undefined);
    try {
      for (const callId of [localCall, reconciledCall]) {
        PendingCalls.register({
          callId, instanceId: livePeer, toolName: "tool-help",
          threadId: callId === localCall ? remoteRunThreadId : null,
          toolMessageId: callId === reconciledCall ? remoteRunToolMessageId : null,
          userId: admin.id,
          deadlineMs: MIN, onDeadline: async () => undefined,
        });
      }
      await resultHandler.settleRemoteCallResult({
        callId: localCall, status: "completed", output, user: admin,
        locale: defaultLocale, logger,
      });
      await db.insert(pendingCallResults).values({
        callId: reconciledKey, status: "completed", output,
      });
      expect((await PendingCalls.getReconciled(reconciledCall))?.result).toEqual({
        status: "completed", output,
      });
      const receipts = await db.select({ key: pendingCallResults.callId })
        .from(pendingCallResults).where(inArray(pendingCallResults.callId, [localKey, reconciledKey]));
      expect(receipts.map(({ key }) => key).sort()).toEqual([localKey, reconciledKey].sort());
    } finally {
      PendingCalls.discard(localCall);
      PendingCalls.discard(reconciledCall);
      fire.mockRestore();
      signal.mockRestore();
      await db.delete(pendingCallResults).where(inArray(pendingCallResults.callId, [localKey, reconciledKey]));
    }
  });

  it("examines received results ahead of older parks when the sweep batch fills", async () => {
    const presence = spyOn(PeerPresenceRepository, "resolve").mockResolvedValue(offline);
    try {
      const result = await ParkedRemoteCallReaper.sweep({
        batchSize: 2,
        timelyWindowMs: 5 * MIN,
        dryRun: true,
        logger,
        locale: defaultLocale,
      });
      // Both selected rows have receipts. The older parks without receipts
      // would count as peer losses if they occupied either slot.
      expect(result.examined).toBe(2);
      expect(result.peerLost).toBe(0);
      expect(presence).not.toHaveBeenCalled();
    } finally {
      presence.mockRestore();
    }
  });

  it("fails lost and expired parked calls, revives only timely ones, never fires twice", async () => {
    let peerSettledBacklog = false;
    const presence = spyOn(
      PeerPresenceRepository,
      "resolve",
    ).mockImplementation(async ({ remoteUserId }) => {
      if (remoteUserId !== offlinePeerUserId) {
        return live;
      }
      if (!peerSettledBacklog) {
        peerSettledBacklog = true;
        // The sweep already read the row. A peer can settle it while the
        // sweep is checking presence.
        await db.update(cronTasks).set({
          taskInput: { wakeUpTaskId: calls.racedBacklog, wakeUpStatus: "completed" },
          updatedAt: new Date(),
        }).where(eq(cronTasks.id, parkedId(calls.racedBacklog)));
      }
      return offline;
    });
    // The settle itself (revival of a real thread) is covered by the result
    // handler's own tests; here it must be reached with the right failure.
    const settle = spyOn(
      resultHandler,
      "settleRemoteCallResult",
    ).mockResolvedValue();
    const fire = spyOn(TaskCompletion, "enableAndFireParkedResumeTask").mockResolvedValue(true);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT(defaultLocale);
    try {
      PendingCalls.register({
        callId: calls.resultBeforeRevival,
        instanceId: livePeer,
        toolName: "tool-help",
        threadId: remoteRunThreadId,
        toolMessageId: null,
        userId: admin.id,
        deadlineMs: MIN,
        onDeadline: async () => undefined,
      });
      await PendingCalls.getReconciled(calls.resultBeforeRevival);
      const result = await ParkedRemoteCallReaper.sweep({
        batchSize: 1000,
        timelyWindowMs: 5 * MIN,
        dryRun: false,
        logger,
        locale: defaultLocale,
      });
      expect(result.removed).toBeGreaterThanOrEqual(1);

      const settledCalls = new Map(
        settle.mock.calls.map(([params]) => [params.callId, params]),
      );
      // Peer offline, settled on time: the run continues with the failure.
      expect(settledCalls.get(calls.offlineFresh)).toMatchObject({
        status: "failed",
        hint: t("executeTool.post.errors.peerLost.detail", {
          instanceId: offlinePeer,
          toolName: "execute-tool",
        }),
        user: { id: admin.id },
      });
      // Peer connected but the deadline passed with no result (the parking
      // process lost its timer): failed like the in-memory backstop would.
      expect(settledCalls.get(calls.liveExpired)).toMatchObject({
        status: "failed",
        hint: t("executeTool.post.errors.remoteDeadline.detail", {
          instanceId: livePeer,
          toolName: "execute-tool",
        }),
      });
      expect(fire).toHaveBeenCalledWith(expect.objectContaining({
        taskId: calls.resultBeforeRevival,
        status: "completed",
        output: { recovered: true },
        expectedUserId: admin.id,
      }));
      expect(error.mock.calls).not.toContainEqual([
        REMOTE_CALL_EXPIRED_MESSAGE,
        expect.objectContaining({
          refusalDetail: expect.objectContaining({ callId: calls.resultBeforeRevival }),
        }),
      ]);
      // Still legitimately pending: untouched.
      expect(settledCalls.has(calls.liveFresh)).toBe(false);
      expect(settledCalls.has(calls.liveUnbounded)).toBe(false);
      expect(settledCalls.has(calls.liveUnboundedDirect)).toBe(false);
      expect(settledCalls.has(calls.liveUnboundedAwait)).toBe(false);
      // Backlog: settled failed without starting a turn.
      expect(settledCalls.has(calls.offlineBacklog)).toBe(false);
      expect(settledCalls.has(calls.racedBacklog)).toBe(false);

      const rows = await db
        .select({
          id: cronTasks.id,
          enabled: cronTasks.enabled,
          lastExecutionStatus: cronTasks.lastExecutionStatus,
          wakeUpStatus: cronTasks.taskInput,
        })
        .from(cronTasks)
        .where(
          inArray(
            cronTasks.id,
            Object.values(calls).map((callId) => parkedId(callId)),
          ),
        );
      const byId = new Map(rows.map((row) => [row.id, row]));
      expect(settledCalls.has(calls.receivedBacklog)).toBe(false);
      expect(settledCalls.has(calls.failedReceiptBacklog)).toBe(false);
      expect(byId.get(parkedId(calls.failedReceiptBacklog))).toMatchObject({
        enabled: false,
        lastExecutionStatus: CronTaskStatus.FAILED,
        wakeUpStatus: {
          wakeUpStatus: "failed",
          wakeUpResult: { message: "Remote endpoint refused the request" },
        },
      });
      expect(error.mock.calls).not.toContainEqual([
        REMOTE_CALL_EXPIRED_MESSAGE,
        expect.objectContaining({
          refusalDetail: expect.objectContaining({
            callId: calls.failedReceiptBacklog,
          }),
        }),
      ]);
      expect(byId.get(parkedId(calls.receivedBacklog))).toMatchObject({
        enabled: false,
        lastExecutionStatus: CronTaskStatus.COMPLETED,
        wakeUpStatus: {
          wakeUpStatus: "completed",
          wakeUpResult: { recovered: true },
        },
      });
      const backlog = byId.get(parkedId(calls.offlineBacklog));
      expect(backlog?.enabled).toBe(false);
      expect(backlog?.lastExecutionStatus).toBe(CronTaskStatus.FAILED);
      expect(backlog?.wakeUpStatus).toMatchObject({ wakeUpStatus: "failed" });
      expect(byId.get(parkedId(calls.racedBacklog))?.wakeUpStatus).toMatchObject({
        wakeUpStatus: "completed",
      });
      expect(
        byId.get(parkedId(calls.liveFresh))?.wakeUpStatus,
      ).not.toHaveProperty("wakeUpStatus");
      // A settled anchor past every dispatch deadline is gone.
      expect(byId.has(parkedId(calls.settledOld))).toBe(false);

      // One error row per lost call, with the peer, transports and ids.
      const lost = error.mock.calls.filter(
        ([message]) => message === REMOTE_PEER_LOST_MESSAGE,
      );
      expect(lost).toContainEqual([
        REMOTE_PEER_LOST_MESSAGE,
        expect.objectContaining({
          stage: "parked",
          requestTransport: "reverse-ws",
          resultTransport: "direct-http",
          refusalDetail: expect.objectContaining({
            instanceId: offlinePeer,
            callId: calls.offlineFresh,
            callbackMode: CallbackMode.WAKE_UP,
            revived: true,
          }),
        }),
      ]);
      expect(lost).not.toContainEqual([
        REMOTE_PEER_LOST_MESSAGE,
        expect.objectContaining({
          refusalDetail: expect.objectContaining({ callId: calls.racedBacklog }),
        }),
      ]);
      expect(lost).toContainEqual([
        REMOTE_PEER_LOST_MESSAGE,
        expect.objectContaining({
          refusalDetail: expect.objectContaining({
            callId: calls.offlineBacklog,
            revived: false,
          }),
        }),
      ]);
      expect(error).toHaveBeenCalledWith(
        REMOTE_CALL_EXPIRED_MESSAGE,
        expect.objectContaining({
          refusalDetail: expect.objectContaining({
            callId: calls.liveExpired,
            deadlineSource: "default",
            hasToolMessageAnchor: false,
            foundToolMessage: false,
            foundToolDefinition: false,
            hasConfiguredPeerIdentity: true,
          }),
        }),
      );

      // A late peer result for the settled backlog call finds it settled:
      // owned by the parked task (true), not fired again, status kept.
      fire.mockRestore();
      const fired = await TaskCompletion.enableAndFireParkedResumeTask({
        taskId: calls.offlineBacklog,
        status: "completed",
        output: { late: true },
        locale: defaultLocale,
        logger,
        abortSignal: new AbortController().signal,
        expectedUserId: admin.id,
      });
      expect(fired).toBe(true);
      const [afterLate] = await db
        .select({ enabled: cronTasks.enabled, taskInput: cronTasks.taskInput })
        .from(cronTasks)
        .where(eq(cronTasks.id, parkedId(calls.offlineBacklog)));
      expect(afterLate?.enabled).toBe(false);
      expect(afterLate?.taskInput).toMatchObject({ wakeUpStatus: "failed" });
    } finally {
      PendingCalls.discard(calls.resultBeforeRevival);
      presence.mockRestore();
      settle.mockRestore();
      fire.mockRestore();
      error.mockRestore();
    }
  });

  it("hands a failed direct revival back to cron with the acknowledged result", async () => {
    const callId = callIdFor(livePeer, "failed-direct-fire");
    await park(callId, 2);
    const { t } = revivalTranslation.scopedT(defaultLocale);
    const resume = spyOn(RevivalRepository, "resume").mockResolvedValue(
      fail({
        message: t("errors.modelNotResolved"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      }),
    );
    try {
      expect(await TaskCompletion.enableAndFireParkedResumeTask({
        taskId: callId,
        status: "completed",
        output: { value: "acknowledged" },
        locale: defaultLocale,
        logger,
        abortSignal: new AbortController().signal,
        expectedUserId: admin.id,
      })).toBe(true);
      expect(resume).toHaveBeenCalledTimes(1);
      const [row] = await db.select().from(cronTasks).where(eq(cronTasks.id, parkedId(callId)));
      expect(row).toMatchObject({
        enabled: true,
        taskInput: {
          wakeUpStatus: "completed",
          wakeUpResult: { value: "acknowledged" },
        },
      });
    } finally {
      resume.mockRestore();
      await db.delete(cronTasks).where(eq(cronTasks.id, parkedId(callId)));
    }
  });

  it("preserves a result committed before the backlog expiration update", async () => {
    const callId = callIdFor(livePeer, "receipt-during-settlement");
    const id = parkedId(callId);
    const callKey = pendingResultKey(admin.id, callId);
    await park(callId, 45);
    const presence = spyOn(PeerPresenceRepository, "resolve").mockResolvedValue(live);
    const settle = CronTasksRepository.settleParkedWithoutFiring.bind(CronTasksRepository);
    let received = false;
    const racingSettle = spyOn(CronTasksRepository, "settleParkedWithoutFiring")
      .mockImplementation(async (...args) => {
        if (args[0] === id && !received) {
          received = true;
          await db.insert(pendingCallResults).values({
            callId: callKey,
            status: "completed",
            output: { result: { value: "peer result" } },
          });
        }
        return settle(...args);
      });
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const sweep = () => ParkedRemoteCallReaper.sweep({
      batchSize: 1000,
      timelyWindowMs: 5 * MIN,
      dryRun: false,
      logger,
      locale: defaultLocale,
    });
    try {
      await sweep();
      expect(received).toBe(true);
      const [before] = await db.select().from(cronTasks).where(eq(cronTasks.id, id));
      expect(before?.taskInput).not.toHaveProperty("wakeUpStatus");
      expect(error.mock.calls).not.toContainEqual([
        REMOTE_CALL_EXPIRED_MESSAGE,
        expect.objectContaining({
          refusalDetail: expect.objectContaining({ callId }),
        }),
      ]);

      await sweep();
      const [after] = await db.select().from(cronTasks).where(eq(cronTasks.id, id));
      expect(after?.taskInput).toMatchObject({
        wakeUpStatus: "completed",
        wakeUpResult: { value: "peer result" },
      });
    } finally {
      error.mockRestore();
      racingSettle.mockRestore();
      presence.mockRestore();
      await db.delete(cronTasks).where(eq(cronTasks.id, id));
      await db.delete(pendingCallResults).where(eq(pendingCallResults.callId, callKey));
    }
  });

});
