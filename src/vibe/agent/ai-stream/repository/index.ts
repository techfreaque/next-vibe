/**
 * AI Stream Repository
 * Handles AI streaming chat functionality with thread/message creation
 */

import "server-only";

import { and, DrizzleQueryError, eq } from "drizzle-orm";
import type {
  CountryLanguage,
  Languages,
} from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  failInline,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { WidgetData } from "next-vibe/core/utils/json";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db, trackPendingDbWork } from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import { runThroughPgOutages } from "next-vibe/database/query-context";
import { CallbackMode } from "next-vibe/execute-tool/constants";
import { runEndpointByName } from "next-vibe/execute-tool/repository/run-endpoint-by-name";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { foreignScriptRejectionOutcome } from "next-vibe/logger/http-refusal";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  httpCallerForLogger,
  httpFailureSource,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { withLogContext } from "next-vibe/logger/with-log-context";
import type { CoreTool } from "next-vibe/platforms/ai/tools-loader";
import { Platform } from "next-vibe/platforms/platforms";
import type { ResolvedRelayContext } from "next-vibe/realtime/core/relay-context";
import { RemoteEventBridgeRepository } from "next-vibe/realtime/remote-event-bridge/repository";
import { logIncognitoPageContact } from "next-vibe/realtime/server/incognito-page-contact";
import { recordStoppedRun } from "next-vibe/realtime/server/request-receipts";
import { isHumanActionRequiredFailure } from "next-vibe/tasks/watchdog/policy";
import { RunningTaskRegistry } from "next-vibe/tasks/watchdog/registry";
import type { NextRequest } from "next-vibe/ui/lib/request";
import { z } from "zod";

import { CreditUsageChannel } from "@/credits/usage-channel";
import {
  currentCreditUsageChannel,
  runWithChatCreditUsage,
} from "@/credits/usage-channel-context";

import type {
  EnclosingCall,
  ToolExecutionContext,
} from "../../../core/execution-context";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "../../../core/execution-context";
import { remoteConnections } from "../../../remote-connection/db";
import { RemoteConnectionRepository } from "../../../remote-connection/repository";
import { getEnvAvailability } from "../../availability/env-availability";
import { type ChatMessage, chatThreads, type ToolCall } from "../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../chat/enum";
import { createFolderContentsEmitter } from "../../chat/folder-contents/[rootFolderId]/emitter";
import { ensureStandardFolder } from "../../chat/folders/standard";
import { sentParentId, walkToLeaf } from "../../chat/live-history";
import { requirePublicFolderConsent } from "../../chat/permissions/public-access";
import {
  DEFAULT_TURN_CREDIT_LIMIT,
  DEFAULT_TURN_STEP_LIMIT,
} from "../../chat/settings/constants";
import { chatSettings } from "../../chat/settings/db";
import { chatMediaNames } from "../../chat/storage/chat-media-names";
import {
  createMessagesEmitter,
  type MessagesWsEmit,
} from "../../chat/threads/[threadId]/messages/emitter";
import {
  createThreadsGetEmitter,
  emitThreadCreated,
} from "../../chat/threads/emitter";
import { ThreadsRepository } from "../../chat/threads/repository";
import { syncThreadRows } from "../../cortex/embeddings/sync-listed";
import { agentEnv } from "../../env";
import type { ImageGenModelSelection } from "../../media/image-generation/models";
import type { MusicGenModelSelection } from "../../media/music-generation/models";
import type { VideoGenModelSelection } from "../../media/video-generation/models";
import { ApiProvider } from "../../models/models";
import { UncensoredConsentRepository } from "../../models/uncensored-consent/repository";
import { SkillsRepository } from "../../skills/repository";
import { settledBudgetCredits } from "../../usage-meter/budget";
import { isDirectOwnerInteractive } from "../../usage-policy/classification";
import { incognitoPageContactChannel } from "../incognito-page-contact";
import { getChatModelById } from "../models";
import { subscriptionRunMeter } from "../providers/native-agent/billing/subscription-run-meter";
import {
  formatNoEligibleNativeModelMessage,
  resolveAutoNativeModelDetailed,
} from "../providers/native-agent/native-auto-model";
import { resolveTurnRunOptions } from "../providers/native-agent/options/resolve";
import type { NativeRunOptions } from "../providers/native-agent/options/schema";
import { NativeTurnSession } from "../providers/native-agent/session";
import { resolveNativeRepository } from "../providers/native-agent/workspace";
import { isProviderRequestFailureLogged } from "../providers/wire/provider-failure-receipt";
import { headlessPlacement } from "../run/child-placement";
import {
  hasAiRunModelSource,
  isValidAgentName,
  mayUseNamedAiRunSession,
} from "../run/constants";
import type {
  AiStreamRunPostRequestOutput,
  AiStreamRunPostResponseOutput,
} from "../run/definition";
import { openNamedThread, readNamedThread } from "../run/names/repository";
import { resolveRunFavorite } from "../run/run-favorite";
import type {
  AiStreamPostRequestOutput,
  AiStreamPostResponseOutput,
} from "../stream/definition";
import type { AiStreamT } from "../stream/i18n";
import { buildSystemPrompt } from "../system-prompt/builder";
import { GapFillExecutor } from "./attachments/gap-fill-executor";
import type { SetupCreditRefusal } from "./billing/credit-validator-handler";
import { estimateModelMessageTokens } from "./billing/token-estimator";
import {
  absorbUnusedSummary,
  backgroundSummaries,
  scheduleBackgroundSummary,
} from "./compacting/background-summary";
import { createCompactionDecision } from "./compacting/notice";
import { CompactingHandler } from "./compacting/pre-stream";
import { resolveCompactingModel } from "./compacting/summarizer-model";
import {
  buildContextRefusal,
  contextRefusalLogEntry,
  largestAttachedFile,
} from "./context/context-refusal";
import { rebuildWithCompactedHistory } from "./context/history";
import { estimateRequestInputTokens } from "./context/request-input";
import {
  minimumOutputTokens,
  planContextTruncation,
  promptFitsContextWindow,
  shouldTriggerCompacting,
  tokenCalibrationForModel,
} from "./context/token-budget";
import {
  fetchAncestorBranch,
  findLatestThreadMessage,
  walkToLeafMessage,
} from "./context/tree-walk";
import {
  emitSetupError,
  emitStreamCreationError,
  StreamErrorCatchHandler,
} from "./errors/errors";
import { reportUnsavedAnswer } from "./errors/unsaved-answer";
import { runAutoQueueBranch } from "./intake/queue";
import { queueAfterTurn } from "./intake/queue-action";
import {
  endQueuedStart,
  type QueuedStart,
  refuseQueuedStart,
} from "./intake/queued-start";
import {
  type AcceptedTurn,
  admitReplacing,
  passThread,
  type TurnLease,
} from "./intake/turn-admission";
import { type ActiveRunPhase, trackActiveRun } from "./loop/active-loops";
import { measuredPromptOfHistory } from "./loop/cut-off-prompt";
import { StreamLoop } from "./loop/loop";
import {
  IncognitoTurnDeliveryCollector,
  NO_DELIVERY_STORE,
} from "./messages/incognito-delivery";
import { ProviderFactory } from "./model-choice/infra";
import { resolveModelSkill } from "./model-choice/modality-resolver";
import { type RelayBranchParams, runRelayBranch } from "./relay/caller";
import { drainHandoffTaskId, parkDrainHandoff } from "./revival/drain-handoff";
import {
  announceDrainHandoff,
  takeBackDrainHandoff,
} from "./revival/drain-handoff-signal";
import {
  emitStreamFinished,
  handleWakeUpRevivalBatch,
  subscribeWakeUpSignal,
  type WakeUpPayload,
} from "./revival/revival";
import { logHeadlessMissingAssistant, shapeRunResult } from "./run-result";
import {
  AbortReason,
  isStreamAbort,
  StreamAbortError,
  StreamErrorType,
} from "./run-state/constants";
import { LocalStreamRuns } from "./run-state/local-stream-runs";
import { releaseOwnedRun } from "./run-state/run-heartbeat";
import {
  type ClearStreamingResult,
  clearStreamingState,
  QueueRegistry,
  setStreamingStateWaiting,
} from "./run-state/stream";
import {
  claimBackgroundMainStream,
  clearSettledBackgroundHeartbeat,
  emitStreamingState,
  releaseThreadRun,
  type ThreadRunClaim,
} from "./run-state/streaming-state";
import { turnStoppedAt } from "./setup/early-stop";
import {
  type HeadlessIntake,
  type HeadlessPreCall,
  runHeadlessIntakePhase,
} from "./setup/headless-intake-phase";
import { restrictIncognitoHistoryStorage } from "./setup/incognito-storage-refs";
import { InitialEventsHandler } from "./setup/initial-events-handler";
import { type HeadlessAiStreamResult, setupAiStream } from "./setup/setup";
import { StreamStartHandler } from "./setup/stream-start-handler";
import { TurnTiming } from "./timing/turn-timing";

/**
 * The single source of truth for createAiStream's parameters. The overloads
 * are expressed as intersections with { awaitResult: true } / { awaitResult?: false }
 * so the ~20-field list exists exactly ONCE (it used to be typed three times
 * and had drifted between the copies).
 */

/** Progress sink until the drain registry tracks the run. */
function noRunProgress(): void {
  return undefined;
}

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

/**
 * A guest asking to persist a run in the BACKGROUND root without a parent AI
 * tool call or task: not allowed (only server-side sub-agent runs of the
 * guest's own chat may create lead-owned background threads).
 */
export function isGuestDirectBackgroundRun(params: {
  isPublic: boolean;
  rootFolderId: DefaultFolderId;
  callerToolCallId: string | undefined;
  cronTaskId: string | undefined;
}): boolean {
  return (
    params.isPublic &&
    params.rootFolderId === DefaultFolderId.BACKGROUND &&
    !params.callerToolCallId &&
    !params.cronTaskId
  );
}

export class AiStreamRepository {
  private static readonly warmedScheduledLanguages = new Set<Languages>();

  /**
   * Extract user identifiers from request
   */
  private static extractUserIdentifiers(
    user: JwtPayloadType,
    request: NextRequest | undefined,
    awaitResult: boolean,
  ): {
    userId: string | undefined;
    leadId: string;
    ipAddress?: string;
  } {
    const userId = !user.isPublic && user.id ? user.id : undefined;

    const ipAddress = request
      ? request.headers.get("x-forwarded-for") ||
        request.headers.get("x-real-ip") ||
        undefined
      : awaitResult
        ? "headless"
        : "cli";

    return { userId, leadId: user.leadId, ipAddress };
  }

