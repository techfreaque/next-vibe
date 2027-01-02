/** Everything a caller can ask of one turn: the request, who asks and what it may do. */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { CoreTool } from "next-vibe/platforms/ai/tools-loader";
import type { NextRequest } from "next-vibe/ui/lib/request";

import type {
  EnclosingCall,
  ToolExecutionContext,
} from "../../../../core/execution-context";
import type { DefaultFolderId } from "../../../../core/execution-context";
import type { ImageGenModelSelection } from "../../../media/image-generation/models";
import type { MusicGenModelSelection } from "../../../media/music-generation/models";
import type { VideoGenModelSelection } from "../../../media/video-generation/models";
import type { NativeRunOptions } from "../../providers/native-agent/options/schema";
import type { AiStreamPostRequestOutput } from "../../stream/definition";
import type { AiStreamT } from "../../stream/i18n";
import type { QueuedStart } from "../intake/queued-start";
import type { AcceptedTurn } from "../intake/turn-admission";
import type { WakeUpPayload } from "../revival/revival";
import type { ThreadRunClaim } from "../run-state/streaming-state";
import type { HeadlessIntake } from "../setup/headless-intake-phase";

export interface CreateAiStreamParams {
  /** App-owned browser or native chat send. Attendance is checked separately. */
  interactiveChat?: boolean;
  /** Internal outbox handoff. The occurrence and the owned thread must match. */
  backgroundOccurrence?: { attemptId: string; messageId: string };
  /** The queue took this stored message together with the thread's claim. */
  turnClaim?: ThreadRunClaim;
  /** The run answers a message taken from the queue, under `turnClaim`. */
  queuedStart?: QueuedStart;
  /**
   * Nothing can refuse this turn any more and its run has the thread. A caller
   * that does not wait for the answer returns now; the run goes on, here or on
   * another instance.
   */
  onAccepted?: (turn: AcceptedTurn) => void;
  data: AiStreamPostRequestOutput;
  locale: CountryLanguage;
  logger: EndpointLogger;
  user: JwtPayloadType;
  request: NextRequest | undefined;
  httpReceivedAt?: number;
  /** Revival stream (resume-stream after a wakeUp task completed). */
  isRevival?: boolean;
  /**
   * True for ws-provider RECEIVER loops (relay / inference-provider): the loop
   * runs headless here but mirrors a live interactive session on the
   * originator — confirmation gates apply (see ToolExecutionContext).
   */
  relayReceiver?: boolean;
  /** Relay receiver: the instance that asked and gets the answer's events. */
  answersInstanceId?: string;
  /** Original chat root when a relay runs without persisting its local copy. */
  creditUsageRootFolderId?: DefaultFolderId;
  /** Authenticated inbound transport, including nested HTTP-dispatched runs. */
  inboundRemoteLoad?: boolean;
  /** FOREIGN copy: the owning instance (relay executor landing). */
  originInstanceId?: string;
  /** Transient plumbing thread (tool executions): excluded from thread sync. */
  syncEligible?: boolean;
  /** Model-pipe relay receiver: suppress this instance's own identity in the
   *  system prompt — the caller's relayed context is authoritative. */
  suppressSelfIdentity?: boolean;
  /** Relay receiver: caller instance that owns this thread — rename-thread
   *  round-trips to it (see SystemPromptServerParams.relayCallerInstanceId). */
  relayCallerInstanceId?: string;
  t: AiStreamT;
  extraInstructions?: string;
  systemPromptOverride?: string;
  excludeMemories?: boolean;
  memoryDisabled?: boolean;
  /** Memory budget of the turn that delegated this run. */
  memoryLimit?: number | null;
  favoriteIdOverride?: string;
  sequenceIdOverride?: string;
  subAgentDepth: number;
  mediaModelOverrides?: {
    musicGenModelSelection?: MusicGenModelSelection;
    videoGenModelSelection?: VideoGenModelSelection;
    imageGenModelSelection?: ImageGenModelSelection;
  };
  /** Override tools entirely (ws-provider relay / API provider client tools). */
  toolsOverride?: Record<string, CoreTool>;
  /** Tools a person allowed this unwatched run beforehand (from ai-run). */
  allowedUnwatched?: readonly string[];
  /** Per-request availableTools override (from ai-run). */
  availableToolsOverride?: Array<{
    toolId: string;
    requiresConfirmation: boolean;
  }> | null;
  /** Per-request pinnedTools override (from ai-run). */
  pinnedToolsOverride?: Array<{
    toolId: string;
    requiresConfirmation: boolean;
  }> | null;
  /**
   * The ToolExecutionContext the toolsOverride closures were BOUND to (the
   * relay receiver builds them against a headless context before the stream
   * exists). The stream wires its live pendingToolMessages map onto it so
   * per-call tool-message resolution — and with it the wakeUp/detach park
   * anchor (storePendingCallId + revival registration) — works exactly like
   * server-loaded tools.
   */
  toolsContext?: ToolExecutionContext;
  /** Parent stream's abort signal - sub-stream aborts when parent does. */
  parentAbortSignal?: AbortSignal;
  /** Headless caller's guard, notified even when settlement is followed by a failure. */
  onBudgetSettled?: (credits: number) => void | Promise<void>;
  /** Folder, access and effort this run asks for on the owner's subscription. */
  nativeOptions?: NativeRunOptions;
  /**
   * Set when a scheduled task runs this stream. Rides the stream's
   * toolExecutionContext so every billed step lands in the task spend ledger
   * and the per-run budget cap / turn ceilings can stop it.
   */
  cronTaskId?: string;
  /** The ai-run call this stream answers (ToolExecutionContext.enclosingCall). */
  enclosingCall?: EnclosingCall;
  /** The caller's turn, when this stream is one of its helpers. */
  turnSpend?: ToolExecutionContext["turnSpend"];
  /** ToolExecutionContext.conciseThinking of the caller. */
  conciseThinking?: boolean;
  /**
   * Per-tool confirmation requirements injected by the relay target
   * (ws-provider) — the remote loop has no favorite of its own, so these
   * carry the caller's favorite/skill confirmation gates to the remote
   * execute-tool gate. Merged into the resolved availableTools confirmations.
   */
  confirmationOverridesOverride?: Array<{
    toolId: string;
    requiresConfirmation: boolean;
  }> | null;
  /** Explicit ai-run maxTurns override, including its final answer step. */
  maxToolCalls?: number;
  /** Caller preference forwarded by the relay receiver. */
  turnStepLimitOverride?: number;
  /** Relay receiver: the caller's per-turn credit limit (0 = no limit). */
  turnCreditLimitOverride?: number;
  /** Streaming ownership already acquired by a drain continuation. */
  drainRevivalRunId?: string;
  /** The turn finishes on this node, even if the node drains. */
  staysThroughDrain?: boolean;
  /**
   * Headless-adapter intake: inject preCalls as thread messages and derive
   * the effective operation/parent/userMessageId from thread state before
   * any branch runs. Set ONLY by awaitResult callers that build a synthetic
   * request (ai-run) — interactive clients and the ws-provider/relay receivers
   * send fully-formed data instead.
   */
  headlessIntake?: HeadlessIntake;
  /**
   * Called as soon as the thread ID is known (before intake/preCalls and the
   * AI turn). ai-run uses this to emit a partial tool result carrying the
   * threadId so the parent UI renders sub-thread messages in real-time.
   */
  onThreadCreated?: (threadId: string) => Promise<void>;
  /**
   * REVIVAL: deferred wakeUp payload. When set (with isRevival), the intake
   * phase inserts the deferred TOOL message at the chain leaf before the loop,
   * so revival "just calls createAiStream" — no separate pre-insertion step.
   */
  deferredWakeUpPayload?: WakeUpPayload;
  /**
   * REVIVAL: explicit parent message id for history loading (skips the
   * "last message by createdAt" fallback). Set by revival so the deferred
   * TOOL result is the ancestry root. `isRevival` already selects the
   * "wakeup-resume" operation (no CONTINUE_CONVERSATION_PROMPT).
   */
  explicitParentMessageId?: string;
  /**
   * Spawning thread when this stream is a SUB-STREAM/SUB-AGENT (ai-run child,
   * image-gen LLM sub-stream). Persisted on the child thread row (provenance);
   * the fixture engine walks it child → parent → root to find the run's counter.
   * NULL/absent for top-level streams and relay mirrors.
   */
  parentThreadId?: string;
  /**
   * TEST-ONLY fixture scope (ToolExecutionContext.fixtureScopeId) of the
   * request that started this stream — a browser E2E run. Carried onto every
   * context the stream builds so all its external calls record/replay under
   * that scope. Absent in prod.
   */
  fixtureScopeId?: string;
  /**
   * Skip the uncensored-model consent gate. ONLY for work a person already
   * passed the gate for, or that no person reads as a chat:
   * - draining a queued message (gated when it was enqueued)
   * - the refusal-index benchmark (platform measurement run)
   * Revival, tool confirmations and relay/inference-provider receivers are
   * continuations and skip on their own.
   */
  skipUncensoredConsentGate?: boolean;
}
