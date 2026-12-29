import "server-only";

import { and, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { v5 } from "uuid";

import { chatThreads } from "../../../../chat/db";
import { ThreadStreamingState } from "../../../../chat/enum";
import { controlStoredNativeWorker } from "../../../providers/native-agent/supervision/client";
import type { NativeControlStatus } from "../../../providers/native-agent/supervision/protocol";
import { LocalStreamRuns } from "../../../repository/run-state/local-stream-runs";
import { emitStreamingState } from "../../../repository/run-state/streaming-state";
import {
  hasNativeChatLease,
  nativeChatFence,
  nativeChatTargets,
  nativeClaimGuard,
  type NativeClaimRow,
} from "./claim";

export async function cancelNativeChat(
  thread: NativeClaimRow,
  user: JwtPayloadType,
  logger: EndpointLogger,
  allowNativeControl: boolean,
): Promise<NativeControlStatus | null> {
  const fence = nativeChatFence(thread);
  if (!fence) {
    return null;
  }
  const target = nativeChatTargets(fence).at(-1);
  if (!target) {
    return (await hasNativeChatLease(fence)) ? "unavailable" : null;
  }
  if (!allowNativeControl) {
    return "unavailable";
  }
  const now = new Date();
  const [claimed] = await db
    .update(chatThreads)
    .set({ streamingState: ThreadStreamingState.ABORTING, updatedAt: now })
    .where(nativeClaimGuard(fence))
    .returning({ id: chatThreads.id });
  if (!claimed) {
    return "not-running";
  }
  const emit = (state: ThreadStreamingState, updatedAt: Date): Promise<void> =>
    emitStreamingState({
      threadId: thread.id,
      state,
      logger,
      user,
      rootFolderId: thread.rootFolderId,
      subFolderId: thread.folderId,
      updatedAt,
    });
  await emit(ThreadStreamingState.ABORTING, now);
  const local = LocalStreamRuns.cancel(
    fence.threadId,
    fence.ownerKey,
    fence.runId,
  );
  const status = await controlStoredNativeWorker(target.workspaceRoot, fence, {
    type: "interrupt",
    requestId: v5(
      `vibe/native-chat/interrupt/${fence.threadId}/${fence.runId}`,
      v5.URL,
    ),
  });
  if (local.run && status === "unavailable") {
    return "indeterminate";
  }
  if (
    status !== "accepted" &&
    status !== "indeterminate" &&
    thread.streamingState === ThreadStreamingState.STREAMING
  ) {
    const updatedAt = new Date();
    const [restored] = await db
      .update(chatThreads)
      .set({ streamingState: ThreadStreamingState.STREAMING, updatedAt })
      .where(
        and(
          nativeClaimGuard(fence),
          eq(chatThreads.streamingState, ThreadStreamingState.ABORTING),
        ),
      )
      .returning({ id: chatThreads.id });
    if (restored) {
      await emit(ThreadStreamingState.STREAMING, updatedAt);
    }
  }
  return status;
}