  /**
   * Execute a single pre-call and return its result.
   * Args are passed as flat merged data — execute-tool auto-splits
   * urlPathParams from data using the endpoint's requestUrlPathParamsSchema.
   */
  private static async executePreCall(
    routeId: string,
    mergedArgs: Record<string, WidgetData>,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    toolExecutionContext: ToolExecutionContext,
  ): Promise<
    ResponseType<{
      routeId: string;
      args: Record<string, WidgetData>;
      data: WidgetData;
    }>
  > {
    logger.debug("[AiStreamRun] Executing pre-call", { routeId });

    const result = await runEndpointByName({
      toolName: routeId,
      input: mergedArgs,
      callbackMode: CallbackMode.WAIT,
      user,
      locale,
      logger,
      toolExecutionContext,
      platform: Platform.AI,
    });

    if (!result.success) {
      return fail({
        message:
          result.message ?? "app.api.agent.ai-stream.run.errors.preCallFailed",
        // A refusal only a human can lift keeps its type: the run stops on it
        // (run() below) and the scheduler disables the task once.
        errorType: isHumanActionRequiredFailure(result.errorType.errorKey)
          ? result.errorType
          : ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    // runInProcess wraps inline WAIT results as { result: actualData }.
    // Unwrap so callers get the endpoint's raw output, not the execute-tool wrapper.
    const rawData = result.data;
    const unwrapped =
      rawData !== null &&
      typeof rawData === "object" &&
      !Array.isArray(rawData) &&
      "result" in rawData
        ? rawData.result
        : rawData;
    return success({
      routeId,
      args: mergedArgs,
      data: unwrapped,
    });
  }

  /**
   * RUN mode one-shot (`ai-run`), folded INTO createAiStream. Called from the
   * `waitForResult` branch of createAiStream. Runs the genuinely run-specific
   * work — pre-call EXECUTION, sub-agent favorite override, companion soul
   * injection — then delegates the actual turn to
   * `createAiStream({ awaitResult: true })` (which resolves model/skill/tool-config
   * ONCE, so this method deliberately does NOT re-resolve them). Waits for the
   * headless turn to settle, reads the last assistant message + tokens from the
   * DB, strips think tags, fetches thread metadata, and shapes the run response.
   */
  static async runAndWait({
    data,
    locale,
    logger,
    user,
    t: aiStreamT,
    toolExecutionContext,
    nativeOptions,
  }: {
    data: AiStreamRunPostRequestOutput;
    locale: CountryLanguage;
    logger: EndpointLogger;
    user: JwtPayloadType;
    t: AiStreamT;
    toolExecutionContext: ToolExecutionContext;
    /** Folder, access and effort this run asks for on the owner's subscription. */
    nativeOptions?: NativeRunOptions;
  }): Promise<ResponseType<AiStreamRunPostResponseOutput>> {
    // Generic dispatch regenerates a role-filtered schema. Validate its output
    // before any pre-call can execute, including on direct repository calls.
    if (!hasAiRunModelSource(data)) {
      logger.warn("[AiStreamRun] Missing model, favorite or skill", {
        preCallCount: data.preCalls?.length ?? 0,
        hasParentToolCall: Boolean(toolExecutionContext.callerToolCallId),
        isCron: Boolean(toolExecutionContext.cronTaskId),
        isPublic: user.isPublic,
      });
      return fail({
        message: aiStreamT("headless.errors.missingModelOrSkill"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    const prompt = data.prompt;
    const subAgentDepth = toolExecutionContext.subAgentDepth ?? 0;
    const runPreCalls = data.preCalls;
    const extraInstructions = data.instructions;
    const excludeMemories = data.excludeMemories ?? false;
    const favoriteIdOverride = data.favoriteId;
    const maxToolCalls = data.maxTurns;
    const parentAbortSignal = toolExecutionContext.abortSignal;
    const onThreadCreated = toolExecutionContext.emitPartialToolResult
      ? async (subThreadId: string): Promise<void> => {
          await toolExecutionContext.emitPartialToolResult!({
            threadId: subThreadId,
          });
        }
      : undefined;
    // The calling companion's skill (for companion-soul inheritance) rides the
    // stream context of the invoking turn.
    const callerSkillId = toolExecutionContext.skillId;

    // Background-task preflight: a run that starts over its budget cap (or
    // inside an already-tripped task) never opens a stream.
    if (toolExecutionContext.cronTaskId) {
      const { TaskGuard } = await import("next-vibe/tasks/watchdog/guard");
      const verdict = await TaskGuard.check(
        toolExecutionContext.cronTaskId,
        logger,
      );
      if (!verdict.ok) {
        return failInline({
          message: verdict.reason,
          errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        });
      }
      const language = getLanguageFromLocale(locale);
      if (
        language !== "en" &&
        !AiStreamRepository.warmedScheduledLanguages.has(language)
      ) {
        await new Promise<void>((resolve) => {
          setImmediate(resolve);
        });
        if (!AiStreamRepository.warmedScheduledLanguages.has(language)) {
          // A first scheduled run can load a cold locale synchronously.
          // Separate that work from the first stream's DB and prompt setup.
          const end = RunningTaskRegistry.beginPhase(
            `ai-run:stream-translations:${language}`,
          );
          try {
            aiStreamT("run.post.title");
            AiStreamRepository.warmedScheduledLanguages.add(language);
          } finally {
            end();
          }
          await new Promise<void>((resolve) => {
            setImmediate(resolve);
          });
        }
      }
    }

    // Guests persist a run in BACKGROUND (cron) only as the sub-agent of their
    // own chat turn (an AI tool call) or a task run. A direct guest call
    // (HTTP, MCP, CLI, execute-tool from outside a stream) would otherwise
    // store arbitrary cron threads with injected pre-calls (prober 2026-11-29).
    // Checked before any pre-call runs.
    if (
      isGuestDirectBackgroundRun({
        isPublic: user.isPublic,
        rootFolderId: data.rootFolderId ?? DefaultFolderId.BACKGROUND,
        callerToolCallId: toolExecutionContext.callerToolCallId,
        cronTaskId: toolExecutionContext.cronTaskId,
      })
    ) {
      logger.warn(
        "[AiStreamRun] Guest direct run into the background root refused",
        {
          preCallCount: data.preCalls?.length ?? 0,
          leadId: user.leadId,
        },
      );
      return fail({
        message: aiStreamT("route.errors.authenticationRequired"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    try {
      if (
        (data.fresh && !data.name) ||
        (data.name &&
          (!isValidAgentName(data.name) ||
            data.appendThreadId ||
            data.subFolderId ||
            (data.rootFolderId &&
              data.rootFolderId !== DefaultFolderId.BACKGROUND)))
      ) {
        return fail({
          message: aiStreamT("errors.invalidRequest"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (
        data.name &&
        !mayUseNamedAiRunSession(user.isPublic, toolExecutionContext)
      ) {
        return fail({
          message: aiStreamT("route.errors.authenticationRequired"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      const saved =
        data.name && !user.isPublic
          ? await readNamedThread(user.id, data.name)
          : undefined;
      if (
        !data.model &&
        !data.favoriteId?.trim() &&
        !data.skill?.trim() &&
        !saved?.defaultModel
      ) {
        return fail({
          message: aiStreamT("headless.errors.missingModelOrSkill"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const placement = headlessPlacement({
        root: data.rootFolderId ?? DefaultFolderId.BACKGROUND,
        subFolderId: data.subFolderId,
        appendThreadId: data.appendThreadId,
        parentRoot: toolExecutionContext.rootFolderId,
        parentTool: Boolean(
          toolExecutionContext.callerToolCallId &&
          toolExecutionContext.threadId,
        ),
        scheduled: Boolean(toolExecutionContext.cronTaskId),
      });
      const rootFolderId =
        !data.fresh && saved && placement.root !== DefaultFolderId.INCOGNITO
          ? saved.rootFolderId
          : placement.root;

      let runModel =
        data.model ??
        (data.favoriteId || data.skill
          ? undefined
          : (saved?.defaultModel ?? undefined));
      if (runModel === "auto") {
        const label = aiStreamT("run.post.fields.model.auto");
        if (user.isPublic || !user.roles.includes(UserPermissionRole.ADMIN)) {
          return fail({
            message: aiStreamT("route.errors.modelAdminOnly", { model: label }),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        if (
          rootFolderId === DefaultFolderId.INCOGNITO ||
          toolExecutionContext.remoteOriginInstanceId ||
          toolExecutionContext.remoteHttpDispatch ||
          toolExecutionContext.relayReceiver
        ) {
          return fail({
            message: aiStreamT("route.errors.nativeAgentLocalOnly", {
              model: label,
            }),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        const selected = await resolveAutoNativeModelDetailed(
          parentAbortSignal,
          {
            ownerInteractive: isDirectOwnerInteractive({
              user,
              rootFolderId,
              toolExecutionContext,
            }),
          },
        );
        if (!selected.success) {
          return selected;
        }
        if (!selected.data.selectedModel) {
          return fail({
            message: formatNoEligibleNativeModelMessage(selected.data, locale),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          });
        }
        runModel = selected.data.selectedModel;
      }

      const publicAccess = await requirePublicFolderConsent(
        rootFolderId,
        user,
        logger,
        locale,
      );
      if (!publicAccess.success) {
        return publicAccess;
      }

      // incognito rootFolder → no persistence; existing thread → append; else new.
      const isIncognito = rootFolderId === DefaultFolderId.INCOGNITO;

      // ── Step 1: Execute pre-calls sequentially ──────────────────────────
      const preCallResults: Array<{
        routeId: string;
        args: Record<string, WidgetData>;
        success: boolean;
        data?: WidgetData;
        error?: string;
        executionTimeMs?: number;
      }> = [];

      if (runPreCalls && runPreCalls.length > 0) {
        // Pre-calls run in the run's own folder at the parent's sub-agent depth
        // (makeHeadlessContext defaults to BACKGROUND/depth-0; override both).
        const preCallContext: ToolExecutionContext = {
          ...makeHeadlessContext(
            parentAbortSignal,
            undefined,
            toolExecutionContext.timezone,
          ),
          rootFolderId,
          headless: undefined,
          subAgentDepth,
          isRevival: false,
          fixtureScopeId: toolExecutionContext.fixtureScopeId,
        };
        for (const call of runPreCalls) {
          if (parentAbortSignal.aborted) {
            break;
          }
          const startTime = Date.now();
          const result = await AiStreamRepository.executePreCall(
            call.routeId,
            call.args,
            user,
            locale,
            logger,
            preCallContext,
          );
          if (
            !result.success &&
            isHumanActionRequiredFailure(result.errorType.errorKey)
          ) {
            // The run cannot do its job until a human acts (consent, public
            // rules). Prod 2026-12-18 forum-host: the model got the refusal as
            // a pre-call result, tried tools it was not allowed and ran into
            // the 32 min watchdog.
            logger.info(OperationalOutcome.HEADLESS_RUN_NEEDS_HUMAN, {
              routeId: call.routeId,
              errorKey: result.errorType.errorKey,
            });
            return result;
          }
          preCallResults.push({
            routeId: result.success ? result.data.routeId : call.routeId,
            args: result.success ? result.data.args : call.args,
            success: result.success,
            data: result.success ? result.data.data : undefined,
            error: result.success ? undefined : result.message,
            executionTimeMs: Date.now() - startTime,
          });
        }
      }

      if (parentAbortSignal.aborted) {
        const reason =
          parentAbortSignal.reason instanceof Error
            ? parentAbortSignal.reason
            : null;
        const taskLimit =
          reason instanceof Error &&
          isStreamAbort(reason) &&
          reason.reason === AbortReason.TASK_WATCHDOG;
        return fail({
          message: aiStreamT(
            taskLimit ? "info.taskWatchdog" : "errors.userDeclinedTool",
          ),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      logger.debug("[AiStreamRun] Running headless stream", {
        model: data.model,
        promptLength: prompt.length,
        preCallCount: preCallResults.length,
      });

      // Map to HeadlessPreCall format for proper tool message injection.
      const headlessPreCalls: HeadlessPreCall[] = preCallResults.map(
        (r): HeadlessPreCall => ({
          routeId: r.routeId,
          args: r.args,
          result: r.data ?? null,
          success: r.success,
          error: r.error,
          executionTimeMs: r.executionTimeMs,
        }),
      );

      // ── Sub-agent favorite override ──────────────────────────────────────
      // When invoked from within an active stream, the invoking favorite
      // (favoriteIdOverride) may carry a subAgentFavoriteId. If so, the
      // sub-agent inherits THAT favorite's full config instead of the parent's.
      // null = task isolation (default); set = power-user override.
      const {
        favoriteId: effectiveFavoriteId,
        config: overrideFavoriteConfig,
      } = await resolveRunFavorite({
        favoriteId: favoriteIdOverride,
        skill: data.skill,
        userId: user.isPublic ? undefined : user.id,
      });

      // ── Companion soul injection ─────────────────────────────────────────
      // When the calling companion (toolExecutionContext.skillId) has a companionPrompt
      // set, prepend it to instructions so the sub-agent inherits the soul.
      let effectiveInstructions = extraInstructions;
      if (callerSkillId) {
        const companionPrompt =
          await SkillsRepository.getCompanionPrompt(callerSkillId);
        if (companionPrompt) {
          effectiveInstructions = effectiveInstructions
            ? `${companionPrompt}\n\n${effectiveInstructions}`
            : companionPrompt;
        }
      }

      // ── Step 2: Resolve model/skill (the ONE resolution) + build request ──
      // ai-run supplies EXACTLY ONE model source, in precedence order:
      // explicit model (source-1, skill as label) → favorite → skill variant.
      // The sub-agent override favoriteConfig rides as downstream context.
      const runFavoriteId = runModel ? undefined : effectiveFavoriteId;
      const runSkill = runModel
        ? data.skill || saved?.defaultSkill || undefined // source-1 skill label
        : runFavoriteId
          ? undefined // favorite carries its own skill
          : data.skill || undefined; // source-3 skill variant
      const resolvedForRun = await resolveModelSkill({
        model: runModel,
        skill: runSkill,
        favoriteConfig: overrideFavoriteConfig,
        favoriteId: runFavoriteId,
        user,
        locale,
        logger,
        t: aiStreamT,
        modelCaller: Boolean(toolExecutionContext.callerToolCallId),
      });
      if (!resolvedForRun.success) {
        return resolvedForRun;
      }
      const named =
        data.name && !user.isPublic && !isIncognito
          ? await openNamedThread({
              name: data.name,
              fresh: data.fresh === true,
              title: data.taskTitle ?? data.name,
              model: resolvedForRun.data.model,
              skill: resolvedForRun.data.skill,
              parentThreadId: toolExecutionContext.threadId,
              user,
              logger,
              locale,
            })
          : undefined;
      const headlessThreadMode: "none" | "new" | "append" = isIncognito
        ? "none"
        : data.appendThreadId || (named && !named.isNew)
          ? "append"
          : "new";
      const standardFolder =
        placement.useSubagentsFolder && !named && !user.isPublic
          ? await ensureStandardFolder(user.id, "subagents", {
              user,
              locale,
              logger,
            })
          : undefined;
      const syntheticData: AiStreamPostRequestOutput = {
        operation: "send",
        rootFolderId:
          named?.thread.rootFolderId ??
          standardFolder?.rootFolderId ??
          rootFolderId,
        subFolderId: named
          ? named.thread.folderId
          : (standardFolder?.id ?? data.subFolderId ?? null),
        threadId:
          named?.thread.id ?? data.appendThreadId ?? crypto.randomUUID(),
        userMessageId: null,
        parentMessageId: null,
        content: prompt,
        role: ChatMessageRole.USER,
        model: resolvedForRun.data.model,
        skill: resolvedForRun.data.skill,
        favoriteConfig: resolvedForRun.data.favoriteConfig,
        toolConfirmations: null,
        messageHistory: [],
        voiceMode: { enabled: false },
        audioInput: { file: null },
        resumeToken: null,
        // Inherited from the calling stream's context (originally the frontend).
        timezone: toolExecutionContext.timezone,
        attachments: isIncognito
          ? (chatMediaNames(toolExecutionContext)?.inlineHandoff(
              [prompt, effectiveInstructions].filter(Boolean).join("\n"),
            ) ?? null)
          : null,
        executionContext: { mode: "local" as const },
      };

      const requestAvailableTools = data.availableTools ?? null;
      const requestPinnedTools = data.pinnedTools ?? null;
      // availableTools: [] with no pinnedTools = a text-only run (e.g. a writer
      // drafting a post): no tool schemas reach the model, so it cannot spend
      // its turn on housekeeping like rename-thread instead of the answer.
      const isTextOnlyRun =
        requestAvailableTools !== null &&
        requestAvailableTools.length === 0 &&
        (requestPinnedTools === null || requestPinnedTools.length === 0);

      const streamResult = await AiStreamRepository.createAiStream({
        data: syntheticData,
        inboundRemoteLoad: Boolean(
          toolExecutionContext.remoteHttpDispatch ||
          toolExecutionContext.remoteOriginInstanceId ||
          toolExecutionContext.relayReceiver,
        ),
        locale,
        logger,
        user,
        request: undefined,
        t: aiStreamT,
        awaitResult: true,
        headlessIntake: {
          threadTitle: data.taskTitle,
          preCalls: headlessPreCalls.length > 0 ? headlessPreCalls : undefined,
          operationOverride: "send",
        },
        isRevival: false,
        extraInstructions: effectiveInstructions,
        excludeMemories,
        favoriteIdOverride: effectiveFavoriteId,
        subAgentDepth: subAgentDepth + 1,
        onThreadCreated,
        parentAbortSignal,
        onBudgetSettled: (credits) => {
          toolExecutionContext.ownerUsageRun?.addBudgetCredits(credits);
        },
        nativeOptions,
        maxToolCalls,
        availableToolsOverride: requestAvailableTools,
        pinnedToolsOverride: requestPinnedTools,
        toolsOverride: isTextOnlyRun ? {} : undefined,
        // Sub-agent child: link to the spawning thread for provenance + fixture
        // root walk. The `data.appendThreadId ?? random` id above stays the
        // child's own identity.
        parentThreadId: toolExecutionContext.threadId,
        fixtureScopeId: toolExecutionContext.fixtureScopeId,
        cronTaskId: toolExecutionContext.cronTaskId,
        enclosingCall: toolExecutionContext.enclosingCall,
        conciseThinking: toolExecutionContext.conciseThinking,
      });

      if (!streamResult.success) {
        return streamResult;
      }

      return shapeRunResult({
        t: aiStreamT,
        headlessResult: streamResult.data,
        isIncognito,
        headlessThreadMode,
        preCallResults,
        logger,
      });
    } catch (error) {
      const msg = parseError(error).message;
      logger.error("[AiStreamRun] Failed", { error: msg });
      return fail({
        message: aiStreamT("errors.unexpectedError", { error: msg }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Headless overload - returns structured result with threadId + lastAiMessageId */
  static createAiStream(
    params: CreateAiStreamParams & { awaitResult: true },
  ): Promise<ResponseType<HeadlessAiStreamResult>>;

  /** Interactive overload - returns response output (events stream via WS) */
  static createAiStream(
    params: CreateAiStreamParams & { awaitResult?: false },
  ): Promise<ResponseType<AiStreamPostResponseOutput>>;

  static async createAiStream(
    params: CreateAiStreamParams & { awaitResult?: boolean },
  ): Promise<
    | ResponseType<AiStreamPostResponseOutput>
    | ResponseType<HeadlessAiStreamResult>
  > {
    const { data } = params;
    if (
      currentCreditUsageChannel()?.channel === CreditUsageChannel.REMOTE &&
      data.executionContext.mode === "local" &&
      !params.user.isPublic
    ) {
      const access = await import("@/api-keys/unlock/remote-inference");
      const restriction = await access.readRemoteInferenceRestriction(
        params.user,
      );
      if (restriction && restriction.allowanceRemaining <= 0) {
        return access.remoteInferenceRefused(restriction, params.locale);
      }
    }
    if (
      !params.awaitResult &&
      !params.onAccepted &&
      data.executionContext.mode === "local"
    ) {
      let isAccepted = false;
      const accepted =
        Promise.withResolvers<ResponseType<AiStreamPostResponseOutput>>();
      const run = AiStreamRepository.runAiStream({
        ...params,
        onAccepted: ({ threadId, messageId, runId }) => {
          isAccepted = true;
          accepted.resolve(
            success({
              success: true,
              messageId,
              responseThreadId: threadId,
            }),
          );
          // The request ends here; a deploy still waits for the turn.
          void trackActiveRun(
            {
              // The run's own id: its progress is this entry's progress.
              id: runId ?? messageId,
              kind: "interactive",
              threadId,
              ...(params.user.isPublic
                ? { leadId: params.user.leadId }
                : { userId: params.user.id }),
            },
            () => run.then(() => undefined),
          );
        },
      }).catch(async (error: Error) => {
        const refusal =
          error instanceof DrizzleQueryError
            ? databaseFailureDiagnostics(error)
            : undefined;
        params.logger.error("[AI Stream] Run failed", {
          threadId: data.threadId,
          error: parseError(error).message,
          ...(refusal && { databaseFailure: refusal }),
        });
        const failure = fail({
          // Not accepted yet: the input still holds the text.
          message: params.t(
            !refusal || isAccepted
              ? "route.errors.streamCreationFailed"
              : refusal.constraint === "chat_messages_no_file_bytes"
                ? "route.errors.fileNotSaved"
                : "route.errors.messageNotSaved",
          ),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
        // Before that the request's own answer carries the failure.
        if (isAccepted) {
          await emitSetupError({
            setupResult: failure,
            data,
            user: params.user,
            logger: params.logger,
            requestHeaders: params.request?.headers,
            acceptedTip: data.userMessageId ?? undefined,
          });
        }
        return failure;
      });
      return Promise.race([accepted.promise, run]);
    }
    return AiStreamRepository.runAiStream(params);
  }

  private static async runAiStream(
    params: CreateAiStreamParams & { awaitResult?: boolean },
  ): Promise<
    | ResponseType<AiStreamPostResponseOutput>
    | ResponseType<HeadlessAiStreamResult>
  > {
    const lease: TurnLease = { claim: params.turnClaim };
    const { queuedStart, onAccepted } = params;
    let isAccepted = false;
    const run: typeof params = {
      ...params,
      onAccepted: (turn) => {
        isAccepted = true;
        if (queuedStart) {
          trackPendingDbWork(endQueuedStart(queuedStart));
        }
        onAccepted?.(turn);
      },
    };
    // Stands until the run returns: a throw is answered like a refusal.
    let failure: ErrorResponseType | undefined = fail({
      message: params.t("route.errors.streamCreationFailed"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
    const refuseStart = async (reason: ErrorResponseType): Promise<void> => {
      if (queuedStart && !isAccepted) {
        await refuseQueuedStart({
          start: queuedStart,
          failure: reason,
          data: params.data,
          user: params.user,
          logger: params.logger,
        });
      }
    };
    try {
      const usageChannel =
        currentCreditUsageChannel() ??
        (params.cronTaskId
          ? { channel: CreditUsageChannel.TASK, taskId: params.cronTaskId }
          : undefined);
      const result = await runWithChatCreditUsage(
        params.creditUsageRootFolderId ?? params.data.rootFolderId,
        params.data.threadId,
        params.user.leadId,
        usageChannel,
        () => AiStreamRepository.runAiStreamWithSetup(run, lease),
      );
      failure = result.success ? undefined : result;
      return result;
    } finally {
      // Before the thread is released: the next message continues below the card.
      if (failure) {
        await refuseStart(failure);
      }
      if (lease.claim && !lease.handedOff) {
        const { logger, user, locale, t, subAgentDepth } = params;
        const claim = lease.claim;
        lease.releaseStreamControl?.();
        try {
          await releaseThreadRun(claim, user, logger);
          // Sends that waited behind this request still need their turn.
          const { processNextQueuedMessage } = await import("./intake/queue");
          await processNextQueuedMessage(
            claim.threadId,
            logger,
            user,
            locale,
            t,
            claim.rootFolderId,
            subAgentDepth,
          );
        } catch (error) {
          logger.error("[AI Stream] Failed to release setup claim", {
            threadId: claim.threadId,
            runId: claim.runId,
            error: parseError(error).message,
          });
        }
      }
    }
  }

  /** Open for the queued-start tests, which replace it. */
  static async runAiStreamWithSetup(
    {
      data,
      locale,
      logger,
      user,
      request,
      httpReceivedAt,
      interactiveChat,
      awaitResult = false,
      isRevival,
      relayReceiver,
      answersInstanceId,
      inboundRemoteLoad,
      relayCallerInstanceId,
      originInstanceId,
      syncEligible,
      suppressSelfIdentity,
      t: aiStreamT,
      extraInstructions,
      systemPromptOverride,
      excludeMemories,
      favoriteIdOverride,
      sequenceIdOverride,
      subAgentDepth,
      mediaModelOverrides,
      toolsOverride,
      availableToolsOverride,
      pinnedToolsOverride,
      toolsContext,
      parentAbortSignal,
      onBudgetSettled,
      confirmationOverridesOverride,
      maxToolCalls,
      turnStepLimitOverride,
      turnCreditLimitOverride,
      drainRevivalRunId,
      staysThroughDrain,
      headlessIntake,
      onThreadCreated,
      nativeOptions,
      deferredWakeUpPayload,
      explicitParentMessageId,
      parentThreadId,
      fixtureScopeId,
      cronTaskId,
      enclosingCall,
      conciseThinking,
      skipUncensoredConsentGate,
      onAccepted,
      queuedStart,
      backgroundOccurrence,
    }: CreateAiStreamParams & {
      awaitResult?: boolean;
    },
    lease: TurnLease,
  ): Promise<
    | ResponseType<AiStreamPostResponseOutput>
    | ResponseType<HeadlessAiStreamResult>
  > {
    const startedAt = Date.now();
    const timing = new TurnTiming(performance.now(), httpReceivedAt);
    // The turn keeps running after the client leaves; its timing row says
    // what it was doing at that moment.
    const clientSignal = request?.signal;
    if (clientSignal?.aborted) {
      timing.clientClosed();
    } else {
      clientSignal?.addEventListener("abort", () => timing.clientClosed(), {
        once: true,
      });
    }
    const endAccess = timing.phase("access");
    const { userId, leadId, ipAddress } =
      AiStreamRepository.extractUserIdentifiers(user, request, awaitResult);

    // Agent-driven turns (sub-agents, revival, relay, headless, awaited) are not people.
    const isPersonTurn =
      !awaitResult &&
      !isRevival &&
      !relayReceiver &&
      !headlessIntake &&
      !subAgentDepth;
    // Notify the caller of the thread ID before any work starts (ai-run emits
    // a partial tool result so the parent UI can render the sub-thread live).
    if (onThreadCreated) {
      await timing.timeAccessStage("threadNotification", () =>
        onThreadCreated(data.threadId),
      );
    }

    // ================================================================
    // Model/skill resolution — ALWAYS, EXACTLY ONE source in precedence:
    // explicit model (interactive client — model+skill, favoriteConfig as
    // context) → favoriteId → skill variant. The interactive path carries a
    // model, so this resolves to source-1 (a no-op on the concrete value).
    // ================================================================
    {
      const streamModel = data.model || undefined;
      const streamFavoriteId = streamModel ? undefined : favoriteIdOverride;
      const streamSkill = streamModel
        ? data.skill || undefined
        : streamFavoriteId
          ? undefined
          : data.skill || undefined;
      const resolved = await timing.timeAccessStage("modelSource", () =>
        resolveModelSkill({
          model: streamModel,
          skill: streamSkill,
          favoriteConfig: data.favoriteConfig ?? null,
          favoriteId: streamFavoriteId,
          user,
          locale,
          logger,
          t: aiStreamT,
        }),
      );
      if (!resolved.success) {
        return resolved;
      }
      data = {
        ...data,
        model: resolved.data.model,
        skill: resolved.data.skill,
        favoriteConfig: resolved.data.favoriteConfig,
      };
    }

    // ================================================================
    const publicAccess = await timing.timeAccessStage("publicConsent", () =>
      requirePublicFolderConsent(data.rootFolderId, user, logger, locale),
    );
    if (!publicAccess.success) {
      return publicAccess;
    }

    // Uncensored-model consent: a person (account or guest lead) confirms
    // once that they are 18+ and accept unfiltered output. Checked on the
    // RESOLVED model, before relay/queue/intake write anything, so no path
    // (UI, ai-run, CLI, MCP, cron) runs an uncensored model without it.
    // Continuations of work that already started are not re-gated: revival,
    // tool confirmations, and receivers of a remote caller (the origin
    // instance gated its own user).
    // ================================================================
    if (
      !skipUncensoredConsentGate &&
      !isRevival &&
      !relayReceiver &&
      data.executionContext.mode === "local" &&
      !(data.toolConfirmations && data.toolConfirmations.length > 0)
    ) {
      const gateModel = getChatModelById(data.model);
      const consentGate = await timing.timeAccessStage("modelConsent", () =>
        UncensoredConsentRepository.gate({
          content: gateModel?.content,
          modelName: gateModel?.name ?? data.model,
          user,
          locale,
          logger,
        }),
      );
      if (!consentGate.success) {
        return consentGate;
      }
    }

    const runOptions: Awaited<ReturnType<typeof resolveTurnRunOptions>> =
      data.executionContext.mode === "local"
        ? await resolveTurnRunOptions({
            model: data.model,
            slot: {
              user,
              favoriteIdOverride,
              clientFavorite: data.favoriteConfig,
              threadId: data.threadId,
              isIncognito: data.rootFolderId === DefaultFolderId.INCOGNITO,
              hasHistory: (data.messageHistory?.length ?? 0) > 0,
              interactive: !awaitResult && !isRevival && subAgentDepth === 0,
              skill: data.skill,
              model: data.model,
              logger,
            },
            isRelayed: Boolean(relayReceiver),
            runOptions: nativeOptions,
            locale,
          })
        : success(null);
    if (!runOptions.success) {
      return runOptions;
    }

    // ================================================================
    // Thread access gate: relay (ships the thread history), auto-queue
    // (injects a user turn), headless intake (writes preCalls) and tool
    // confirmations (execute a pending call) all touch data.threadId before
    // ensureThread runs its permission check. Check it once, up front, for
    // every mode: an existing thread needs post access, whatever rootFolderId
    // the request claims.
    // ================================================================
    const loadSavedTurnLimits =
      userId &&
      (turnStepLimitOverride === undefined ||
        turnCreditLimitOverride === undefined) &&
      maxToolCalls === undefined
        ? async (): Promise<{
            turnStepLimit: number;
            turnCreditLimit: number;
          }> => {
            const [row] = await db
              .select({
                turnStepLimit: chatSettings.turnStepLimit,
                turnCreditLimit: chatSettings.turnCreditLimit,
              })
              .from(chatSettings)
              .where(eq(chatSettings.userId, userId))
              .limit(1);
            return {
              turnStepLimit:
                turnStepLimitOverride ??
                row?.turnStepLimit ??
                DEFAULT_TURN_STEP_LIMIT,
              turnCreditLimit:
                turnCreditLimitOverride ??
                row?.turnCreditLimit ??
                DEFAULT_TURN_CREDIT_LIMIT,
            };
          }
        : undefined;

    const [threadAccess, initialTurnLimits] = await Promise.all([
      timing.timeAccessStage("threadAccess", () =>
        ThreadsRepository.verifyPostAccessIfThreadExists({
          threadId: data.threadId,
          userMessageId: data.userMessageId,
          user,
          logger,
          locale,
        }),
      ),
      loadSavedTurnLimits
        ? timing.timeAccessStage("turnSettings", loadSavedTurnLimits)
        : undefined,
    ]);
    if (!threadAccess.success) {
      return threadAccess;
    }
    let threadUncreated = !threadAccess.data?.threadExists;
    const onThreadEnsured = (claim?: ThreadRunClaim): void => {
      threadUncreated = false;
      lease.claim ??= claim;
    };

    // The run a send waited for can end while the send is being stored. Its
    // end then found nothing to start, so the send starts itself.
    const startWaiting = async (threadId: string): Promise<void> => {
      const { processNextQueuedMessage } = await import("./intake/queue");
      await processNextQueuedMessage(
        threadId,
        logger,
        user,
        locale,
        aiStreamT,
        data.rootFolderId,
        subAgentDepth,
      );
    };

    if (
      backgroundOccurrence ||
      (threadAccess.data?.threadExists && data.threadId)
    ) {
      const threadId = data.threadId;
      const conflict = fail({
        message: aiStreamT("outOfCredits.inFlight.title"),
        errorType: ErrorResponseTypes.CONFLICT,
        expected: true,
      });
      if (
        backgroundOccurrence &&
        (!isRevival ||
          data.rootFolderId !== DefaultFolderId.BACKGROUND ||
          data.executionContext.mode !== "local" ||
          relayReceiver ||
          inboundRemoteLoad ||
          data.parentMessageId !== backgroundOccurrence.messageId ||
          headlessIntake ||
          deferredWakeUpPayload)
      ) {
        return conflict;
      }
      // A message the queue took already holds the thread's claim, and only
      // the background folder has chats this admission manages.
      const admission =
        lease.claim ||
        (!backgroundOccurrence &&
          threadAccess.data?.thread?.rootFolderId !==
            DefaultFolderId.BACKGROUND)
          ? { status: "unmanaged" as const }
          : await timing.timeAccessStage("backgroundAdmission", () =>
              claimBackgroundMainStream({
                threadId,
                user,
                logger,
                occurrence: backgroundOccurrence,
                userMessageId:
                  data.operation === "send"
                    ? (data.userMessageId ?? undefined)
                    : undefined,
                toolRevival: isRevival,
                canResumeWaiting:
                  isRevival || Boolean(data.toolConfirmations?.length),
              }),
            );
      if (admission.status === "claimed") {
        lease.claim = admission.claim;
        if (
          data.rootFolderId !== DefaultFolderId.BACKGROUND ||
          data.executionContext.mode !== "local" ||
          relayReceiver
        ) {
          return conflict;
        }
      } else if (admission.status !== "unmanaged") {
        if (
          admission.status === "lost" ||
          backgroundOccurrence ||
          awaitResult ||
          data.rootFolderId !== DefaultFolderId.BACKGROUND ||
          data.operation !== "send" ||
          !data.userMessageId ||
          data.toolConfirmations?.length
        ) {
          return conflict;
        }
        if (admission.status === "duplicate") {
          return success({
            success: true,
            messageId: data.userMessageId,
            responseThreadId: threadId,
          });
        }
        const queued = await timing.timeAccessStage("queueAdmission", () =>
          runAutoQueueBranch({
            data,
            user,
            userId,
            t: aiStreamT,
            logger,
            fixtureScopeId,
            locale,
            // A send competing with main admission must reach the durable queue.
            allowNativeSteering: false,
            backgroundMain: true,
            lease,
          }),
        );
        if (!queued) {
          return conflict;
        }
        await startWaiting(threadId);
        return queued;
      }
    }

    // Record a first reply on the resolved model after the request passes admission.
    if (
      data.operation === "send" &&
      data.role === ChatMessageRole.USER &&
      isPersonTurn
    ) {
      const firstModel = data.model;
      void (async (): Promise<void> => {
        const { GrowthJourneyRepository } =
          await import("@/leads/growth/repository");
        await GrowthJourneyRepository.markFirstChat(
          { userId: userId ?? null, leadId: leadId ?? null },
          firstModel,
          logger,
        );
      })();
    }

    // ================================================================
    // Headless intake: inject preCalls as thread messages and derive
    // operation/parent/userMessageId from thread state. Must run BEFORE
    // the relay branch so relayed headless turns forward the DERIVED
    // operation + parent to the remote instance.
    //
    // Runs whenever the intake phase must derive operation/userMessageId,
    // i.e. any turn that does NOT already carry a userMessageId from a client:
    //   - explicit `headlessIntake` (adapter/ai-run with preCalls or override)
    //   - a REVIVAL (wakeUp/WAIT resume — derives "wakeup-resume")
    //   - ANY headless (awaitResult) send that a synthetic caller (e.g. the
    //     media-gen sub-stream) built with content but no userMessageId
    // Without this, the "send" placeholder + null userMessageId falls through
    // to setup's userMessageId guard and fails with "Invalid JSON in request
    // body". The intake phase is the ONE place that mints the userMessageId, so
    // no synthetic call site has to remember to pass `headlessIntake`.
    // ================================================================
    const needsIntakeDerivation =
      isRevival ||
      (awaitResult &&
        !data.userMessageId &&
        !(data.toolConfirmations && data.toolConfirmations.length > 0));
    const effectiveHeadlessIntake: HeadlessIntake | undefined =
      headlessIntake ?? (needsIntakeDerivation ? {} : undefined);
    // Preserve lead-owned threads created by server-side agent runs.
    const allowGuestBackgroundCreation =
      request === undefined && awaitResult && !isRevival && !relayReceiver;
    if (effectiveHeadlessIntake) {
      const intakeResult = await timing.timeAccessStage("headlessIntake", () =>
        runHeadlessIntakePhase({
          data,
          intake: effectiveHeadlessIntake,
          parentThreadId,
          isRevival,
          explicitParentMessageId,
          deferredWakeUpPayload,
          allowGuestBackgroundCreation,
          user,
          locale,
          logger,
          onThreadEnsured,
        }),
      );
      if (!intakeResult.success) {
        return intakeResult;
      }
      data = intakeResult.data;
    }

    // ================================================================
    // WS-provider branch: request came from a remote relay caller.
    //   - inference-provider: runs INCOGNITO (no DB thread) with caller identity
    //     for tool callbacks + WS events (UNBOTTLED / pure inference).
    //   - relay: PERSISTS the thread at the mirrored BACKGROUND/<originator>/
    //     <folderPath> location (remote-chat-root REMOTE-folder routing).
    // ================================================================
    if (
      data.executionContext.mode === "inference-provider" ||
      data.executionContext.mode === "relay"
    ) {
      const { runWsProviderStream } = await import("./relay/receiver");
      return runWsProviderStream({
        data,
        // Narrowed by the mode check above - the branch needs the relay fields.
        executionContext: data.executionContext,
        locale,
        logger,
        user,
        request,
        callerStop: parentAbortSignal,
        t: aiStreamT,
      });
    }

    // ================================================================
    // Remote host: resolve routing to find a remote target.
    // Priority: per-stream loopInstanceId → thread's loop_instance_id column →
    // creation-time REMOTE/<x> stamp → inference-provider fallback. Placement
    // never routes. Delegates via the ws-provider/stream protocol.
    //
    // NEVER for receiver loops (relayReceiver): the executor IS the loop
    // location — its copy carries loop_instance_id NULL by construction.
    // ================================================================
    const turnStepLimit =
      initialTurnLimits?.turnStepLimit ??
      turnStepLimitOverride ??
      DEFAULT_TURN_STEP_LIMIT;
    const turnCreditLimit =
      initialTurnLimits?.turnCreditLimit ??
      turnCreditLimitOverride ??
      DEFAULT_TURN_CREDIT_LIMIT;

    const takeThread: RelayBranchParams["takeThread"] = async (options) => {
      if (
        !lease.claim &&
        data.threadId &&
        threadAccess.data?.threadExists &&
        data.rootFolderId !== DefaultFolderId.INCOGNITO &&
        !drainRevivalRunId &&
        // Taken once its message accepted the answer (setup): a second click
        // on the same confirmation must not end the run of the first.
        !data.toolConfirmations?.length
      ) {
        lease.claim =
          (await admitReplacing(data.threadId, logger, options)) ?? undefined;
      }
    };
    const admitTurn: RelayBranchParams["admitTurn"] = async (checked) => {
      if (lease.claim) {
        return null;
      }
      const queued = await timing.timeAccessStage("queueAdmission", () =>
        runAutoQueueBranch({
          data,
          user,
          userId,
          locale,
          allowNativeSteering:
            !inboundRemoteLoad && !relayReceiver && !originInstanceId,
          t: aiStreamT,
          logger,
          fixtureScopeId,
          lease,
        }),
      );
      if (queued) {
        if (data.threadId) {
          await startWaiting(data.threadId);
        }
        return queued;
      }
      await takeThread({ unlessRunning: !checked });
      return null;
    };

    // Resolve relay context once for this stream — skips per-event DB queries
    // on originInstanceId + activeConnections throughout the entire stream.
    const remoteEventContext: Promise<ResolvedRelayContext | undefined> = userId
      ? timing.timeAccessStage("remoteEventContext", async () =>
          RemoteEventBridgeRepository.resolveRemoteEventContext(
            userId,
            // The follow-up to a background tool still answers the instance
            // that asked in this chat.
            answersInstanceId ??
              (isRevival && data.threadId
                ? ((await (
                    await import("../../chat/threads/sync-provider")
                  ).threadOwnerInstance(userId, data.threadId)) ?? undefined)
                : undefined),
          ),
        )
      : Promise.resolve(undefined);
    // A turn that is queued or relayed ends before it reads this.
    remoteEventContext.catch(() => undefined);

    if (!relayReceiver && !lease.claim?.backgroundMain && !drainRevivalRunId) {
      const relayResult = await timing.timeAccessStage("relayResolution", () =>
        runRelayBranch({
          data,
          // The headless intake creates threads after the access check.
          thread: effectiveHeadlessIntake
            ? undefined
            : (threadAccess.data?.thread ?? null),
          lease,
          admitTurn,
          takeThread,
          onAccepted,
          inboundRemoteLoad,
          locale,
          logger,
          user,
          userId,
          leadId,
          ipAddress,
          headless: awaitResult,
          cronTaskId,
          enclosingCall,
          parentAbortSignal,
          maxToolCalls,
          turnStepLimit,
          turnCreditLimit,
          aiStreamT,
          subAgentDepth,
          isRevival,
          favoriteIdOverride,
          availableToolsOverride,
          pinnedToolsOverride,
          extraInstructions,
        }),
      );
      if (relayResult !== null) {
        if (
          relayResult.success &&
          awaitResult &&
          "budgetCreditsUsed" in relayResult.data
        ) {
          await onBudgetSettled?.(relayResult.data.budgetCreditsUsed ?? 0);
        }
        return relayResult;
      }
    }

    // ================================================================
    // Auto-queue: if the thread is already streaming, save the user
    // message with isQueued metadata and return immediately - no AI
    // stream, no credits, no tools. The queue processor will pick
    // this up after the current stream ends. (Server-side detection.)
    // ================================================================
    const queueResult = await admitTurn(false);
    if (queueResult !== null) {
      return queueResult;
    }

    const resolvedRelayContext = await remoteEventContext;

    // Incognito history is client-supplied: drop storage files it names that
    // this caller may not read before setup or compaction reads them.
    const incognitoHistory =
      data.rootFolderId === DefaultFolderId.INCOGNITO
        ? data.messageHistory
        : undefined;
    if (incognitoHistory?.length) {
      data = {
        ...data,
        messageHistory: await timing.timeAccessStage(
          "incognitoHistoryAccess",
          () => restrictIncognitoHistoryStorage(incognitoHistory, user, logger),
        ),
      };
    }

    const newIncognitoRun = (
      threadId: string,
    ): IncognitoTurnDeliveryCollector =>
      new IncognitoTurnDeliveryCollector(
        user,
        threadId,
        // An inference relay stores nothing here, but still names its own rows.
        relayReceiver ? NO_DELIVERY_STORE : undefined,
        data.messageHistory ?? [],
      );
    // A decided call runs before the answer: its rows are this turn's first.
    const confirmedIncognitoRun =
      data.rootFolderId === DefaultFolderId.INCOGNITO &&
      data.threadId &&
      data.toolConfirmations?.length
        ? {
            threadId: data.threadId,
            delivery: newIncognitoRun(data.threadId),
          }
        : null;

    let creditRefusal: SetupCreditRefusal | undefined;
    // A decided call answers the request before it runs. A refusal after it has
    // no request left to answer and must reach the chat as a message.
    let answeredBeforeSetup = false;
    endAccess();
    const setupResult = await setupAiStream({
      timing,
      data,
      locale,
      logger,
      user,
      userId,
      leadId,
      ipAddress,
      aiStreamT,
      request,
      headless: awaitResult,
      threadTitle: effectiveHeadlessIntake?.threadTitle,
      allowGuestBackgroundCreation,
      claimedRunId: lease.claim?.runId ?? drainRevivalRunId,
      isQueuedStart: queuedStart !== undefined,
      replacedRunId: lease.claim?.replacedRunId,
      subAgentDepth,
      isRevival,
      relayReceiver,
      inboundRemoteLoad,
      originInstanceId,
      syncEligible,
      suppressSelfIdentity,
      relayCallerInstanceId,
      extraInstructions,
      systemPromptOverride,
      excludeMemories,
      favoriteIdOverride,
      mediaModelOverrides,
      toolsOverride,
      availableToolsOverride,
      pinnedToolsOverride,
      parentAbortSignal,
      parentThreadId,
      fixtureScopeId,
      cronTaskId,
      enclosingCall,
      conciseThinking,
      resolvedRelayContext,
      onCreditRefusal: (evidence) => {
        creditRefusal = evidence;
      },
      onThreadEnsured,
      // A caller that waits hears it from the run, past every check.
      onAccepted: awaitResult
        ? undefined
        : (turn): void => {
            answeredBeforeSetup = true;
            onAccepted?.(turn);
          },
      incognitoConfirmation: confirmedIncognitoRun
        ? {
            emit: createMessagesEmitter(
              logger,
              user,
              {
                threadId: confirmedIncognitoRun.threadId,
                rootFolderId: data.rootFolderId,
                resolvedRelayContext,
              },
              {
                relayToCaller: relayReceiver === true,
                observePublish: (event, envelope) => {
                  confirmedIncognitoRun.delivery.observePublish(
                    event,
                    envelope,
                  );
                  void confirmedIncognitoRun.delivery.deliverAfterStop();
                  return undefined;
                },
              },
            ),
            finish: (state): Promise<void> =>
              confirmedIncognitoRun.delivery.finish(state),
          }
        : undefined,
    });

    if (!setupResult.success) {
      timing.log(logger, data.model, "setup", undefined);
      // Auth/billing failures (4xx) are expected user-facing outcomes - the
      // client gets the error event; warn keeps them visible. A scheduled
      // task on an empty wallet is reported once by the pulse scheduler
      // (recorded as SKIPPED), so it stays at debug here.
      const errorCode = setupResult.errorType?.errorCode ?? 500;
      const isCronCreditSkip =
        Boolean(cronTaskId) &&
        setupResult.errorType?.errorKey ===
          ErrorResponseTypes.PAYMENT_REQUIRED.errorKey;
      const isCreditRefusal =
        errorCode === ErrorResponseTypes.PAYMENT_REQUIRED.errorCode;
      // Direct ai-run renders HTTP 402 in its alert UI, sub-agent runs return
      // the 402 error as the parent tool result, and wakeup-resume (revival)
      // broadcasts the 402 credit message into the thread via emitSetupError
      // with zero provider calls and zero credits debited (prod -tkYBevjvUdm37jN).
      // Keep relay-receiver, non-402 failures and 5xx errors at warn/error.
      const isHeadlessCreditRefusal =
        isCreditRefusal && awaitResult && !cronTaskId && !relayReceiver;
      // Foreign scripts hitting ai-stream with rejected 4xx input (prod
      // LapEGHC_TmY62AUD 2026-12-23: 23 scripted POSTs with messageHistory on
      // a private thread) are counted under their script outcome, matching
      // next-response.ts and request-access.ts. Real clients, API-key callers,
      // cron, relay receivers, and 5xx failures keep warn/error.
      const scriptedOutcome =
        errorCode < 500 && !cronTaskId && !relayReceiver
          ? foreignScriptRejectionOutcome(httpCallerForLogger(logger))
          : null;
      const logLevel =
        errorCode >= 500
          ? "error"
          : isCronCreditSkip
            ? "debug"
            : (isCreditRefusal && isPersonTurn && !cronTaskId) ||
                isHeadlessCreditRefusal ||
                scriptedOutcome !== null
              ? "info"
              : "warn";
      const failureSource = httpFailureSource(setupResult);
      const hold =
        failureSource?.denialCode === "chat-provider-model-held"
          ? failureSource.evidence
          : undefined;
      const occurrence = {
        message: setupResult.message,
        actorContext: {
          isPersonTurn,
          headless: awaitResult,
          relayReceiver: Boolean(relayReceiver),
          revival: Boolean(isRevival),
          subAgentDepth: subAgentDepth ?? 0,
        },
        threadId: data.threadId,
        model: data.model,
        rootFolderId: data.rootFolderId,
        userId: user.isPublic ? null : user.id,
        leadId: leadId ?? null,
        creditRefusal: creditRefusal && { ...creditRefusal },
        setupFailureDetail: {
          causeErrorKey: setupResult.cause?.errorType.errorKey ?? null,
          hasRequest: request !== undefined,
          hasParentThread: parentThreadId !== undefined,
          hasResolvedRelay: resolvedRelayContext !== undefined,
        },
      };
      // A credit refusal is one class per error key + actor: the model,
      // thread and translated amounts go under refusalDetail (outside the
      // fingerprint). 2026-11-27: 47 rows for one refusal class. The gate's
      // own row ("[PublicCap] <kind>", same requestId) carries the pool math.
      const setupLogMessage = isHeadlessCreditRefusal
        ? OperationalOutcome.AI_STREAM_HEADLESS_CREDIT_REFUSED
        : scriptedOutcome !== null && !isCronCreditSkip
          ? scriptedOutcome
          : "[AiStream] Setup failed";
      logger[logLevel](setupLogMessage, {
        ...(scriptedOutcome !== null &&
        !isHeadlessCreditRefusal &&
        !isCronCreditSkip
          ? { reason: "[AiStream] Setup failed" }
          : {}),
        errorType: errorCode,
        errorKey: setupResult.errorType.errorKey,
        operation: data.operation,
        userKind: user.isPublic ? "public" : "user",
        isCron: Boolean(cronTaskId),
        refusalDetail: {
          ...(isCreditRefusal ? occurrence : {}),
          setupPhases: timing.snapshot().phases,
          ...(failureSource?.denialCode && {
            setupDenialCode: failureSource.denialCode,
          }),
          ...(hold && { providerHold: hold }),
        },
        ...(isCreditRefusal ? {} : occurrence),
      });
      // Conversion wall (admin funnel): a person was refused for credits.
      // The client's own guard reports the refusals it catches before
      // sending; this is the rest (stale balance). Fire-and-forget.
      if (
        isPersonTurn &&
        !cronTaskId &&
        setupResult.errorType.errorKey ===
          ErrorResponseTypes.PAYMENT_REQUIRED.errorKey
      ) {
        void (async (): Promise<void> => {
          const { recordServerCreditWall } =
            await import("@/leads/tracking/wall-events");
          await recordServerCreditWall(
            {
              leadId,
              isPublic: user.isPublic,
              model: data.model,
              refusal: creditRefusal && {
                gate: creditRefusal.allowanceScope
                  ? `${creditRefusal.gate}:${creditRefusal.allowanceScope}`
                  : creditRefusal.gate,
                required: creditRefusal.requiredCredits,
                spendable: creditRefusal.spendableCredits,
              },
            },
            logger,
          );
        })();
      }
      // The initiating composer renders the synchronous 402 with its
      // recovery actions. Broadcasting it as a message creates a second
      // credit card in this thread and in every other open tab.
      // A refused continuation of a parked turn ends a reply the person is
      // reading: revival stores its card (storeRefusedContinuation).
      // A queued start stores its own card, whatever refused it (queued-start).
      if (
        !setupResult.expected &&
        !queuedStart &&
        !(drainRevivalRunId && isCreditRefusal) &&
        (!isPersonTurn ||
          !request ||
          answeredBeforeSetup ||
          cronTaskId ||
          errorCode !== ErrorResponseTypes.PAYMENT_REQUIRED.errorCode)
      ) {
        await emitSetupError({
          setupResult,
          data,
          user,
          logger,
          cronTaskId,
          threadUncreated,
          requestHeaders: request?.headers,
          acceptedTip: answeredBeforeSetup
            ? data.toolConfirmations?.at(-1)?.messageId
            : undefined,
        });
      }
      return isCreditRefusal && creditRefusal
        ? withRouteFailureSource(
            setupResult,
            "handler-result",
            `ai-stream-credit-${creditRefusal.gate}`,
            { ...creditRefusal },
          )
        : setupResult;
    }

    if ("confirmationOnly" in setupResult.data) {
      const { threadId, aiMessageId } = setupResult.data;
      return awaitResult
        ? success({
            threadId,
            lastAiMessageId: aiMessageId,
            lastAiMessageContent: null,
            lastGeneratedMediaUrl: null,
            totalCreditsDeducted: 0,
            pinnedToolCount: 0,
          })
        : success({
            success: true,
            messageId: aiMessageId,
            responseThreadId: threadId,
          });
    }

    if (lease.claim) {
      lease.releaseStreamControl = setupResult.data.cancelStreamControlSub;
    }

    const {
      isIncognito,
      modelCost,
      creditBalance,
      freeTierReservationId,
      dailyLimitMessage,
      effectiveParentMessageId,
      effectiveContent,
      effectiveRole,
      threadId: threadResultThreadId,
      isNewThread,
      threadTitle,
      userMessageId,
      userMessageAuthor,
      userMessageLanded,
      aiMessageId,
      userMessageCreatedAt,
      messages,
      systemPrompt,
      trailingSystemMessage: initialTrailingSystemMessage,
      toolConfirmationResults,
      voiceMode,
      voiceTranscription,
      userMessageMetadata,
      fileUploadPromise,
      modelConfig,
      shownPrice,
      tools,
      toolsConfig,
      activeToolNames,
      provider,
      streamAbortController,
      cancelStreamControlSub,
      effectiveCompactTrigger,
      toolExecutionContext,
      skipAiTurn,
      bridgeContext,
      systemPromptParams,
      nativeMeter,
    } = setupResult.data;
    let trailingSystemMessage = initialTrailingSystemMessage;

    // Relay-injected confirmation gates: the relay target (ws-provider) carries
    // the caller's favorite/skill confirmation requirements here because the
    // remote loop has no favorite of its own. Merge into whatever stream-setup
    // resolved so the execute-tool gate fires on the remote for these tools.
    if (
      confirmationOverridesOverride &&
      confirmationOverridesOverride.length > 0
    ) {
      const existing = toolExecutionContext.confirmationOverrides ?? [];
      const merged = [...existing];
      for (const o of confirmationOverridesOverride) {
        if (!merged.some((e) => e.toolId === o.toolId)) {
          merged.push(o);
        }
      }
      toolExecutionContext.confirmationOverrides = merged;
    }

    // All confirmations were wakeUp-pending OR a confirmed execute-tool (queue WAIT) already
    // created a remote task - no AI turn needed here.
    // wakeUp-pending: resume-stream will handle revival when each goroutine completes.
    // queue WAIT: handleTaskCompletion fires the revival after the remote task finishes.
    if (skipAiTurn) {
      const isWaitPending =
        toolExecutionContext.waitingForRemoteResult === true;
      logger.debug(
        isWaitPending
          ? "[AiStream] Confirmed execute-tool (queue WAIT) created remote task - skipping AI turn, waiting for revival"
          : "[AiStream] All confirmations wakeUp-pending - skipping AI turn, revival handles it",
        { threadId: data.threadId },
      );
      if (isWaitPending && threadResultThreadId) {
        // Set thread → waiting so the UI shows the stop button and blocks new messages.
        // clearStreamingState is called by handleTaskCompletion when the revival fires.
        await setStreamingStateWaiting(threadResultThreadId, logger, user);
      }
      if (awaitResult) {
        return {
          success: true,
          data: {
            threadId: threadResultThreadId,
            lastAiMessageId: aiMessageId,
            lastAiMessageContent: null,
            lastGeneratedMediaUrl: null,
            totalCreditsDeducted: 0,
            pinnedToolCount: 0,
          },
        } satisfies ResponseType<HeadlessAiStreamResult>;
      }
      return {
        success: true,
        data: {
          success: true,
          messageId: aiMessageId,
          responseThreadId: threadResultThreadId,
        },
      } satisfies ResponseType<AiStreamPostResponseOutput>;
    }

    // Captured refs so headless path can read lastAiMessageId + content after runStream completes
    let capturedLastAiMessageId: string = aiMessageId;
    let capturedLastAiMessageContent: string | null = null;
    let capturedAssistantMessageWritten = false;
    let cancelledBeforeOutput = false;
    let capturedLastGeneratedMediaUrl: string | null = null;
    let capturedErrorText: HeadlessAiStreamResult["errorText"] = null;
    let capturedProviderErrorText: string | null = null;
    let capturedProviderFailureFinishReason: HeadlessAiStreamResult["providerFailureFinishReason"] =
      null;
    const preparedRequest: { refusal?: ErrorResponseType } = {};
    let capturedTotalCreditsDeducted = 0;
    let capturedTotalCreditsCharged = 0;
    let capturedBudgetCredits = 0;
    const capturedPinnedToolCount = tools ? Object.keys(tools).length : 0;
    let capturedDrainHandoff:
      | {
          leafMessageId: string;
          remainingSteps: number;
          remainingCredits: number;
        }
      | undefined;
    let nativeSession: NativeTurnSession | undefined;
    // Captured wakeUp payloads - queue written by the signal handler, processed in finally for deferred insertion + revival.
    // Array supports parallel wakeUp tools: each completion pushes its payload; all are processed sequentially.
    const capturedWakeUpPayloads: WakeUpPayload[] = [];

    const incognitoRun = isIncognito
      ? (confirmedIncognitoRun?.delivery ??
        newIncognitoRun(threadResultThreadId))
      : null;
    const incognitoDelivery = relayReceiver ? null : incognitoRun;

    // Create emitter on the messages channel - events are owned by messages endpoint.
    const wsEmit: MessagesWsEmit = createMessagesEmitter(
      logger,
      user,
      {
        threadId: threadResultThreadId,
        rootFolderId: data.rootFolderId,
        resolvedRelayContext,
      },
      {
        relayToCaller: relayReceiver === true && isIncognito,
        observePublish: (event, envelope) => {
          incognitoRun?.observePublish(event, envelope);
          return timing.observePublish(event, envelope.responseData);
        },
      },
    );
    const emitTitle = (threadId: string, title: string): void => {
      createThreadsGetEmitter(logger, user, {
        rootFolderId: data.rootFolderId,
        subFolderId: null,
        resolvedRelayContext,
      })("thread-title-updated", {
        responseData: {
          threads: [{ id: threadId, title }],
        },
      });
      if (data.rootFolderId) {
        createFolderContentsEmitter(logger, user, data.rootFolderId, {
          subFolderId: data.subFolderId ?? undefined,
          resolvedRelayContext,
        })("thread-title-updated", {
          responseData: {
            items: [{ id: threadId, title }],
          },
        });
      }
    };

    // Emit thread-created so other tabs/clients can render the new thread in
    // the sidebar immediately (the optimistic update only exists in the
    // creating client). NEVER for relay-receiver loops (foreign-copy landing).
    if (isNewThread && threadTitle !== null && !relayReceiver) {
      const now = new Date();
      emitThreadCreated({
        id: threadResultThreadId,
        streamingState: ThreadStreamingState.STREAMING,
        createdAt: now,
        updatedAt: now,
        title: threadTitle,
        rootFolderId: data.rootFolderId,
        subFolderId: data.subFolderId ?? null,
        logger,
        user,
        resolvedRelayContext,
      });
    }

    // Step 9: Start AI streaming (for all operations including answer-as-ai)
    try {
      // Set by the drain registry once the run is tracked (executeRun below).
      let reportRunProgress: () => void = noRunProgress;
      const runStream = async (): Promise<void> => {
        const streamAvailability = await getEnvAvailability();

        // Phase-2 confirmation parent: with parallel tools the confirmed
        // message is not necessarily the branch tip (a sibling tool that ran
        // without confirmation chains after it) — walk to the actual leaf so
        // the AI response never branches the chain.
        const lastConfirmed =
          toolConfirmationResults[toolConfirmationResults.length - 1];
        const confirmationParentLeafId =
          lastConfirmed === undefined
            ? undefined
            : isIncognito
              ? walkToLeaf(data.messageHistory ?? [], lastConfirmed.messageId)
              : await walkToLeafMessage(
                  threadResultThreadId,
                  lastConfirmed.messageId,
                  lastConfirmed.messageId,
                );

        // Initialize stream context, TTS handler, and emit tool confirmations.
        // User MESSAGE_CREATED is emitted below, after the compacting check.
        const { ctx, ttsHandler, emittedToolResultIds } =
          StreamStartHandler.initializeStream({
            userMessageId,
            userMessageLanded,
            aiMessageId,
            effectiveParentMessageId,
            toolConfirmationResults,
            voiceMode,
            fileUploadPromise,
            isNewThread,
            isIncognito,
            threadId: threadResultThreadId,
            messages,
            locale,
            user,
            logger,
            wsEmit,
            emitTitle,
            sequenceIdOverride,
            availability: streamAvailability,
            toolExecutionContext: toolExecutionContext,
            streamRunId: toolExecutionContext.streamRunId,
            confirmationParentLeafId,
          });
        ctx.turnTiming = timing;
        if (incognitoRun) {
          const sent = data.messageHistory ?? [];
          const sentParent = sentParentId(sent, effectiveParentMessageId);
          ctx.readIncognitoRows = (): ChatMessage[] => [
            ...sent,
            ...incognitoRun
              .rows()
              .map((row) =>
                sentParent && row.parentId === effectiveParentMessageId
                  ? { ...row, parentId: sentParent }
                  : row,
              ),
          ];
        }
        ctx.reportRunProgress = (): void => reportRunProgress();

        // Tear down the stream-control pub/sub subscription when the stream ends
        // (normal completion). A cancel signal auto-settles the subscription; this
        // covers the no-cancel path so the bus handler is never left dangling.
        ctx.onCleanup(cancelStreamControlSub);

        // The thread row vanished mid-stream (deleted by a moderator/admin
        // while another user streams, by a sync/mirror delete): every further
        // write would be dropped, so stop the loop instead of calling and
        // billing tools into the void. The thread-delete cancel signal only
        // reaches the deleting user's own channel - this covers everyone.
        ctx.dbWriter.onThreadGone = (): void => {
          if (!streamAbortController.signal.aborted) {
            streamAbortController.abort(
              new StreamAbortError(
                AbortReason.USER_CANCELLED,
                undefined,
                "thread-gone",
              ),
            );
          }
        };

        // A credit deduction failed even after retry: billing fails closed —
        // stop before the next billed step/tool instead of running free.
        ctx.dbWriter.onBillingFailed = (): void => {
          if (!streamAbortController.signal.aborted) {
            streamAbortController.abort(
              new StreamAbortError(AbortReason.BILLING_FAILED),
            );
          }
        };

        // Background-task guard (budget cap / turn or tool-call ceiling): stop
        // before the next billed step, same shape as the billing fail-closed.
        ctx.dbWriter.onTaskGuardTripped = (reason): void => {
          if (!streamAbortController.signal.aborted) {
            streamAbortController.abort(new StreamAbortError(reason));
          }
        };

        // Wire toolExecutionContext.pendingToolMessages into ToolExecutionContext so
        // tools-loader can inject the correct currentToolMessageId per toolCallId
        // before calling each tool's execute() - parallel-safe, no polling needed.
        toolExecutionContext.pendingToolMessages = ctx.pendingToolMessages;
        // Same-step provider toolCallId collisions (see duplicateToolCallKeys
        // on toolExecutionContext) - tools-loader's execute() wrapper needs these to
        // resolve which pendingToolMessages entry it corresponds to.
        toolExecutionContext.duplicateToolCallKeys = ctx.duplicateToolCallKeys;
        toolExecutionContext.executeClaimCount = ctx.executeClaimCount;
        // toolsOverride closures (relay receiver) hold their OWN pre-stream
        // context — wire the live map onto it too, or wakeUp/detach dispatches
        // from those tools never resolve a tool message id and lose their park
        // anchor (pendingCallId) + revival registration.
        if (toolsContext) {
          toolsContext.pendingToolMessages = ctx.pendingToolMessages;
          toolsContext.duplicateToolCallKeys = ctx.duplicateToolCallKeys;
          toolsContext.executeClaimCount = ctx.executeClaimCount;
          // The park/revival anchors also need the live thread identity —
          // registerPendingCall stores threadId for wakeUp revival and the
          // completion handler schedules resume-stream against it. A null
          // threadId silently skips the resume-stream scheduling.
          toolsContext.threadId = toolExecutionContext.threadId;
          // Confirmation gating: applyConfirmationGate skips pure-headless
          // contexts (headless && !relayReceiver) and reads the caller's
          // confirmationOverrides — without these the receiver executes
          // requiresConfirmation tools WITHOUT approval.
          toolsContext.relayReceiver = toolExecutionContext.relayReceiver;
          toolsContext.confirmationOverrides =
            toolExecutionContext.confirmationOverrides;
          // MUTABLE coordination state must be SHARED, not copied: tools set
          // flags mid-stream (await-task → waitingForRemoteResult +
          // pendingTimeoutMs, confirmation gate → stepHasToolsAwaitingConfirmation,
          // wakeUp suppression → suppressedWakeUpToolMessageIds) and the LOOP
          // reads them from ITS toolExecutionContext (stop conditions, park logic) —
          // and vice versa (currentToolMessageId/leafMessageId are written by
          // the loop and read by tools). A one-way field copy silently drops
          // every flag set after this point (observed: relay-receiver
          // await-task set waitingForRemoteResult on the tools context, the
          // loop never paused, the model re-polled forever). Accessor-bridge
          // them so the tools context is a live view onto the loop's
          // stream context.
          const bridgeField = <K extends keyof ToolExecutionContext>(
            field: K,
          ): TypedPropertyDescriptor<ToolExecutionContext[K]> => ({
            configurable: true,
            enumerable: true,
            get: () => toolExecutionContext[field],
            set: (value) => {
              toolExecutionContext[field] = value;
            },
          });
          for (const field of [
            "waitingForRemoteResult",
            "pendingTimeoutMs",
            "stepHasToolsAwaitingConfirmation",
            "suppressedWakeUpToolMessageIds",
            "callerCallbackMode",
            "currentToolMessageId",
            "aiMessageId",
            "leafMessageId",
            "cortexLedger",
          ] as const) {
            Object.defineProperty(toolsContext, field, bridgeField(field));
          }
        }

        // Wire emitPartialToolResult so long-running tools (e.g. ai-run) can
        // stream intermediate state (like a sub-thread ID) before completion.
        toolExecutionContext.emitPartialToolResult = async (
          partialResult,
        ): Promise<void> => {
          const toolMessageId = toolExecutionContext.currentToolMessageId;
          if (!toolMessageId) {
            return;
          }
          // Look up the pending tool data by messageId (callerToolCallId may not be
          // set for the default inline execution path in tools-loader).
          let pendingToolCall:
            | { toolCallData: { toolCall: ToolCall } }
            | undefined;
          for (const entry of ctx.pendingToolMessages.values()) {
            if (entry.messageId === toolMessageId) {
              pendingToolCall = entry;
              break;
            }
          }
          if (!pendingToolCall) {
            return;
          }
          const partialToolCall = {
            ...pendingToolCall.toolCallData.toolCall,
            result: partialResult,
            isPartial: true,
          };
          await ctx.dbWriter.emitPartialToolResult({
            toolMessageId,
            toolCall: partialToolCall,
          });
        };

        // Wire stop-signal into Agent SDK provider so it can abort its internal loop
        // when endLoop / approve / wakeUp flags are set. The Agent SDK doesn't emit
        // finish-step between turns, so this callback replaces the finish-step abort.

        // Subscribe to wake-up signal so resume-stream can hand a completed
        // wakeUp result to this LIVE stream. prepareStep drains the pending
        // injections: the deferred message is written at the live chain tip
        // and the result is injected into the in-flight context as the next
        // step (spec: "stream still running → result injected into current
        // turn"). Payloads that arrive after the final step stay undrained
        // and fall through to the post-stream revival batch below.
        const unsubscribeWakeUp = subscribeWakeUpSignal(
          threadResultThreadId,
          user,
          logger,
          (payload) => {
            logger.debug(
              "[WakeUp] Signal received - queued for live-stream injection",
              {
                threadId: threadResultThreadId,
                toolMessageId: payload.toolMessageId,
              },
            );
            capturedWakeUpPayloads.push(payload);
            ctx.pendingWakeUpInjections.push(payload);
          },
        );
        ctx.onCleanup(unsubscribeWakeUp);

        let streamLoop: StreamLoop | undefined;
        try {
          // Pre-stream compaction replaces everything before a newly inserted
          // user message. A continuation has no such row, so preserve its user
          // prompt and completed tool results as the active turn.
          const continuingExistingTurn =
            lastConfirmed !== undefined || userMessageId === null;
          const endDecision = timing.phase("compactionDecision");
          const compactingCheck = await shouldTriggerCompacting({
            threadId: threadResultThreadId,
            currentUserMessageId: userMessageId,
            currentUserContent: effectiveContent,
            currentUserRole: effectiveRole,
            currentUserMetadata: userMessageMetadata,
            userId,
            parentMessageId:
              lastConfirmed?.messageId ??
              (isIncognito
                ? sentParentId(
                    data.messageHistory ?? [],
                    effectiveParentMessageId,
                  )
                : effectiveParentMessageId),
            isIncognito,
            messageHistory: data.messageHistory ?? undefined,
            systemPrompt,
            tools,
            modelConfig,
            timezone: data.timezone,
            rootFolderId: data.rootFolderId,
            locale,
            logger,
            compactTrigger: isRevival
              ? Number.MAX_SAFE_INTEGER
              : effectiveCompactTrigger,
            continuingExistingTurn,
            toolExecutionContext: toolExecutionContext,
            reportTiming: (decision) =>
              timing.recordCompactionDecision(decision),
          });
          endDecision();
          // Compacting can shorten older turns, never the protected newest
          // user input. Skip the provider compaction call if that input alone
          // will still trigger the hard refusal below.
          // The model's tokenizer family scales the estimate
          // (core/token-calibration.ts, measured per family).
          const tokenCalibration = tokenCalibrationForModel(modelConfig.id);
          const latestUser = messages.findLast(
            (message) => message.role === "user",
          );
          const reservedOutputTokens = minimumOutputTokens(
            modelConfig.maxOutputTokens,
          );
          const latestUserTokens = await estimateRequestInputTokens({
            messages: latestUser ? [latestUser] : [],
            route: modelConfig,
          });
          const promptOverheadTokens = await estimateRequestInputTokens({
            messages: messages.filter((message) => message.role === "system"),
            systemPrompt,
            tools,
            route: modelConfig,
          });
          const latestUserFarOverBudget = !promptFitsContextWindow(
            latestUserTokens + promptOverheadTokens,
            compactingCheck.modelContextWindow,
            reservedOutputTokens,
          );
          const currentUserCannotFit =
            compactingCheck.currentUserMessage?.role === ChatMessageRole.USER &&
            latestUserFarOverBudget;
          const shouldCompact =
            compactingCheck.shouldCompact && !currentUserCannotFit;

          logger.debug("[Compacting] Check result", {
            shouldCompact,
            totalTokens: compactingCheck.totalTokens,
            messagesToCompactCount: compactingCheck.messagesToCompact.length,
            lastCompactingMessage: compactingCheck.lastCompactingMessage?.id,
          });
          // Store estimated input tokens from compacting check so streaming token
          // pushes include promptTokens without recalculating.
          ctx.estimatedInputTokens = compactingCheck.totalTokens;
          // An incognito history comes from the client: never a price input.
          ctx.measuredPrompt =
            isIncognito || shouldCompact
              ? null
              : measuredPromptOfHistory(
                  compactingCheck.branchMessages,
                  modelConfig.id,
                );

          // Emit USER MESSAGE_CREATED AFTER the compacting check so ordering is always correct:
          // - Non-compacting: user message emitted here with original parentId
          // - Compacting: CompactingHandler emits it with parentId = compactingMessageId
          // NEVER for confirmation turns: no user-message ROW is created for
          // them (createUserMessageWithAttachments skips) — emitting one materializes an
          // empty phantom user leaf on every mirror.
          if (
            userMessageId &&
            data.operation !== "answer-as-ai" &&
            toolConfirmationResults.length === 0 &&
            !shouldCompact
          ) {
            InitialEventsHandler.emitUserMessage({
              userMessageId,
              threadId: threadResultThreadId,
              operation: data.operation,
              effectiveParentMessageId,
              effectiveContent,
              model: data.model,
              skill: data.skill,
              user,
              dbWriter: ctx.dbWriter,
              logger,
              isNewThread,
              author: userMessageAuthor,
              voiceTranscription,
              userMessageMetadata,
            });
          }

          if (!shouldCompact && !isRevival && !isIncognito) {
            // The history the summary covered grows on: no later turn can use it.
            backgroundSummaries.discard(
              threadResultThreadId,
              "not-needed",
              logger,
            );
          }

          const decideCompaction =
            interactiveChat &&
            isPersonTurn &&
            !user.isPublic &&
            !inboundRemoteLoad &&
            !originInstanceId &&
            data.rootFolderId !== DefaultFolderId.BACKGROUND &&
            data.rootFolderId !== DefaultFolderId.REMOTE
              ? createCompactionDecision({
                  user,
                  locale,
                  logger,
                  threadId: threadResultThreadId,
                  signal: streamAbortController.signal,
                  context: toolExecutionContext,
                  timing,
                })
              : undefined;

          if (shouldCompact) {
            const saveCompactingState = await decideCompaction?.(
              effectiveCompactTrigger,
            );
            if (streamAbortController.signal.aborted) {
              ctx.cleanup();
              return;
            }
            logger.debug("[Compacting] Starting compacting operation", {
              isRetry: !!compactingCheck.failedCompactingMessage,
              failedCompactingMessageId:
                compactingCheck.failedCompactingMessage?.id ?? null,
            });

            // Determine parent for the new compacting message.
            // Normal: compacting sits directly below effectiveParentMessageId.
            // Retry: failed compacting already occupies that slot - new compacting is a sibling,
            //        so use the same parentId as the failed one.
            const compactingParentId = compactingCheck.failedCompactingMessage
              ? (compactingCheck.failedCompactingMessage.parentId ?? null)
              : effectiveParentMessageId || null;

            const compactingModel = resolveCompactingModel({
              modelConfig,
              threadProviderModel: () =>
                provider.chat(modelConfig.providerModel),
              user,
              availability: streamAvailability,
              logger,
              toolExecutionContext,
            });
            // A summary made after the previous reply (background-summary.ts)
            // spares this turn the wait. Emergency and retry stay blocking.
            const blockingPath =
              compactingCheck.isEmergencyCompact ||
              compactingCheck.failedCompactingMessage !== null;
            if (blockingPath || !userId || isIncognito) {
              backgroundSummaries.discard(
                threadResultThreadId,
                "blocking-path",
                logger,
              );
            }
            const preparedSummary =
              !blockingPath && userId && !isIncognito
                ? await backgroundSummaries.take(
                    threadResultThreadId,
                    {
                      userId,
                      summarizerModelId: compactingModel.modelConfig.id,
                      baselineCompactingId:
                        compactingCheck.lastCompactingMessage?.id ?? null,
                      messagesToCompactIds:
                        compactingCheck.messagesToCompact.map(
                          (message) => message.id,
                        ),
                    },
                    logger,
                    streamAbortController.signal,
                  )
                : null;
            if (streamAbortController.signal.aborted) {
              // Stop can land after take resolved but before this run resumes.
              // A summary that never gets applied must never reach the ledger.
              if (preparedSummary) {
                void absorbUnusedSummary(preparedSummary, "cancelled", logger);
              }
              ctx.cleanup();
              return;
            }

            // Pre-gap-fill the branch messages so the compacting LLM gets text variants
            // for any images/audio that the compacting model can't handle natively.
            let preFilledHistoryMessages:
              | Parameters<
                  (typeof CompactingHandler)["executeCompacting"]
                >["0"]["preFilledHistoryMessages"]
              | undefined;
            if (!preparedSummary) {
              try {
                const { toAiSdkMessages } = await import("./context/convert");
                // modelConfig: cached attachment descriptions replace the
                // files here too, so gap-fill only bridges new attachments.
                const preConvertedHistory = await toAiSdkMessages(
                  compactingCheck.branchMessages,
                  logger,
                  data.timezone,
                  data.rootFolderId,
                  modelConfig,
                  undefined,
                  toolExecutionContext,
                );
                const gapFilledForCompacting = await GapFillExecutor.runGapFill(
                  {
                    messages: preConvertedHistory,
                    chatHistory: compactingCheck.branchMessages,
                    activeModel: modelConfig,
                    bridgeContext,
                    dbWriter: ctx.dbWriter,
                    abortSignal: streamAbortController.signal,
                    isIncognito,
                    logger,
                    user,
                    locale,
                    toolExecutionContext: toolExecutionContext,
                  },
                );
                preFilledHistoryMessages = gapFilledForCompacting as Parameters<
                  (typeof CompactingHandler)["executeCompacting"]
                >["0"]["preFilledHistoryMessages"];
              } catch (gapErr) {
                // Non-fatal: compacting continues without pre-filled variants
                logger.warn(
                  "[Compacting] Pre-compacting gap fill failed, proceeding without variants",
                  {
                    error:
                      gapErr instanceof Error ? gapErr.message : String(gapErr),
                  },
                );
              }
            }

            // Compacting gets its own sequenceId so it appears as a
            // separate, independently-deletable message group in the UI.
            const compactingSequenceId = crypto.randomUUID();
            // Use timestamp from just before user message insert, minus 1ms.
            // Compacting re-parents the user message (compacting → user), so
            // compacting.createdAt must be strictly less than user.createdAt.
            const compactingMessageCreatedAt = new Date(
              userMessageCreatedAt.getTime() - 1,
            );
            const endCompaction = timing.phase("compaction");
            const compactingResult = preparedSummary
              ? await CompactingHandler.applyPreparedSummary({
                  prepared: preparedSummary,
                  saveCompactingState,
                  currentUserMessage: compactingCheck.currentUserMessage,
                  userMessageAuthor,
                  threadId: threadResultThreadId,
                  parentId: compactingParentId,
                  sequenceId: compactingSequenceId,
                  ctx,
                  isIncognito,
                  userId,
                  user,
                  model: data.model,
                  skill: data.skill,
                  compactingMessageCreatedAt,
                  logger,
                })
              : await CompactingHandler.executeCompacting({
                  saveCompactingState,
                  messagesToCompact: compactingCheck.messagesToCompact,
                  branchMessages: compactingCheck.branchMessages,
                  currentUserMessage: compactingCheck.currentUserMessage,
                  userMessageAuthor,
                  threadId: threadResultThreadId,
                  parentId: compactingParentId,
                  sequenceId: compactingSequenceId,
                  ctx,
                  isIncognito,
                  userId,
                  user,
                  model: data.model,
                  modelConfig: compactingModel.modelConfig,
                  creditBalance,
                  triggerTokens: effectiveCompactTrigger,
                  promptTokens: compactingCheck.totalTokens,
                  skill: data.skill,
                  providerModel: compactingModel.providerModel,
                  abortSignal: streamAbortController.signal,
                  logger,
                  timezone: data.timezone,
                  rootFolderId: data.rootFolderId,
                  compactingMessageCreatedAt,
                  preFilledHistoryMessages,
                  t: aiStreamT,
                  toolExecutionContext: toolExecutionContext,
                });

            // Check if compacting failed
            if (!compactingResult.success) {
              const abortCause =
                streamAbortController.signal.reason instanceof Error
                  ? streamAbortController.signal.reason
                  : null;
              const parentAbort =
                abortCause instanceof Error && isStreamAbort(abortCause)
                  ? abortCause
                  : null;
              const parentAbortReason = parentAbort?.reason ?? null;
              // The person pressed Stop (or closed the tab) while the history
              // was being summarized: the turn ends on their request, not on
              // a failure (prod 2026-12-06 7p5Jg4zja1suJD69, parentAbortReason
              // "user_cancelled", main model never dispatched). The compacting
              // message is already marked "Interrupted". A newer request that
              // replaced the run is the same (prod 2026-12-19 7p5Jg4zj,
              // "superseded" by a replacement 19 s into the summary).
              const stoppedByCaller =
                compactingResult.failureCause === "outer-stream" &&
                parentAbort?.endedByCaller === true;
              if (stoppedByCaller) {
                logger.info("[AI Stream] Compacting stopped with the turn", {
                  compactingMessageId: compactingResult.compactingMessageId,
                  threadId: threadResultThreadId,
                  model: data.model,
                  parentAbortReason,
                });
                ctx.cleanup();
                return;
              }
              const summaryFailure = {
                failureCause: compactingResult.failureCause,
                apiProvider: modelConfig.apiProvider,
                compactingMessageId: compactingResult.compactingMessageId,
                threadId: threadResultThreadId,
                model: data.model,
                streamFailureEvidence: {
                  parentAborted: streamAbortController.signal.aborted,
                  parentAbortReason,
                  modelContextWindow: compactingCheck.modelContextWindow,
                  inputMessageCount: preFilledHistoryMessages?.length ?? null,
                  latestUserTokens,
                  availableCredits: creditBalance,
                },
              };
              // Only two failures leave nothing to go on with. The wallet
              // cannot pay the summary's input, which is the turn's own input
              // too (prod 2026-12-08 COCDYk), or the provider paused the whole
              // model family and no other route took it. The person reads why
              // on a stored card: a live-only one is gone after a reload.
              const unaffordable =
                compactingResult.failureCause === "input-unaffordable";
              const routePaused =
                compactingResult.failureCause === "route-paused";
              const turnEnded = streamAbortController.signal.aborted;
              if (unaffordable || routePaused || turnEnded) {
                const message =
                  compactingResult.userMessage ??
                  aiStreamT("errors.compactingStreamError");
                capturedProviderErrorText = message;
                const errorType = unaffordable
                  ? ErrorResponseTypes.PAYMENT_REQUIRED
                  : ErrorResponseTypes.EXTERNAL_SERVICE_ERROR;
                await ctx.dbWriter.emitErrorMessage({
                  threadId: threadResultThreadId,
                  errorType: unaffordable
                    ? String(errorType.errorCode)
                    : StreamErrorType.STREAM_ERROR,
                  error: fail({ message, errorType }),
                  content: message,
                  parentId: ctx.lastParentId,
                  sequenceId: ctx.lastSequenceId,
                  user,
                });
                logger[unaffordable || routePaused ? "info" : "error"](
                  unaffordable
                    ? "[AI Stream] Compacting refused for credits, stopping stream"
                    : routePaused
                      ? "[AI Stream] Compacting model family paused, stopping stream"
                      : "[AI Stream] Turn ended during its summary",
                  summaryFailure,
                );
                ctx.cleanup();
                return;
              }
              // Every other failure costs the person nothing but the shorter
              // history: the turn runs on the full one, and what does not fit
              // the window is left out below. The summary logged its failure.
              logger.info(
                "[AI Stream] Summary failed, the turn goes on without it",
                summaryFailure,
              );
              ctx.skipNextSummary = true;
              ctx.measuredPrompt = isIncognito
                ? null
                : measuredPromptOfHistory(
                    compactingCheck.branchMessages,
                    modelConfig.id,
                  );
              endCompaction();
            } else {
              // Refresh cortex context after compaction. The search reads this
              // thread's stored message embeddings (written at write time) — no
              // query is built or embedded here.
              try {
                const refreshedPrompt = await buildSystemPrompt({
                  ...systemPromptParams,
                  voiceTranscription: null,
                });
                trailingSystemMessage = refreshedPrompt.trailingSystemMessage;
                logger.debug(
                  "[Compacting] Refreshed cortex context for rebuilt history",
                );
              } catch (refreshError) {
                // Non-fatal: use original trailing message if refresh fails
                logger.warn(
                  "[Compacting] Cortex refresh failed, using original context",
                  {
                    error:
                      refreshError instanceof Error
                        ? refreshError.message
                        : String(refreshError),
                  },
                );
              }

              // Rebuild message history with compacted version
              const rebuiltHistory = await rebuildWithCompactedHistory({
                compactedSummary: compactingResult.compactedSummary,
                compactingMessageId: compactingResult.compactingMessageId,
                currentUserMessage: compactingCheck.currentUserMessage,
                threadId: threadResultThreadId,
                isIncognito,
                messageHistory: data.messageHistory ?? undefined,
                logger,
                upcomingAssistantMessageId: aiMessageId,
                upcomingAssistantMessageCreatedAt: new Date(),
                model: data.model,
                skill: data.skill,
                timezone: data.timezone,
                rootFolderId: data.rootFolderId,
                trailingSystemMessage,
                locale,
                toolExecutionContext: toolExecutionContext,
              });
              endCompaction();

              // Check if rebuilding failed
              if (!rebuiltHistory) {
                const error = new Error(
                  "rebuildWithCompactedHistory returned null",
                );
                logger.error(
                  "[AI Stream] Failed to rebuild history after compacting",
                  error,
                );

                // Emit error event to frontend (noop in headless)
                ctx.dbWriter.emitError(
                  fail({
                    message: aiStreamT("errors.compactingRebuildFailed"),
                    errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
                  }),
                  ctx.lastParentId,
                );

                // STOP - don't continue with broken state
                ctx.cleanup();
                return;
              }

              // Update messages array for main stream
              messages.length = 0;
              messages.push(...rebuiltHistory);
            }

            // Update ctx so the AI response has the correct parent.
            // Chain: effectiveParent → compacting → user → AI
            ctx.currentParentId =
              userMessageId ?? compactingResult.compactingMessageId;

            logger.debug("[Compacting] Updated messages for main stream", {
              messageCount: messages.length,
              compactingMessageId: compactingResult.compactingMessageId,
              contextParentId: ctx.currentParentId,
            });
          }

          // Hard-truncate safety net: drop oldest non-system messages if we are
          // still over the model's context window (e.g. compacting wasn't enough,
          // or a single message is enormous).
          const messagesBeforeTruncation = messages.length;
          const truncation = await planContextTruncation(
            messages,
            compactingCheck.modelContextWindow,
            systemPrompt,
            tools,
            data.model,
            reservedOutputTokens,
            modelConfig,
            continuingExistingTurn,
          );
          const truncated = truncation.messages;
          if (truncated.length !== messages.length) {
            messages.length = 0;
            messages.push(...truncated);
          }

          // What is left after compaction and truncation (system + the
          // current user turn at least) plus the output the provider reserves
          // does not fit the window: the provider can only reject it, after
          // we paid for the attempt and showed a generic failure (prod
          // 2026-11-27 19:42: a 3.5 MB text attachment to a 32k model;
          // 2026-12-08 01:10: 61,441 Spanish prompt tokens + 4,096 output on
          // a 65,536 window). Refuse before any model call, nothing is
          // charged. The estimate is script-aware and errs on the high side.
          const contextEstimate = await estimateRequestInputTokens({
            messages,
            systemPrompt,
            tools,
            route: modelConfig,
          });
          // Record the estimate with and without route calibration for comparison
          // with the provider's reported prompt tokens.
          timing.recordPromptEstimate({
            tokens: contextEstimate,
            uncalibratedTokens: await estimateRequestInputTokens({
              messages,
              systemPrompt,
              tools,
            }),
          });
          const refuseForContext =
            Boolean(threadResultThreadId) &&
            !promptFitsContextWindow(
              contextEstimate,
              compactingCheck.modelContextWindow,
              reservedOutputTokens,
            );
          // The truncation outcome is its own row, except when this turn is
          // refused: the refusal row below carries it (one row per event).
          if (truncation.report && !refuseForContext) {
            const truncationLogger = withLogContext(logger, {
              contextWindowStage: "before-provider",
            });
            if (truncation.report.stillOverLimit) {
              truncationLogger.warn(
                truncation.report.message,
                truncation.report.detail,
              );
            } else {
              truncationLogger.info(
                truncation.report.message,
                truncation.report.detail,
              );
            }
          }
          if (threadResultThreadId && refuseForContext) {
            // Nothing of the user's message is cut: the refusal names the
            // models that can read all of it, or says how to make it fit.
            const contextRefusal = buildContextRefusal({
              promptTokens: contextEstimate,
              reservedOutputTokens,
              current: modelConfig,
              hasAttachments:
                (userMessageMetadata?.attachments?.length ?? 0) > 0,
              largestFile: largestAttachedFile(messages, (text) =>
                estimateModelMessageTokens(
                  [{ role: "user", content: text }],
                  tokenCalibration,
                ),
              ),
              user,
              availability: streamAvailability,
              locale,
            });
            const refusalLog = contextRefusalLogEntry(contextRefusal);
            const refusalEvidence = {
              model: data.model,
              presentedCause: contextRefusal.causeKey,
              suggestedModelIds: contextRefusal.suggestedModelIds,
              neededTokens: contextRefusal.neededTokens,
              largestAvailableWindow: contextRefusal.largestWindow,
              truncation: truncation.report?.detail ?? null,
              modelContextWindow: compactingCheck.modelContextWindow,
              estimatedTokens: contextEstimate,
              latestUserTokens,
              currentUserTextLength: effectiveContent?.length ?? 0,
              currentUserAttachmentCount:
                userMessageMetadata?.attachments?.length ?? 0,
              skippedCompactionForProtectedInput:
                compactingCheck.shouldCompact && currentUserCannotFit,
              streamFailureEvidence: {
                providerRequestSent: false,
                configuredContextWindow: compactingCheck.modelContextWindow,
                refusalAtTokens:
                  compactingCheck.modelContextWindow - reservedOutputTokens,
                systemPromptChars: systemPrompt.length,
                messagesBeforeTruncation,
                offeredToolCount: Object.keys(tools ?? {}).length,
                latestUserFarOverBudget,
              },
              reservedOutputTokens,
              messageCount: messages.length,
            };
            if (refusalLog.level === "info") {
              logger.info(refusalLog.message, refusalEvidence);
            } else {
              logger.warn(refusalLog.message, refusalEvidence);
            }
            const contextRefusalError = fail({
              message: contextRefusal.message,
              errorType: ErrorResponseTypes.INVALID_REQUEST_ERROR,
            });
            await ctx.dbWriter.emitErrorMessage({
              threadId: threadResultThreadId,
              errorType: StreamErrorType.STREAM_ERROR,
              error: contextRefusalError,
              content: contextRefusal.message,
              parentId: ctx.lastParentId,
              sequenceId: ctx.lastSequenceId,
              user,
              causeKey: contextRefusal.causeKey,
            });
            // Headless callers (ai-run on CLI/MCP, cron, sub-agents) get the
            // same answer as the bubble instead of an empty result.
            preparedRequest.refusal = contextRefusalError;
            ctx.cleanup();
            return;
          }

          // Mark thread as streaming before gap-fill so the UI shows activity
          // during potentially long vision/STT bridge calls.
          if (threadResultThreadId) {
            ctx.dbWriter.emitStreamingStateChanged({
              threadId: threadResultThreadId,
              state: ThreadStreamingState.STREAMING,
            });
          }

          // Gap-fill: replace unsupported attachment parts with text variants
          // via vision bridge / STT.
          {
            const chatHistory = [
              ...compactingCheck.branchMessages,
              ...(compactingCheck.currentUserMessage
                ? [compactingCheck.currentUserMessage]
                : []),
            ];
            const endBridge = timing.phase("attachmentBridge");
            const gapFilledMessages = await GapFillExecutor.runGapFill({
              messages,
              chatHistory,
              currentUserMessageId: userMessageId ?? null,
              activeModel: modelConfig,
              bridgeContext,
              dbWriter: ctx.dbWriter,
              abortSignal: streamAbortController.signal,
              isIncognito,
              logger,
              user,
              locale,
              toolExecutionContext: toolExecutionContext,
              recordBridgeCall: (sample): void =>
                timing.recordAttachmentBridgeCall(sample),
            });
            messages.length = 0;
            messages.push(...gapFilledMessages);
            endBridge();
          }

          logger.debug("[AI Stream] Starting StreamLoop", {
            messageCount: messages.length,
            hasTools: !!tools,
            modelId: data.model,
          });

          const nativeModel =
            modelConfig.apiProvider === ApiProvider.NATIVE_AGENT ||
            modelConfig.apiProvider === ApiProvider.CLAUDE_CODE;
          let streamProvider = provider;
          const streamRunId = toolExecutionContext.streamRunId;
          if (runOptions.data?.threadOptions && !isIncognito) {
            await db
              .update(chatThreads)
              .set({ nativeOptions: runOptions.data.threadOptions })
              .where(eq(chatThreads.id, threadResultThreadId));
          }
          if (nativeModel && streamRunId) {
            if (
              !isIncognito &&
              !relayReceiver &&
              !inboundRemoteLoad &&
              !originInstanceId
            ) {
              LocalStreamRuns.setNativeChat(threadResultThreadId, streamRunId, {
                assistantId: aiMessageId,
                parentId: ctx.currentParentId ?? null,
                sequenceId: ctx.sequenceId,
                modelId: data.model,
                skill: data.skill ?? null,
                ownerMetered: Boolean(toolExecutionContext.ownerUsageRun),
              });
            }
            // Read the final branch after compaction and confirmed tool writes.
            const chain = await fetchAncestorBranch(
              threadResultThreadId,
              ctx.currentParentId,
              logger,
            );
            nativeSession = new NativeTurnSession({
              threadId: threadResultThreadId,
              instanceId:
                RemoteConnectionRepository.deriveDefaultSelfInstanceId(),
              runId: streamRunId,
              chain,
              compactionGeneration:
                chain.findLast(
                  (message) =>
                    message.metadata?.isCompacting &&
                    !message.metadata.compactingFailed,
                )?.id ?? null,
            });
            streamProvider = ProviderFactory.getProviderForModel(
              modelConfig,
              logger,
              toolExecutionContext,
              undefined,
              "chat-stream",
              timing,
              undefined,
              nativeMeter,
              nativeSession,
              runOptions.data?.policy
                ? runOptions.data.policy.repository
                : resolveNativeRepository({
                    scopes: agentEnv.NATIVE_AGENT_REPO_SCOPES,
                    threadId: threadResultThreadId,
                    skillId: data.skill,
                  }),
              runOptions.data?.policy,
            );
          }

          streamLoop = new StreamLoop({
            provider: streamProvider,
            nativeSession,
            modelConfig,
            shownPrice,
            messages,
            streamAbortController,
            systemPrompt,
            trailingSystemMessage,
            tools,
            toolsConfig,
            activeToolNames,
            timing,
            ctx,
            threadId: threadResultThreadId,
            model: data.model,
            skill: data.skill,
            isIncognito,
            // Event fan-out resolves a relay context even for local threads.
            // Only actual remote execution uses a different database.
            canCheckpointForDrain:
              !staysThroughDrain &&
              !isIncognito &&
              !!userId &&
              (!awaitResult || !!drainRevivalRunId) &&
              !nativeModel &&
              !relayReceiver &&
              !inboundRemoteLoad &&
              !originInstanceId &&
              !lease.claim?.backgroundMain &&
              !ttsHandler,
            userId,
            emittedToolResultIds,
            ttsHandler,
            user,
            locale,
            logger,
            t: aiStreamT,
            toolExecutionContext,
            creditBalance,
            freeTierReservationId,
            createMeter: nativeMeter
              ? subscriptionRunMeter(nativeMeter)
              : undefined,
            onModelStepUsage:
              !nativeMeter && toolExecutionContext.ownerUsageRun
                ? (step, requestStartedAt): void =>
                    toolExecutionContext.ownerUsageRun?.noteSdkStep(
                      modelConfig,
                      step,
                      requestStartedAt,
                    )
                : undefined,
            dailyLimitMessage,
            modelCost,
            maxToolCalls,
            reasoningEffort: runOptions.data?.effort,
            turnStepLimit,
            turnCreditLimit,
            refreshTurnLimits: loadSavedTurnLimits,
            imageSize: data.imageSize ?? undefined,
            imageQuality: data.imageQuality ?? undefined,
            musicDuration: data.musicDuration ?? undefined,
            systemPromptParams,
            // A native turn is one step: mid-stream compaction would call the
            // native model for a summary, so it stays off.
            midStreamCompactingThreshold:
              tools && !nativeModel ? effectiveCompactTrigger : 0,
            midStreamCompactingParams: {
              decideCompaction,
              model: data.model,
              skill: data.skill,
              threadId: threadResultThreadId,
              isIncognito,
              userId,
              user,
              providerModel: provider.chat(modelConfig.providerModel),
              t: aiStreamT,
            },
          });
          const refusal = await streamLoop.run();

          if (refusal) {
            preparedRequest.refusal = refusal;
            return;
          }

          // After stream completes, capture the last assistant message ID from the writer.
          // In a tool loop there can be multiple assistant messages; lastAssistantMessageId
          // on the writer is updated on every write so it always holds the final one.
          if (ctx.drainHandoffBudget && ctx.lastParentId) {
            capturedDrainHandoff = {
              leafMessageId: ctx.lastParentId,
              ...ctx.drainHandoffBudget,
            };
          }
          if (
            !ctx.dbWriter.lastAssistantMessageId &&
            awaitResult &&
            !capturedDrainHandoff
          ) {
            // The pre-generated assistant ID never reached the DB. Find a
            // committed ID for callers that chain follow-up messages.
            const lastCommitted = isIncognito
              ? null
              : await findLatestThreadMessage(threadResultThreadId);
            if (lastCommitted) {
              capturedLastAiMessageId = lastCommitted.id;
            }
            const reason =
              streamAbortController.signal.reason instanceof Error
                ? streamAbortController.signal.reason
                : null;
            const streamAbort =
              reason instanceof Error && isStreamAbort(reason) ? reason : null;
            const abortReason = streamAbort?.reason ?? null;
            const providerCause =
              ctx.providerFailureFinishReason === "content-filter"
                ? "provider-content-filter"
                : ctx.lastProviderErrorText || ctx.providerFailureFinishReason
                  ? "provider-failure"
                  : "no-answer";
            cancelledBeforeOutput = logHeadlessMissingAssistant(logger, {
              aiMessageId,
              resolvedLastAiMessageId: lastCommitted?.id ?? null,
              threadId: threadResultThreadId,
              missingAssistantCause:
                abortReason ??
                (ctx.dbWriter.threadGoneWrites > 0
                  ? "thread-gone"
                  : ctx.turnHasAnswerText
                    ? "answer-streamed-without-write"
                    : providerCause),
              // Why nothing was written: the upstream error part (if any)
              // plus which model/provider produced it, and the caller chain
              // (parentThreadId = the thread whose tool spawned this run).
              providerError:
                ctx.lastProviderErrorText ?? ctx.providerFailureFinishReason,
              model: data.model,
              apiProvider: streamLoop.p.modelConfig.apiProvider,
              providerModel: streamLoop.p.modelConfig.providerModel,
              isIncognito,
              parentThreadId: parentThreadId ?? null,
              streamFailureEvidence: {
                finishReason: ctx.providerFinishReason,
                aborted: streamAbortController.signal.aborted,
                abortHandled: ctx.abortHandled,
                abortReason,
                cancelSource: streamAbort?.cancelSource,
                ...ctx.toolLoopFailureEvidence(),
                providerRequestIds: [
                  ...new Set([
                    ...ctx.providerJobIds,
                    ctx.activeProviderRequestId,
                  ]),
                ].filter(
                  (id) => id !== null && /^[a-z0-9_.:-]{1,128}$/i.test(id),
                ),
                answerTextStreamed: ctx.turnHasAnswerText,
                completedSteps: ctx.tokenStepCount,
                threadGoneWrites: ctx.dbWriter.threadGoneWrites,
                creditsDeducted: ctx.dbWriter.totalCreditsDeducted,
                terminalProviderFailure: ctx.providerFailureFinishReason,
                providerFailureRecorded:
                  ctx.lastProviderErrorRecorded ||
                  isProviderRequestFailureLogged(ctx.activeProviderRequestId),
                recoveredFrom: lastCommitted ? "stored-thread-tip" : null,
                lastWriterParentId: ctx.lastParentId,
                pendingToolCount: ctx.pendingToolMessages.size,
              },
            });
          }
        } catch (error) {
          // Cancel TTS to avoid wasting API calls + credits after error/disconnect
          if (ttsHandler) {
            ttsHandler.cancel();
          }

          if (streamAbortController.signal.aborted) {
            // AbortErrorHandler should have already run in StreamExecutionHandler.
            // Log and continue - the finally block will emit STREAM_FINISHED.
            logger.debug(
              "[AI Stream] Post-abort error in outer catch (abort already handled)",
              {
                abortHandled: ctx.abortHandled,
                error: error instanceof Error ? error.message : String(error),
              },
            );
          } else {
            capturedProviderErrorText = parseError(error).message;
            await StreamErrorCatchHandler.handleError({
              error:
                error instanceof Error
                  ? error
                  : (z.json().safeParse(error).data ?? parseError(error)),
              ctx,
              model: data.model,
              modelConfig: streamLoop?.p.modelConfig ?? modelConfig,
              threadId: threadResultThreadId,
              user,
              logger,
              t: aiStreamT,
            });
          }
        } finally {
          await reportUnsavedAnswer({
            dbWriter: ctx.dbWriter,
            threadId: threadResultThreadId,
            parentId: ctx.lastParentId,
            sequenceId: ctx.lastSequenceId,
            user,
            t: aiStreamT,
            logger,
          });
          timing.log(
            logger,
            data.model,
            (streamLoop?.p.modelConfig ?? modelConfig).apiProvider,
            toolExecutionContext.streamRunId,
          );
          // Compaction, tool steps and finalization all charge this run's writer.
          // Capture even when the provider returned before an assistant row existed.
          capturedTotalCreditsDeducted = ctx.dbWriter.totalCreditsDeducted;
          capturedTotalCreditsCharged = ctx.dbWriter.totalCreditsCharged;
          capturedBudgetCredits = settledBudgetCredits(ctx.dbWriter);
          if (incognitoDelivery) {
            logIncognitoPageContact(
              logger,
              incognitoPageContactChannel(
                user.isPublic ? user.leadId : user.id,
                threadResultThreadId,
              ),
              {
                kind: "finished",
                at: Date.now(),
                startedAt,
                reportedModelUsd: ctx.upstreamCostUsd,
                estimatedModelUsd: ctx.upstreamFallbackCostUsd,
                deductedCredits: capturedTotalCreditsDeducted,
              },
            );
          }
          capturedProviderFailureFinishReason = ctx.providerFailureFinishReason;
          capturedErrorText = ctx.dbWriter.lastErrorText;
          capturedProviderErrorText =
            ctx.providerFailureFinishReason === "content-filter"
              ? ctx.providerFailureFinishReason
              : (ctx.lastProviderErrorText ??
                capturedProviderErrorText ??
                ctx.providerFailureFinishReason);
          if (ctx.dbWriter.lastAssistantMessageId) {
            capturedAssistantMessageWritten = true;
            capturedLastAiMessageId = ctx.dbWriter.lastAssistantMessageId;
            capturedLastAiMessageContent =
              ctx.dbWriter.lastAssistantContent ??
              (ctx.currentAssistantContent || null);
            capturedLastGeneratedMediaUrl = ctx.dbWriter.lastGeneratedMediaUrl;
          }
        }
      };

      // ─── Shared post-stream finalization (headless AND interactive) ───────
      // Order matters: cancel the pending timer → clearStreamingState (must run
      // BEFORE stream-finished so a streaming-state-changed:waiting reaches
      // clients first) → stream-finished fan-out → wakeUp revival batch (the
      // dead-stream fallback for payloads prepareStep didn't inject) → queue
      // processing. Queue draining runs for EVERY turn regardless of how it was
      // invoked — processNextQueuedMessage is a no-op when nothing is queued, so
      // a message queued against an ai-run/revival thread is never dropped.
      // Process-local run handle for the cancel path (core/local-stream-runs):
      // lets a cancel abort this run directly and tell whether it finalized.
      // Deregistered only after finalizeStream (i.e. after stream-finished).
      const registerLocalRun = (): (() => void) =>
        LocalStreamRuns.register({
          threadId: threadResultThreadId,
          runId: toolExecutionContext.streamRunId ?? null,
          rootFolderId: data.rootFolderId,
          ownerKey: user.isPublic ? user.leadId : user.id,
          controller: streamAbortController,
        });

      let threadReleased = false;
      const finalizeStream = async (
        setPhase: (phase: ActiveRunPhase) => void,
      ): Promise<void> => {
        setPhase("finalizing");
        // Cancel any pending stream timeout timer (e.g. wakeUp mode where AI
        // writes a "task fired" response and the loop ends naturally before the
        // 90s escalation timeout fires). Without this, the timer would fire
        // after the stream has already ended and interfere with the revival.
        toolExecutionContext.cancelPendingStreamTimer?.();

        // Skip wakeUp revival ONLY if the stream was genuinely CANCELLED (user
        // stop / error) — NOT for an intentional wakeUp/wait PARK abort
        // (REMOTE_TOOL_WAIT / LOOP_STOP / TOOL_CONFIRMATION / STREAM_TIMEOUT).
        // A fast-completing wakeUp goroutine (e.g. cortex-write, ~3ms) settles
        // while the dispatching stream is still parking; its result queues into
        // pendingWakeUpInjections but the parking stream never runs another
        // prepareStep to drain it inline, so this post-stream batch is the ONLY
        // path that revives it. Treating the park-abort as "aborted" here skipped
        // the batch → the wakeUp phase-2 revival never fired (120s test timeout).
        // Filter out payloads intercepted by await-task or already delivered
        // inline by the prepareStep injection (both mark suppressed).
        const abortReasonName = streamAbortController.signal.aborted
          ? z
              .object({ reason: z.enum(AbortReason) })
              .safeParse(streamAbortController.signal.reason).data?.reason
          : null;
        // Park-aborts are the loop's own "stop this turn, revival continues"
        // signals — never a cancellation. Anything else aborted (user cancel,
        // unexpected error) suppresses the revival as before.
        const isParkAbort =
          abortReasonName === AbortReason.REMOTE_TOOL_WAIT ||
          abortReasonName === AbortReason.LOOP_STOP ||
          abortReasonName === AbortReason.TOOL_CONFIRMATION ||
          abortReasonName === AbortReason.STREAM_TIMEOUT;
        const wasAborted = streamAbortController.signal.aborted && !isParkAbort;
        const suppressed = toolExecutionContext.suppressedWakeUpToolMessageIds;
        const pendingWakeUps = suppressed
          ? capturedWakeUpPayloads.filter(
              (p) => !suppressed.has(p.toolMessageId),
            )
          : capturedWakeUpPayloads;

        const localRun = LocalStreamRuns.get(threadResultThreadId);
        if (
          localRun?.native &&
          localRun.runId === toolExecutionContext.streamRunId
        ) {
          const { flushLocalNativeChatSteers } =
            await import("../providers/native-agent/chat-lifecycle/steer");
          await flushLocalNativeChatSteers(localRun.native.key, user, logger);
        }
        const ownerRunId = toolExecutionContext.streamRunId;
        const handoffAt =
          ownerRunId &&
          userId &&
          capturedDrainHandoff &&
          !streamAbortController.signal.aborted &&
          pendingWakeUps.length === 0
            ? await parkDrainHandoff({
                threadId: threadResultThreadId,
                userId,
                modelId: data.model,
                skillId: data.skill,
                favoriteId: toolExecutionContext.favoriteId,
                leafMessageId: capturedDrainHandoff.leafMessageId,
                drainHandoff: {
                  runId: ownerRunId,
                  remainingSteps: capturedDrainHandoff.remainingSteps,
                  remainingCredits: capturedDrainHandoff.remainingCredits,
                },
              }).catch((error: Error) => {
                logger.error(
                  "[AI Stream] Could not park deploy drain continuation",
                  {
                    threadId: threadResultThreadId,
                    runId: ownerRunId,
                    error: parseError(error).message,
                  },
                );
                return null;
              })
            : null;
        if (handoffAt) {
          await emitStreamingState({
            threadId: threadResultThreadId,
            state: ThreadStreamingState.WAITING,
            updatedAt: handoffAt,
            rootFolderId: data.rootFolderId,
            logger,
            user,
            resolvedRelayContext,
          });
        }
        // A finished background result continues in a run of its own, which
        // takes the thread straight from this one.
        const revivalClaim =
          pendingWakeUps.length > 0 && !wasAborted && !handoffAt && ownerRunId
            ? await passThread({
                threadId: threadResultThreadId,
                endedRunId: ownerRunId,
                logger,
              })
            : null;
        const clearResult: Omit<ClearStreamingResult, "state"> & {
          state: ThreadStreamingState;
        } = handoffAt
          ? {
              state: ThreadStreamingState.WAITING,
              updatedAt: handoffAt,
              superseded: false,
            }
          : revivalClaim
            ? {
                state: ThreadStreamingState.STREAMING,
                updatedAt: new Date(),
                superseded: false,
              }
            : await clearStreamingState(
                threadResultThreadId,
                logger,
                user,
                toolExecutionContext.streamRunId,
              );
        if (lease.claim && !clearResult.superseded) {
          await clearSettledBackgroundHeartbeat(threadResultThreadId);
        }
        threadReleased = true;
        if (incognitoDelivery && !clearResult.superseded) {
          await incognitoDelivery.finish(clearResult.state);
        }
        // Emit STREAM_FINISHED with finalState so the client knows whether to
        // show the stop button (waiting) or go idle after the stream ends.
        // Superseded = a newer stream owns the claim; it emits its own events.
        const messagesDelivery = clearResult.superseded
          ? null
          : await emitStreamFinished({
              threadId: threadResultThreadId,
              state: clearResult.state,
              updatedAt: clearResult.updatedAt,
              rootFolderId: data.rootFolderId,
              logger,
              user,
              resolvedRelayContext,
            });
        // After this run's last event, so the peer's own events follow it.
        if (handoffAt && ownerRunId) {
          const taskId = drainHandoffTaskId(ownerRunId);
          announceDrainHandoff(taskId, user, logger);
          takeBackDrainHandoff(taskId, logger);
        }
        if (abortReasonName === AbortReason.USER_CANCELLED) {
          void recordStoppedRun(threadResultThreadId, {
            by: "run",
            finalState: clearResult.state,
            superseded: clearResult.superseded === true,
            messagesPublishScheduled: messagesDelivery?.delivered ?? null,
            messagesRelayed: messagesDelivery?.relayed ?? null,
            at: Date.now(),
          });
          logger.info("[Cancel] Stopped stream finalized", {
            threadId: threadResultThreadId,
            runId: toolExecutionContext.streamRunId ?? null,
            rootFolderId: data.rootFolderId,
            finalState: clearResult.state,
            superseded: clearResult.superseded === true,
            messagesPublishScheduled: messagesDelivery?.delivered ?? null,
            messagesRelayed: messagesDelivery?.relayed ?? null,
          });
        }

        // wakeUp revival: insert deferred (single stream = no race) then revive.
        // Superseded claim = a newer stream is live on this thread — inserting
        // a deferred at its moving leaf or starting a queued turn now would
        // recreate the concurrent-stream race; the owner handles its own queue.
        if (pendingWakeUps.length > 0 && clearResult.superseded) {
          logger.warn(
            "[WakeUp] Skipping revival batch - streaming claim superseded by a newer stream",
            {
              threadId: threadResultThreadId,
              pendingWakeUps: pendingWakeUps.length,
            },
          );
        } else if (pendingWakeUps.length > 0 && !wasAborted) {
          setPhase("reviving");
          await handleWakeUpRevivalBatch({
            payloads: pendingWakeUps,
            turnClaim: revivalClaim ?? undefined,
            threadId: threadResultThreadId,
            rootFolderId: data.rootFolderId,
            subAgentDepth,
            user,
            locale,
            logger,
            aiStreamT,
          });
        } else if (pendingWakeUps.length > 0) {
          logger.debug("[WakeUp] Skipping revival - stream was aborted", {
            threadId: threadResultThreadId,
            pendingWakeUps: pendingWakeUps.length,
          });
        }

        // The messages that waited behind this turn (rules: queue-action).
        const queued = queueAfterTurn({
          handedOff: Boolean(handoffAt),
          superseded: clearResult.superseded === true,
          abort:
            streamAbortController.signal.reason instanceof Error
              ? streamAbortController.signal.reason
              : null,
        });
        if (queued === "release") {
          QueueRegistry.clear(threadResultThreadId);
          const { releaseQueuedMessages } = await import("./intake/queue");
          const stoppedAt = await turnStoppedAt(user, [
            data.userMessageId,
            toolExecutionContext.streamRunId,
          ]);
          await releaseQueuedMessages({
            threadId: threadResultThreadId,
            logger,
            user,
            rootFolderId: data.rootFolderId,
            reason: "turn-ended",
            stoppedAt,
          }).catch((err: Error) => {
            logger.error("[Queue] Failed to release queued messages", {
              error: err.message,
              threadId: threadResultThreadId,
            });
          });
        }
        // After a Stop too: what still waits was written after it.
        if (queued !== "keep") {
          setPhase("queued-message");
          const { processNextQueuedMessage } = await import("./intake/queue");
          await processNextQueuedMessage(
            threadResultThreadId,
            logger,
            user,
            locale,
            aiStreamT,
            data.rootFolderId,
            subAgentDepth,
            toolExecutionContext.streamRunId,
          ).catch((err: Error) => {
            logger.error("[Queue] Failed to process queued message", {
              error: err.message,
              cause: err.cause instanceof Error ? err.cause.message : undefined,
              threadId: threadResultThreadId,
            });
          });
        }

        // Revival turn: the result of an async/interactive tool was backfilled
        // into its tool message IN PLACE (no live event carries that edit), so
        // peers mirroring this thread still show the call without an outcome.
        // One sync exchange per forward connection ships the finished state.
        if (
          isRevival &&
          !backgroundOccurrence &&
          !user.isPublic &&
          !isIncognito
        ) {
          setPhase("syncing");
          const peers = await db
            .select({ instanceId: remoteConnections.instanceId })
            .from(remoteConnections)
            .where(
              and(
                eq(remoteConnections.userId, user.id),
                eq(remoteConnections.isActive, true),
                eq(remoteConnections.isReverseEntry, false),
              ),
            )
            .catch((error: Error) => {
              logger.error("[AI Stream] Revival sync peer lookup failed", {
                threadId: threadResultThreadId,
                message: parseError(error).message,
              });
              return [];
            });
          if (peers.length > 0) {
            const { syncConnectionNow } =
              await import("next-vibe/realtime/server/connector");
            for (const peer of peers) {
              await syncConnectionNow(peer.instanceId).catch((error: Error) => {
                // Best-effort: the next connect-time exchange converges.
                logger.warn("[AI Stream] Revival sync with peer failed", {
                  threadId: threadResultThreadId,
                  remoteInstanceId: peer.instanceId,
                  message: parseError(error).message,
                });
              });
            }
          }
        }
      };

      const drainRunId = toolExecutionContext.streamRunId ?? aiMessageId;
      const claimRunId = toolExecutionContext.streamRunId;
      let deregisterLocalRun: (() => void) | undefined;
      const executeRun = (kind: "headless" | "interactive"): Promise<void> =>
        trackActiveRun(
          {
            id: drainRunId,
            kind,
            threadId: threadResultThreadId,
            ...(user.isPublic ? { leadId: user.leadId } : { userId: user.id }),
            signal: streamAbortController.signal,
            where: () => timing.openPhases(),
            // Stored threads only: an incognito run holds no DB claim.
            ...(claimRunId && !isIncognito
              ? {
                  claimHeld: async (): Promise<boolean> => {
                    const [row] = await db
                      .select({ runId: chatThreads.streamingRunId })
                      .from(chatThreads)
                      .where(eq(chatThreads.id, threadResultThreadId))
                      .limit(1);
                    return row?.runId === claimRunId;
                  },
                  abortClaimLost: (): void => {
                    if (!streamAbortController.signal.aborted) {
                      streamAbortController.abort(
                        new StreamAbortError(
                          AbortReason.SUPERSEDED,
                          undefined,
                          "thread-gone",
                        ),
                      );
                    }
                  },
                }
              : {}),
            onOrphan: (evidence): void => {
              // The run was told to stop and never left execution: whatever
              // it awaits ignores the abort. Its thread state is already
              // gone (cancel reap, reaper or a newer turn), so let go of its
              // handles; the deploy drain no longer waits for it.
              deregisterLocalRun?.();
              if (claimRunId) {
                releaseOwnedRun(claimRunId);
              }
              logger.error(
                "[AI Stream] Aborted run never unwound - released as orphan",
                {
                  ...evidence,
                  abortReason:
                    streamAbortController.signal.reason instanceof
                    StreamAbortError
                      ? streamAbortController.signal.reason.reason
                      : null,
                  model: data.model,
                },
              );
            },
          },
          (setPhase, reportProgress) =>
            runThroughPgOutages(streamAbortController.signal, async () => {
              reportRunProgress = reportProgress;
              deregisterLocalRun = registerLocalRun();
              try {
                if (kind === "interactive") {
                  await runStream().catch((error: Error) => {
                    logger.error("[AI Stream] Background stream failed", {
                      error:
                        error instanceof Error ? error.message : String(error),
                      threadId: threadResultThreadId,
                    });
                  });
                } else {
                  await runStream();
                }
              } finally {
                try {
                  await finalizeStream(setPhase).catch(async (error: Error) => {
                    logger.error("[AI Stream] Stream finalization failed", {
                      error: parseError(error).message,
                      threadId: threadResultThreadId,
                    });
                    // The thread must not stay marked as running.
                    const released = threadReleased
                      ? null
                      : await clearStreamingState(
                          threadResultThreadId,
                          logger,
                          user,
                          toolExecutionContext.streamRunId,
                        ).catch((releaseError: Error) => {
                          logger.error(
                            "[AI Stream] Thread release failed",
                            parseError(releaseError),
                            { threadId: threadResultThreadId },
                          );
                          return null;
                        });
                    if (!released?.superseded) {
                      await emitStreamFinished({
                        threadId: threadResultThreadId,
                        state: released?.state ?? ThreadStreamingState.IDLE,
                        updatedAt: released?.updatedAt ?? new Date(),
                        rootFolderId: data.rootFolderId,
                        logger,
                        user,
                      });
                    }
                    if (kind === "headless") {
                      await Promise.reject(error);
                    }
                  });
                } finally {
                  deregisterLocalRun();
                  if (!isIncognito && !user.isPublic) {
                    trackPendingDbWork(
                      syncThreadRows(threadResultThreadId, {
                        toolExecutionContext,
                        logger,
                      }),
                    );
                  }
                }
              }
            }),
        );

      lease.handedOff = true;
      onAccepted?.({
        threadId: threadResultThreadId,
        messageId: aiMessageId,
        runId: drainRunId,
      });
      if (awaitResult) {
        // Relay, cron and ai-run callers treat this return as "thread settled".
        try {
          await executeRun("headless");
        } finally {
          if (capturedBudgetCredits > 0) {
            await onBudgetSettled?.(capturedBudgetCredits);
          }
        }
        if (preparedRequest.refusal) {
          return preparedRequest.refusal;
        }

        // A scheduled stream can finish settling and still have been
        // stopped by the task budget. Return the same credit refusal as
        // pre-dispatch admission so the scheduler records a skip without
        // retrying work that may already have saved changes.
        const abort =
          streamAbortController.signal.reason instanceof Error
            ? streamAbortController.signal.reason
            : null;
        if (
          cronTaskId &&
          abort &&
          isStreamAbort(abort) &&
          abort.reason === AbortReason.BUDGET_EXCEEDED
        ) {
          return withRouteFailureSource(
            fail({
              message: aiStreamT("info.budgetExceeded"),
              errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
            }),
            "handler-result",
            "task-budget-exceeded",
            { threadId: threadResultThreadId },
          );
        }

        logger.debug("[AI Stream] Headless execution complete", {
          threadId: threadResultThreadId,
          lastAiMessageId: capturedLastAiMessageId,
        });

        return {
          success: true,
          data: {
            threadId: threadResultThreadId,
            lastAiMessageId: capturedLastAiMessageId,
            lastAiMessageContent: capturedLastAiMessageContent,
            assistantMessageWritten: capturedAssistantMessageWritten,
            cancelledBeforeOutput,
            lastGeneratedMediaUrl: capturedLastGeneratedMediaUrl,
            providerErrorText: capturedProviderErrorText,
            errorText: capturedErrorText,
            providerFailureFinishReason: capturedProviderFailureFinishReason,
            totalCreditsDeducted: capturedTotalCreditsDeducted,
            totalCreditsCharged: capturedTotalCreditsCharged,
            budgetCreditsUsed: capturedBudgetCredits,
            pinnedToolCount: capturedPinnedToolCount,
          },
        } satisfies ResponseType<HeadlessAiStreamResult>;
      }

      // Interactive path: fire-and-forget - stream runs independently of HTTP
      // connection. Events flow via WebSocket; the POST returns immediately
      // with threadId. The finally guarantees finalization even on crashes.
      // The whole chain (loop + finalization) is tracked so a deploy drain
      // waits for the turn to settle, not just for the loop to end.
      const prepareNextSummary = async (): Promise<void> => {
        // The reply is out: prepare the summary the next turn would wait
        // for (background-summary.ts decides whether one is due).
        if (
          !userId ||
          isIncognito ||
          isRevival ||
          capturedDrainHandoff ||
          !threadResultThreadId ||
          !capturedAssistantMessageWritten ||
          !capturedLastAiMessageId ||
          capturedProviderErrorText ||
          streamAbortController.signal.aborted
        ) {
          return;
        }
        scheduleBackgroundSummary({
          threadId: threadResultThreadId,
          user,
          userId,
          lastMessageId: capturedLastAiMessageId,
          model: data.model,
          modelConfig,
          threadProviderModel: () => provider.chat(modelConfig.providerModel),
          availability: await getEnvAvailability(),
          skill: data.skill ?? null,
          systemPrompt,
          tools,
          compactTrigger: effectiveCompactTrigger,
          remainingCredits: creditBalance - capturedTotalCreditsDeducted,
          timezone: data.timezone,
          rootFolderId: data.rootFolderId,
          locale,
          logger,
          toolExecutionContext,
          wsEmit,
          emitTitle,
        });
      };
      void executeRun("interactive")
        .then(prepareNextSummary)
        .catch((error: Error) => {
          logger.error("[AI Stream] Stream failure notification failed", {
            error: error instanceof Error ? error.message : String(error),
            threadId: threadResultThreadId,
            runId: drainRunId,
          });
        });

      logger.debug("[AI Stream] Interactive stream started (fire-and-forget)", {
        threadId: threadResultThreadId,
        messageId: aiMessageId,
      });

      return {
        success: true,
        data: {
          success: true,
          messageId: aiMessageId,
          responseThreadId: threadResultThreadId,
        },
      } satisfies ResponseType<AiStreamPostResponseOutput>;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      logger.error("Failed to create AI stream", {
        error: errorMessage,
        model: data.model,
      });

      // Safety net: clear streaming state if threadId is available
      if (threadResultThreadId) {
        await clearStreamingState(
          threadResultThreadId,
          logger,
          user,
          toolExecutionContext.streamRunId,
        ).catch((err) => {
          logger.error(
            "[AI Stream] Failed to clear streaming state in outer catch",
            {
              error: err instanceof Error ? err.message : String(err),
              threadId: threadResultThreadId,
            },
          );
        });
        if (lease.claim) {
          await clearSettledBackgroundHeartbeat(threadResultThreadId);
        }
      }

      // Emit error to thread so the user always sees what went wrong.
      // Chain as child of the last written message so it never creates a sibling branch.
      const errorThreadId = threadResultThreadId ?? data.threadId;
      // Chain error as child of the last message written during the stream
      // (assistant/tool/user). Falls back to data.parentMessageId if the stream
      // never wrote anything.
      const errorParentId =
        capturedLastAiMessageId !== aiMessageId
          ? capturedLastAiMessageId
          : data.parentMessageId || null;
      await emitStreamCreationError({
        errorThreadId,
        errorParentId,
        data,
        user,
        userId,
        isIncognito,
        aiStreamT,
        logger,
      });

      return fail({
        message: aiStreamT("route.errors.streamCreationFailed"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
  }
}
