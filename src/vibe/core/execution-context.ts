/**
 * Tool execution context — the neutral home.
 *
 * Every surface that dispatches a tool (web route handler, CLI, MCP server,
 * cron, execute-tool) constructs and threads a `ToolExecutionContext`. The type
 * is therefore a CORE concept: `core/route/handler.ts` and
 * `core/route/server-default.ts` both name it in their public contracts.
 *
 * It previously lived in `agent/chat/config.ts`, next to agent-chat folder
 * POLICY (FOLDER_DENIED_TOOL_IDS, DEFAULT_FOLDER_CONFIGS, ...). That was a file
 * location, not a domain boundary: it forced core to import upward into the
 * agent domain — including a RUNTIME import of the `DefaultFolderId` enum in
 * `core/route/next-handler.ts` — so anything wanting to dispatch a tool pulled
 * the whole agent tree behind it.
 *
 * This module has ZERO runtime imports by design. Every import below is
 * `import type` and erases at compile time, so it can never participate in an
 * import cycle. Keep it that way: if you need a runtime value here, it belongs
 * in a lower-level module, not in this one.
 *
 * ONE upward type reference remains, and it is deliberate:
 * `resolvedMediaSelections` names the media and speech selection unions,
 * which are derived from the agent's model catalogs (thousands of lines of
 * model IDs). Those cannot descend into core, and the field cannot be typed
 * structurally without weakening it. It is type-only and runtime-free.
 */

import type { ProjectFolder } from "../agent/ai-stream/providers/native-agent/options/schema";
import type { TurnSpend } from "../agent/ai-stream/repository/billing/turn-spend";
import type { ImageGenModelSelection } from "../agent/media/image-generation/models";
import type { MusicGenModelSelection } from "../agent/media/music-generation/models";
import type { SttModelSelection } from "../agent/media/speech-to-text/models";
import type { VoiceModelSelection } from "../agent/media/text-to-speech/models";
import type { VideoGenModelSelection } from "../agent/media/video-generation/models";
import type { OwnerUsageRun } from "../agent/usage-meter/stream-meter";
import type { CallbackModeValue } from "../execute-tool/constants";
import type { ErrorResponseType } from "./route/response.schema";
import type { WidgetData } from "./utils/json";

/**
 * Request header a browser E2E run sends to bind its API calls to a fixture
 * scope (see ToolExecutionContext.fixtureScopeId). Honoured in dev/test only.
 */
export const FIXTURE_SCOPE_HEADER = "x-vibe-fixture-scope";

/**
 * Default folder IDs
 * These are special system folder IDs that exist outside the database
 * They use simple string IDs (not UUIDs) for easy reference
 *
 * Lives here rather than in `agent/chat/config.ts` because it types
 * `ToolExecutionContext.rootFolderId` — the execution scope every tool
 * dispatch carries — and `core/route/next-handler.ts` reads it as a value.
 */
export enum DefaultFolderId {
  /** Private folder - user-only access, server-stored */
  PRIVATE = "private",

  /** Shared folder - link-based sharing */
  SHARED = "shared",

  /** Public folder - forum-style with moderation */
  PUBLIC = "public",

  /** Incognito folder - localStorage only, never sent to server */
  INCOGNITO = "incognito",

  /** Background folder - threads created by sub AI agents */
  BACKGROUND = "cron",

  /** Remote folder - hub for connected remote instance threads */
  REMOTE = "remote",
}

/** The lines of one file a conversation has read. */
export interface CortexFileReads {
  totalLines: number;
  spans: Array<[number, number]>;
  /** State of the file that was read (epoch ms). A newer file is unread. */
  seenAt: number;
  /** Where the last page stopped inside a line. */
  openAt?: { line: number; byte: number };
}

/** What an assistant wants to do with a file. */
export type CortexChangeAction = "change" | "move" | "delete";

/**
 * The chat whose user decides about files (agent/cortex/_shared/
 * change-scope.ts), and what was done there without that user's word.
 */
