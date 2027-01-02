/**
 * AI Stream Setup
 * Handles validation, credit checks, and preparation before streaming
 */

import "server-only";

import type { ModelMessage } from "ai";
import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { describeHttpCaller } from "next-vibe/logger/http-refusal";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { CoreTool } from "next-vibe/platforms/ai/tools-loader";
import type { ResolvedRelayContext } from "next-vibe/realtime/core/relay-context";
import type { NextRequest } from "next-vibe/ui/lib/request";

import { PublicCapRepository } from "@/credits/public-cap/repository";

import {
  DefaultFolderId,
  type EnclosingCall,
  makeHeadlessContext,
  type ToolExecutionContext,
} from "../../../../core/execution-context";
import { personalMediaModel } from "../../../../execute-tool/repository/picked-media-model";
import { getEnvAvailability } from "../../../availability/env-availability";
import { chatThreads, type ToolCall } from "../../../chat/db";
import type { ChatMessageRole } from "../../../chat/enum";
import type { ThreadStreamingState } from "../../../chat/enum";
import { type MessagesWsEmit } from "../../../chat/threads/[threadId]/messages/emitter";
import { wasStartedInPublic } from "../../../chat/threads/started-in-public";
import { type ImageGenModelSelection } from "../../../media/image-generation/models";
import { StudioDefaultsRepository } from "../../../media/media-studio/defaults/repository";
import { type MusicGenModelSelection } from "../../../media/music-generation/models";
import type { VoiceModelSelection } from "../../../media/text-to-speech/models";
import { type VideoGenModelSelection } from "../../../media/video-generation/models";
import {
  LEGACY_NO_SKILL_SLUG,
  NO_SKILL_ID,
  normalizeSelectedSkill,
} from "../../../skills/constants";
import { resolveAgentContext } from "../../../skills/resolve/resolve-context";
import { resolveSkillFavoriteContext } from "../../../skills/resolve/resolver";
import { resolveTurnSlot } from "../../../skills/resolve/turn-slot";
import { bindOwnerUsageRun } from "../../../usage-meter/stream-meter";
import { type ChatModelOption } from "../../models";
import {
  createNativeRunMeter,
  type NativeRunMeter,
} from "../../providers/native-agent/billing/native-run-meter";
import type { AiRunOutcomeValue } from "../../run/enum";
import { type AiStreamPostRequestOutput } from "../../stream/definition";
import type { AiStreamT } from "../../stream/i18n";
import { type SystemPromptParams } from "../../system-prompt/builder";
import type {
  DailyLimit,
  SetupCreditRefusal,
} from "../billing/credit-validator-handler";
import { canFundCompaction } from "../billing/output-cost-cap";
import { buildMessageContext } from "../context/history";
import { type AcceptedTurn } from "../intake/turn-admission";
import { ProviderFactory as ProviderFactoryClass } from "../model-choice/infra";
import {
  type BridgeContext,
  ModalityResolver,
} from "../model-choice/modality-resolver";
import { emitStreamFinished } from "../revival/revival";
import { AbortReason, isStreamAbort } from "../run-state/constants";
import { AbortControllerSetup, clearStreamingState } from "../run-state/stream";
import {
  clearSettledBackgroundHeartbeat,
  type ThreadRunClaim,
} from "../run-state/streaming-state";
import type { TurnTiming } from "../timing/turn-timing";
import { ThreadClaim } from "./claim-thread";
import { resolveEffectiveCompactTrigger } from "./compact-trigger";
import { runConfirmationsPhase } from "./confirmations-phase";
import { wireEscalateToTask } from "./escalation-handler";
import { resolveBridgeModelSelections } from "./media-models";
import { runModelCreditPhase } from "./model-credit-phase";
import { openThread } from "./open-thread";
import { refuseUnpaidPrompt } from "./prompt-credits";
import { refuseBadRequest } from "./refuse-bad-request";
import { buildToolContext } from "./tool-context";
import { buildTurnPrompt } from "./turn-prompt";
import { chooseTools, nameChatMedia } from "./turn-tools";

export interface HeadlessAiStreamResult {
  /** ID of the last assistant message - read content from DB using this */
  lastAiMessageId: string;
  /** Thread ID - undefined when threadMode is "none" */
  threadId?: string;
  /** Final text content - populated in memory even for incognito (no DB read needed) */
  lastAiMessageContent: string | null;
  /** False when lastAiMessageId is only a continuation ID from prior writes. */
  assistantMessageWritten?: boolean;
  /** The parent stopped an incognito child before it produced any billable output. */
  cancelledBeforeOutput?: boolean;
  /** URL of the last generated media (image/audio/video) - set when native file parts are emitted */
  lastGeneratedMediaUrl?: string | null;
  /**
   * The provider's error-part text when the stream finished with an error
   * (null otherwise). Lets headless callers (e.g. image-gen polyfill) surface
   * the real upstream cause — e.g. a transient `provider_unavailable` outage —
   * instead of a generic "nothing was produced" message.
   */
  providerErrorText?: string | null;
  /** Text of the error card in the chat, when the run ended with one. */
  errorText?: TranslatedKeyType | null;
  /** How the last step ended. Missing: a peer that does not report it. */
  answerOutcome?: AiRunOutcomeValue;
  /** Finished model steps. Missing like `answerOutcome`. */
  steps?: number;
  /** Provider-declared terminal outcome when the stream ended in a failure. */
  providerFailureFinishReason?: "error" | "content-filter" | null;
  /** Total credits deducted during this stream (model + tools) - for cost display in callers */
  totalCreditsDeducted?: number;
  /** What the wallets lost of it, the amount to show. */
  totalCreditsCharged?: number;
  budgetCreditsUsed?: number;
  /**
   * Number of tool schemas loaded into the AI context window for this stream.
   * 0 = no tools. Used in tests to assert skill/favorite tool configuration.
   */
  pinnedToolCount: number;
}

