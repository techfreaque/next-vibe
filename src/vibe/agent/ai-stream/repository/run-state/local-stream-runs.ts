/**
 * LocalStreamRuns - process-local handles of the AI runs THIS process executes,
 * keyed by threadId.
 *
 * WHY: a cancel rides StreamControl (KeyedRemoteSignal over the WS hub), which
 * is fire-and-forget. When the running stream misses that signal (its hub
 * subscription was not live yet, or was lost on a hub restart), nothing stops
 * it. Stored threads have the DB `streaming_state` as the cross-process truth
 * and an orphan reap; incognito threads have no row, so before this registry
 * the cancel path could neither confirm the abort nor clean up.
 *
 * The cancel path uses this to:
 *   - abort a local run's controller DIRECTLY (confirmed, no hub hop), and
 *   - decide, after the reap delay, whether the cancelled run actually
 *     finalized (it deregisters only after its stream-finished emit).
 *
 * StreamControl stays the cross-process / cross-instance path; this registry
 * only adds certainty for the process that owns the run. Shared via globalThis
 * because the Next.js build inlines this module into several bundle layers.
 */

import "server-only";

import { DefaultFolderId } from "next-vibe/core/execution-context";

import {
  controlNativeWorker,
  type NativeWorkerTarget,
} from "../../providers/native-agent/supervision/client";
import type {
  NativeChatRun,
  NativeControl,
  NativeControlStatus,
  NativeRunFence,
} from "../../providers/native-agent/supervision/protocol";
import { AbortReason, StreamAbortError } from "./constants";

/** One in-flight run (loop + finalization) of this process. */
export interface LocalStreamRun {
  threadId: string;
  /** Ownership token of the run (ToolExecutionContextImpl.streamRunId). */
  runId: string | null;
  /** user id (signed in) or lead id (public) that started the run. */
  ownerKey: string;
  rootFolderId: DefaultFolderId;
  registeredAt: number;
  controller: AbortController;
  native?: NativeWorkerTarget;
  nativeChat?: NativeChatRun;
  /** Messages sent during the run that already have their place in the chat. */
  placedSteers?: Set<string>;
}

declare global {
  var __vibeLocalStreamRuns: Map<string, LocalStreamRun> | undefined;
}

function runs(): Map<string, LocalStreamRun> {
  globalThis.__vibeLocalStreamRuns ??= new Map();
  return globalThis.__vibeLocalStreamRuns;
}

/** Result of a local cancel attempt. */
export interface LocalCancelResult {
  /** The run this process owns for the thread, if any. */
  run: LocalStreamRun | null;
  /** True when this call aborted the controller (false: already aborted / none). */
  abortedNow: boolean;
}

export const LocalStreamRuns = {
  /**
   * Register a run. Returns its deregister function, which only removes THIS
   * run (a newer run on the same thread keeps its entry). Call it once the run
   * has fully finalized (after its stream-finished emit).
   */
  register(run: Omit<LocalStreamRun, "registeredAt">): () => void {
    const entry: LocalStreamRun = { ...run, registeredAt: Date.now() };
    runs().set(run.threadId, entry);
    return (): void => {
      if (runs().get(run.threadId) === entry) {
        runs().delete(run.threadId);
      }
    };
  },

  get(threadId: string): LocalStreamRun | null {
    return runs().get(threadId) ?? null;
  },

  /** True while this exact run is still registered (has not finalized). */
  isLive(run: LocalStreamRun): boolean {
    return runs().get(run.threadId) === run;
  },

  setNativeChat(threadId: string, runId: string, chat: NativeChatRun): void {
    const run = runs().get(threadId);
    if (run?.runId === runId) {
      run.nativeChat = chat;
    }
  },

  /** Bind the one native attempt belonging to this stored, local stream. */
  bindNative(
    threadId: string,
    runId: string,
    workspaceRoot: string,
    attempt: 0 | 1,
  ): NativeWorkerTarget | null {
    const run = runs().get(threadId);
    if (
      !run ||
      run.runId !== runId ||
      run.rootFolderId === DefaultFolderId.INCOGNITO
    ) {
      return null;
    }
    const target: NativeWorkerTarget = {
      workspaceRoot,
      key: { threadId, runId, ownerKey: run.ownerKey, attempt },
      chat: run.nativeChat,
    };
    run.native = target;
    return target;
  },

  /** The caller supplies the authorized local owner and current streaming claim. */
  async controlNative(
    fence: NativeRunFence,
    command: NativeControl,
  ): Promise<NativeControlStatus> {
    const run = runs().get(fence.threadId);
    if (
      run?.runId !== fence.runId ||
      run.ownerKey !== fence.ownerKey ||
      !run.native
    ) {
      return "not-running";
    }
    return controlNativeWorker(run.native, command);
  },

  /** Abort the local run of a thread with a user-cancel reason. */
  cancel(
    threadId: string,
    ownerKey?: string,
    runId?: string,
  ): LocalCancelResult {
    const run = runs().get(threadId) ?? null;
    if (
      !run ||
      (ownerKey !== undefined && ownerKey !== run.ownerKey) ||
      (runId !== undefined && runId !== run.runId)
    ) {
      return { run: null, abortedNow: false };
    }
    if (run.controller.signal.aborted) {
      return { run, abortedNow: false };
    }
    run.controller.abort(
      new StreamAbortError(
        AbortReason.USER_CANCELLED,
        undefined,
        "local-request",
      ),
    );
    return { run, abortedNow: true };
  },

  /** Test helper: number of registered runs. */
  size(): number {
    return runs().size;
  },
};