export interface CortexChangeScope {
  threadId: string;
  /** Files this request made. */
  made: Set<string>;
  /** Existing files it changed that the user did not name. */
  changed: Set<string>;
  /** The message all of this is done for. */
  request?: Promise<string>;
  /** What the user wrote and approved in the chat, once it was needed. */
  word?: {
    texts: string[];
    approved: { path: string; action: CortexChangeAction }[];
  };
}

/**
 * What a conversation has really read and changed in Cortex, kept by the
 * server from the calls that ran (see agent/cortex/_shared/read-ledger.ts).
 */
export interface CortexLedger {
  /** Last message before this run: the branch whose earlier reads count too. */
  branchTipId: string | null;
  /** Longest tool result the model gets to see. */
  resultCharLimit: number;
  files: Map<string, CortexFileReads>;
  /** Loading the reads of earlier turns, started by the first lookup. */
  earlier?: Promise<void>;
  /** The check of many files this run works on, and the files it handed over. */
  check?: { id: string; handed: Set<string> };
  /** Whose word counts for the files this run changes. */
  scope?: CortexChangeScope;
  /** The message a run nobody watches works on. */
  request?: Promise<string>;
}

/**
 * Stream Context - rich context passed to tool executions during AI streaming.
 * Replaces the old single `rootFolderId` parameter with a structured object
 * so handlers know which thread/message/model they're operating in.
 */
/**
 * One running tool call, linked to the call it runs inside. The call learns its
 * task id when it becomes a background task, which can happen while it already
 * runs, so everything below it holds this object and not a copied id.
 */
export interface PeerMediaDispatch {
  callId: string;
  requester: string;
  signalId: string;
  handedOver: () => void;
}

export interface EnclosingCall {
  taskId?: string;
  /** The chat this call streams on, once its run has one. */
  threadId?: string;
  /** The live chat the call was made in, for the files it changes. */
  changeScope?: CortexChangeScope;
  /** The tool message that shows this call. */
  toolMessageId?: string;
  /** The tool this call runs, by its preferred name. */
  toolName?: string;
  /**
   * The tool returned without a result because another process goes on with its
   * work and delivers it through the call's parked resume task.
   */
  handedOver?: boolean;
  outer?: EnclosingCall;
}

/**
 * Whether a person sees this run and can answer a question in it: a chat turn,
 * a turn that goes on in the person's own chat after a background task, or a
 * call relayed here for a chat that is open on another instance.
 */
export function hasSomeoneToAsk(
  context: Pick<
    ToolExecutionContext,
    | "headless"
    | "relayReceiver"
    | "isRevival"
    | "subAgentDepth"
    | "rootFolderId"
  >,
): boolean {
  return (
    context.headless !== true ||
    context.relayReceiver === true ||
    (context.isRevival === true &&
      context.subAgentDepth === 0 &&
      context.rootFolderId !== DefaultFolderId.BACKGROUND)
  );
}

/**
 * The chat this context works for: its own while somebody watches it, else the
 * one that started it. Null for a run nobody started from a chat.
 */
export function cortexChangeScope(
  context: ToolExecutionContext,
): CortexChangeScope | null {
  const { cortexLedger: ledger, threadId } = context;
  if (ledger && threadId && hasSomeoneToAsk(context)) {
    return (ledger.scope ??= {
      threadId,
      made: new Set(),
      changed: new Set(),
    });
  }
  for (let call = context.enclosingCall; call; call = call.outer) {
    if (call.changeScope) {
      return call.changeScope;
    }
  }
  return null;
}

/** True when `taskId` is the task this context runs inside, at any depth. */
export function isEnclosingTask(
  context: ToolExecutionContext,
  taskId: string,
): boolean {
  if (context.cronTaskId === taskId) {
    return true;
  }
  for (let call = context.enclosingCall; call; call = call.outer) {
    if (call.taskId === taskId) {
      return true;
    }
  }
  return false;
}

/**
 * The background task this run belongs to right now. The nearest enclosing call
 * that is a task wins; a call moved to the background while it already runs is
 * found from that moment on, so its work counts and stops like any other task's.
 */
