/**
 * Remote dispatch — capability gate + caller field-defaults, transports
 * (direct-http inline / event relay), requester-side revival.
 *
 * Encapsulates the whole `if (instanceId && !user.isPublic)` branch of
 * RouteExecuteRepository.execute(): input stripping, task deduplication,
 * capability validation (fail-closed), APPROVE short-circuit, then transport
 * dispatch over the connection's single negotiated leg.
 *
 * NOTE: there is no dispatch-time failover between legs, by design — a failed
 * direct-http call returns EXTERNAL_SERVICE_ERROR. Cross-leg retry is impossible:
 * reverse-ws can't be opened on demand (the NAT'd peer holds it open), and a
 * reverse-ws peer is unreachable over HTTP by definition. See
 * execute-tool/spec.md → Transport Failover.
 */

import "server-only";

import { eq, sql as drizzleSql } from "drizzle-orm";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { withRouteFailureSource } from "next-vibe/logger/security-event";

import { getEndpoint } from "@/generated/endpoints/endpoint";

import { isReplaced } from "../../agent/ai-stream/repository/run-state/constants";
import { chatHasCortex } from "../../agent/chat/config";
import { chatMediaNames } from "../../agent/chat/storage/chat-media-names";
import { MEDIA_KIND_ALIAS } from "../../agent/media/media-studio/call-jobs/park";
import { getPreferredName } from "../../core/core-utils/path";
import { DefaultFolderId } from "../../core/execution-context";
import {
  ErrorResponseTypes,
  fail,
  inferenceAccessRefusalSchema,
  type ResponseType,
  success,
} from "../../core/route/response.schema";
import {
  onRunHeartbeat,
  RUN_HEARTBEAT_EXPIRY_MS,
} from "../../core/run-liveness";
import type { WidgetData } from "../../core/utils/json";
import { db } from "../../database";
import {
  chatMediaFields,
  chatMediaLister,
  resolveChatMedia,
} from "../../platforms/ai/chat-arguments";
import { isCliPlatform, Platform } from "../../platforms/platforms";
import type { KeyedSignalLoss } from "../../realtime/server/keyed-signal";
import {
  type PeerPresence,
  PeerPresenceRepository,
} from "../../remote-connection/peer-presence";
import type { RemoteConnInfo } from "../../remote-connection/types";
import { cronTasks } from "../../tasks/cron/db";
import { CronTasksRepository } from "../../tasks/cron/repository";
import { CronTaskStatus } from "../../tasks/enum";
import {
  CallbackMode,
  type CallbackModeValue,
  DISPATCH_HINTS,
} from "../constants";
import type { RouteExecuteRequestOutput } from "../definition";
import { AcceptSignals } from "./accept-signals";
import { TaskCompletion } from "./completion";
import { ControlSignals } from "./control-signals";
import { ExecuteToolGuards } from "./guards";
import { PeerMediaDelivery } from "./peer-media-delivery";
import { PendingCalls } from "./pending-calls";
import { RelayHeartbeats } from "./relay-heartbeats";
import { validateRemoteCliInput } from "./remote-cli-validate";
import { recordRemoteDispatchReceipt } from "./remote-dispatch-timing";
import { withPeerFailure } from "./remote-failure";
import { logRemotePeerLost } from "./remote-peer-lost";
import { watchRemoteWakeUp } from "./remote-wake-ups";
import { ResultSignals } from "./result-signals";
import { generateTaskId, PARKED_RESUME_TASK_PREFIX } from "./task-id";
import { callToolDirect } from "./transport/direct";
import { callDirectCliTool } from "./transport/direct-task";
import { emitToolRequest } from "./transport/events";
import { reviveRemoteResultDates } from "./transport/result";
import {
  marshalFilesForWire,
  normalizeCallerToolInput,
  resolveCallerFieldDefaults,
  resolveCallerRequestDefaults,
} from "./transport/wire";
import type {
  PendingCallEnd,
  PendingCallResult,
  PhaseResult,
  RouteExecuteDispatchContext,
} from "./types-dispatch";

export class RemoteDispatch {
  /** Default inline WAIT timeout when the tool declares none. */
  private static readonly DEFAULT_INLINE_TIMEOUT_MS = 90_000;
  /** Effectively-infinite inline wait for tools declaring timeoutMs: 0. */
  private static readonly NO_TIMEOUT_INLINE_MS = 24 * 60 * 60 * 1000;
  /** Deadline backstop for the requester-local pending call. */
  private static readonly PENDING_CALL_DEADLINE_MS = 15 * 60 * 1000;
  /**
   * Inline WAIT cap for a CLI caller on a tool declaring timeoutMs: 0. A
   * terminal must not block for a day: past this the call upgrades like any
   * timed-out WAIT and the CLI prints the task id (the job keeps running).
   */
  private static readonly CLI_MAX_INLINE_MS = 30 * 60 * 1000;
  /**
   * How long the result subscription gets to reach the local hub before the
   * request is sent. Only bounds a hub that accepts TCP but never upgrades; a
   * hub that is down fails in milliseconds via `lost`.
   */
  private static readonly RESULT_CHANNEL_READY_MS = 5000;

  /**
   * How long a dispatched call may wait for its result before the backstop
   * fails it. Tools declaring timeoutMs: 0 (interactive sessions, loops)
   * legitimately run past the standard backstop. The parked-call reaper
   * applies the same deadline after a restart lost the in-memory timer.
   */
  static pendingDeadlineMs(toolTimeoutMs: number | undefined): number {
    return toolTimeoutMs === 0
      ? RemoteDispatch.NO_TIMEOUT_INLINE_MS
      : RemoteDispatch.PENDING_CALL_DEADLINE_MS;
  }