export interface StreamSetupResult {
  userId: string | undefined;
  leadId: string | undefined;
  effectiveLeadId: string | undefined;
  isIncognito: boolean;
  modelCost: number;
  /** Spendable credits at validation time, in listed credits */
  creditBalance: number;
  freeTierReservationId?: string;
  dailyLimit?: DailyLimit;
  effectiveThreadId: string | null | undefined;
  effectiveParentMessageId: string | null | undefined;
  effectiveContent: string;
  effectiveRole: ChatMessageRole;
  threadId: string;
  isNewThread: boolean;
  /** null in incognito, where only the browser has the title. */
  threadTitle: string | null;
  userMessageId: string | null;
  /** true = this request's user-message row landed before the run starts
   *  (see createUserMessageWithAttachments userMessageLanded). */
  userMessageAuthor?: { authorId: string | null; authorName: string | null };
  userMessageLanded: boolean;
  aiMessageId: string;
  aiMessageCreatedAt: Date;
  userMessageCreatedAt: Date;
  messages: ModelMessage[];
  systemPrompt: string;
  trailingSystemMessage: string;
  toolConfirmationResults: Array<{
    messageId: string;
    sequenceId: string;
    toolCall: ToolCall;
  }>;
  /** Voice mode settings for TTS streaming - carries the resolved selection, not a bare ID */
  voiceMode?: {
    enabled: boolean;
    language?: string;
    voiceModelSelection: VoiceModelSelection;
  } | null;
  /** Voice transcription metadata (when audioInput was provided) */
  voiceTranscription?: {
    /** Whether audio was transcribed */
    wasTranscribed: boolean;
    /** Confidence score from STT */
    confidence: number | null;
    /** Audio duration in seconds */
    durationSeconds: number | null;
    /** Credit cost for STT transcription */
    creditCost?: number | null;
  } | null;
  /** User message metadata (including attachments) to include in MESSAGE_CREATED event */
  userMessageMetadata?: {
    memoryDisabled?: boolean;
    attachments?: Array<{
      id: string;
      url: string;
      filename: string;
      mimeType: string;
      size: number;
      data?: string; // base64 for incognito
    }>;
  };
  /** File upload promise (server threads only) - resolves when files finish uploading */
  fileUploadPromise?: Promise<{
    success: boolean;
    userMessageId: string;
    attachments?: Array<{
      id: string;
      url: string;
      filename: string;
      mimeType: string;
      size: number;
    }>;
  }>;
  /** Model configuration */
  modelConfig: ChatModelOption;
  shownPrice?: ChatModelOption;
  /** AI SDK tools configuration */
  tools: Record<string, CoreTool> | undefined;
  /** Tools metadata for confirmation checks */
  toolsConfig: Map<
    string,
    { requiresConfirmation?: boolean; credits: number; label: string }
  >;
  /** Set of tool names the model is allowed to execute (permission layer). null = all allowed. */
  activeToolNames: Set<string> | null;
  /** Effective compact trigger token threshold (cascade: favorite → skill → global) */
  effectiveCompactTrigger: number;
  /** Provider for AI streaming */
  provider: ReturnType<typeof ProviderFactoryClass.getProviderForModel>;
  /** Native agent turns: the usage meter shared by provider and loop. */
  nativeMeter: NativeRunMeter | null;
  /** Abort controller for stream timeout and cancellation */
  streamAbortController: AbortController;
  /** Tear down the stream-control pub/sub subscription — called on cleanup. */
  cancelStreamControlSub: () => void;
  /** Rich context for tool executions - rootFolderId, threadId, aiMessageId, etc. */
  toolExecutionContext: ToolExecutionContext;
  /**
   * When true, all tool confirmations were wakeUp-pending (goroutines still running).
   * The AI turn should be skipped - resume-stream will handle revival for each task.
   */
  skipAiTurn?: boolean;
  /** Resolved bridge models for STT, TTS, vision, and translation */
  bridgeContext: BridgeContext;
  /** Params used to build the system prompt - stored for compacting refresh */
  systemPromptParams: SystemPromptParams;
  // resolvedFavoriteConfig lives inside toolExecutionContext.resolvedFavoriteConfig
  // - no top-level duplicate needed.
}

/**
 * Normalize legacy selections even for callers that bypass the HTTP schema.
 * If a supplied skill is unavailable, log the failed lookup before falling
 * back so subsequent messages store a resolvable skill.
 */