export function runningTaskId(
  run: Pick<ToolExecutionContext, "cronTaskId" | "enclosingCall">,
): string | undefined {
  for (let call = run.enclosingCall; call; call = call.outer) {
    if (call.taskId) {
      return call.taskId;
    }
  }
  return run.cronTaskId;
}

/** Whether others read what this turn answers, here or in the chat it reports to. */
export function isReadInPublic(
  context: Pick<ToolExecutionContext, "rootFolderId" | "startedInPublic">,
): boolean {
  return (
    context.startedInPublic === true ||
    context.rootFolderId === DefaultFolderId.PUBLIC
  );
}

export interface ToolExecutionContext {
  /** A public chat started this one, directly or through another helper. */
  startedInPublic?: boolean;
  /** This turn and runs delegated from it may not access Cortex memory. */
  memoryDisabled?: boolean;
  /** Memory budget chosen for this turn (tokens), also for runs it delegates. */
  memoryLimit?: number | null;
  /** The CLI selected this tool directly and will save its private file fields. */
  privateCliFileViewer?: true;
  /**
   * Per-context confirmation settings (favorite/skill/request cascade).
   * execute-tool consults these for its TARGET tool so wrapped calls honour
   * the same confirmation gate as direct calls.
   */
  confirmationOverrides?: Array<{
    toolId: string;
    requiresConfirmation: boolean;
  }> | null;
  /**
   * Per-request availableTools override (from ai-run).
   * When non-null, restricts the callable tool set in resolveAgentContext
   * across stream setup, execute-tool preflight, and tool-help.
   */
  availableToolsOverride?: Array<{
    toolId: string;
    requiresConfirmation: boolean;
    /** Values a call of this tool must carry; null = the field stays empty. */
    fixedInput?: Record<string, WidgetData>;
  }> | null;
  /**
   * Per-request pinnedTools override (from ai-run).
   * When non-null, pins these exact tools into model context and keeps them
   * callable through resolveAgentContext.
   */
  pinnedToolsOverride?: Array<{
    toolId: string;
    requiresConfirmation: boolean;
  }> | null;
  /**
   * The pre-calls of a run, set by ai-run while it makes them. Whoever started
   * the run chose them: they may run beside the tool list of its favorite or
   * skill, and every deny still counts.
   */
  namedPreCalls?: readonly string[];
  /**
   * Tools that ask a person first (AI_ASKS_FIRST) and that the person who
   * started this run, or its schedule, named beforehand. Set by ai-run for its
   * own run only: never by an AI, and never handed to a run it starts.
   */
  allowedUnwatched?: readonly string[];
  /**
   * The project this turn works in. Its commands and file changes stay inside
   * and keep to the access. Unset: the turn has no folder.
   */
  projectFolder?: ProjectFolder;
  /** Which root folder the conversation lives in */
  rootFolderId: DefaultFolderId;
  /** Thread ID of the active conversation */
  threadId: string | undefined;
  /** Current client-side title for preview-only updates to an incognito thread. */
  incognitoThreadTitle?: string;
  /**
   * Spawning thread when this stream is a sub-stream/sub-agent child. Carried
   * IN CONTEXT (not just persisted) because an INCOGNITO sub-stream (image-gen
   * LLM path) has no DB row for the fixture engine to walk from — the engine
   * starts the lineage walk here. NULL for top-level streams. Test/dev only in
   * effect (the fixture engine is the sole consumer); harmless in prod.
   */
  parentThreadId?: string;
  /**
   * TEST-ONLY fixture plumbing. When a context is cloned for a single
   * parallel-fan-out call (gap-fill bridge), this pins the fixture ordinal that
   * call must use — reserved synchronously in a stable order BEFORE the
   * concurrent fetches fire, so the racing calls never compete for the shared
   * counter and each replays the same recording every run. Never set in prod
   * (the fixture engine is dev/test-only); ignored outside the fixture fetch.
   */
  fixtureOrdinal?: number;
  /**
   * TEST-ONLY fixture scope for a context with no thread — a browser E2E
   * request carries it via FIXTURE_SCOPE_HEADER so standalone AI/media tools
   * record once and replay after. Takes precedence over threadId as the
   * fixture key only; it never changes thread semantics. next-handler sets it
   * only in development/test, so prod never sees one.
   */
  fixtureScopeId?: string;
  /**
   * IANA timezone of the turn (e.g. "Europe/Vienna"). Threaded from the client
   * request for interactive turns and from the owning user / server for
   * server-driven turns (ai-run, revival, cron). Used for date formatting in
   * the system prompt so headless turns don't fall back to UTC.
   */
  timezone: string;
  /**
   * Whether voice (TTS) mode is on for this turn. Threaded so a REVIVAL turn
   * keeps speaking when the original conversation was in voice mode. The VOICE
   * itself is NOT here — it resolves from the favorite/skill (→ default). Sub
   * agents (ai-run) never inherit voice mode.
   */
  voiceEnabled: boolean;
  /** The assistant message ID currently being generated */
  aiMessageId: string | undefined;
  /**
   * The tool message ID for the current tool call being executed.
   * Set by tools-loader execute() wrapper from pendingToolMessages.get(toolCallId)
   * before calling each tool's execute(). Parallel-safe via per-call injection.
   * Used by execute-tool and await-task to record which DB row to update.
   */
  currentToolMessageId: string | undefined;
  /**
   * Read-only reference to toolExecutionContext.pendingToolMessages.
   * Keyed by AI SDK toolCallId. Set once in stream-setup and never replaced.
   * tools-loader inject currentToolMessageId from this map before each execute() call.
   * Not present in non-streaming contexts (cron, headless).
   */
  pendingToolMessages:
    | Map<
        string,
        {
          messageId: string;
          /** This call's own outcome, recorded by tools-loader once its
           *  execute() returned: true when it parked a remote WAIT/END_LOOP
           *  task. The shared waitingForRemoteResult flag can belong to a
           *  parallel sibling. */
          remoteWait?: boolean;
          toolCallData?: {
            parentId: string | null;
            toolCall?: {
              toolName?: string;
              /** What a confirmed call runs with. */
              args?: WidgetData;
              /** The model's own words, when `args` differ from them. */
              rawArgs?: WidgetData;
              requiresConfirmation?: boolean;
              waitingForConfirmation?: boolean;
              isConfirmed?: boolean;
            };
          };
        }
      >
    | undefined;
  /**
   * De-duplicated keys for raw toolCallIds that collided within a step (see
   * toolExecutionContext.duplicateToolCallKeys). Read by tools-loader's execute()
   * wrapper to resolve which pendingToolMessages entry a given execute()
   * invocation corresponds to. Not present in non-streaming contexts.
   */
  duplicateToolCallKeys: Map<string, string[]> | undefined;
  /**
   * How many times tools-loader's execute() wrapper has claimed a pending
   * entry for a given raw toolCallId (see toolExecutionContext.executeClaimCount).
   * Mutated in place by tools-loader - callers share the same Map instance.
   * Not present in non-streaming contexts.
   */
  executeClaimCount: Map<string, number> | undefined;
  /**
   * When set, finish-step-handler starts a timeout of this many ms using the
   * stream's abort controller. Used for remote queue path and await-task.
   * Direct HTTP wait mode does NOT use this - the HTTP connection is the timeout.
   */
  pendingTimeoutMs: number | undefined;
  /**
   * Stream timeout from the called tool's endpoint definition (streamTimeoutMs).
   * Injected by tools-loader before execute() is called.
   * undefined = use default (90_000). 0 = no timeout (long-running tools).
   */
  callerTimeoutMs?: number;
  /**
   * The branch leaf message ID at the time this tool call was initiated.
   * Set by tools-loader from PendingToolData.toolCallData.parentId before each execute() call.
   * Stored on wakeUp task rows so resume-stream can append the deferred result to the
   * correct branch even if the user has switched to a different branch in the meantime.
   */
  leafMessageId: string | undefined;
  /**
   * The active favorite ID - allows resume-stream to reload the exact same
   * model + character config when restarting a dead stream after a remote tool result.
   */
  favoriteId: string | undefined;

