/**
 * Relay CALLER — runRelayBranch: resolves the loop target from the thread's
 * loop column (folder-stamped at creation), forwards the turn to the target
 * instance, writes the caller-side rows, and returns the receiver's turn
 * summary verbatim (push-push: the mirror converges from pushed events).
 */
import "server-only";

import { type JSONSchema7 } from "ai";
import { and, asc, eq, isNull } from "drizzle-orm";
import {
  getPreferredName,
  getPreferredToolName,
} from "next-vibe/core/core-utils/path";
import { aiDescriptionOf } from "next-vibe/core/definition/ai-description";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { AcceptSignals } from "next-vibe/execute-tool/repository/accept-signals";
import { runEndpointRemote } from "next-vibe/execute-tool/repository/run-endpoint-remote";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { filterUserPermissionRoles } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { toolInputToJsonSchema } from "next-vibe/platforms/ai/tool-json-schema";
import { Platform } from "next-vibe/platforms/platforms";
import { remoteConnections } from "next-vibe/remote-connection/db";
import { z } from "zod";

import { scopedTranslation as unlockTranslation } from "@/api-keys/unlock/i18n";
import { getEndpoint } from "@/generated/endpoints/endpoint";

import {
  DefaultFolderId,
  type EnclosingCall,
  runningTaskId,
} from "../../../../core/execution-context";
import { getEnvAvailability } from "../../../availability/env-availability";
import { getDefaultToolIdsForUser } from "../../../chat/constants";
import {
  CHAT_MESSAGE_COLUMNS,
  chatMessages,
  chatThreads,
} from "../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";
import { openingTitle } from "../../../chat/threads/rename/opening-title";
import { ThreadsRepository } from "../../../chat/threads/repository";
import type { SyncedFolderRow } from "../../../chat/threads/sync-provider";
import { getMemoryBudget } from "../../../cortex/memory-budget";
import { stripThinkTags } from "../../../media/text-to-speech/content-processing";
import { ApiProvider } from "../../../models/models";
import { resolveAgentContext } from "../../../skills/resolve/resolve-context";
import {
  rememberThreadSlot,
  resolveTurnSlot,
} from "../../../skills/resolve/turn-slot";
import { isOwnerMetered } from "../../../usage-meter/policy";
import { recordOwnerRemoteUsage } from "../../../usage-meter/remote";
import { getChatModelForUser } from "../../models";
import {
  isConfined,
  type ProjectFolder,
} from "../../providers/native-agent/options/schema";
import type {
  AiStreamPostRequestOutput,
  AiStreamPostResponseOutput,
} from "../../stream/definition";
import type { AiStreamT } from "../../stream/i18n";
import {
  describeInferenceAccess,
  inferenceVerificationUrl,
} from "../../stream/inference-access";
import {
  buildSystemPrompt,
  usesPlainHeadlessPrompt,
} from "../../system-prompt/builder";
import { withUserWords } from "../compacting/user-words";
import { emitSetupError } from "../errors/errors";
import { createUserMessageWithAttachments } from "../intake/messages";
import {
  type AcceptedTurn,
  conversationTip,
  type TurnLease,
} from "../intake/turn-admission";
import { IncognitoTurnDeliveryCollector } from "../messages/incognito-delivery";
import { controlAbort } from "../run-state/constants";
import {
  bindOwnedRunController,
  registerOwnedRun,
} from "../run-state/run-heartbeat";
import { StreamControl } from "../run-state/stream-control";
import { resolveEffectiveCompactTrigger } from "../setup/compact-trigger";
import { stoppedBeforeListening } from "../setup/early-stop";
import type { HeadlessAiStreamResult } from "../setup/setup";
import { settleInferenceRelay } from "./billing";
import {
  RELAY_RECEIVER_NO_PROVIDER_KEY,
  RELAY_RECEIVER_QUEUED,
} from "./constants";

