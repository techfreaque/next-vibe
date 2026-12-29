/**
 * Parked remote-call reaper: settles remote calls that are parked for a result
 * that can no longer arrive.
 *
 * A remote dispatch that outlives its inline wait parks a disabled
 * resume-stream task (wakeUp, WAIT upgraded to wakeUp, await-task) and waits
 * for the peer's tool-execute-result. Two things settle it while the parking
 * process lives: the result, or the in-memory deadline backstop. Neither helps
 * when
 *   - the peer went offline (its reverse-ws socket closed or fell silent past
 *     the heartbeat deadline; peer-presence.ts): the result cannot come, or
 *   - the parking process restarted (deploy, crash): its deadline timer is
 *     gone, so nothing ever fails the call.
 * Prod 2026-10-30..12-15 kept 46 such runs parked with no result.
 *
 * Per parked call, from data only (any node, restart-safe):
 *   - peer offline -> error row (remote-peer-lost.ts) and the call fails with
 *     the peer-offline reason;
 *   - past the dispatch deadline with no result -> error row and the call fails
 *     with the deadline reason, as the in-memory backstop would have;
 *   - otherwise it is still legitimately pending: left alone.
 * A failed call settles through settleRemoteCallResult, the same path as a
 * peer-reported failure, so the parked run is revived and its loop continues
 * in every callback mode. A backlog row settled long after it was due is
 * settled without firing (no turn in a conversation left days ago).
 *
 * Settled parked tasks stay as idempotency anchors (a late peer result finds
 * them settled and does not fire twice) and are removed once no dispatch can
 * still be waiting on them (the longest dispatch deadline after settling).
 */

import "server-only";

import { and, asc, eq, isNotNull, like, lt, notExists, sql } from "drizzle-orm";

import { getEndpoint } from "@/generated/endpoints/endpoint";

import { chatMessages } from "../../agent/chat/db";
import type { CountryLanguage } from "../../core/i18n/core/config";
import { ErrorResponseTypes } from "../../core/route/response.schema";
import { db } from "../../database";
import type { EndpointLogger } from "../../logger/types";
import { scopedTranslation } from "../../platforms/ai/i18n";
import { remoteConnections } from "../../remote-connection/db";
import {
  type PeerPresence,
  PeerPresenceRepository,
} from "../../remote-connection/peer-presence";
import { cronTasks, dbUserIdToOwner } from "../../tasks/cron/db";
import { CronTasksRepository } from "../../tasks/cron/repository";
import { resolveTaskOwnerUser } from "../../tasks/cron/resolve-task-user";
import { CronTaskStatus } from "../../tasks/enum";
import { EXECUTE_TOOL_ALIAS } from "../constants";
import { pendingCallResults } from "../db";
import { splitToolTarget } from "../tool-target";
import { TaskCompletion } from "./completion";
import { pendingResultKey } from "./inbound-guards";
import { PendingCalls } from "./pending-calls";
import { RemoteDispatch } from "./remote";
import { logRemotePeerLost } from "./remote-peer-lost";
import { settleRemoteCallResult } from "./result-handler";
import { PARKED_RESUME_TASK_PREFIX } from "./task-id";

/** Remote dispatch callIds: generateTaskId("remote-ws", { instanceId }). */
const REMOTE_CALL_PREFIX = "remote-ws-";
const PARKED_REMOTE_PREFIX = `${PARKED_RESUME_TASK_PREFIX}${REMOTE_CALL_PREFIX}`;

export const REMOTE_CALL_EXPIRED_MESSAGE =
  "[RouteExecute] Remote call expired: parked past its deadline without a result";

export interface ParkedRemoteSweepResult {
  /** Unsettled parked remote calls looked at. */
  examined: number;
  /** Failed because the peer is offline. */
  peerLost: number;
  /** Failed because their dispatch deadline passed with no result. */
  expired: number;
  /** Of those, revived (the backlog rest was settled without firing). */
  revived: number;
  /** Settled parked tasks removed after their retention. */
  removed: number;
}

