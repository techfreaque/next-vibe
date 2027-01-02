/** What every tool of a turn knows about it. */

import "server-only";

import {
  runningTaskId,
  type ToolExecutionContext,
} from "../../../../core/execution-context";
import { approvedMediaModels } from "../../../../execute-tool/repository/picked-media-model";
import { aimlapiSafetyIdentifier } from "../../../media/shared/aimlapi-safety-identifier";
import type { resolveAgentContext } from "../../../skills/resolve/resolve-context";
import type { resolveTurnSlot } from "../../../skills/resolve/turn-slot";
import type { AiStreamPostRequestOutput } from "../../stream/definition";
import type { AiStreamSetupParams } from "./setup";

export function buildToolContext({
  params,
  data,
  isIncognito,
  streamRunId,
  threadId,
  aiMessageId,
  abortSignal,
  confirmationSetWaitingForRemote,
  resolvedToolConfig,
  memoryDisabled,
  startedInPublic,
  memoryLimit,
  favorite,
  resolvedMediaSelections,
  pickedMediaModels,
}: {
  params: AiStreamSetupParams;
  data: AiStreamPostRequestOutput;
  isIncognito: boolean;
  streamRunId: string;
  threadId: string;
  aiMessageId: string;
  abortSignal: AbortSignal;
  confirmationSetWaitingForRemote: boolean;
  memoryDisabled: boolean;
  startedInPublic: boolean;
  memoryLimit: number | null;
  resolvedToolConfig: Awaited<ReturnType<typeof resolveAgentContext>>;
  favorite: Awaited<ReturnType<typeof resolveTurnSlot>>;
  resolvedMediaSelections: ToolExecutionContext["resolvedMediaSelections"];
  pickedMediaModels: ToolExecutionContext["pickedMediaModels"];
}): ToolExecutionContext {
  return {
    memoryDisabled,
    startedInPublic,
    memoryLimit,
    // Ownership token for this stream's 'streaming' claim — only the owner
    // may clear the state later (clearStreamingState guard).
    streamRunId,
    aimlapiSafetyIdentifier: aimlapiSafetyIdentifier(params.user),
    projectFolder: params.projectFolder,
    rootFolderId: data.rootFolderId,
    remoteHttpDispatch: params.inboundRemoteLoad,
    threadId,
    // The browser's stored incognito title, sent with every turn: a
    // description-only rename keeps it (prod 12-19 5VYJha7Y: the prompt
    // builder wrote it onto a different context object, so the rename tool
    // never saw it and refused 20x in 2 h).
    incognitoThreadTitle: isIncognito
      ? (data.incognitoThreadTitle ?? undefined)
      : undefined,
    // Sub-stream lineage in-context: an incognito sub-stream (image-gen) has no
    // DB row, so the fixture engine walks the lineage starting from here.
    parentThreadId: params.parentThreadId,
    // Browser E2E fixture scope (dev/test only) — every tool/provider call of
    // this stream records/replays under it.
    fixtureScopeId: params.fixtureScopeId,
    // Background task runs: every billed step is recorded against this task
    // and checked against its per-run budget cap and turn ceilings
    // (db-writer/credits.ts guardTaskStep). Without it the guard never ran.
    // Read live: this run may become a background task while it streams.
    get cronTaskId(): string | undefined {
      return runningTaskId(params);
    },
    enclosingCall: params.enclosingCall,
    // A helper joins its caller's turn; a new turn gets its own in the loop.
    turnSpend: params.turnSpend,
    conciseThinking: params.conciseThinking,
    // Voice mode on/off rides the context so a revival keeps speaking; the
    // voice itself resolves from the favorite/skill, not from here.
    voiceEnabled: data.voiceMode?.enabled ?? false,
    // From the frontend request; threaded to nested tool calls (incl. ai-run)
    // so they format dates in the user's timezone, never the server's.
    timezone: data.timezone,
    confirmationOverrides:
      resolvedToolConfig.availableTools ??
      resolvedToolConfig.pinnedTools ??
      null,
    allowedUnwatched: params.allowedUnwatched,
    availableToolsOverride: params.availableToolsOverride ?? null,
    pinnedToolsOverride: params.pinnedToolsOverride ?? null,
    aiMessageId,
    skillId: data.skill,
    headless: params.headless,
    // ws-provider receiver loops mirror a LIVE session on the originator —
    // confirmation gates apply even though the loop runs headless here.
    // params.relayReceiver covers the receiver's inner headless stream (its
    // synthetic data carries mode:"local"); the mode check covers direct
    // non-headless receiver paths.
    relayReceiver:
      params.relayReceiver === true ||
      data.executionContext.mode === "relay" ||
      data.executionContext.mode === "inference-provider" ||
      undefined,
    subAgentDepth: params.subAgentDepth,
    isRevival: params.isRevival,
    // favoriteId: from headless override OR favorite config - lets resume-stream reload full context
    favoriteId: params.favoriteIdOverride ?? favorite?.id ?? undefined,
    resolvedMediaSelections,
    pickedMediaModels,
    approvedMediaModels: isIncognito
      ? approvedMediaModels(
          (data.messageHistory ?? []).map(({ metadata }) => metadata?.toolCall),
        )
      : undefined,
    currentToolMessageId: undefined,
    callerToolCallId: undefined,
    callerCallbackMode: undefined,
    // pendingToolMessages is wired after toolExecutionContext is created (see index.ts)
    pendingToolMessages: undefined,
    duplicateToolCallKeys: undefined,
    executeClaimCount: undefined,
    pendingTimeoutMs: undefined,
    leafMessageId: undefined,
    // Propagate waitingForRemoteResult from confirmation setup: if a confirmed
    // execute-tool (queue WAIT) already created a remote task, the main stream
    // must also abort immediately without creating an AI response. Otherwise the
    // stream runs an AI turn that creates an assistant message, then the WAIT
    // revival creates a second one - branch violation.
    waitingForRemoteResult: confirmationSetWaitingForRemote ? true : undefined,
    onEscalatedTaskCancel: undefined,
    pendingEscalatedTaskId: undefined,
    cancelPendingStreamTimer: undefined,
    abortSignal,
    // escalateToTask is wired after streamAbortController is created (below)
    escalateToTask: undefined,
  };
}