  /**
   * The effective resolved skill for this stream.
   * This is the post-resolution value (from favorite or explicit override).
   */
  skillId: string | undefined;

  /**
   * Pre-resolved media model selections from setup — the exact same cascade
   * (mediaModelOverrides → favorite → skill → default) that the system prompt
   * uses. Stored here so media and speech requestDefaults can inject
   * the right model without re-running the cascade or touching the DB again.
   */
  resolvedMediaSelections?: {
    musicGenModelSelection: MusicGenModelSelection;
    imageGenModelSelection: ImageGenModelSelection;
    videoGenModelSelection: VideoGenModelSelection;
    voiceModelSelection?: VoiceModelSelection;
    sttModelSelection?: SttModelSelection;
  };

  /**
   * The media models the person picked: in the active favorite, their own skill
   * or their Studio default. A slot without an entry runs on a default.
   */
  pickedMediaModels?: Partial<Record<"image" | "music" | "video", string>>;

  /** `tool:model` the person approved in an incognito chat (no stored rows). */
  approvedMediaModels?: string[];

  /** Whether this is a headless/cron invocation */
  headless: boolean | undefined;
  /**
   * True when this stream is a ws-provider RECEIVER loop (relay /
   * inference-provider): it runs headless HERE but mirrors a LIVE interactive
   * session on the originator. Confirmation gates (requiresConfirmation) must
   * apply as if interactive — the originator has the confirmation UI; plain
   * headless callers (MCP/CLI/cron) do not.
   */
  relayReceiver?: boolean;
  /** Set while one request's file changes are undone: what the undo is called. */
  cortexUndoId?: string;
  /**
   * Sub-agent nesting depth. 0 = top-level (user-facing or cron).
   * Incremented each time ai-run spawns a child stream.
   * Revival / wakeUp streams inherit the parent's depth (they continue, not nest).
   */
  subAgentDepth: number;
  /** Whether this is a revival stream (resume-stream after wakeUp task completed). */
  isRevival: boolean | undefined;
  /**
   * Mutable signal set by remote tools with callbackMode=wait.
   * Stream layer checks this after tool-result to pause and wait for /report.
   */
  waitingForRemoteResult: boolean | undefined;
  /**
   * Set by escalateToTask(callbackMode=wait) to trigger endLoop semantics:
   * wait for all parallel tools to finish, then stop the AI loop without a
   * new request. Bridged to toolExecutionContext.shouldStopLoop in index.ts.
   * Optional - only present in streaming contexts (bridged via defineProperty).
   */
  shouldStopLoop?: boolean;
  /**
   * Set when any tool in the current step requires user confirmation.
   * Causes finish-step-handler to abort the stream before the AI response turn,
   * so the user sees the confirmation UI without the AI continuing.
   * Optional - only meaningful in streaming contexts.
   *
   * Bridge contract (one-way: execute-tool → ai-stream):
   *   - local-execute.ts sets this when the TARGET tool requires confirmation
   *     (requiresConfirmation gate fires inside execute-tool, which has no direct
   *     access to ai-stream's toolExecutionContext).
   *   - stream-part-handler.ts mirrors it onto toolExecutionContext.stepHasToolsAwaitingConfirmation
   *     at tool-result time so the finish-step abort fires correctly.
   * Do not read this field in execute-tool itself — it is a signal OUT to the stream layer.
   */
  stepHasToolsAwaitingConfirmation?: boolean;
  /**
   * The calling chat turn's own credit holds (live list, set by the AI
   * loop). A paid tool inside the turn reads them so the turn's own step
   * hold is never reported as "another request in progress": that credit
   * is this reply's cost and stays spent when the reply ends.
   */
  turnCreditHoldIds?: readonly string[];
  /**
   * Tools the credits layer refused (402) in this reply. The AI tool loader
   * answers a repeat call to one of them without running it: prod 2026-12-19,
   * a model sent 8 more run_code calls within 77 s after the first refusal.
   */
  paymentRefusedTools?: Set<string>;
  /**
   * Canonical names of tools that succeeded earlier in this AI turn.
   * Shared across parallel/sequential calls in one turn so skill requiredOrder
   * guardrails can enforce "tool B only after tool A in this turn".
   */
  executedToolsInTurn?: Set<string>;
  /** Set by the AI loop for its run; absent for every other caller. */
  cortexLedger?: CortexLedger;
  /**
   * Set by tool-confirmation-handler before re-executing a confirmed tool.
   * Signals that the execute-tool requiresConfirmation gate should be bypassed.
   * Without this, re-executing execute-tool(toolName='contact-form') would
   * re-trigger the gate and return waiting_for_confirmation a second time.
   * Also set by a CLI operator's `--yes` (explicit consent) and, on the peer,
   * by an authenticated remote HTTP call that carries the caller's approval
   * (REMOTE_TOOL_CONFIRMED_HEADER). Never set from AI-controlled input.
   */
  isConfirmedReExecution?: boolean;
  /**
   * Set on a call another instance sent for a live chat there: the user named
   * or approved the files of this call, and there is room to change more
   * unnamed ones.
   */
  callerFileWord?: { named: boolean; room: boolean };
  /**
   * The stream's abort signal - set when streaming, undefined for non-stream contexts.
   * Tool executions check this before starting to bail out if the stream was cancelled.
   */
  abortSignal: AbortSignal;
  /**
   * Asks the instance that runs a remote call to stop it, and still waits for
   * its result. `abortSignal` instead gives the result up, and with it the
   * receipt of what the call has cost.
   */
  peerStopSignal?: AbortSignal;
  /**
   * Set only for a direct HTTP call: stops the HTTP client's disconnect from
   * reaching `abortSignal` (and every signal derived from it). The generic
   * handler calls it for an endpoint marked `outlivesClient`, so paid upstream
   * work finishes and bills instead of being cut off mid-way.
   */
  detachFromClient?: () => void;
  /**
   * Background task (cron_tasks.id) this stream runs on behalf of. Set by the
   * pulse and by async-tool goroutines; absent for interactive chat. The task
   * budget guard and watchdog key spend / turn / tool-call counts on it.
   */
  cronTaskId?: string;
  /** The tool call this execution runs inside; see `isEnclosingTask`. */
  enclosingCall?: EnclosingCall;
  /** What the turn and its helpers spent, against the person's credit limit. */
  turnSpend?: TurnSpend;
  /** The run restates what it reads: the model thinks as briefly as it can. */
  conciseThinking?: boolean;
  /**
   * HTTP correlation id of the request that started this execution (web
   * transport only). Audit rows (e.g. admin credit grants) record it so a
   * grant can be matched to its request log lines.
   */
  requestId?: string;
  /** Monotonic timestamp at entry to the HTTP endpoint adapter. */
  httpReceivedAt?: number;
  /**
   * Set when a REMOTE instance dispatched this call (vibe --remote/--thea):
   * the calling instance's id. The executing user is the connection owner on
   * this side; this names the instance behind it for audit rows.
   */
  remoteOriginInstanceId?: string;
  /**
   * True for every call a connected peer dispatched here (execute-tool
   * inbound), set by the receiver itself, never taken from the wire. The
   * permission gate keeps dev-only endpoints out of reach of such calls on
   * production builds (see EndpointAccessOptions.remoteInbound).
   */
  remoteInbound?: boolean;
  /** Active connection verified against the authenticated user. */
  remoteConnectionId?: string;
  /** Internal event-dispatch receipt requested by a connected chat. */
  peerMediaDispatch?: PeerMediaDispatch;
  /** Authenticated inbound HTTP dispatch, including peers without an origin header. */
  remoteHttpDispatch?: boolean;
  /** Server-bound meter for this verified local owner stream. */
  ownerUsageRun?: OwnerUsageRun;
  /** Source policy's list-price ceiling for this native run, independent of wallet holds. */
  nativeMaxValueUsd?: number;
  /**
   * The AI SDK toolCallId for the current tool call being executed.
   * Set by tools-loader execute() wrapper from options.toolCallId before calling execute().
   * Used by execute-tool to look up the correct toolMessageId for parallel tool calls.
   * Not present in non-streaming contexts (cron, headless).
   */
  callerToolCallId: string | undefined;
  /**
   * The callbackMode the AI caller requested for the current tool call.
   * Set by execute-tool before invoking the tool handler so long-running tools
   * (like claude-code interactive) can pass it to escalateToTask() and honour
   * the exact semantics the caller expects (wait/wakeUp/detach/endLoop).
   * Undefined outside of execute-tool invocations.
   */
  callerCallbackMode: CallbackModeValue | undefined;
  /**
   * Call this from inside a long-running tool execute() to escape the 90s stream timeout.
   * Creates a task row with the requested callbackMode and stops the stream cleanly:
   * - wait: sets shouldStopLoop (endLoop semantics, all parallel tools finish first)
   * - wakeUp/detach: sets waitingForRemoteResult (REMOTE_TOOL_WAIT, stream aborts immediately)
   * Also wires cancel propagation. The tool continues running after this returns.
   * When the tool finishes, call onComplete() - or for tools that delegate completion
   * to an external process (e.g. claude-code calling complete-task), ignore onComplete.
   * Only available in streaming contexts - undefined for cron/headless invocations.
   *
   * Usage:
   *   if (context.toolExecutionContext.escalateToTask) {
   *     const { taskId, onComplete } = await context.toolExecutionContext.escalateToTask({
   *       callbackMode: context.toolExecutionContext.callerCallbackMode,
   *       displayName: "My long task",
   *     });
   *     // ... do long-running work ...
   *     await onComplete({ success: true, data: result });
   *   }
   */
  escalateToTask:
    | ((options?: {
        /** callbackMode to honour - defaults to wakeUp for backward compat */
        callbackMode?: CallbackModeValue;
        /** Human-readable name shown in task dashboard */
        displayName?: string;
      }) => Promise<{
        taskId: string;
        onComplete: (
          result:
            | { success: true; data?: Record<string, WidgetData> }
            | ErrorResponseType,
        ) => Promise<void>;
      }>)
    | undefined;
  /**
   * Set by escalateToTask when a task is in flight.
   * Called by the abort signal listener when USER_CANCELLED fires so the task
   * row is marked CANCELLED and the UI unlocks for a new message.
   * Cleared after the cancel runs (or after onComplete).
   */
  onEscalatedTaskCancel: (() => Promise<void>) | undefined;
  /**
   * Set by escalateToTask() immediately after inserting the task row.
   * Cleared by stream-part-handler once it backfills wakeUpToolMessageId with
   * the actual TOOL message ID (which is created after escalateToTask returns).
   * This bridges the timing gap between escalation and TOOL message creation.
   */
  pendingEscalatedTaskId?: string | undefined;
  /**
   * Cancels the pending stream timeout timer set by finish-step-handler.
   * Called by the stream's finally block so the 90s timer doesn't fire
   * after the stream has already ended naturally (e.g. wakeUp mode where
   * the AI writes a response and the loop exits cleanly).
   */
  cancelPendingStreamTimer?: (() => void) | undefined;
  /**
   * Tool message IDs of wakeUp calls that were intercepted by await-task.
   * The stream's finally block skips revival for these so the AI doesn't wake up
   * again after await-task already delivered the result inline.
   */
  suppressedWakeUpToolMessageIds?: Set<string>;
  /**
   * Emit a partial tool result to the parent thread's WS channel and persist to DB.
   * The tool message stays in "Executing" state but result data is available to the widget.
   * Called by long-running tools (e.g. ai-run) to stream intermediate state before completion.
   * Only available in streaming contexts - undefined for cron/headless invocations.
   */
  emitPartialToolResult?: (partialResult: WidgetData) => Promise<void>;
  /**
   * Set by execute-tool's handleIncomingToolRequest (the RECEIVER of a remote
   * detach/wakeUp dispatch). local-async uses it as the task-row ID so the
   * SAME identity (the requester's callId) names the work on both instances —
   * await-task targeted at either side finds it, and the receiver's task
   * history is the durable result store (parity with local detach).
   */
  remoteDispatchCallId?: string;
  /**
   * Completion hook for receiver-side async execution: local-async invokes it
   * after the goroutine settles (post claim/completion handling) so the
   * receiver can emit the tool-execute-result wire event back to the
   * requester. Undefined outside remote-dispatch reception.
   */
  onAsyncTaskSettled?: (outcome: {
    taskId: string;
    status: "completed" | "failed";
    output: Record<string, WidgetData> | null;
    errorMessage: string | null;
  }) => Promise<void>;
  /**
   * Ownership token for this stream execution's 'streaming' claim on
   * chat_threads.streamingRunId. Generated once per stream in setup; finalize
   * and error paths pass it to clearStreamingState so only the CURRENT owner
   * can clear the state — a stale finalizer (late revival, superseded turn)
   * no-ops instead of clobbering the successor stream's claim. Undefined for
   * headless tool contexts that never claim streaming.
   */
  streamRunId?: string;
  /** Record an actual phase transition or work received from a pending tool. */
  reportToolProgress?: (toolCallId: string, phase: string) => void;
  /**
   * Per-end-user HMAC identifier for AI/ML API (`user` / `safety_identifier`)
   * so upstream policy decisions stay scoped to one end-user instead of the
   * whole account, and per-account burst shaping applies consistently.
   */
  aimlapiSafetyIdentifier?: string;
}

