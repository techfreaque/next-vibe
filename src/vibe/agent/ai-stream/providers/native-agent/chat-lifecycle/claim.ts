import "server-only";

import { and, eq, inArray, isNull } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";

import { chatThreads } from "../../../../chat/db";
import { ThreadStreamingState } from "../../../../chat/enum";
import { agentEnv } from "../../../../env";
import { nativeAgentSessions } from "../../../providers/native-agent/db";
import { storedNativeWorkerTargets } from "../../../providers/native-agent/supervision/client";
import type { NativeRunFence } from "../../../providers/native-agent/supervision/protocol";
import { nativeWorkspaceRoot } from "../../../providers/native-agent/workspace";
import { LocalStreamRuns } from "../../../repository/run-state/local-stream-runs";

export const nativeActiveStates = [
  ThreadStreamingState.STREAMING,
  ThreadStreamingState.ABORTING,
];

export type NativeClaimRow = Pick<
  typeof chatThreads.$inferSelect,
  | "id"
  | "userId"
  | "leadId"
  | "rootFolderId"
  | "folderId"
  | "streamingState"
  | "streamingRunId"
  | "originInstanceId"
  | "loopInstanceId"
>;

export const nativeClaimFields = {
  id: chatThreads.id,
  userId: chatThreads.userId,
  leadId: chatThreads.leadId,
  rootFolderId: chatThreads.rootFolderId,
  folderId: chatThreads.folderId,
  streamingState: chatThreads.streamingState,
  streamingRunId: chatThreads.streamingRunId,
  originInstanceId: chatThreads.originInstanceId,
  loopInstanceId: chatThreads.loopInstanceId,
};

export function nativeChatFence(row: NativeClaimRow): NativeRunFence | null {
  return row.userId &&
    row.streamingRunId &&
    row.originInstanceId === null &&
    row.loopInstanceId === null &&
    row.rootFolderId !== DefaultFolderId.INCOGNITO &&
    nativeActiveStates.includes(row.streamingState)
    ? { ownerKey: row.userId, threadId: row.id, runId: row.streamingRunId }
    : null;
}

export function nativeClaimGuard(
  fence: NativeRunFence,
): ReturnType<typeof and> {
  return and(
    eq(chatThreads.id, fence.threadId),
    eq(chatThreads.userId, fence.ownerKey),
    eq(chatThreads.streamingRunId, fence.runId),
    isNull(chatThreads.loopInstanceId),
    isNull(chatThreads.originInstanceId),
    inArray(chatThreads.streamingState, nativeActiveStates),
  );
}

export function nativeChatTargets(
  fence: NativeRunFence,
): ReturnType<typeof storedNativeWorkerTargets> {
  const local = LocalStreamRuns.get(fence.threadId);
  const root =
    local?.runId === fence.runId && local.ownerKey === fence.ownerKey
      ? local.native?.workspaceRoot
      : undefined;
  return storedNativeWorkerTargets(
    root ?? nativeWorkspaceRoot(agentEnv.NATIVE_AGENT_WORKSPACE_ROOT),
    fence,
  );
}

/** Includes the interval after the session lease but before a socket exists. */
export async function hasNativeChatLease(
  fence: NativeRunFence,
): Promise<boolean> {
  const local = LocalStreamRuns.get(fence.threadId);
  if (
    local?.runId === fence.runId &&
    local.ownerKey === fence.ownerKey &&
    local.nativeChat
  ) {
    return true;
  }
  const [lease] = await db
    .select({ cli: nativeAgentSessions.cli })
    .from(nativeAgentSessions)
    .where(
      and(
        eq(nativeAgentSessions.threadId, fence.threadId),
        eq(nativeAgentSessions.leaseRunId, fence.runId),
      ),
    )
    .limit(1);
  return !!lease;
}

export async function readNativeClaim(
  ownerId: string,
  threadId: string,
): Promise<NativeClaimRow | undefined> {
  const [row] = await db
    .select(nativeClaimFields)
    .from(chatThreads)
    .where(and(eq(chatThreads.id, threadId), eq(chatThreads.userId, ownerId)));
  return row;
}