async function buildRelayToolSchemas(
  pinnedToolIds: ReadonlyArray<string>,
  user: JwtPayloadType,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<
  Array<{ name: string; description: string; parameters: JSONSchema7 }>
> {
  const permissionRoles = filterUserPermissionRoles(user.roles);
  // In the order of the pinned tools, not of loading: the list stands at the
  // start of the prompt, and a provider only reuses an identical start.
  const results = await Promise.all(
    pinnedToolIds.map(async (toolId) => {
      try {
        const endpoint = await getEndpoint(toolId);
        if (!endpoint) {
          return [];
        }

        const translation = endpoint.scopedTranslation.scopedT(locale);
        const description = translation.t(aiDescriptionOf(endpoint));
        const name = getPreferredToolName(endpoint);

        const { generateInputSchema } =
          await import("next-vibe/platforms/ai/tool-input-schema");
        const zodSchema = generateInputSchema(endpoint, permissionRoles);
        // Same provider-safe conversion as local tools (recursive refs inlined)
        const parameters: JSONSchema7 =
          zodSchema instanceof z.ZodObject
            ? toolInputToJsonSchema(zodSchema)
            : {};

        return [{ name, description, parameters }];
      } catch {
        logger.debug("[Relay] Failed to serialize tool schema — skipping", {
          toolId,
        });
        return [];
      }
    }),
  );

  return results.flat();
}

export interface RelayBranchParams {
  inboundRemoteLoad?: boolean;
  memoryDisabled?: boolean;
  memoryLimit?: number | null;
  /**
   * The thread as this request's access check just read it, null when there is
   * none yet. Left out when the thread can have been created since.
   */
  thread?: {
    loopInstanceId: string | null;
    originInstanceId: string | null;
  } | null;
  data: AiStreamPostRequestOutput;
  locale: CountryLanguage;
  logger: EndpointLogger;
  user: JwtPayloadType;
  userId: string | undefined;
  leadId: string;
  ipAddress: string | undefined;
  headless: boolean;
  cronTaskId?: string;
  enclosingCall?: EnclosingCall;
  parentAbortSignal?: AbortSignal;
  turnStepLimit: number;
  turnCreditLimit: number;
  maxToolCalls?: number;
  aiStreamT: AiStreamT;
  subAgentDepth: number;
  isRevival?: boolean;
  /** Receives the claim of a thread this instance owns during the relay. */
  lease: TurnLease;
  /**
   * The normal turn admission. An inference relay is a turn of our own thread
   * whose model runs elsewhere, so it takes the thread like a local turn does.
   * Returns the answer of a send that has to wait. `checked`: nothing can refuse
   * this turn any more, so it may end the answer that is being written.
   */
  admitTurn: (
    checked: boolean,
  ) => Promise<ResponseType<AiStreamPostResponseOutput> | null>;
  /**
   * Takes the thread for a turn that was admitted, whatever runs on it. Its
   * message is stored by now, so admitting it again would call it a duplicate.
   */
  takeThread: (options: {
    runId?: string;
    unlessRunning?: boolean;
  }) => Promise<void>;
  /** The other instance runs the turn: whoever waits for the start goes on. */
  onAccepted?: (turn: AcceptedTurn) => void;
  /** The folder the turn works in. Another instance could not keep to it. */
  projectFolder?: ProjectFolder;
  /** Saved slot the caller of a headless run names. */
  favoriteIdOverride?: string;
  extraInstructions?: string;
  availableToolsOverride?: Array<{
    toolId: string;
    requiresConfirmation: boolean;
  }> | null;
  pinnedToolsOverride?: Array<{
    toolId: string;
    requiresConfirmation: boolean;
  }> | null;
}

/**
 * Attempts to relay the stream to a remote instance.
 * Returns a ResponseType result if the stream was relayed, or null if no remote
 * target was found and the caller should proceed with local execution.
 */
export async function runRelayBranch(
  params: RelayBranchParams,
): Promise<
  | ResponseType<AiStreamPostResponseOutput>
  | ResponseType<HeadlessAiStreamResult>
  | null
> {
  const {
    data,
    locale,
    logger,
    user,
    userId,
    leadId,
    ipAddress,
    headless,
    cronTaskId,
    parentAbortSignal,
    turnStepLimit,
    turnCreditLimit,
    maxToolCalls,
    aiStreamT,
    subAgentDepth,
    isRevival,
    favoriteIdOverride,
    availableToolsOverride,
    pinnedToolsOverride,
  } = params;
  // The relay branch runs before the rich stream context exists. Bind the
  // relayed turn's prompt build to the thread by id — the fixtures table
  // (keyed by threadId) anchors record/replay for any external call.
  const { makeHeadlessContext } =
    await import("../../../../core/execution-context");
  const toolExecutionContext = makeHeadlessContext(
    parentAbortSignal,
    data.threadId,
    data.timezone,
  );

  if (!userId) {
    return null;
  }

  const hasToolConfirmations =
    Array.isArray(data.toolConfirmations) && data.toolConfirmations.length > 0;
  const { ExecuteToolRouting } =
    await import("next-vibe/remote-connection/routing");
  const streamDefinition = (await import("../../stream/definition")).default;

  // Loop location: the thread's persisted column > a ONE-TIME stamp from
  // placement when the thread is being created inside REMOTE/<instance>.
  // The stamp consults the connection's loopLocation setting ('caller' keeps
  // the column NULL → the loop stays here; tools still round-trip). After
  // creation the column rules — placement never routes again.
  let effectiveLoopInstanceId: string | null = null;
  let threadExists = false;
  let threadIsForeignCopy = false;
  if (data.threadId) {
    const threadRow =
      params.thread === undefined
        ? (
            await db
              .select({
                loopInstanceId: chatThreads.loopInstanceId,
                originInstanceId: chatThreads.originInstanceId,
              })
              .from(chatThreads)
              .where(eq(chatThreads.id, data.threadId))
              .limit(1)
          ).at(0)
        : params.thread;
    threadExists = Boolean(threadRow);
    threadIsForeignCopy = Boolean(threadRow?.originInstanceId);
    if (!effectiveLoopInstanceId) {
      // Existing thread: its column is authoritative (may be null = local).
      effectiveLoopInstanceId = threadRow?.loopInstanceId ?? null;
    }
  }
  // A FOREIGN copy (executor landing / sync mirror) NEVER relays: the loop
  // runs exactly here by definition. Without this, a wakeUp REVIVAL on the
  // executor once derived a loop target from its own mirror folder and
  // relayed itself BACK to the caller, corrupting both sides.
  if (threadIsForeignCopy) {
    return null;
  }
  // Creation-time Remote-tab sugar applies to BRAND-NEW threads only — an
  // existing thread's NULL column means "runs locally", never re-derive.
  if (
    effectiveLoopInstanceId === null &&
    !threadExists &&
    data.rootFolderId === DefaultFolderId.REMOTE &&
    data.subFolderId
  ) {
    const { ThreadsRepository: ThreadsRepoForDerive } =
      await import("../../../chat/threads/repository");
    // userId matters: the connection's loopLocation setting ('caller' pins the
    // loop here) is part of the derivation, not just the folder name.
    effectiveLoopInstanceId =
      await ThreadsRepoForDerive.deriveLoopInstanceFromFolder(
        data.subFolderId,
        userId,
      );
  }

  // Same per-user provider the local setup phase would pick: an admin's
  // Claude Code model stays local, a public user's goes to its public provider.
  const relayModelInfo = data.model
    ? getChatModelForUser(data.model, user, await getEnvAvailability())
    : undefined;

  let remoteTarget = await ExecuteToolRouting.resolveTarget({
    userId,
    loopInstanceId: effectiveLoopInstanceId ?? undefined,
    modelProvider: relayModelInfo?.apiProvider,
    locale,
    logger,
  });

  // True when the target came from the stream/thread's LOOP LOCATION (the
  // thread is a first-class relay: receiver persists a mirror copy). False
  // for the inference-provider fallback (receiver runs incognito).
  const viaLoopRouting = remoteTarget !== null;

  const isIncognito = data.rootFolderId === DefaultFolderId.INCOGNITO;
  const modelIsUnbottled =
    relayModelInfo?.apiProvider === ApiProvider.UNBOTTLED;

  // A native agent runs on the machine that has the CLI: never hand it to the
  // inference-provider fallback.
  const modelIsNative =
    relayModelInfo?.apiProvider === ApiProvider.NATIVE_AGENT ||
    relayModelInfo?.apiProvider === ApiProvider.CLAUDE_CODE;

  if (!remoteTarget && !modelIsNative && (modelIsUnbottled || !isIncognito)) {
    const inferenceTarget = await ExecuteToolRouting.resolveInferenceProvider({
      userId,
      modelProvider: relayModelInfo?.apiProvider,
      logger,
    });
    if (inferenceTarget) {
      remoteTarget = modelIsUnbottled
        ? { ...inferenceTarget, useRemoteContext: true }
        : inferenceTarget;
    }
  }

  if (!remoteTarget) {
    return null;
  }
  if (isConfined(params.projectFolder)) {
    return fail({
      message: aiStreamT("headless.errors.folderLeft", {
        folder: params.projectFolder.path,
      }),
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  }

  // Cost of THIS originator's markup, captured from validation and deducted after a
  // successful inference-provider relay (see below). null when there is no model.
  let originatorModelCost: number | null = null;
  const executionLoad = params.inboundRemoteLoad
    ? "inbound-remote"
    : "outbound-remote";
  const ownerOutbound = isOwnerMetered(user, executionLoad);
  if (relayModelInfo) {
    const { CreditValidatorHandler } =
      await import("../billing/credit-validator-handler");
    const relayCreditCheck = await CreditValidatorHandler.validateCredits({
      executionLoad,
      user,
      ipAddress,
      modelInfo: relayModelInfo,
      locale,
      logger,
      t: aiStreamT,
    });
    if (!relayCreditCheck.success) {
      return relayCreditCheck;
    }
    originatorModelCost = relayCreditCheck.data.modelCost;
  }

  const localThreadId = data.threadId ?? crypto.randomUUID();
  const taskGuard = cronTaskId
    ? (await import("next-vibe/tasks/watchdog/guard")).TaskGuard
    : undefined;
  if (taskGuard && cronTaskId) {
    const verdict = await taskGuard.beforeModelDispatch(
      {
        taskId: cronTaskId,
        threadId: localThreadId,
        accruedModelCredits: 0,
      },
      logger,
    );
    if (!verdict.ok) {
      return fail({
        message: aiStreamT("info.taskWatchdog"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
  }
  // The CONNECTION's thread mirroring policy governs whether the executor
  // persists a landing copy and whether thread events cross. Incognito is
  // always transient regardless of the connection setting.
  const [mirrorRow] = userId
    ? await db
        .select({
          threadMirrorMode: remoteConnections.threadMirrorMode,
          syncScope: remoteConnections.syncScope,
        })
        .from(remoteConnections)
        .where(
          and(
            eq(remoteConnections.userId, userId),
            eq(remoteConnections.instanceId, remoteTarget.instanceId),
          ),
        )
        .limit(1)
    : [];
  const threadMirrorMode: "both" | "off" = isIncognito
    ? "off"
    : (mirrorRow?.threadMirrorMode ?? "both");

  // REMOTE-FOLDER relay: the thread behaves AS IF used on the remote — the
  // EXECUTOR owns system prompt, tool catalog and identity (self-instance-id
  // reports the executor). The caller ships prompt+tools ONLY for
  // inference-provider mode (a pure model pipe acting with the CALLER's
  // identity and the caller's tool belt).
  const isRemoteFolderRelay = viaLoopRouting && threadMirrorMode === "both";
  const takesOwnThread = !isRemoteFolderRelay && threadMirrorMode === "both";
  if (takesOwnThread) {
    // A free thread is taken now. An answer that is being written goes on until
    // the other instance has accepted this turn: it can still refuse it. A
    // caller that waits for the whole result has nobody to go on for.
    const waiting = await params.admitTurn(headless);
    if (waiting) {
      return waiting;
    }
    if (params.lease.claim) {
      StreamControl.replace(params.lease.claim, user, logger);
    }
  }
  // A closed page never ends the turn, sent or not (owner rule, early-stop.ts).
  // The browser's POST ends once the other instance accepted.
  if (isRemoteFolderRelay && parentAbortSignal) {
    toolExecutionContext.abortSignal = parentAbortSignal;
  }
  if (toolExecutionContext.abortSignal.aborted) {
    return fail({
      message: aiStreamT("post.errors.serviceUnavailable.title"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  }
  // The same slot and the same tool list a local run of this turn would use.
  const interactive = !headless && !isRevival && subAgentDepth === 0;
  const slot = await resolveTurnSlot({
    user,
    favoriteIdOverride,
    clientFavorite: data.favoriteConfig,
    threadId: localThreadId,
    isIncognito,
    hasHistory: (data.messageHistory?.length ?? 0) > 0,
    interactive,
    skill: data.skill,
    model: data.model,
    logger,
  });
  const memoryDisabled =
    params.memoryDisabled === true || slot?.memoryEnabled === false;
  toolExecutionContext.memoryDisabled = memoryDisabled;
  const agentContext = await resolveAgentContext({
    memoryDisabled,
    favoriteConfig: slot,
    skillId: data.skill,
    user,
    rootFolderId: data.rootFolderId,
    logger,
    availableToolsOverride,
    pinnedToolsOverride,
  });
  const memoryLimit = agentContext.memoryLimit ?? params.memoryLimit ?? null;
  toolExecutionContext.memoryLimit = memoryLimit;
  const shipClientPromptAndTools = !isRemoteFolderRelay;
  const plainHeadless =
    headless && usesPlainHeadlessPrompt(relayModelInfo, data.skill);
  let relaySystemPrompt: string | undefined;
  let relayToolSchemas:
    | Array<{ name: string; description: string; parameters: JSONSchema7 }>
    | undefined;
  if (shipClientPromptAndTools) {
    const [promptResult, toolSchemas] = await Promise.all([
      buildSystemPrompt({
        toolExecutionContext,
        skillId: data.skill ?? null,
        user,
        logger,
        locale,
        rootFolderId: data.rootFolderId,
        subFolderId: data.subFolderId ?? null,
        callMode: data.voiceMode?.enabled ?? null,
        headless: headless ?? false,
        plainHeadless,
        extraInstructions: plainHeadless
          ? [params.extraInstructions, agentContext.promptAppend]
              .filter(Boolean)
              .join("\n\n")
          : undefined,
        subAgentDepth,
        threadId: localThreadId,
        sentToRelay: true,
        excludeMemories: memoryDisabled,
        memoryLimit: relayModelInfo
          ? getMemoryBudget({
              memoryLimit,
              conversationLength: resolveEffectiveCompactTrigger({
                modelConfig: relayModelInfo,
                favorite: agentContext,
                customSkill: null,
                skill: data.skill,
              }),
              model: relayModelInfo,
            }).usedTokens
          : null,
      }),
      plainHeadless
        ? []
        : buildRelayToolSchemas(
            ((): string[] => {
              // The PINNED tools are the catalog for the remote loop; the tools
              // themselves execute back on the caller, whose permission gate
              // (guards.ts) reads the same lists. Advertising a tool that gate
              // refuses sends the relayed model into 403 retry loops.
              const callable =
                agentContext.availableTools &&
                new Set(
                  agentContext.availableTools.map(({ toolId }) =>
                    getPreferredName(toolId),
                  ),
                );
              const pinned =
                agentContext.pinnedTools?.map(({ toolId }) => toolId) ??
                getDefaultToolIdsForUser(user);
              return pinned.filter((id) => {
                const name = getPreferredName(id);
                return (
                  !agentContext.deniedToolIds.has(name) &&
                  (callable === null || callable.has(name))
                );
              });
            })(),
            user,
            locale,
            logger,
          ),
    ]);
    relaySystemPrompt = promptResult.systemPrompt;
    relayToolSchemas =
      plainHeadless || toolSchemas.length > 0 ? toolSchemas : undefined;
  }

  const relayConfirmationOverrides:
    | Array<{ toolId: string; requiresConfirmation: boolean }>
    | undefined = (() => {
    const fromConfig = (
      agentContext.availableTools ??
      agentContext.pinnedTools ??
      []
    ).filter((t) => t.requiresConfirmation);

    return fromConfig.length > 0 ? fromConfig : undefined;
  })();

  const providerPersistsThread = threadMirrorMode === "both";
  const historyRows =
    data.threadId && !providerPersistsThread
      ? await db
          .select(CHAT_MESSAGE_COLUMNS)
          .from(chatMessages)
          .where(eq(chatMessages.threadId, data.threadId))
          .orderBy(asc(chatMessages.createdAt))
      : [];
  const relayMessageHistory = await withUserWords(historyRows, logger);
  const relayToolConfirmations = hasToolConfirmations
    ? (data.toolConfirmations ?? undefined)
    : undefined;
  // Attachments cross the wire as the base64 shape the stream schema already
  // accepts ("from remote relay POST bodies") — raw File objects would
  // JSON-serialize to {} and fail the peer's validation.
  const relayAttachments =
    data.attachments && data.attachments.length > 0
      ? await Promise.all(
          data.attachments.map(async (f) => ({
            filename: f.name,
            mimeType: f.type,
            data: Buffer.from(await f.arrayBuffer()).toString("base64"),
          })),
        )
      : undefined;

  const placement = await ThreadsRepository.validatePublicPlacement(
    data.rootFolderId,
    data.subFolderId,
    locale,
  );
  if (!placement.success) {
    const [existingThread] = await db
      .select({ id: chatThreads.id })
      .from(chatThreads)
      .where(eq(chatThreads.id, localThreadId))
      .limit(1);
    if (!existingThread) {
      return placement;
    }
  }

  const skipLocalWrites = threadMirrorMode === "off";
  const localUserMessageId = data.userMessageId ?? crypto.randomUUID();
  let insertedThread = false;
  // An existing chat can receive a turn without location fields. Never turn
  // that into an insert if the row is deleted after reading its history.
  if (!skipLocalWrites && placement.success) {
    // Titled like any new chat: its opening words, until the model renames it
    // via the rename-thread fragment.
    // NB: originInstanceId stays NULL on the CALLER — a non-null origin marks a
    // MIRROR (the relay guard above returns early for those). This IS the origin
    // (source) copy; the receiver stamps its own origin on the landing.
    const runId = crypto.randomUUID();
    const [inserted] = await db
      .insert(chatThreads)
      .values({
        id: localThreadId,
        userId: userId ?? null,
        leadId: userId ? null : leadId,
        title: openingTitle(data.content, locale),
        rootFolderId: data.rootFolderId,
        folderId: data.subFolderId ?? null,
        // The loop runs on the resolved instance — persist that on the thread
        // so follow-up turns route by COLUMN, never by placement.
        loopInstanceId: viaLoopRouting ? remoteTarget.instanceId : null,
        streamingState: ThreadStreamingState.STREAMING,
        streamingRunId: runId,
        streamingHeartbeatAt: new Date(),
        streamingHeartbeatRunId: runId,
      })
      .onConflictDoNothing()
      .returning({ id: chatThreads.id });
    insertedThread = inserted !== undefined;
    if (inserted) {
      registerOwnedRun(runId, localThreadId, logger);
      params.lease.claim = {
        threadId: localThreadId,
        runId,
        rootFolderId: data.rootFolderId,
        folderId: data.subFolderId ?? null,
        backgroundMain: false,
        restoreState: ThreadStreamingState.IDLE,
      };
    }
  }
  if (userId && slot && !skipLocalWrites && (interactive || insertedThread)) {
    await rememberThreadSlot({ threadId: localThreadId, userId, slot });
  }
  if (!skipLocalWrites) {
    if (viaLoopRouting) {
      // The thread may pre-exist (created by an earlier local turn) — stamp
      // the routing decision onto it as well.
      await db
        .update(chatThreads)
        .set({ loopInstanceId: remoteTarget.instanceId })
        .where(
          and(
            eq(chatThreads.id, localThreadId),
            isNull(chatThreads.loopInstanceId),
          ),
        )
        .catch((error: Error) => {
          logger.error("[Relay] Loop owner not recorded on the thread", {
            threadId: localThreadId,
            remoteInstanceId: remoteTarget.instanceId,
            message: parseError(error).message,
          });
        });
    }
    // STT turns (audioInput.file): the EXECUTOR transcribes and its user
    // message carries the transcription as content — the caller cannot know
    // it pre-relay. Skip the local write; the receiver's pushed user
    // message-created event lands the transcribed row here (same id).
    if (!data.audioInput?.file) {
      await createUserMessageWithAttachments({
        userMessageId: localUserMessageId,
        operation: data.operation,
        hasToolConfirmations,
        isIncognito: false,
        threadId: localThreadId,
        rootFolderId: data.rootFolderId,
        effectiveRole: ChatMessageRole.USER,
        effectiveContent: data.content,
        effectiveParentMessageId: data.parentMessageId ?? null,
        userId,
        user,
        attachments: data.attachments ?? undefined,
        attachmentAudioModes: data.attachmentAudioModes,
        storedAttachments: data.storedAttachments,
        logger,
        t: aiStreamT,
        toolExecutionContext,
      });
    }
  }

  // Build the execution context. Two relay shapes:
  //   - LOOP-ROUTED relay (loopInstanceId, mirror='both'): send mode='relay' —
  //     the receiver PERSISTS its copy at REMOTE/<originator>/<folderPath>
  //     (the caller's folder-name chain below its root; for a caller thread
  //     living under REMOTE/<instance> the instance segment is dropped).
  //   - UNBOTTLED / inference-provider: send mode='inference-provider' — the
  //     receiver runs incognito (no DB thread), events post back to the caller.
  const { RemoteConnectionRepository } =
    await import("next-vibe/remote-connection/repository");
  const selfInstanceId = userId
    ? await RemoteConnectionRepository.getLocalInstanceId(userId)
    : null;
  // Keep the regular folder event for older receivers. Carry the same rows
  // in the relay itself so placement does not depend on event arrival order.
  let folderChain: SyncedFolderRow[] | undefined;
  if (!user.isPublic && data.subFolderId) {
    const { pushFolderChainToPeer } =
      await import("../../../chat/threads/sync-provider");
    folderChain = await pushFolderChainToPeer(
      data.subFolderId,
      user.id,
      remoteTarget.instanceId,
      logger,
    ).catch((error: Error) => {
      logger.error("[Relay] Folder chain push to peer failed", {
        subFolderId: data.subFolderId,
        remoteInstanceId: remoteTarget.instanceId,
        message: parseError(error).message,
      });
      return undefined;
    });
  }
  // Identity is NEVER on the wire: the receiver resolves the caller from the
  // connection the request rode in on (token auth / bridge remoteUserId).
  const relayExecutionContext = isRemoteFolderRelay
    ? {
        mode: "relay" as const,
        memoryDisabled,
        memoryLimit,
        instanceId: selfInstanceId ?? "",
        threadMirrorMode,
        folderChain: mirrorRow?.syncScope?.threads ? folderChain : undefined,
        confirmationOverrides: relayConfirmationOverrides,
      }
    : {
        mode: "inference-provider" as const,
        memoryDisabled,
        instanceId: selfInstanceId ?? "",
        systemPrompt: relaySystemPrompt,
        tools: relayToolSchemas,
        confirmationOverrides: relayConfirmationOverrides,
      };

  // A stop, or a turn that replaces this one, ends the run on the other
  // instance too. The call keeps waiting for its result: what the run cost up
  // to there is settled below like any other answer.
  const stopPeer = new AbortController();
  const runId = params.lease.claim?.runId ?? crypto.randomUUID();
  bindOwnedRunController(runId, stopPeer);
  const control = StreamControl.subscribe(localThreadId, runId, user, logger);
  void control.signal.then(({ source }) => {
    stopPeer.abort(controlAbort(source));
    return undefined;
  });
  if (
    await stoppedBeforeListening({
      user,
      messageId: data.userMessageId,
      claim: params.lease.claim,
    })
  ) {
    // Stopped before anything left: the message stays, nothing is asked or
    // billed there, and the end of this request frees the thread.
    control.cancel();
    logger.info("[Cancel] Relayed turn was stopped before it was sent", {
      threadId: localThreadId,
      runId,
    });
    params.onAccepted?.({
      threadId: localThreadId,
      messageId: localUserMessageId,
    });
    return fail({
      message: aiStreamT("post.errors.serviceUnavailable.title"),
      errorType: ErrorResponseTypes.CONFLICT,
      expected: true,
    });
  }
  toolExecutionContext.peerStopSignal = stopPeer.signal;
  const acceptSignalId = headless ? undefined : crypto.randomUUID();
  const acceptance = acceptSignalId
    ? AcceptSignals.subscribe(acceptSignalId, user, logger)
    : undefined;
  const answer = runEndpointRemote({
    definition: streamDefinition.POST,
    instanceId: remoteTarget.instanceId,
    user,
    locale,
    logger,
    platform: Platform.NEXT_API,
    toolExecutionContext,
    input: {
      operation: data.operation,
      role: data.role,
      voiceMode: data.voiceMode,
      audioInput: data.audioInput,
      content: data.content,
      model: data.model,
      skill: data.skill,
      // inference-provider: the caller's favorite drives media-model
      // resolution. REMOTE-FOLDER relay: the executor resolves its OWN
      // skill/favorite — remote prompt, remote tools, remote identity.
      favoriteConfig: isRemoteFolderRelay ? null : slot,
      timezone: data.timezone,
      threadId: localThreadId,
      userMessageId: localUserMessageId,
      parentMessageId: data.parentMessageId ?? undefined,
      // The caller's REAL root rides the wire for transparency; the receiver
      // decides its own landing (REMOTE/<caller>/<folderPath>) regardless.
      rootFolderId: data.rootFolderId,
      // The caller's subfolder MUST ride the wire too — SAME-ID placement on the
      // receiver (receiver.ts) reads data.subFolderId to land the copy under
      // REMOTE/<originator>/<that folder>. Omitting it dropped the subfolder, so
      // a thread created under REMOTE/<instance>/private landed at REMOTE root.
      subFolderId: data.subFolderId ?? null,
      toolConfirmations: relayToolConfirmations,
      attachments: relayAttachments,
      attachmentAudioModes: data.attachmentAudioModes,
      messageHistory: relayMessageHistory,
      executionContext: {
        ...relayExecutionContext,
        acceptSignalId,
        turnStepLimit,
        turnCreditLimit,
        maxToolCalls,
      },
    },
  }).finally(() => {
    control.cancel();
    acceptance?.cancel();
  });
  const accepted = await Promise.race([
    ...(acceptance ? [acceptance.signal] : []),
    answer.then(() => null),
  ]);
  // A peer from before the signal answers with the finished turn only.
  if (
    takesOwnThread &&
    !params.lease.claim &&
    (accepted !== null || (await answer).success) &&
    !stopPeer.signal.aborted
  ) {
    await params.takeThread({ runId });
    if (params.lease.claim) {
      bindOwnedRunController(runId, stopPeer);
      StreamControl.replace(params.lease.claim, user, logger);
    }
  }
  const incognitoDelivery =
    accepted && isIncognito
      ? new IncognitoTurnDeliveryCollector(user, localThreadId)
      : null;
  if (accepted) {
    incognitoDelivery?.start(localUserMessageId);
    if (params.lease.claim) {
      const { emitStreamingState } =
        await import("../run-state/streaming-state");
      await emitStreamingState({
        threadId: localThreadId,
        state: ThreadStreamingState.STREAMING,
        logger,
        user,
      });
    }
    params.onAccepted?.({
      threadId: localThreadId,
      messageId: accepted.messageId,
      runId,
    });
  }
  const relayResult = await answer;
  // The peer's own events do not touch a thread a run here holds.
  const settleThread = async (): Promise<void> => {
    const { clearStreamingState } = await import("../run-state/stream");
    const settled = await clearStreamingState(
      localThreadId,
      logger,
      user,
      params.lease.claim?.runId,
    ).catch(() => undefined);
    if (params.lease.claim && settled && !settled.superseded) {
      const { emitStreamFinished } = await import("../revival/revival");
      await emitStreamFinished({
        threadId: localThreadId,
        state: settled.state,
        updatedAt: settled.updatedAt,
        rootFolderId: data.rootFolderId,
        logger,
        user,
      });
    }
  };

  if (!relayResult.success && accepted) {
    // An accepted turn answers with its summary, so its result got lost on the
    // way. The request is answered already: say it in the chat. A stopped turn
    // ended as asked.
    if (!stopPeer.signal.aborted) {
      logger.error("[Relay] Result of an accepted turn was lost", {
        threadId: localThreadId,
        instanceId: remoteTarget.instanceId,
        model: data.model,
        errorKey: relayResult.errorType.errorKey,
      });
      await emitSetupError({
        setupResult: relayResult,
        data: { ...data, threadId: localThreadId },
        user,
        logger,
        cronTaskId,
        acceptedTip:
          (skipLocalWrites
            ? null
            : await conversationTip(db, localThreadId, localUserMessageId)) ??
          localUserMessageId,
        observePublish: incognitoDelivery
          ? (event, envelope): void =>
              incognitoDelivery.observePublish(event, envelope)
          : undefined,
      });
    }
    await incognitoDelivery?.finish(ThreadStreamingState.IDLE);
    if (!skipLocalWrites) {
      await settleThread();
    }
    return relayResult;
  }

  if (!relayResult.success) {
    if (relayResult.inferenceAccess) {
      const verificationUrl = inferenceVerificationUrl(
        remoteTarget.remoteUrl,
        locale,
      );
      if (!verificationUrl) {
        return { ...relayResult, inferenceAccess: undefined };
      }

      const inferenceAccess = {
        ...relayResult.inferenceAccess,
        verificationUrl,
      };
      const description = describeInferenceAccess(inferenceAccess, locale);
      const { t: unlockT } = unlockTranslation.scopedT(locale);
      return {
        ...relayResult,
        inferenceAccess,
        message: aiStreamT("inferenceAccess.text", {
          details: [
            description.title,
            description.reason,
            description.remaining,
            description.unlocks,
            unlockT("status.widget.remoteReviewPrivacy"),
          ]
            .filter(Boolean)
            .join("\n"),
          action: unlockT("status.widget.remoteVerify"),
          url: verificationUrl,
        }),
      };
    }

    // The remote host has no provider key for this model: take the loop back.
    // Undo the relay bookkeeping so the local loop starts from a clean thread
    // (it re-creates the user message and applies the remote's prompt/tools).
    if (
      isRemoteFolderRelay &&
      !skipLocalWrites &&
      relayResult.message.includes(RELAY_RECEIVER_NO_PROVIDER_KEY)
    ) {
      const localUserDeleteCompleted = await db
        .delete(chatMessages)
        .where(eq(chatMessages.id, localUserMessageId))
        .then(
          () => true,
          () => false,
        );
      const localThreadResetCompleted = await db
        .update(chatThreads)
        .set({ loopInstanceId: null })
        .where(eq(chatThreads.id, localThreadId))
        .then(
          () => true,
          () => false,
        );
      logger.warn(
        "[Relay] remote host has no provider key — running the loop locally",
        {
          instanceId: remoteTarget.instanceId,
          model: data.model,
          apiProvider: relayModelInfo?.apiProvider ?? null,
          streamFailureEvidence: {
            threadId: localThreadId,
            relayErrorKey: relayResult.errorType.errorKey,
            localUserDeleteCompleted,
            localThreadResetCompleted,
          },
        },
      );
      return null;
    }
    return relayResult;
  }

  await incognitoDelivery?.finish(ThreadStreamingState.IDLE);

  // A remote-folder run bills its own instance. An inference relay bills the
  // caller's wallet at this hop's markup on the provider's whole run.
  const relayAssistantId = z.uuid().safeParse(relayResult.data.messageId);
  const deliveredAnswer = Boolean(
    stripThinkTags(relayResult.data.lastAiMessageContent ?? "").trim() ||
    relayResult.data.lastGeneratedMediaUrl,
  );
  const assistantMessageId =
    !isIncognito &&
    !skipLocalWrites &&
    relayAssistantId.success &&
    deliveredAnswer
      ? relayAssistantId.data
      : undefined;
  const billedCredits = ownerOutbound
    ? 0
    : isRemoteFolderRelay || originatorModelCost === null
      ? relayResult.data.totalCreditsDeducted
      : await settleInferenceRelay({
          user,
          executionLoad,
          model: data.model,
          providerCredits: relayResult.data.totalCreditsDeducted ?? 0,
          listedCost: originatorModelCost,
          deliveredOutput:
            relayResult.data.finishReason !== "error" && deliveredAnswer,
          assistantMessageId,
          instanceId: remoteTarget.instanceId,
          logger,
          locale,
        });

  // The relay dispatch (callToolDirect to the remote ai-stream) is synchronous —
  // returning here means the REMOTE loop has FINISHED. Reconcile the LOCAL mirror
  // (set to 'streaming' at relay start) back to idle/waiting now. The relayed
  // stream-finished event would do this too, but only if the cross-instance event
  // makes it back; doing it here is the authoritative, race-free reconcile that
  // every observer (the real client polling the mirror, and the test's
  // waitForThreadSettled) relies on. clearStreamingState re-evaluates any
  // genuinely-pending local work, so it returns 'waiting' only when appropriate.
  // A message the executor queued behind its running turn ended nothing.
  const waitsAtExecutor =
    relayResult.data.finishReason === RELAY_RECEIVER_QUEUED;
  if (!skipLocalWrites && !waitsAtExecutor) {
    await settleThread();
    // PUSH the caller's OWN placement to the receiver: the source thread lives
    // under REMOTE/<peer>/private/tests/<case> (folderId set) and the receiver
    // must land its mirror in the SAME-ID folder, not at the REMOTE root. The
    // ancestor folder chain rides pushThreadSync (idempotent same-id upserts) so
    // a folder created before this connection enabled threads-sync — or before
    // the peer ever saw it — is materialized now, ahead of the thread-updated
    // that references its folderId. Best-effort; the pull-sync also converges.
    if (!user.isPublic) {
      const { pushThreadSync } =
        await import("../../../chat/threads/sync-provider");
      // AWAITED (not fire-and-forget): the mirror's placement must be settled
      // before the caller reports the turn done — an observer that reads the
      // peer right after would otherwise see the mirror at the REMOTE root.
      await pushThreadSync(localThreadId, user.id, logger).catch(() => {
        // Best-effort: pull-sync also converges.
      });
      if (!isRemoteFolderRelay) {
        // Inference-provider turn: the provider ran incognito and the
        // transcript was written HERE from its events (no re-fan-out), so the
        // provider's mirror of this thread is empty until a sync exchange
        // ships the messages.
        const { syncConnectionNow } =
          await import("next-vibe/realtime/server/connector");
        await syncConnectionNow(remoteTarget.instanceId).catch(() => {
          // Best-effort: the next connect-time exchange converges.
        });
      }
    }
  }

  let budgetCreditsUsed = billedCredits;
  let firstSettlement = true;
  if (ownerOutbound && relayModelInfo) {
    const metered = await recordOwnerRemoteUsage({
      user,
      inboundRemoteLoad: params.inboundRemoteLoad,
      instanceId: remoteTarget.instanceId,
      runId: relayResult.data.messageId || localUserMessageId,
      threadId: localThreadId,
      messageId: skipLocalWrites ? null : relayResult.data.messageId || null,
      model: relayModelInfo,
      remoteCredits: relayResult.data.totalCreditsDeducted,
      logger,
      failureMessage: aiStreamT("route.errors.creditValidationFailed"),
    });
    if (!metered.success) {
      return metered;
    }
    firstSettlement = metered.data.inserted;
    budgetCreditsUsed = firstSettlement ? metered.data.budgetCreditsUsed : 0;
  }

  // Asked again: the call may have moved to the background during the turn.
  const settledTaskId = runningTaskId(params);
  if (settledTaskId && firstSettlement) {
    const { TaskGuard } = await import("next-vibe/tasks/watchdog/guard");
    const { SpendKind } = await import("next-vibe/tasks/watchdog/enum");
    await TaskGuard.afterBilledStep(
      {
        taskId: settledTaskId,
        threadId: localThreadId,
        kind: SpendKind.MODEL,
        amount: budgetCreditsUsed ?? 0,
      },
      logger,
    );
  }

  if (headless) {
    // PUSH-PUSH: the receiver's synchronous response IS the turn summary —
    // no local pull/poll. The local mirror converges from the receiver's
    // pushed events on its own clock.
    const finishReason = relayResult.data.finishReason;
    const providerFailureFinishReason =
      finishReason === "content-filter" || finishReason === "error"
        ? finishReason
        : null;
    return {
      success: true,
      data: {
        threadId: localThreadId,
        lastAiMessageId: relayResult.data.messageId || localUserMessageId,
        lastAiMessageContent: relayResult.data.lastAiMessageContent ?? null,
        lastGeneratedMediaUrl: relayResult.data.lastGeneratedMediaUrl ?? null,
        providerFailureFinishReason,
        answerOutcome: relayResult.data.answerOutcome,
        steps: relayResult.data.steps,
        providerErrorText:
          providerFailureFinishReason === "error"
            ? "Remote provider returned finishReason=error"
            : providerFailureFinishReason,
        totalCreditsDeducted: billedCredits,
        budgetCreditsUsed,
        pinnedToolCount: 0,
      },
    } satisfies ResponseType<HeadlessAiStreamResult>;
  }

  return success({
    success: true,
    messageId: relayResult.data.messageId,
    responseThreadId: localThreadId,
  }) satisfies ResponseType<AiStreamPostResponseOutput>;
}