/**
 * Create a minimal headless ToolExecutionContext for non-streaming callers:
 * MCP, CLI, cron tasks, tests, vibe-sense. All stream-specific fields are
 * undefined; only rootFolderId, subAgentDepth, threadId, and abortSignal are
 * set. The threadId doubles as the fixture scope (tests): AI/media calls made
 * with this context record/replay under that thread's fixture prefix.
 */
export function makeHeadlessContext(
  // Both explicit at every call site — headless contexts must consciously
  // decide their abort wiring and thread/fixture scope, never inherit by omission.
  signal: AbortSignal | undefined,
  threadId: string | undefined,
  // The owning USER's IANA timezone — threaded from stored user/thread state,
  // never resolved from the server. Incidental non-AI callers may omit it.
  timezone: string,
): ToolExecutionContext {
  return {
    rootFolderId: DefaultFolderId.BACKGROUND,
    threadId,
    timezone,
    // Headless callers don't speak; a revival that inherits voice mode sets
    // this explicitly on its own context.
    voiceEnabled: false,
    aiMessageId: undefined,
    skillId: undefined,
    headless: true,
    subAgentDepth: 0,
    currentToolMessageId: undefined,
    callerToolCallId: undefined,
    pendingToolMessages: undefined,
    duplicateToolCallKeys: undefined,
    executeClaimCount: undefined,
    pendingTimeoutMs: undefined,
    leafMessageId: undefined,
    waitingForRemoteResult: undefined,
    favoriteId: undefined,
    abortSignal: signal ?? new AbortController().signal,
    callerCallbackMode: undefined,
    onEscalatedTaskCancel: undefined,
    escalateToTask: undefined,
    isRevival: undefined,
  };
}

/**
 * An EXPLICIT thread-less stream context for genuine execution ROOTS that have
 * no stream and never should — standalone maintenance (seed generation,
 * embedding backfill, debug endpoints) and cross-instance relayed appliers.
 *
 * Because it carries no threadId, the fixture engine's read returns null and
 * every external call it reaches runs LIVE (never recorded/replayed). Passing
 * this — instead of a broken `undefined` — keeps `ToolExecutionContext`
 * required across the whole chain, so a missing context anywhere ON a real
 * stream path is a compile error, while these true roots stay greppable.
 */
export function rootlessToolExecutionContext(): ToolExecutionContext {
  // no user context — UTC (dates not user-facing here)
  return makeHeadlessContext(undefined, undefined, "UTC");
}