interface PeerConnection {
  instanceId: string;
  isActive: boolean;
  transportMode: "reverse-ws" | "direct-http";
  remoteTransportMode: "reverse-ws" | "direct-http" | null;
  remoteUserId: string | null;
}

/** The connection a callId was dispatched over (longest matching label). */
export function connectionForCallId(
  callId: string,
  connections: readonly PeerConnection[],
): PeerConnection | null {
  let best: PeerConnection | null = null;
  for (const connection of connections) {
    if (
      callId.startsWith(`${REMOTE_CALL_PREFIX}${connection.instanceId}-`) &&
      (best === null || connection.instanceId.length > best.instanceId.length)
    ) {
      best = connection;
    }
  }
  return best;
}

export class ParkedRemoteCallReaper {
  static async sweep(params: {
    batchSize: number;
    /** How often the sweep runs: a settle later than this past due is backlog. */
    timelyWindowMs: number;
    dryRun: boolean;
    logger: EndpointLogger;
    locale: CountryLanguage;
  }): Promise<ParkedRemoteSweepResult> {
    const { batchSize, timelyWindowMs, dryRun, logger, locale } = params;
    const now = Date.now();
    const result: ParkedRemoteSweepResult = {
      examined: 0,
      peerLost: 0,
      expired: 0,
      revived: 0,
      removed: 0,
    };

    const parked = await db
      .select({
        id: cronTasks.id,
        userId: cronTasks.userId,
        createdAt: cronTasks.createdAt,
        callId: sql<string | null>`${cronTasks.taskInput}->>'wakeUpTaskId'`,
        toolMessageId: sql<
          string | null
        >`${cronTasks.taskInput}->>'wakeUpToolMessageId'`,
        callbackMode: sql<
          string | null
        >`${cronTasks.taskInput}->>'callbackMode'`,
        receivedStatus: pendingCallResults.status,
        receivedOutput: pendingCallResults.output,
      })
      .from(cronTasks)
      .leftJoin(
        pendingCallResults,
        eq(
          pendingCallResults.callId,
          sql`${cronTasks.userId}::text || ':' || (${cronTasks.taskInput}->>'wakeUpTaskId')`,
        ),
      )
      .where(
        and(
          like(cronTasks.id, `${PARKED_REMOTE_PREFIX}%`),
          eq(cronTasks.enabled, false),
          sql`${cronTasks.taskInput}->>'wakeUpStatus' IS NULL`,
          sql`${cronTasks.taskInput}#>>'{mediaPeer,receiptId}' IS NULL`,
          isNotNull(cronTasks.userId),
          sql`${cronTasks.taskInput}->>'wakeUpTaskId' IS NOT NULL`,
        ),
      )
      // A receipt can already revive a run. With a full batch, older calls
      // still waiting on live peers must not keep it out of the sweep.
      .orderBy(
        asc(sql`${pendingCallResults.callId} IS NULL`),
        asc(cronTasks.createdAt),
        asc(cronTasks.id),
      )
      .limit(batchSize);
    result.examined = parked.length;

    const connectionsByUser = new Map<string, PeerConnection[]>();
    for (const row of parked) {
      const userId = row.userId;
      const callId = row.callId;
      if (!userId || !callId) {
        continue;
      }
      const [toolMessage] = row.toolMessageId
        ? await db
            .select({ metadata: chatMessages.metadata })
            .from(chatMessages)
            .where(eq(chatMessages.id, row.toolMessageId))
            .limit(1)
        : [];
      const toolCall = toolMessage?.metadata?.toolCall;
      const wrappedName =
        toolCall?.toolName === EXECUTE_TOOL_ALIAS
          ? PendingCalls.toOutputObject(toolCall.args)?.["toolName"]
          : null;
      const toolName =
        typeof wrappedName === "string"
          ? wrappedName
          : (toolCall?.toolName ?? null);
      const dispatchedDeadlineAt =
        toolCall?.pendingCallId === callId
          ? toolCall.pendingCallDeadlineAt
          : undefined;
      const toolDefinition =
        toolName && dispatchedDeadlineAt === undefined
          ? await getEndpoint(splitToolTarget(toolName).toolName)
          : null;
      const parkedAt = row.createdAt.getTime();
      const deadlineMs =
        dispatchedDeadlineAt !== undefined
          ? dispatchedDeadlineAt - parkedAt
          : RemoteDispatch.pendingDeadlineMs(toolDefinition?.timeoutMs);
      const waitedMs = now - parkedAt;
      const timely = waitedMs <= deadlineMs + timelyWindowMs;
      let received = row.receivedStatus
        ? { status: row.receivedStatus, output: row.receivedOutput }
        : undefined;
      let connection: PeerConnection | null = null;
      let presence: PeerPresence | undefined;
      if (!received) {
        let connections = connectionsByUser.get(userId);
        if (!connections) {
          connections = await db
            .select({
              instanceId: remoteConnections.instanceId,
              isActive: remoteConnections.isActive,
              transportMode: remoteConnections.transportMode,
              remoteTransportMode: remoteConnections.remoteTransportMode,
              remoteUserId: remoteConnections.remoteUserId,
            })
            .from(remoteConnections)
            .where(eq(remoteConnections.userId, userId));
          connectionsByUser.set(userId, connections);
        }
        connection = connectionForCallId(callId, connections);
        presence =
          connection === null || !connection.isActive
            ? {
                state: "offline",
                reason: "connection-inactive",
                liveSockets: 0,
                lastSeenAgeMs: null,
              }
            : await PeerPresenceRepository.resolve({
                userId,
                transportMode: connection.transportMode,
                remoteUserId: connection.remoteUserId,
                logger,
              });
        if (presence.state !== "offline" && waitedMs <= deadlineMs) {
          continue;
        }
        // A peer may commit its result while the sweep is checking presence.
        [received] = await db
          .select({
            status: pendingCallResults.status,
            output: pendingCallResults.output,
          })
          .from(pendingCallResults)
          .where(
            eq(pendingCallResults.callId, pendingResultKey(userId, callId)),
          )
          .limit(1);
      }
      if (received) {
        if (!dryRun && timely) {
          const owner = await resolveTaskOwnerUser(
            dbUserIdToOwner(userId),
            locale,
            logger,
          );
          if (owner) {
            PendingCalls.complete(callId, received, userId);
            // The local registry can already hold this result if a deadline
            // check reconciled it from storage. Recover the park directly
            // even when normal result delivery would find a duplicate.
            const fired = await TaskCompletion.enableAndFireParkedResumeTask({
              taskId: callId,
              status: received.status,
              output:
                received.status === "completed"
                  ? PendingCalls.peelReceiverEnvelope(received.output)
                  : received.output,
              locale: owner.locale,
              logger,
              abortSignal: new AbortController().signal,
              expectedUserId: userId,
            });
            if (fired) {
              result.revived++;
            }
          }
        } else if (!dryRun) {
          await CronTasksRepository.settleParkedWithoutFiring(
            row.id,
            {
              wakeUpStatus: received.status,
              wakeUpResult:
                received.status === "completed"
                  ? PendingCalls.peelReceiverEnvelope(received.output)
                  : received.output,
            },
            "wakeUpStatus",
            received.status === "completed"
              ? CronTaskStatus.COMPLETED
              : CronTaskStatus.FAILED,
          );
        }
        continue;
      }
      if (!presence) {
        continue;
      }
      const peerLost = presence.state === "offline";
      if (dryRun) {
        result[peerLost ? "peerLost" : "expired"]++;
        continue;
      }

      const instanceId =
        connection?.instanceId ?? callId.slice(REMOTE_CALL_PREFIX.length);
      const owner = await resolveTaskOwnerUser(
        dbUserIdToOwner(userId),
        locale,
        logger,
      );
      if (!owner) {
        continue;
      }
      const { t } = scopedTranslation.scopedT(owner.locale);
      const shownToolName = toolName ?? EXECUTE_TOOL_ALIAS;
      const message = peerLost
        ? t("executeTool.post.errors.peerLost.detail", {
            instanceId,
            toolName: shownToolName,
          })
        : t("executeTool.post.errors.remoteDeadline.detail", {
            instanceId,
            toolName: shownToolName,
          });
      // A revival is fired only when it is timely: within one sweep of the
      // moment the in-memory backstop would have fired. Older rows are a
      // backlog from before this sweep existed (or a long outage); answering
      // them now would start turns in conversations left days ago, so they
      // are settled failed without firing.
      const output = TaskCompletion.failedOutputFromMessage(
        message,
        ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      );
      if (!timely) {
        // A peer result or another sweep can settle the anchor after the
        // initial read. A committed receipt may also arrive before its
        // handler reaches the park. Leave that receipt for the next sweep.
        const settled = await CronTasksRepository.settleParkedWithoutFiring(
          row.id,
          { wakeUpStatus: "failed", wakeUpResult: output },
          "wakeUpStatus",
          CronTaskStatus.FAILED,
          notExists(
            db
              .select({ callId: pendingCallResults.callId })
              .from(pendingCallResults)
              .where(
                eq(pendingCallResults.callId, pendingResultKey(userId, callId)),
              ),
          ),
        );
        if (!settled) {
          continue;
        }
      }
      const evidence = {
        instanceId,
        toolName,
        callId,
        runId: null,
        callbackMode: row.callbackMode,
        requestTransport: connection?.transportMode ?? "unknown",
        resultTransport: connection?.remoteTransportMode ?? null,
        peerPresence: presence,
        waitedMs,
        revived: timely,
      };
      if (peerLost) {
        result.peerLost++;
        logRemotePeerLost(logger, { stage: "parked", ...evidence });
      } else {
        result.expired++;
        logger.error(REMOTE_CALL_EXPIRED_MESSAGE, {
          requestTransport: evidence.requestTransport,
          resultTransport: evidence.resultTransport,
          refusalDetail: {
            instanceId,
            toolName,
            callbackMode: row.callbackMode,
            callId,
            deadlineMs,
            deadlineSource:
              dispatchedDeadlineAt !== undefined
                ? "dispatch"
                : toolDefinition?.timeoutMs === 0
                  ? "extended-tool-deadline"
                  : "default",
            hasToolMessageAnchor: row.toolMessageId !== null,
            foundToolMessage: toolMessage !== undefined,
            foundToolDefinition:
              dispatchedDeadlineAt === undefined
                ? toolDefinition !== null
                : null,
            hasConfiguredPeerIdentity: Boolean(connection?.remoteUserId),
            waitedMs,
            deadlineOverdueMs: waitedMs - deadlineMs,
            timelyWindowMs,
            revived: timely,
            peerPresence: presence,
          },
        });
      }

      if (!timely) {
        continue;
      }
      await settleRemoteCallResult({
        callId,
        status: "failed",
        output,
        hint: message,
        user: owner.user,
        locale: owner.locale,
        logger,
      });
      result.revived++;
    }

    if (!dryRun) {
      // Settled anchors past the longest dispatch deadline: no call can
      // still be waiting on them.
      const removed = await db
        .delete(cronTasks)
        .where(
          and(
            like(cronTasks.id, `${PARKED_REMOTE_PREFIX}%`),
            eq(cronTasks.enabled, false),
            sql`${cronTasks.taskInput}->>'wakeUpStatus' IS NOT NULL`,
            lt(
              cronTasks.updatedAt,
              new Date(now - RemoteDispatch.pendingDeadlineMs(0)),
            ),
          ),
        )
        .returning({ id: cronTasks.id });
      result.removed = removed.length;
    }

    if (result.peerLost + result.expired + result.removed > 0) {
      logger.info("[ParkedRemoteCalls] Swept parked remote calls", {
        ...result,
        dryRun,
        batchLimitReached: parked.length === batchSize,
      });
    }
    return result;
  }
}