async function withResolvableSkill(
  data: AiStreamPostRequestOutput,
  user: JwtPayloadType,
  logger: EndpointLogger,
  locale: CountryLanguage,
  request: NextRequest | undefined,
  subAgentDepth: number,
): Promise<AiStreamPostRequestOutput> {
  const skill = normalizeSelectedSkill(data.skill);
  if (skill === NO_SKILL_ID) {
    return skill === data.skill ? data : { ...data, skill };
  }
  const { SkillsRepository } = await import("../../../skills/repository");
  if (skill === LEGACY_NO_SKILL_SLUG) {
    const selection = await SkillsRepository.getSkillById(
      { id: skill },
      user,
      logger,
      locale,
      "chat-selected-skill",
      request,
    );
    return selection.success && selection.data.internalId === null
      ? { ...data, skill: NO_SKILL_ID }
      : data;
  }
  // A failed lookup keeps the id as sent (the skill fragment logs it then).
  const resolvable = await SkillsRepository.filterResolvableSkillIds(
    [skill],
    user,
  ).catch((): Set<string> => new Set([skill]));
  if (resolvable.has(skill)) {
    return data;
  }
  const caller = request ? describeHttpCaller(request) : null;
  const reportedPageBuildId = caller?.reportedPageBuildId ?? null;
  // Keep the caller hints because a page build ID alone cannot attribute a stale selection.
  logger[reportedPageBuildId === null ? "info" : "warn"](
    reportedPageBuildId === null
      ? OperationalOutcome.AI_STREAM_UNKNOWN_SKILL_DEFAULTED
      : "[Setup] Unknown skill id - running with the default skill",
    {
      skillId: data.skill.slice(0, 120),
      isPublic: user.isPublic,
      threadId: data.threadId ?? null,
      refusalDetail: {
        fallbackSkillId: NO_SKILL_ID,
        reportedPageBuildId,
        matchesNoSkillPlaceholder: false,
        // A page's own send has depth 0; deeper, a model named the id.
        subAgentDepth,
        rootFolderId: data.rootFolderId,
        operation: data.operation,
        caller: caller
          ? {
              userAgentFamily: caller.userAgentFamily,
              requestContext: caller.requestContext,
            }
          : null,
      },
    },
  );
  return { ...data, skill: NO_SKILL_ID };
}

export interface AiStreamSetupParams {
  projectFolder?: ToolExecutionContext["projectFolder"];
  data: AiStreamPostRequestOutput;
  locale: CountryLanguage;
  logger: EndpointLogger;
  user: JwtPayloadType;
  userId: string | undefined;
  leadId: string;
  ipAddress: string | undefined;
  aiStreamT: AiStreamT;
  request: NextRequest | undefined;
  extraInstructions: string | undefined;
  systemPromptOverride?: string;
  excludeMemories: boolean | undefined;
  memoryDisabled?: boolean;
  /** Memory budget of the turn that delegated this run. */
  memoryLimit?: number | null;
  headless: boolean | undefined;
  allowGuestBackgroundCreation: boolean;
  /** The streaming claim taken before setup (turn lease, drain revival). */
  claimedRunId?: string;
  /** The run that claim replaced. */
  replacedRunId?: string;
  threadTitle?: string | undefined;
  subAgentDepth: number;
  /** Whether this is a revival stream (resume-stream after wakeUp task completed). */
  isRevival: boolean | undefined;
  /** ws-provider RECEIVER loop (relay/inference-provider) — confirmation gates apply despite headless. */
  relayReceiver?: boolean;
  inboundRemoteLoad?: boolean;
  /** FOREIGN copy: the owning instance (relay executor landing). Stamped on the thread at creation. */
  originInstanceId?: string;
  /** Transient plumbing thread (tool executions): excluded from thread sync. */
  syncEligible?: boolean;
  /** Model-pipe relay receiver: suppress this instance's own identity in the system prompt. */
  suppressSelfIdentity?: boolean;
  /** Relay receiver: caller instance that owns this thread — rename round-trips to it. */
  relayCallerInstanceId?: string;
  /** Override the favoriteId stored in toolExecutionContext (used by headless runs with explicit favoriteId) */
  favoriteIdOverride: string | undefined;
  /** Override resolved media gen model selections - used by integration tests to force a specific model */
  mediaModelOverrides?: {
    musicGenModelSelection?: MusicGenModelSelection;
    videoGenModelSelection?: VideoGenModelSelection;
    imageGenModelSelection?: ImageGenModelSelection;
  };
  /** Override tools entirely - used by API provider for client-provided tools only */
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
   * Parent stream's abort signal. When set, this sub-stream aborts when the parent does.
   * Used for headless sub-streams (ai-run) so parent cancellation propagates.
   */
  parentAbortSignal?: AbortSignal;
  /** Spawning thread when this is a sub-stream/sub-agent child (persisted on the row). */
  parentThreadId?: string;
  /** TEST-ONLY E2E fixture scope of the originating request (see CreateAiStreamParams). */
  fixtureScopeId?: string;
  /** Scheduled task running this stream: keys the spend ledger + budget guard. */
  cronTaskId?: string;
  enclosingCall?: EnclosingCall;
  conciseThinking?: boolean;
  resolvedRelayContext?: ResolvedRelayContext;
  onCreditRefusal: (evidence: SetupCreditRefusal) => void;
  /** Carries the claim a thread created here was inserted with. */
  onThreadEnsured?: (claim?: ThreadRunClaim) => void;
  onAccepted?: (turn: AcceptedTurn) => void;
  /**
   * An incognito turn that starts with a decided call. The call can run for
   * minutes before any answer, so the turn shows itself and can be stopped
   * from the decision on, like in a stored chat.
   */
  incognitoConfirmation?: {
    emit: MessagesWsEmit;
    /** Settles the stored reply of a turn that ends without an answer. */
    finish: (state: ThreadStreamingState) => Promise<void>;
  };
  /** The message was stored long before this run: a refusal leaves it there. */
  isQueuedStart?: boolean;
  timing: TurnTiming;
}