  /** The fail() for a result subscription that can no longer deliver. */
  private static resultChannelLostFail(params: {
    loss: KeyedSignalLoss;
    toolName: string;
    instanceId: string;
    callId: string;
    stage: "before-dispatch" | "awaiting-result";
    t: RouteExecuteDispatchContext["t"];
    logger: RouteExecuteDispatchContext["logger"];
  }): ResponseType<never> {
    const { loss, toolName, instanceId, callId, stage, t, logger } = params;
    logger.error("[RouteExecute] Remote result channel unavailable", {
      toolName,
      instanceId,
      callId,
      stage,
      reason: loss.reason,
      hubUrl: loss.hubUrl,
      detail: loss.detail,
    });
    return withRouteFailureSource(
      fail({
        message: t("executeTool.post.errors.resultChannelLost.detail", {
          hubUrl: loss.hubUrl ?? "-",
          toolName,
          instanceId,
          detail: loss.reason,
        }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
      "handler-result",
      "remote-result-channel-lost",
      { stage, reason: loss.reason },
    );
  }

  /**
   * Run the remote dispatch path. `ctx.toolName` is the post-prefix name; this
   * method normalizes it to the preferred name internally and uses that for
   * all transport calls (so the local ctx.toolName is left untouched).
   * The remote path always resolves to a "return" PhaseResult once the
   * connection exists (never falls back to the local path).
   */
  static async dispatch(params: {
    ctx: RouteExecuteDispatchContext;
    data: RouteExecuteRequestOutput;
    input: RouteExecuteRequestOutput["input"];
    instanceId: string;
  }): Promise<PhaseResult> {
    const { ctx, data, input, instanceId } = params;
    const { user, logger, t, toolExecutionContext, platform } = ctx;

    // Strip instanceId from input for AI tool calls — the remote instance executes
    // the tool locally; leaving it in makes endpoints like tool-help interpret it as
    // "proxy to another remote instance" and self-referentially loop. Control-plane
    // calls (non-AI: remote-connection PATCH/DELETE etc.) keep instanceId — there it
    // is a legitimate resource URL param, not a routing hint.
    // eslint-disable-next-line no-unused-vars
    const { instanceId: _stripInstanceId, ...remoteInputStripped } =
      input ?? {};
    const remoteInput =
      platform === Platform.AI ? remoteInputStripped : (input ?? {});
    let strippedInput: Record<string, WidgetData> | null =
      Object.keys(remoteInput).length > 0 ? remoteInput : null;

    // Pre-resolve the target's requestDefaults (patch always wins — replaces
    // stale AI example values) then fieldDefaults (only fills absent fields).
    // Both run with CALLER context so the peer gets the resolved values.
    const preferredName = getPreferredName(ctx.toolName);
    strippedInput = await normalizeCallerToolInput({
      ctx,
      toolName: preferredName,
      input: strippedInput,
    });
    strippedInput = await resolveCallerRequestDefaults({
      ctx,
      toolName: preferredName,
      input: strippedInput,
    });
    strippedInput = await resolveCallerFieldDefaults({
      ctx,
      toolName: preferredName,
      input: strippedInput,
    });

    // Reject CLI flag typos and invalid field formats locally before the
    // request leaves the machine and hits the peer's HTTP validation path.
    const cliValidationError = await validateRemoteCliInput({
      ctx,
      toolName: preferredName,
      input: strippedInput,
    });
    if (cliValidationError) {
      return { kind: "return", value: cliValidationError };
    }

    // File objects cannot ride the JSON wire (they stringify to {}). Marshal
    // them to the base64 shape endpoint file-field schemas accept as the wire
    // alternative ({ filename, mimeType, data }) — the receiving side's zod
    // union transforms it back into a File.
    strippedInput = await marshalFilesForWire(strippedInput);

    // Normalize incoming toolName to preferred name (alias > canonical).
    // Capabilities are stored using the preferred name so both alias and
    // full-path forms resolve to the same snapshot entry.
    const toolName = preferredName;
    // Transport handlers operate on the preferred name.
    const transportCtx: RouteExecuteDispatchContext = { ...ctx, toolName };

    logger.debug("[RouteExecute] Remote dispatch", {
      toolName,
      instanceId,
    });

    const { RemoteConnectionRepository } =
      await import("../../remote-connection/repository");
    if (user.isPublic) {
      return { kind: "fallthrough" };
    }
    const connInfo =
      await RemoteConnectionRepository.getConnectionTransportForInstance(
        user.id,
        instanceId,
      );

    // A real connection row is required either way — it resolves the wire leg.
    if (connInfo === null) {
      const connectionState =
        await RemoteConnectionRepository.describeUnavailableDispatchTarget(
          user.id,
          instanceId,
        );
      // A model naming an instance this user never connected (prod
      // 8GpOAF19yiHqARgH: tool-help on "local") gets told so, not "tool not
      // found", and the call is counted. Inactive connections, failed
      // lookups and other callers stay warnings.
      const modelNamedUnknownInstance =
        platform === Platform.AI && connectionState === "no-connection";
      const logMessage = modelNamedUnknownInstance
        ? OperationalOutcome.MODEL_UNKNOWN_INSTANCE_REFUSED
        : "[RouteExecute] caller has no active connection for instance";
      const logContext = {
        toolName,
        instanceId,
        toolNameWasNormalized: data.toolName !== toolName,
        platform,
        callbackMode: data.callbackMode ?? CallbackMode.WAIT,
        connectionEvidence: { state: connectionState },
      };
      if (modelNamedUnknownInstance) {
        logger.info(logMessage, logContext);
      } else {
        logger.warn(logMessage, logContext);
      }
      return {
        kind: "return",
        value: withRouteFailureSource(
          fail({
            message:
              connectionState === "no-connection"
                ? t("executeTool.post.errors.instanceNotConnected.detail", {
                    toolName,
                    instanceId,
                  })
                : t("executeTool.post.errors.notFound.detail", { toolName }),
            errorType: ErrorResponseTypes.NOT_FOUND,
          }),
          "handler-result",
          "remote-dispatch-connection-unavailable",
          { connectionState },
        ),
      };
    }

    // The capability snapshot constrains what the AI may call on a peer — an
    // AI-tool guardrail (fail-closed before the first sync so the model can't reach
    // arbitrary remote endpoints). Internal control-plane calls (non-AI platforms:
    // the remote-event bridge relay, connection-control PATCHes) target known
    // framework endpoints and are NOT gated — they must work during connection
    // setup, before any capability sync has completed.
    if (platform === Platform.AI) {
      const capCheck =
        await RemoteConnectionRepository.checkRemoteToolCapability(
          user.id,
          instanceId,
          toolName,
        );
      if (!capCheck?.known) {
        const knownCount = capCheck?.knownCount ?? 0;
        const capabilitySnapshot =
          capCheck?.capabilitySnapshot ?? "connection-changed";
        // When the peer's capability snapshot is populated and simply does not
        // list the tool name the model invented (prod 2026-12-14
        // zi7P6IALRTNyiPyU: model called "shell" on a peer with 688 synced
        // tools), name the peer and tool-help so it discovers the real tool
        // instead of guessing. Empty/missing/stale snapshots stay warnings.
        const modelNamedUnknownRemoteTool =
          capabilitySnapshot === "tool-not-listed" && knownCount > 0;
        const logMessage = modelNamedUnknownRemoteTool
          ? OperationalOutcome.MODEL_UNKNOWN_REMOTE_TOOL_REFUSED
          : "[RouteExecute] toolName not in capability snapshot - rejecting";
        const logContext = {
          toolName,
          instanceId,
          knownCount,
          capabilitySnapshot,
          refusalDetail: {
            snapshotVersion: /^[a-f0-9]{7,64}$/i.test(
              capCheck?.capabilitiesVersion ?? "",
            )
              ? capCheck?.capabilitiesVersion
              : undefined,
            lastSyncedAt: capCheck?.lastSyncedAt?.toISOString(),
            toolNameWasNormalized: data.toolName !== toolName,
            requestTransport: connInfo.transportMode,
            resultTransport: connInfo.remoteTransportMode,
            callbackMode: data.callbackMode ?? CallbackMode.WAIT,
          },
        };
        if (modelNamedUnknownRemoteTool) {
          logger.info(logMessage, logContext);
        } else {
          logger.warn(logMessage, logContext);
        }
        return {
          kind: "return",
          value: withRouteFailureSource(
            fail({
              message: modelNamedUnknownRemoteTool
                ? t("executeTool.post.errors.remoteToolNotFound.detail", {
                    toolName,
                    instanceId,
                  })
                : t("executeTool.post.errors.notFound.detail", { toolName }),
              errorType: ErrorResponseTypes.NOT_FOUND,
            }),
            "handler-result",
            "remote-dispatch-capability-unavailable",
            { capabilitySnapshot, knownCount },
          ),
        };
      }
    }

    const callbackMode = data.callbackMode ?? CallbackMode.WAIT;

    // requiresConfirmation applies to the TARGET tool wherever it runs — the
    // same shared gate as the local path. Without this, routing a gated tool
    // through a remote instance silently bypasses its confirmation requirement.
    if (platform === Platform.AI || platform === Platform.MCP) {
      const gate = await ExecuteToolGuards.applyConfirmationGate({
        toolName,
        data: { callbackMode: data.callbackMode },
        input: input ?? {},
        showsCheckedInput: false,
        user,
        locale: ctx.locale,
        platform,
        toolExecutionContext,
        logger,
        instanceId,
      });
      if (gate) {
        return {
          kind: "return",
          value: gate.success ? success({ result: gate.data }) : gate,
        };
      }
    }

    // APPROVE on a remote tool: return placeholder immediately — same as local APPROVE.
    // The stream aborts at finish-step; the real result is injected by resume-stream.
    // No remote dispatch needed; the approval flow is handled entirely locally.
    if (callbackMode === CallbackMode.APPROVE) {
      logger.debug(
        "[RouteExecute] APPROVE mode on remote tool - returning placeholder (same as local)",
        { toolName, instanceId },
      );
      return {
        kind: "return",
        value: success({
          result: { status: "waiting_for_confirmation", toolName },
        }),
      };
    }

    const names =
      platform === Platform.AI
        ? chatMediaNames(toolExecutionContext)
        : undefined;
    if (strippedInput && names) {
      // "latest" and the user's own file names mean a file of this chat. A name
      // this chat does not know may be a file of the connected instance.
      const { input: named } = await resolveChatMedia(
        toolName,
        strippedInput,
        chatMediaLister({ user, logger, toolExecutionContext }),
        chatHasCortex(toolExecutionContext),
      );
      const transfer = await names.wireInput(
        named !== null &&
          typeof named === "object" &&
          !Array.isArray(named) &&
          !(named instanceof Date)
          ? named
          : strippedInput,
        chatMediaFields(toolName),
      );
      if (transfer.unavailable.length > 0) {
        return {
          kind: "return",
          value: withRouteFailureSource(
            fail({
              message: t("executeTool.post.errors.remoteFailed.detail", {
                toolName,
                message: transfer.unavailable.join(", "),
              }),
              errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
            }),
            "handler-result",
            "remote-chat-file-unavailable",
            { unavailableFiles: transfer.unavailable.length },
          ),
        };
      }
      strippedInput = transfer.input;
    }

    // Get threadId and tool message ID from toolExecutionContext (set by the calling AI stream).
    // tools-loader injects currentToolMessageId from pendingToolMessages before execute() runs.
    const remoteResult = await RemoteDispatch.dispatchOverTransport({
      ctx: transportCtx,
      connInfo,
      instanceId,
      callbackMode,
      strippedInput,
      effectiveThreadId: toolExecutionContext.threadId,
      effectiveToolMessageId:
        toolExecutionContext.currentToolMessageId ??
        toolExecutionContext.aiMessageId,
    });
    if (remoteResult.kind === "return") {
      return remoteResult;
    }

    // Transport unavailable (public user / unknown transport) — fail immediately.
    // "Network Error", not "Tool Not Found": the tool exists, the wire doesn't.
    logger.warn("[RouteExecute] Transport unavailable — failing immediately", {
      toolName,
      instanceId,
      transportMode: connInfo.transportMode,
    });
    return {
      kind: "return",
      value: withRouteFailureSource(
        fail({
          message: t("executeTool.post.errors.network.title"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        }),
        "handler-result",
        "remote-transport-unavailable",
        { transport: connInfo.transportMode },
      ),
    };
  }

  /**
   * Persist the pendingCallId on the tool message so detach can cancel the
   * revival, and so a late result event can revive even after a requester restart
   * (the tool message holds the revival metadata; the result event carries callId).
   *
   * `inline: true` marks an anchor written by a LIVE inline WAIT (the stream is
   * blocked in PendingCalls.awaitResult, not parked): a sibling process receiving
   * the result must ONLY persist the durable handoff row — firing a wakeUp
   * revival against a live stream double-delivers (deferred message + stamped
   * original while the waiter also resolves). Parking (wakeUp dispatch, WAIT
   * auto-upgrade, await-task) writes inline: false so revival stays armed.
   */
  static async storePendingCallId(
    toolMessageId: string,
    callId: string,
    logger: RouteExecuteDispatchContext["logger"],
    inline = false,
  ): Promise<void> {
    const { chatMessages } = await import("../../agent/chat/db");
    const deadlineAt = PendingCalls.get(callId)?.deadlineAt;
    const anchor = {
      pendingCallId: callId,
      pendingCallInline: inline,
      ...(deadlineAt === undefined
        ? {}
        : { pendingCallDeadlineAt: deadlineAt }),
    };
    // Merge inside toolCall. A top-level `||` merge
    // would REPLACE the whole toolCall object, wiping toolCallId/toolName/args/status
    // (remote wakeUp never rewrites the row, so the clobber would persist into
    // resume-stream and defeat the deferred-idempotency query). The inner jsonb_set
    // guarantees the intermediate toolCall object exists (jsonb_set only creates the
    // LAST path element) while preserving any existing toolCall fields.
    await db
      .update(chatMessages)
      .set({
        metadata: drizzleSql`jsonb_set(
          COALESCE(metadata, '{}'::jsonb),
          '{toolCall}',
          CASE WHEN metadata->'toolCall'->>'pendingCallId' = ${callId}
            THEN metadata->'toolCall'
            ELSE COALESCE(metadata->'toolCall', '{}'::jsonb) - 'pendingCallDeadlineAt'
          END
            || ${JSON.stringify(anchor)}::jsonb,
          true
        )`,
      })
      .where(eq(chatMessages.id, toolMessageId))
      .catch((err: Error) => {
        logger.warn(
          "[RouteExecute] Failed to store pendingCallId in tool message",
          {
            toolMessageId,
            callId,
            error: err.message,
          },
        );
      });
  }

  /* ── Transport internals ────────────────────────────────────────────────── */

  /**
   * Dispatch over the connection's transport. direct-http WAIT/END_LOOP (and
   * bounded control-plane calls) make a synchronous HTTP call to the peer's
   * execute-tool endpoint (result inline); everything else emits the
   * definition-driven `tool-execute-request` event via createEndpointEmitter —
   * the bridge picks the wire leg from the connection's transportMode. The
   * RECEIVER owns the work as its own local task and emits a
   * `tool-execute-result` event back; the requester resolves it via its own
   * in-memory pending-call registry (NO cross-instance task on the requester).
   *
   *   WAIT/END_LOOP — block inline on the result (PendingCalls.awaitResult). On
   *     timeout, auto-upgrade to wakeUp: store the revival context + pendingCallId
   *     so the deadline backstop / late result event revives the parked thread.
   *   detach/wakeUp — register the pending call with revival context, return
   *     { taskId, hint } immediately. handleToolResult fires revival when the
   *     result event arrives.
   */
  private static async dispatchOverTransport(params: {
    ctx: RouteExecuteDispatchContext;
    connInfo: RemoteConnInfo;
    instanceId: string;
    callbackMode: CallbackModeValue;
    strippedInput: Record<string, WidgetData> | null;
    effectiveThreadId: string | undefined;
    effectiveToolMessageId: string | undefined;
  }): Promise<PhaseResult> {
    const {
      ctx,
      instanceId,
      callbackMode,
      strippedInput,
      effectiveThreadId,
      effectiveToolMessageId,
    } = params;
    const {
      toolName,
      resolvedModelId,
      user: rawUser,
      locale,
      logger,
      t,
      toolExecutionContext,
      platform,
    } = ctx;
    if (rawUser.isPublic) {
      return { kind: "fallthrough" };
    }
    const user = rawUser;
    const { callerFileWord } = await import("./skill-guardrails");
    const fileWord = await callerFileWord({
      toolName,
      input: strippedInput ?? {},
      user,
      locale,
      toolExecutionContext,
    });

    const callId = generateTaskId("remote-ws", {
      instanceId,
      toolCallId: toolExecutionContext.callerToolCallId,
      toolExecutionContext,
    });

    const mediaSignalId =
      effectiveThreadId &&
      effectiveToolMessageId &&
      toolExecutionContext.rootFolderId !== DefaultFolderId.INCOGNITO &&
      Object.values(MEDIA_KIND_ALIAS).some(
        (alias) => alias === getPreferredName(toolName),
      )
        ? crypto.randomUUID()
        : undefined;
    const mediaPark = `${PARKED_RESUME_TASK_PREFIX}${callId}`;
    const mediaPeer = mediaSignalId
      ? {
          instanceId,
          signalId: mediaSignalId,
          runId: toolExecutionContext.streamRunId,
          offerPending: callbackMode !== CallbackMode.WAKE_UP,
        }
      : undefined;
    const closeMediaOffer = async (
      status: "completed" | "failed",
      stopped = false,
    ): Promise<void> => {
      if (mediaPeer) {
        await CronTasksRepository.settleParkedWithoutFiring(
          mediaPark,
          { wakeUpStatus: status },
          "wakeUpStatus",
          stopped
            ? CronTaskStatus.CANCELLED
            : status === "completed"
              ? CronTaskStatus.COMPLETED
              : CronTaskStatus.FAILED,
        );
      }
    };

    // Shared deadline backstop: after PENDING_CALL_DEADLINE_MS with no result
    // event, fail the call and fire the revival (waiter target if await-task
    // attached one, else the original call's context). Identical for every mode
    // — only registration params differ per mode below.
    const onDeadline = async (): Promise<void> => {
      if (
        mediaPeer &&
        (await PeerMediaDelivery.isProviderAccepted(callId, user.id))
      ) {
        return;
      }
      const errorMessage = t("executeTool.post.errors.remoteDeadline.detail", {
        toolName,
        instanceId,
      });
      const outcome = PendingCalls.complete(callId, {
        status: "failed",
        output: { error: errorMessage },
      });
      if (outcome.kind !== "completed") {
        return;
      }
      // Parked task (created at wakeUp dispatch or WAIT auto-upgrade) carries full
      // revival context — just merge the failure output and fire. Falls back to
      // reviveFromToolMessage (restart-safe) if no parked task exists (detach).
      const firedParked = await TaskCompletion.enableAndFireParkedResumeTask({
        taskId: callId,
        status: "failed",
        output: { error: errorMessage },
        locale,
        logger,
        abortSignal: new AbortController().signal,
      });
      if (!firedParked && effectiveToolMessageId) {
        // No parked task (DETACH or missing) — fall back to direct handle() with
        // full context from dispatch. For DETACH this is a no-op (no revival wanted).
        await TaskCompletion.handle({
          toolMessageId: effectiveToolMessageId,
          threadId: effectiveThreadId ?? null,
          callbackMode,
          status: CronTaskStatus.FAILED,
          output: { error: errorMessage },
          taskId: callId,
          modelId: resolvedModelId,
          skillId: toolExecutionContext.skillId ?? null,
          favoriteId: toolExecutionContext.favoriteId ?? null,
          leafMessageId: toolExecutionContext.leafMessageId ?? null,
          subAgentDepth: toolExecutionContext.subAgentDepth ?? 0,
          ownerUser: user,
          logger,
          directResumeLocale: locale,
          abortSignal: new AbortController().signal,
        });
      }
    };

    // Short direct calls return in the HTTP response. Chat-originated
    // unbounded calls still use the event protocol so their stream context and
    // liveness travel with the run. Standalone CLI waits use peer-owned tasks.
    const connInfo = params.connInfo;
    const { token } = connInfo;
    const dispatchToolDef = await getEndpoint(toolName);
    const isBounded = dispatchToolDef?.timeoutMs !== 0;
    const pendingDeadlineMs = RemoteDispatch.pendingDeadlineMs(
      dispatchToolDef?.timeoutMs,
    );
    const isBlockingMode =
      callbackMode === CallbackMode.WAIT ||
      callbackMode === CallbackMode.END_LOOP;
    const { peerStopSignal: peerStop } = toolExecutionContext;
    // A relayed turn holds its result channel until its response, a stop or
    // real transport loss. The normal tool deadline would discard the result
    // of a healthy turn and let the remote owner keep running.
    const waitsForRelay =
      isBlockingMode && !isBounded && peerStop !== undefined;
    const isDirectHttpBlockingAi =
      platform === Platform.AI &&
      isBlockingMode &&
      connInfo.transportMode === "direct-http";
    // A reverse-ws leg means the peer is NOT reachable over HTTP (NAT) - inline
    // HTTP can never land there, so every call rides the event protocol.
    // A one-shot CLI has no local event receiver. A direct peer can return
    // short results or own a background task that the CLI reads over HTTP.
    const useDirectCli =
      isCliPlatform(platform) &&
      connInfo.transportMode === "direct-http" &&
      !effectiveThreadId &&
      !effectiveToolMessageId;
    const useInlineHttp =
      isBounded &&
      connInfo.transportMode === "direct-http" &&
      (platform !== Platform.AI || isDirectHttpBlockingAi);
    if (useDirectCli && token === null) {
      return {
        kind: "return",
        value: fail({
          message: t("executeTool.post.errors.unauthorized.title"),
          errorType: ErrorResponseTypes.UNAUTHORIZED,
        }),
      };
    }
    if (token !== null && (useDirectCli || useInlineHttp)) {
      const { RemoteConnectionRepository } =
        await import("../../remote-connection/repository");
      const originInstanceId =
        await RemoteConnectionRepository.getLocalInstanceId(user.id).catch(
          (error: Error) => {
            logger.warn("[RouteExecute] Remote caller identity lookup failed", {
              error: error.message,
            });
            return undefined;
          },
        );
      const call: Parameters<typeof callToolDirect>[0] = {
        connectionId: connInfo.id,
        instanceId,
        originInstanceId,
        remoteUrl: connInfo.remoteUrl,
        token,
        leadId: connInfo.leadId,
        toolName,
        input: strippedInput,
        locale,
        logger,
        t,
        toolTimeoutMs: dispatchToolDef?.timeoutMs,
        // The caller's own gate already ran (the AI gate above, or the CLI
        // operator's --yes): carry the approval so the peer, which has no
        // confirmation UI for this HTTP call, does not park it again.
        confirmed: await ExecuteToolGuards.confirmedForPeer(
          toolName,
          instanceId,
          toolExecutionContext,
        ),
        callerFileWord: fileWord,
        ...(useDirectCli
          ? { callbackMode, abortSignal: toolExecutionContext.abortSignal }
          : {}),
      };
      const direct = useDirectCli
        ? await callDirectCliTool({ call, unbounded: !isBounded })
        : await callToolDirect(call);
      // No transport attestation here: this inline leg also serves
      // control-plane reads (mirror-back GETs, connection PATCHes) that would
      // clobber the EVENT-protocol attestation right after a relay. The
      // lastTransportUsed stamp belongs to pushRemoteEvent's delivery legs —
      // the wire the relay actually rode.
      return {
        kind: "return",
        value: direct.success
          ? {
              ...direct,
              data: {
                ...direct.data,
                result: reviveRemoteResultDates(
                  direct.data.result,
                  dispatchToolDef?.responseSchema,
                ),
              },
            }
          : withRouteFailureSource(
              direct,
              "handler-result",
              "remote-dispatch-direct-failure",
              { transport: connInfo.transportMode },
            ),
      };
    }

    logger.debug("[RouteExecute] Remote dispatch (event)", {
      toolName,
      instanceId,
      callbackMode,
      callId,
    });

    // A reverse-ws peer is reachable ONLY through the socket it holds to our
    // hub, and the hub does not replay a request published while nobody
    // listens. With no such socket the request would vanish and every mode
    // would wait for a result that cannot come (prod 2026-12-04..15: parked
    // runs never revived). Refuse it before anything is registered or parked,
    // so WAIT, END_LOOP, DETACH and WAKE_UP all get the same honest error.
    const presence = await PeerPresenceRepository.resolve({
      userId: user.id,
      transportMode: connInfo.transportMode,
      remoteUserId: connInfo.remoteUserId,
      requireSocket: true,
      logger,
    });
    if (presence.state === "offline") {
      logger.info(OperationalOutcome.REMOTE_PEER_OFFLINE_REFUSED, {
        toolName,
        instanceId,
        callbackMode,
        platform,
        requestTransport: connInfo.transportMode,
        resultTransport: connInfo.remoteTransportMode,
        peerPresence: presence,
      });
      return {
        kind: "return",
        value: withRouteFailureSource(
          fail({
            message: t("executeTool.post.errors.peerOffline.detail", {
              instanceId,
              toolName,
            }),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
          "handler-result",
          "remote-peer-offline",
          { transport: connInfo.transportMode, peerPresence: presence },
        ),
      };
    }

    // Hold the outbound connector open until the RESULT settles. On a reverse-ws
    // topology the tool-execute-result arrives over OUR connector's subscription
    // on the peer's hub — a hub emit with no live subscriber vanishes without a
    // trace. Streams release their connector ref when the turn ends, but parked
    // dispatches (wakeUp) settle MINUTES later — without this ref the connector
    // idle-closes in between and the result is lost. Released via the pending
    // call's onSettled (result, discard, or deadline — exactly once).
    // Best-effort with a hard 10s bound: a DEAD connector here is far worse
    // than a delayed dispatch — the request event emitted onto a closed socket
    // parks in the queue until something else reopens the connection (observed:
    // 13-minute waits). 10s covers a full WS reconnect handshake; on timeout the
    // dispatch proceeds unheld and the late-resolving ref is released
    // immediately (no leak).
    // The RESULT rides OUR outbound connector's hub subscription ONLY when the
    // PEER reaches us via reverse-ws (remoteTransportMode === "reverse-ws"): then
    // it publishes the tool-execute-result on its hub and our connector receives
    // it, so the connector must stay open until the result settles. When the peer
    // reaches us via direct-http it POSTs the result to our bridge over HTTP —
    // no connector needed, and holding one causes spurious WS connect attempts to
    // an instance that may run no WS server. So gate on remoteTransportMode (the
    // result leg), NOT our own transportMode (our request leg).
    const peerReachesUsViaReverseWs =
      connInfo.remoteTransportMode === "reverse-ws";
    const releaseConnectorRef: () => void = !peerReachesUsViaReverseWs
      ? () => undefined
      : await new Promise((resolve) => {
          let settled = false;
          const settle = (release: () => void, lateRelease: boolean): void => {
            if (settled) {
              if (lateRelease) {
                release();
              }
              return;
            }
            settled = true;
            resolve(release);
          };
          const timer = setTimeout(() => {
            settle(() => undefined, false);
          }, 10_000);
          import("../../realtime/server/connector")
            .then(async (m) => m.acquireConnection(instanceId))
            .then((release) => {
              clearTimeout(timer);
              settle(release, true);
              return undefined;
            })
            .catch(() => {
              clearTimeout(timer);
              settle(() => undefined, false);
            });
        });

    if (mediaPeer && effectiveThreadId && effectiveToolMessageId) {
      await TaskCompletion.parkResumeStreamTask({
        taskId: callId,
        callbackMode,
        threadId: effectiveThreadId,
        toolMessageId: effectiveToolMessageId,
        leafMessageId: toolExecutionContext.leafMessageId ?? null,
        modelId: resolvedModelId,
        skillId: toolExecutionContext.skillId ?? null,
        favoriteId: toolExecutionContext.favoriteId ?? null,
        subAgentDepth: toolExecutionContext.subAgentDepth ?? 0,
        ownerUserId: user.id,
        selfInstanceId: null,
        logger,
        mediaPeer,
      });
    }

    const withdrawn = Promise.withResolvers<void>();
    const onSettled = (how: PendingCallEnd): void => {
      releaseConnectorRef();
      if (how === "discarded") {
        withdrawn.resolve();
      }
    };
    const watchForAnswer = (): Promise<void> =>
      watchRemoteWakeUp({
        callId,
        threadId: effectiveThreadId,
        withdrawn: withdrawn.promise,
        user,
        logger,
      });

    // ── detach / wakeUp: fire-and-forget ──────────────────────────────────────
    // Register a requester-local pending call carrying the revival context, emit
    // the request, return immediately. handleToolResult fires revival when the
    // result event arrives; the deadline backstop covers a lost result.
    if (
      callbackMode === CallbackMode.DETACH ||
      callbackMode === CallbackMode.WAKE_UP
    ) {
      PendingCalls.register({
        callId,
        instanceId,
        toolName,
        // The awaited tool's inputs, so await-task can render the tool being awaited.
        input: strippedInput,
        // wakeUp parks the thread; detach leaves it idle.
        threadId:
          callbackMode === CallbackMode.WAKE_UP
            ? (effectiveThreadId ?? null)
            : null,
        toolMessageId: effectiveToolMessageId ?? null,
        userId: user.id,
        deadlineMs: pendingDeadlineMs,
        onDeadline,
        onSettled,
      });

      // wakeUp parks the thread and MUST be revived when the result lands.
      // Park a disabled resume-stream cron task with full revival context so the
      // result handler (handleToolResult) can simply enable+fire it — no
      // in-memory revival context needed. detach is fire-and-forget: stores no
      // revival (thread stays idle); if AI later calls await-task, THAT parks.
      // The persisted callId is wakeUp-only (detach cancel + restart safety).
      // Storing it for detach caused restart-time result events to fire wakeUp
      // revival for a detach dispatch, violating detach's no-revival contract.
      if (callbackMode === CallbackMode.WAKE_UP && effectiveToolMessageId) {
        await watchForAnswer();
        await TaskCompletion.parkResumeStreamTask({
          taskId: callId,
          callbackMode: CallbackMode.WAKE_UP,
          threadId: effectiveThreadId ?? "",
          toolMessageId: effectiveToolMessageId,
          leafMessageId: toolExecutionContext.leafMessageId ?? null,
          modelId: resolvedModelId,
          skillId: toolExecutionContext.skillId ?? null,
          favoriteId: toolExecutionContext.favoriteId ?? null,
          subAgentDepth: toolExecutionContext.subAgentDepth ?? 0,
          ownerUserId: user.id,
          selfInstanceId: null,
          logger,
        });
        await RemoteDispatch.storePendingCallId(
          effectiveToolMessageId,
          callId,
          logger,
        );
      }

      await emitToolRequest({
        callId,
        targetInstanceId: instanceId,
        userId: user.id,
        toolName,
        input: strippedInput,
        callbackMode,
        callerPlatform: platform,
        callerSkillId: toolExecutionContext.skillId ?? null,
        callerFavoriteId: toolExecutionContext.favoriteId ?? null,
        callerFileWord: fileWord,
        mediaReceiptSignalId: mediaSignalId,
        toolExecutionContext: toolExecutionContext,
        locale,
        logger,
        user,
      });

      return {
        kind: "return",
        value: success({
          taskId: callId,
          // Same hints as the local dispatch (DISPATCH_HINTS in ../constants.ts)
          // — same mode, same steer, every transport.
          hint:
            callbackMode === CallbackMode.DETACH
              ? DISPATCH_HINTS.detach
              : DISPATCH_HINTS.wakeUp,
        }),
      };
    }

    // ── WAIT / END_LOOP: block inline on the result event ─────────────────────
    PendingCalls.register({
      callId,
      instanceId,
      toolName,
      input: strippedInput,
      threadId: null, // WAIT/END_LOOP do not park the thread.
      toolMessageId: effectiveToolMessageId ?? null,
      userId: user.id,
      deadlineMs: waitsForRelay ? undefined : pendingDeadlineMs,
      onDeadline,
      onSettled,
    });

    // Persist the callId on the tool message UP FRONT (not only on the wakeUp
    // auto-upgrade): the result event may land in ANOTHER process (the dev
    // server) before the inline wait here times out — without a DB anchor that
    // process drops the result and the upgraded park starves. inline=true: this
    // stream is LIVE and blocked right below — the sibling must only write the
    // durable handoff row (our DB-poll consumes it), never fire a wakeUp
    // revival against a stream that is still running.
    if (effectiveToolMessageId) {
      await RemoteDispatch.storePendingCallId(
        effectiveToolMessageId,
        callId,
        logger,
        true,
      );
    }

    // Subscribe to the result on the pub/sub bus BEFORE emitting the request, so
    // no result can arrive between emit and subscribe. The bus crosses PROCESSES
    // (proxy ↔ app, or a test harness running the loop out of the server
    // process) — so this resolves the WAIT even when the result event lands in
    // handleToolResult in a DIFFERENT process than this one (the reverse-ws
    // event-path case: the in-memory PendingCalls waiter here would otherwise
    // never fire). Same definition-derived channel as ControlSignals.
    const resultSub = ResultSignals.subscribe(callId, user, logger);
    const mediaSub = mediaSignalId
      ? AcceptSignals.subscribe(mediaSignalId, user, logger)
      : undefined;
    let mediaAccepted = false;

    const callerSignal = toolExecutionContext.abortSignal;
    const callerAborted = Promise.withResolvers<"caller-aborted">();
    // Once the request may have left, a caller abort (user stop) also stops
    // the peer's execution, in the same tick: a relayed AI turn otherwise
    // keeps its upstream provider stream open and billing after the stop.
    let requestSent = false;
    let peerCancelled = false;
    const stopPeer = (): void => {
      if (requestSent && !peerCancelled) {
        peerCancelled = true;
        ControlSignals.deliver(
          callId,
          isReplaced(callerSignal.reason) || isReplaced(peerStop?.reason)
            ? "replace"
            : "cancel",
          user,
          logger,
          instanceId,
        );
      }
    };
    const onCallerAbort = (): void => {
      callerAborted.resolve("caller-aborted");
      stopPeer();
    };
    peerStop?.addEventListener("abort", stopPeer, { once: true });
    const stopCancelledWait = (
      stage: "before-dispatch" | "awaiting-result",
    ): PhaseResult => {
      PendingCalls.discard(callId);
      void closeMediaOffer("failed", true).catch((error: Error) => {
        logger.error("[Media] Could not close a stopped peer media call", {
          callId,
          error: error.message,
        });
      });
      // The caller stopped (user stop, closed client): the peer got a cancel
      // once the request had left, and nobody waits for this answer (prod
      // 06544f31: cortex-exec on a peer, stopped while awaiting its result).
      logger.info(OperationalOutcome.REMOTE_WAIT_CALLER_CANCELLED, {
        toolName,
        stage,
        peerCancelled,
        refusalDetail: { instanceId, callId },
      });
      return {
        kind: "return",
        value: fail({
          message: t("executeTool.post.errors.network.title"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        }),
      };
    };
    if (callerSignal.aborted) {
      onCallerAbort();
    } else {
      callerSignal.addEventListener("abort", onCallerAbort, { once: true });
    }

    const definedTimeoutMs = dispatchToolDef?.timeoutMs;
    const unboundedInlineMs = isCliPlatform(platform)
      ? RemoteDispatch.CLI_MAX_INLINE_MS
      : RemoteDispatch.NO_TIMEOUT_INLINE_MS;
    const inlineTimeoutMs = waitsForRelay
      ? 0
      : definedTimeoutMs === 0
        ? unboundedInlineMs
        : (definedTimeoutMs ?? RemoteDispatch.DEFAULT_INLINE_TIMEOUT_MS);
    let readyTimer: ReturnType<typeof setTimeout> | undefined;
    let inlineTimer: ReturnType<typeof setTimeout> | undefined;
    let stopPresenceWatch: (() => void) | undefined;
    let raced:
      | PendingCallResult
      | null
      | { loss: KeyedSignalLoss }
      | { relayOwnerLost: true; peerPresence?: PeerPresence }
      | "caller-aborted";
    let waitStartedAt: number | undefined;
    let waitSettled = false;
    let lastPeerBeat: number | undefined;
    const peerBeats = waitsForRelay
      ? RelayHeartbeats.subscribe(callId, instanceId, user, logger, () => {
          lastPeerBeat = performance.now();
        })
      : undefined;
    try {
      // Do not dispatch a job if its result cannot reach this process.
      const preflightLoss = await Promise.race([
        Promise.all([resultSub.ready, peerBeats?.ready, mediaSub?.ready]).then(
          () => null,
        ),
        resultSub.lost,
        ...(peerBeats ? [peerBeats.lost] : []),
        callerAborted.promise,
        new Promise<null>((resolve) => {
          readyTimer = setTimeout(
            () => resolve(null),
            RemoteDispatch.RESULT_CHANNEL_READY_MS,
          );
        }),
      ]);
      clearTimeout(readyTimer);
      if (
        preflightLoss === "caller-aborted" ||
        callerSignal.aborted ||
        peerStop?.aborted
      ) {
        return stopCancelledWait("before-dispatch");
      }
      if (preflightLoss) {
        PendingCalls.discard(callId);
        return {
          kind: "return",
          value: RemoteDispatch.resultChannelLostFail({
            loss: preflightLoss,
            toolName,
            instanceId,
            callId,
            stage: "before-dispatch",
            t,
            logger,
          }),
        };
      }

      requestSent = true;
      const sent = await Promise.race([
        emitToolRequest({
          callId,
          targetInstanceId: instanceId,
          userId: user.id,
          toolName,
          input: strippedInput,
          callbackMode,
          callerPlatform: platform,
          callerSkillId: toolExecutionContext.skillId ?? null,
          callerFavoriteId: toolExecutionContext.favoriteId ?? null,
          callerFileWord: fileWord,
          mediaReceiptSignalId: mediaSignalId,
          ...(waitsForRelay ? { relayHeartbeat: true } : {}),
          toolExecutionContext,
          locale,
          logger,
          user,
        }),
        callerAborted.promise,
      ]);
      if (sent === "caller-aborted") {
        return stopCancelledWait("awaiting-result");
      }

      waitStartedAt = performance.now();
      const timeoutSignals =
        inlineTimeoutMs === 0
          ? []
          : [
              new Promise<null>((resolve) => {
                inlineTimer = setTimeout(() => resolve(null), inlineTimeoutMs);
              }),
            ];
      const offline = Promise.withResolvers<{
        relayOwnerLost: true;
        peerPresence?: PeerPresence;
      }>();
      if (waitsForRelay) {
        let checking = false;
        stopPresenceWatch = onRunHeartbeat(() => {
          // A legacy peer never negotiated this heartbeat. Only expire an
          // owner that announced itself and subsequently stopped beating.
          if (
            lastPeerBeat !== undefined &&
            performance.now() - lastPeerBeat >= RUN_HEARTBEAT_EXPIRY_MS
          ) {
            offline.resolve({ relayOwnerLost: true });
            return;
          }
          if (checking || connInfo.transportMode !== "reverse-ws") {
            return;
          }
          checking = true;
          void PeerPresenceRepository.resolve({
            userId: user.id,
            transportMode: connInfo.transportMode,
            remoteUserId: connInfo.remoteUserId,
            logger,
          })
            .then((peerPresence) => {
              if (peerPresence.state === "offline") {
                offline.resolve({ relayOwnerLost: true, peerPresence });
              }
              return undefined;
            })
            .finally(() => {
              checking = false;
            });
        });
      }
      const resultSignal: Promise<PendingCallResult> = resultSub.signal.then(
        (result) => ({
          status: result.status,
          output: result.output,
        }),
      );
      const lostSignals = [
        resultSub.lost,
        ...(peerBeats ? [peerBeats.lost] : []),
      ];
      const mediaReady = mediaSub
        ? [
            mediaSub.signal.then(() => {
              mediaAccepted = true;
              return null;
            }),
          ]
        : [];
      raced = await Promise.race([
        resultSignal,
        ...mediaReady,
        ...timeoutSignals,
        offline.promise,
        ...lostSignals.map((signal) => signal.then((loss) => ({ loss }))),
        callerAborted.promise,
      ]);
      if (
        raced === null ||
        (raced !== "caller-aborted" &&
          ("loss" in raced || "relayOwnerLost" in raced))
      ) {
        // The channel can disappear while a peer result is already committed
        // on a sibling process. Recover that result before declaring failure
        // or turning the inline call into a parked continuation.
        const reconciled = await Promise.race([
          PendingCalls.getReconciled(callId),
          callerAborted.promise,
        ]);
        if (reconciled === "caller-aborted") {
          raced = reconciled;
        } else if (reconciled?.result) {
          raced = reconciled.result;
        }
      }
      waitSettled = true;
    } finally {
      if (!waitSettled) {
        PendingCalls.discard(callId);
      }
      clearTimeout(readyTimer);
      clearTimeout(inlineTimer);
      stopPresenceWatch?.();
      callerSignal.removeEventListener("abort", onCallerAbort);
      peerStop?.removeEventListener("abort", stopPeer);
      resultSub.cancel();
      mediaSub?.cancel();
      peerBeats?.cancel();
    }
    if (
      mediaPeer &&
      raced !== "caller-aborted" &&
      (raced === null || !("status" in raced)) &&
      (await PeerMediaDelivery.isProviderAccepted(callId, user.id))
    ) {
      mediaAccepted = true;
      raced = null;
    }
    const settledResult = raced;
    const waitMs =
      waitStartedAt === undefined
        ? null
        : Math.round(performance.now() - waitStartedAt);
    // No answer inside the inline wait: before parking for a late result, ask
    // whether the peer can still deliver one. Its socket gone (closed, or
    // silent past the heartbeat deadline) means the request leg is dead.
    const presenceAfterWait =
      settledResult === null && !mediaAccepted
        ? await PeerPresenceRepository.resolve({
            userId: user.id,
            transportMode: connInfo.transportMode,
            remoteUserId: connInfo.remoteUserId,
            logger,
          })
        : null;
    const lostRelayOwner =
      settledResult !== null &&
      settledResult !== "caller-aborted" &&
      "relayOwnerLost" in settledResult;
    const lostPresence = lostRelayOwner
      ? settledResult.peerPresence
      : presenceAfterWait?.state === "offline"
        ? presenceAfterWait
        : undefined;
    if (waitMs !== null) {
      // Whose time a long tool step was: the peer's answer, its silence past
      // the inline wait, or a lost result channel (turn-timing.ts).
      recordRemoteDispatchReceipt(toolExecutionContext, {
        instanceId,
        outcome:
          settledResult === "caller-aborted"
            ? "cancelled"
            : lostPresence || lostRelayOwner
              ? "peer-lost"
              : settledResult === null
                ? "wait-upgraded"
                : "loss" in settledResult
                  ? "result-channel-lost"
                  : settledResult.status === "failed"
                    ? "failed"
                    : "result",
        requestTransport: connInfo.transportMode,
        resultTransport: connInfo.remoteTransportMode,
        inlineTimeoutMs,
        waitMs,
      });
    }
    if (lostRelayOwner || lostPresence) {
      // Same settle as every other lost remote call: an error row with the
      // peer and transports, and the caller gets the failure now. The stream
      // is live and blocked right here, so the failure IS the revival.
      PendingCalls.discard(callId);
      if (lostPresence) {
        logRemotePeerLost(logger, {
          stage: "inline-wait",
          instanceId,
          toolName,
          callId,
          runId: toolExecutionContext.streamRunId ?? null,
          callbackMode,
          requestTransport: connInfo.transportMode,
          resultTransport: connInfo.remoteTransportMode,
          peerPresence: lostPresence,
          waitedMs: waitMs,
          revived: true,
        });
      } else {
        logger.error("[RouteExecute] Remote relay owner stopped heartbeating", {
          callId,
          instanceId,
          toolName,
          lastHeartbeatAgeMs:
            lastPeerBeat === undefined
              ? null
              : Math.round(performance.now() - lastPeerBeat),
        });
      }
      return {
        kind: "return",
        value: withRouteFailureSource(
          fail({
            message: t("executeTool.post.errors.peerLost.detail", {
              instanceId,
              toolName,
            }),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
          "handler-result",
          "remote-peer-lost",
          { transport: connInfo.transportMode, peerPresence: lostPresence },
        ),
      };
    }
    if (settledResult === "caller-aborted") {
      return stopCancelledWait("awaiting-result");
    }
    if (settledResult !== null && "loss" in settledResult) {
      PendingCalls.discard(callId);
      return {
        kind: "return",
        value: RemoteDispatch.resultChannelLostFail({
          loss: settledResult.loss,
          toolName,
          instanceId,
          callId,
          stage: "awaiting-result",
          t,
          logger,
        }),
      };
    }
    const inlineResult =
      settledResult !== null && "status" in settledResult
        ? settledResult
        : null;

    if (!inlineResult) {
      // WAIT → wakeUp auto-upgrade: the tool is still running on the remote.
      // Attach revival context so a late result event (or the deadline backstop)
      // revives the parked thread instead of failing.
      // With a thread and tool message the call is really parked below and
      // the late result revives the thread: the designed outcome of a long
      // remote tool. Without them nothing resumes, so that stays a warning.
      const parksForResume = Boolean(
        effectiveToolMessageId && effectiveThreadId,
      );
      const logMessage = parksForResume
        ? OperationalOutcome.REMOTE_WAIT_UPGRADED_TO_WAKE_UP
        : "[RouteExecute] Remote inline wait timed out — auto-upgrading to wakeUp";
      const logContext = {
        toolName,
        instanceId,
        callId,
        inlineTimeoutMs,
        callbackMode,
        requestTransport: connInfo.transportMode,
        resultTransport: connInfo.remoteTransportMode,
        hasResumeThread: Boolean(effectiveThreadId),
        hasResumeToolMessage: Boolean(effectiveToolMessageId),
      };
      if (parksForResume) {
        logger.info(logMessage, logContext);
      } else {
        logger.warn(logMessage, logContext);
      }
      if (effectiveToolMessageId && effectiveThreadId) {
        await watchForAnswer();
        if (mediaAccepted) {
          await RemoteDispatch.storePendingCallId(
            effectiveToolMessageId,
            callId,
            logger,
            false,
          );
          toolExecutionContext.waitingForRemoteResult = true;
          return {
            kind: "return",
            value: success({ taskId: callId }),
          };
        }
        if (mediaPeer) {
          await db
            .update(cronTasks)
            .set({
              taskInput: drizzleSql`jsonb_set(
              ${cronTasks.taskInput} || ${JSON.stringify({ callbackMode: CallbackMode.WAKE_UP })}::jsonb,
              '{mediaPeer,offerPending}', 'false'::jsonb
            )`,
            })
            .where(eq(cronTasks.id, mediaPark));
        }
        await TaskCompletion.parkResumeStreamTask({
          taskId: callId,
          callbackMode: CallbackMode.WAKE_UP,
          threadId: effectiveThreadId,
          toolMessageId: effectiveToolMessageId,
          leafMessageId: toolExecutionContext.leafMessageId ?? null,
          modelId: resolvedModelId,
          skillId: toolExecutionContext.skillId ?? null,
          favoriteId: toolExecutionContext.favoriteId ?? null,
          subAgentDepth: toolExecutionContext.subAgentDepth ?? 0,
          ownerUserId: user.id,
          selfInstanceId: null,
          logger,
        });
        // Now a REAL park: flip the inline marker so a late result event (in any
        // process) revives the parked thread via reviveFromToolMessage.
        await RemoteDispatch.storePendingCallId(
          effectiveToolMessageId,
          callId,
          logger,
          false,
        );
        // A result received while the park was being written may have found
        // only the inline anchor. Activate the park from that receipt.
        const lateResult = (await PendingCalls.getReconciled(callId))?.result;
        if (lateResult) {
          void TaskCompletion.enableAndFireParkedResumeTask({
            taskId: callId,
            status: lateResult.status,
            output:
              lateResult.status === "completed"
                ? PendingCalls.peelReceiverEnvelope(lateResult.output)
                : lateResult.output,
            locale,
            logger,
            abortSignal: new AbortController().signal,
            expectedUserId: user.id,
          }).catch((error: Error) => {
            logger.error("[RouteExecute] Remote WAIT park revival failed", {
              callId,
              error: error.message,
            });
          });
        }
      }
      // Keep the call alive — do NOT discard.
      return {
        kind: "return",
        value: success({
          taskId: callId,
          hint: DISPATCH_HINTS.waitUpgradedToWakeUp,
        }),
      };
    }

    PendingCalls.discard(callId);
    await closeMediaOffer(inlineResult.status);
    if (inlineResult.status === "failed") {
      // The receiver relays its fail() message inside the result payload —
      // surface it (e.g. "Read-Only") instead of an opaque local error. When
      // the payload carries the ORIGINAL errorType (errorKey/errorCode), keep
      // it — a remote 403 (insufficient credits, forbidden tool) must stay a
      // 403 through every relay hop, never degrade to a generic 5xx.
      const failedOutput = inlineResult.output;
      const remoteMessage =
        failedOutput && typeof failedOutput["message"] === "string"
          ? failedOutput["message"]
          : undefined;
      const remoteErrorCode =
        failedOutput && typeof failedOutput["errorCode"] === "number"
          ? failedOutput["errorCode"]
          : null;
      const inferenceAccess = inferenceAccessRefusalSchema.safeParse(
        failedOutput?.["inferenceAccess"],
      );
      const remoteErrorKey = failedOutput?.["errorKey"];
      const preservedErrorType =
        remoteErrorCode !== null
          ? (Object.values(ErrorResponseTypes).find(
              (candidate) =>
                candidate.errorCode === remoteErrorCode &&
                candidate.errorKey === remoteErrorKey,
            ) ??
            Object.values(ErrorResponseTypes).find(
              (candidate) => candidate.errorCode === remoteErrorCode,
            ))
          : undefined;
      return {
        kind: "return",
        value: withPeerFailure(
          fail({
            message: remoteMessage
              ? t("executeTool.post.errors.remoteFailed.detail", {
                  message: remoteMessage,
                  toolName,
                })
              : t("executeTool.post.errors.notFound.detail", { toolName }),
            errorType:
              preservedErrorType ?? ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
            inferenceAccess: inferenceAccess.success
              ? inferenceAccess.data
              : undefined,
          }),
          failedOutput,
          { toolName, transport: connInfo.transportMode },
        ),
      };
    }
    // Same shape as a local execute-tool call: { result: ... }. The receiver
    // relays its own execute() data ({ result: <tool output> }) as the wire
    // result, so peel that wrapper - otherwise the tool output arrives nested
    // one level too deep ({ result: { result: ... } }).
    const wireOutput = inlineResult.output ?? {};
    const wireKeys = Object.keys(wireOutput);
    const toolOutput =
      wireKeys.length === 1 && wireKeys[0] === "result"
        ? wireOutput["result"]
        : wireOutput;
    return {
      kind: "return",
      value: success({
        result: reviveRemoteResultDates(
          toolOutput ?? {},
          dispatchToolDef?.responseSchema,
        ),
      }),
    };
  }
}