export interface SetupStreamRun {
  threadId: string;
  runId: string;
  release: () => void;
}

type StreamSetupOutcome =
  | StreamSetupResult
  | { confirmationOnly: true; threadId: string; aiMessageId: string };

export async function setupAiStream(
  params: AiStreamSetupParams,
): Promise<ResponseType<StreamSetupOutcome>> {
  let unusedReservation: string | undefined;
  let setupRun: SetupStreamRun | undefined;
  let setupSucceeded = false;
  let released = false;
  let settled: Promise<void> | undefined;
  const releaseRun = (run: SetupStreamRun): void => {
    if (!released) {
      released = true;
      run.release();
    }
  };
  // Clears the claim this setup owns, once: either when setup returns without
  // handing the run to the model loop, or at the abort of a run that can no
  // longer reach the model (settleAbortedRun below).
  const settleRun = (run: SetupStreamRun): Promise<void> => {
    settled ??= (async (): Promise<void> => {
      releaseRun(run);
      const state = await clearStreamingState(
        run.threadId,
        params.logger,
        params.user,
        run.runId,
      );
      if (!state.superseded) {
        if (params.claimedRunId) {
          await clearSettledBackgroundHeartbeat(run.threadId);
        }
        await params.incognitoConfirmation?.finish(state.state);
        await emitStreamFinished({
          threadId: run.threadId,
          state: state.state,
          updatedAt: state.updatedAt,
          rootFolderId: params.data.rootFolderId,
          logger: params.logger,
          user: params.user,
          resolvedRelayContext: params.resolvedRelayContext,
        });
      }
    })();
    return settled;
  };
  try {
    const result = await prepareAiStream(
      params,
      (id) => {
        unusedReservation = id;
      },
      (run) => {
        setupRun = run;
      },
      () => {
        // A claim taken before setup is released by its lease.
        if (setupRun && !params.claimedRunId) {
          void settleRun(setupRun).catch((error: Error) => {
            params.logger.error("[Setup] Settling an aborted run failed", {
              threadId: setupRun?.threadId,
              runId: setupRun?.runId,
              error: parseError(error).message,
            });
          });
        }
      },
    );
    if (
      result.success &&
      !("confirmationOnly" in result.data) &&
      !result.data.skipAiTurn
    ) {
      // A model call will run. Its usage settlement owns this reservation.
      unusedReservation = undefined;
      setupRun = undefined;
    }
    setupSucceeded = result.success;
    return result;
  } finally {
    if (setupRun) {
      releaseRun(setupRun);
    }
    if (setupRun && (!params.claimedRunId || setupSucceeded)) {
      await settleRun(setupRun);
    }
    if (unusedReservation) {
      await PublicCapRepository.releaseUnusedReservation(
        unusedReservation,
        params.logger,
      );
    }
  }
}

async function prepareAiStream(
  params: AiStreamSetupParams,
  onFreeTierReservation: (id: string | undefined) => void,
  onSetupRun: (run: SetupStreamRun) => void,
  /** The run was aborted at a point from which it can no longer reach the model. */
  settleAbortedRun: () => void,
): Promise<ResponseType<StreamSetupOutcome>> {
  const {
    data: requestData,
    timing,
    locale,
    logger,
    user,
    userId,
    leadId,
    ipAddress,
    aiStreamT,
    mediaModelOverrides,
    resolvedRelayContext,
  } = params;
  const endSkillAndPreferences = timing.phase("skillAndPreferences");
  const data = await withResolvableSkill(
    requestData,
    user,
    logger,
    locale,
    params.request,
    params.subAgentDepth,
  );
  const isIncognito = data.rootFolderId === DefaultFolderId.INCOGNITO;
  const isInteractive =
    !params.headless && !params.isRevival && params.subAgentDepth === 0;

  const badRequest = refuseBadRequest(params, data, isIncognito);
  if (badRequest) {
    return badRequest;
  }
  const hasToolConfirmations = !!data.toolConfirmations?.length;
  const availability = await getEnvAvailability();

  // The fixture chain is keyed by threadId (dedicated `fixtures` table, written
  // by the harness on every instance). Early phases (tool confirmations, STT
  // transcription) run before the rich stream context is built, so they bind
  // their external calls to this thread-anchored context; the rich context
  // built below carries the same threadId.
  // A browser E2E run's explicit scope (fixtureScopeId) wins over the thread.
  const threadFixtureContext: ToolExecutionContext = {
    ...makeHeadlessContext(undefined, data.threadId, data.timezone),
    // The saved message says whether a person or a run wrote it.
    headless: params.headless,
    fixtureScopeId: params.fixtureScopeId,
    projectFolder: params.projectFolder,
    // The prompt names only tools this run may call, its own list included.
    availableToolsOverride: params.availableToolsOverride ?? null,
    pinnedToolsOverride: params.pinnedToolsOverride ?? null,
  };

  logger.debug("[Setup] Setting up AI stream", {
    operation: data.operation,
    model: data.model,
    rootFolderId: data.rootFolderId,
    isIncognito,
    userId,
    leadId,
    hasToolConfirmations:
      !!data.toolConfirmations && data.toolConfirmations.length > 0,
    toolConfirmationCount: data.toolConfirmations?.length ?? 0,
  });

  // Create abort controller early so signal is available for confirmations and toolExecutionContext
  const streamAbortController = AbortControllerSetup.setupAbortController(
    params.parentAbortSignal,
  );
  const streamRunId = params.claimedRunId ?? crypto.randomUUID();
  const aiMessageId = crypto.randomUUID();
  const claim = new ThreadClaim({
    params,
    data,
    isIncognito,
    runId: streamRunId,
    controller: streamAbortController,
    onSetupRun,
  });

  // ── Load favorite ONCE for all downstream resolution. It does not depend on
  // the claim, so both are read together.
  const turnSlot = resolveTurnSlot({
    user,
    favoriteIdOverride: params.favoriteIdOverride,
    clientFavorite: data.favoriteConfig,
    threadId: data.threadId,
    isIncognito,
    hasHistory: (data.messageHistory?.length ?? 0) > 0,
    interactive: isInteractive,
    skill: data.skill,
    model: data.model,
    logger,
  });
  turnSlot.catch(() => undefined);
  // The account's saved Studio models are only looked up when the favorite
  // leaves a modality open (their rank: inheritedMediaModel).
  const savedStudioModels = turnSlot.then((favorite) =>
    userId &&
    (!favorite?.imageGenModelSelection || !favorite.videoGenModelSelection)
      ? StudioDefaultsRepository.load(userId, logger)
      : undefined,
  );
  savedStudioModels.catch(() => undefined);

  if (params.claimedRunId) {
    // Admission has already written the owner token. Never write another token
    // here, even if a newer run or a reaper won before setup was reached. A
    // stopped run goes on and ends like any stopped one, with its message kept.
    const [ownsMain] = await db
      .select({
        rootFolderId: chatThreads.rootFolderId,
        folderId: chatThreads.folderId,
      })
      .from(chatThreads)
      .where(
        and(
          eq(chatThreads.id, data.threadId),
          eq(chatThreads.streamingRunId, params.claimedRunId),
        ),
      );
    if (!ownsMain || streamAbortController.signal.aborted) {
      return withRouteFailureSource(
        fail({
          message: aiStreamT("outOfCredits.inFlight.title"),
          errorType: ErrorResponseTypes.CONFLICT,
          expected: true,
        }),
        "handler-result",
        streamAbortController.signal.aborted
          ? "chat-setup-aborted"
          : "chat-setup-claim-lost",
      );
    }
    await claim.activate(data.threadId, false, ownsMain);
  }

  const resolvedFavoriteConfig = await turnSlot;
  const startedInPublic =
    // A chat in another folder answers to its parent only while that one waits.
    (data.rootFolderId === DefaultFolderId.BACKGROUND ||
      params.parentThreadId !== undefined) &&
    (await wasStartedInPublic([data.threadId, params.parentThreadId]));
  const memoryDisabled =
    startedInPublic ||
    params.memoryDisabled === true ||
    resolvedFavoriteConfig?.memoryEnabled === false;
  threadFixtureContext.memoryDisabled = memoryDisabled;
  threadFixtureContext.startedInPublic = startedInPublic;

  // ONE skill/favorite context resolution (skills domain) for the three
  // cascade resolutions below (compact trigger, tool config, bridge models).
  // The favorite was already loaded ONCE above and is passed through so it is
  // never re-queried; custom skills cost exactly ONE customSkills query.
  const skillFavoriteContext = await resolveSkillFavoriteContext({
    favoriteId: params.favoriteIdOverride ?? null,
    skillId: data.skill,
    userId,
    favorite: resolvedFavoriteConfig,
  });
  const customSkillConfig = skillFavoriteContext.customSkill;

  // Resolve bridge models via cascade: favorite → own skill → saved Studio default → other skill → system default.
  // Skill comes from the shared skills-domain resolver (variant-aware, resolved
  // once above); FavoriteConfig is structurally compatible with BridgeFavorite.
  const studioModels = await savedStudioModels;
  const bridgeContext: BridgeContext = {
    skill: skillFavoriteContext.skill,
    favorite: resolvedFavoriteConfig ?? null,
    studioImageModel: studioModels?.image.model,
    studioVideoModel: studioModels?.video.model,
  };

  const mediaModels = resolveBridgeModelSelections({
    bridgeContext,
    mediaModelOverrides,
    user,
    availability,
    logger,
  });
  const {
    resolvedTtsSelection,
    effectiveImageGenSelection,
    effectiveMusicGenSelection,
    effectiveVideoGenSelection,
    mediaModelSources,
  } = mediaModels;

  const resolvedSttSelection =
    ModalityResolver.resolveSttSelection(bridgeContext);
  const resolvedMediaSelections = {
    imageGenModelSelection: effectiveImageGenSelection,
    musicGenModelSelection: effectiveMusicGenSelection,
    videoGenModelSelection: effectiveVideoGenSelection,
    voiceModelSelection: resolvedTtsSelection,
    sttModelSelection: resolvedSttSelection,
  };

  const pickedMediaModels = {
    image: personalMediaModel(
      effectiveImageGenSelection,
      mediaModelSources?.image,
    ),
    music: personalMediaModel(
      effectiveMusicGenSelection,
      mediaModelSources?.music,
    ),
    video: personalMediaModel(
      effectiveVideoGenSelection,
      mediaModelSources?.video,
    ),
  };

  // Handle tool confirmations if present - execute tools and update messages.
  endSkillAndPreferences();
  // An aborted confirmation run never reaches the model: it ends as
  // confirmationOnly (or a failure) below. But a confirmed tool may run on
  // well past the abort (media generation finishes and persists what it
  // paid for), so waiting for setup to return kept the thread ABORTING with
  // a stuck stop button until the cancel's orphan reap (prod 2026-12-14).
  // Settle the claim at the abort itself.
  const settlesOnAbort = Boolean(
    data.threadId && data.toolConfirmations?.length,
  );
  if (settlesOnAbort) {
    streamAbortController.signal.addEventListener("abort", settleAbortedRun, {
      once: true,
    });
  }
  const confirmationsResult = await runConfirmationsPhase({
    data,
    isIncognito,
    locale,
    logger,
    user,
    aiStreamT,
    abortSignal: streamAbortController.signal,
    favoriteIdOverride: params.favoriteIdOverride,
    headless: params.headless,
    subAgentDepth: params.subAgentDepth,
    isRevival: params.isRevival,
    // Thread anchor not loaded yet at this phase — the thread id is the
    // only explicit carrier here.
    toolExecutionContext: { ...threadFixtureContext, resolvedMediaSelections },
    resolvedRelayContext,
    incognitoEmit: params.incognitoConfirmation?.emit,
    onConfirmationClaimed: async (threadId) => {
      await claim.activate(threadId, false);
      params.onAccepted?.({ threadId, messageId: aiMessageId });
      // Aborted before the claim existed (the listener had nothing to clear).
      if (settlesOnAbort && streamAbortController.signal.aborted) {
        settleAbortedRun();
      }
    },
  });
  streamAbortController.signal.removeEventListener("abort", settleAbortedRun);
  if (!confirmationsResult.success) {
    return confirmationsResult;
  }
  const { toolConfirmationResults, confirmationSetWaitingForRemote } =
    confirmationsResult.data;

  if (
    data.threadId &&
    data.toolConfirmations?.length &&
    (toolConfirmationResults.length === 0 ||
      streamAbortController.signal.aborted)
  ) {
    return {
      success: true,
      data: { confirmationOnly: true, threadId: data.threadId, aiMessageId },
    };
  }

  const endModelAndCredits = timing.phase("modelAndCredits");
  const modelCreditResult = await runModelCreditPhase({
    data,
    user,
    userId,
    leadId,
    ipAddress,
    isIncognito,
    relayReceiver: params.relayReceiver === true,
    inboundRemoteLoad: params.inboundRemoteLoad,
    locale,
    logger,
    aiStreamT,
    availability,
    onCreditRefusal: params.onCreditRefusal,
    reportStage: (stage, elapsedMs) =>
      timing.recordModelCreditStage(stage, elapsedMs),
    toolExecutionContext: threadFixtureContext,
  });
  endModelAndCredits();
  if (!modelCreditResult.success) {
    return modelCreditResult;
  }
  const {
    modelConfig,
    shownPrice,
    midStreamFailoverRoute,
    effectiveLeadId,
    modelCost,
    balance: creditBalance,
    walletBalance,
    dailyLimit,
  } = modelCreditResult.data;
  onFreeTierReservation(modelCreditResult.data.freeTierReservationId);

  const opened = await openThread({
    params,
    data,
    isIncognito,
    isInteractive,
    streamRunId,
    favorite: resolvedFavoriteConfig,
    sttModelSelection: resolvedSttSelection,
    toolExecutionContext: threadFixtureContext,
  });
  if (!opened.success) {
    return opened;
  }
  const {
    thread,
    effectiveThreadId,
    effectiveContent,
    effectiveRole,
    voiceTranscription,
    userMessageId,
    effectiveParentMessageId,
    userMessageCreatedAt,
    userMessage,
    userMessageMetadata,
  } = opened.data;

  // Resolve effective compact trigger: favorite → skill → global default
  // Always capped at min(configured, floor(contextWindow * COMPACT_TRIGGER_PERCENTAGE))
  const effectiveCompactTrigger = canFundCompaction(
    modelConfig,
    modelCost,
    creditBalance,
  )
    ? resolveEffectiveCompactTrigger({
        modelConfig,
        favorite: resolvedFavoriteConfig,
        customSkill: customSkillConfig,
        skill: data.skill,
      })
    : Number.MAX_SAFE_INTEGER;

  logger.debug("[Setup] Effective compact trigger resolved", {
    effectiveCompactTrigger,
    skill: data.skill,
    userId,
  });

  // Resolve the tool cascade via THE central resolver (favorite → skill →
  // NO_SKILL/role defaults). Reuses skillFavoriteContext so nothing is
  // re-queried. Folder denies are already folded in by the resolver.
  const endSystemPrompt = timing.phase("systemPrompt");
  const agentContextStartedAt = performance.now();
  const resolvedToolConfig = await resolveAgentContext({
    skillId: data.skill,
    favoriteConfig: resolvedFavoriteConfig,
    memoryDisabled,
    startedInPublic,
    skillFavoriteContext,
    user,
    rootFolderId: data.rootFolderId,
    logger,
    availableToolsOverride: params.availableToolsOverride,
    pinnedToolsOverride: params.pinnedToolsOverride,
  });
  timing.recordSystemPromptStage(
    "agent-context",
    performance.now() - agentContextStartedAt,
  );
  const memoryLimit =
    resolvedToolConfig.memoryLimit ?? params.memoryLimit ?? null;
  threadFixtureContext.memoryLimit = memoryLimit;

  const prompt = await buildTurnPrompt({
    params,
    data,
    isIncognito,
    streamRunId,
    opened: opened.data,
    modelConfig,
    mediaModels,
    resolvedToolConfig,
    conversationLength: effectiveCompactTrigger,
    toolExecutionContext: threadFixtureContext,
  });
  endSystemPrompt();
  if (!prompt.success) {
    return prompt;
  }
  const {
    systemPromptParams,
    systemPrompt: builtSystemPrompt,
    trailingSystemMessage,
    bindProjectRefresh,
  } = prompt.data;

  logger.debug("System prompt built", {
    systemPromptLength: builtSystemPrompt.length,
    hasSkill: !!data.skill,
  });

  // A cancel of the call's task must find this chat, from any process.
  if (params.enclosingCall) {
    params.enclosingCall.threadId = thread.threadId;
    if (params.enclosingCall.taskId) {
      const { TaskGuard } = await import("next-vibe/tasks/watchdog/guard");
      await TaskGuard.nameThread(
        params.enclosingCall.taskId,
        thread.threadId,
        logger,
      );
    }
  }

  // Generate AI message ID and timestamp BEFORE building context
  // CRITICAL: Use same timestamp for metadata AND database to ensure cache stability
  const aiMessageCreatedAt = new Date();

  const toolExecutionContext = buildToolContext({
    params,
    data,
    isIncognito,
    streamRunId,
    threadId: thread.threadId,
    aiMessageId,
    abortSignal: streamAbortController.signal,
    confirmationSetWaitingForRemote,
    resolvedToolConfig,
    memoryDisabled,
    startedInPublic,
    memoryLimit,
    favorite: resolvedFavoriteConfig,
    resolvedMediaSelections,
    pickedMediaModels,
  });

  bindOwnerUsageRun({
    context: toolExecutionContext,
    user,
    model: modelConfig,
    load:
      params.relayReceiver || params.inboundRemoteLoad
        ? "inbound-remote"
        : "local",
  });

  logger.debug("Generated AI message ID", {
    messageId: aiMessageId,
    createdAt: aiMessageCreatedAt.toISOString(),
    operation: data.operation,
    isIncognito,
  });

  // For tool confirmations: use the confirmed tool message ID as parentMessageId
  // so fetchMessageHistory walks up from the confirmed result (includes it in context).
  // Without this, fetchMessageHistory starts from the assistant message and misses
  // the confirmed tool result (which is a child of the assistant, not an ancestor).
  const effectiveContextParentMessageId =
    hasToolConfirmations && toolConfirmationResults.length > 0
      ? (toolConfirmationResults[toolConfirmationResults.length - 1]
          ?.messageId ?? data.parentMessageId)
      : data.parentMessageId;

  nameChatMedia({
    params,
    modelConfig,
    mediaModels,
    pickedMediaModels,
    resolvedToolConfig,
    walletBalance,
    toolExecutionContext,
  });
  const endHistory = timing.phase("history");
  const messages = await buildMessageContext({
    operation: data.operation,
    threadId: effectiveThreadId,
    parentMessageId: effectiveContextParentMessageId,
    locale,
    content: effectiveContent,
    role: effectiveRole,
    userId,
    isIncognito,
    rootFolderId: data.rootFolderId,
    messageHistory: data.messageHistory,
    logger,
    timezone: data.timezone,
    upcomingResponseContext: { model: data.model, skill: data.skill },
    userMessageMetadata,
    hasToolConfirmations,
    toolConfirmationResults,
    userMessageId,
    upcomingAssistantMessageId: aiMessageId,
    upcomingAssistantMessageCreatedAt: aiMessageCreatedAt,
    modelConfig,
    trailingSystemMessage,
    toolExecutionContext: toolExecutionContext,
    reportHistoryPreparation: (preparation) =>
      timing.recordHistoryPreparation(preparation),
  });

  endHistory();
  const endToolCatalog = timing.phase("toolCatalog");
  const {
    tools,
    toolsConfig,
    activeToolNames,
    systemPrompt: updatedSystemPrompt,
  } = await chooseTools({
    params,
    data,
    modelConfig,
    mediaModels,
    resolvedToolConfig,
    systemPrompt: builtSystemPrompt,
    trailingSystemMessage,
    toolConfirmationResults,
    toolExecutionContext,
  });

  systemPromptParams.projectPromptRefresh = bindProjectRefresh?.(
    updatedSystemPrompt.slice(builtSystemPrompt.length),
  );

  endToolCatalog();
  const unpaid = await refuseUnpaidPrompt({
    params,
    data,
    isIncognito,
    modelConfig,
    modelCost,
    creditBalance,
    walletBalance,
    dailyLimit,
    hasFreeTierReservation:
      modelCreditResult.data.freeTierReservationId !== undefined,
    messages,
    systemPrompt: updatedSystemPrompt,
    tools,
    effectiveCompactTrigger,
    thread: thread,
    userMessageId: userMessage.userMessageId,
  });
  if (unpaid) {
    return unpaid;
  }

  // A native turn is one SDK request with many hidden model requests: the
  // meter measures them (billing) and the loop's turn-wide grant bounds them.
  const nativeMeter = createNativeRunMeter(modelConfig);
  const provider = ProviderFactoryClass.getProviderForModel(
    modelConfig,
    logger,
    toolExecutionContext,
    undefined,
    "chat-stream",
    timing,
    midStreamFailoverRoute,
    nativeMeter,
  );

  logger.debug("[AI Stream] Starting stream", {
    model: data.model,
    hasTools: !!tools,
    toolCount: tools ? Object.keys(tools).length : 0,
    hasFavoriteConfig: !!data.favoriteConfig,
    favoriteId: data.favoriteConfig?.id ?? null,
    supportsTools: modelConfig?.supportsTools,
  });

  // streamAbortController was created early (before tool confirmations) so the signal
  // is already wired into toolExecutionContext.abortSignal above.

  // Wire escalateToTask into toolExecutionContext — extracted to escalation-handler.ts
  wireEscalateToTask({
    toolExecutionContext,
    user,
    locale,
    logger,
    model: data.model,
  });

  // When the user cancels the stream, propagate cancellation to any escalated task.
  // The abort signal fires when the control channel delivers a cancel.
  streamAbortController.signal.addEventListener(
    "abort",
    () => {
      const abortErr =
        streamAbortController.signal.reason instanceof Error
          ? streamAbortController.signal.reason
          : null;
      if (
        abortErr &&
        isStreamAbort(abortErr) &&
        abortErr.reason === AbortReason.USER_CANCELLED &&
        toolExecutionContext.onEscalatedTaskCancel
      ) {
        void toolExecutionContext.onEscalatedTaskCancel();
      }
    },
    { once: true },
  );

  await claim.activate(thread.threadId, thread.isNew);

  return {
    success: true,
    data: {
      userId,
      leadId,
      effectiveLeadId,
      isIncognito,
      modelCost,
      creditBalance,
      freeTierReservationId: modelCreditResult.data.freeTierReservationId,
      dailyLimit,
      effectiveThreadId,
      effectiveParentMessageId,
      effectiveContent,
      effectiveRole,
      threadId: thread.threadId,
      isNewThread: thread.isNew,
      threadTitle: thread.title,
      userMessageId,
      userMessageAuthor: userMessage.userMessageAuthor,
      userMessageLanded: userMessage.userMessageLanded ?? false,
      aiMessageId,
      aiMessageCreatedAt,
      userMessageCreatedAt,
      messages,
      systemPrompt: updatedSystemPrompt,
      trailingSystemMessage,
      toolConfirmationResults,
      skipAiTurn:
        ((data.toolConfirmations?.length ?? 0) > 0 &&
          toolConfirmationResults.length === 0) ||
        // If a confirmed execute-tool (queue WAIT) already created a remote task,
        // skip the AI turn entirely. The revival stream triggered by handleTaskCompletion
        // will fire the next AI turn. Without this, the SDK makes an initial API call
        // before stopWhen can fire (stopWhen only prevents SUBSEQUENT steps), creating
        // an AI message that then collides with the revival's AI message → branch violation.
        confirmationSetWaitingForRemote,
      voiceMode: data.voiceMode
        ? {
            enabled: data.voiceMode.enabled ?? false,
            language: data.voiceMode.language,
            voiceModelSelection: resolvedTtsSelection,
          }
        : null,
      voiceTranscription,
      userMessageMetadata,
      fileUploadPromise: userMessage.fileUploadPromise,
      modelConfig,
      shownPrice,
      tools,
      toolsConfig,
      activeToolNames,
      provider,
      nativeMeter,
      streamAbortController,
      cancelStreamControlSub: claim.release,
      effectiveCompactTrigger,
      toolExecutionContext,
      bridgeContext,
      systemPromptParams,
    },
  };
}
