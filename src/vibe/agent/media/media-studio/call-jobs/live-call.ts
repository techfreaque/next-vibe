/**
 * The process side of a media tool call in a stored chat: from the moment the
 * provider accepted the job, any process can finish it (./repository).
 *
 * Accepted: the job and the call's parked resume task are stored. Finished
 * here: this process ends the parked task itself and returns the result as
 * always. Process leaving (deploy drain, restart): it lets go of the job, the
 * turn parks and stops holding the drain. Process gone: the heartbeat stops.
 *
 * Stopped by the person: before the paid request it is never sent. After it
 * the provider cannot take it back, so the work goes on without the turn and
 * the finished file lands on the call's tool message (./cut-off-call).
 */

import "server-only";

import { and, eq, isNull } from "drizzle-orm";
import {
  DefaultFolderId,
  type EnclosingCall,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import { persistRunHeartbeat } from "next-vibe/core/run-liveness";
import type { WidgetData } from "next-vibe/core/utils/json";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  CallbackMode,
  EXECUTE_TOOL_ALIAS,
} from "next-vibe/execute-tool/constants";
import { watchRemoteWakeUp } from "next-vibe/execute-tool/repository/remote-wake-ups";
import {
  isToolCancellation,
  toolCancelledError,
  toolCancelledResult,
} from "next-vibe/execute-tool/tool-cancel";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isProcessLeaving } from "next-vibe/platforms/web/drain";
import { holdInFlightRequest } from "next-vibe/platforms/web/in-flight-requests";

import {
  AbortReason,
  isStreamAbort,
} from "../../../ai-stream/repository/run-state/constants";
import { toolCallTarget } from "../../../ai-stream/repository/tools/tool-failure-log";
import { chatMessages, chatThreads } from "../../../chat/db";
import { ThreadStreamingState } from "../../../chat/enum";
import { inheritChatMediaNames } from "../../../chat/storage/chat-media-names";
import { ApiProvider } from "../../../models/models";
import { inheritCallMessages } from "../../../tools/fetch-url-content/address-origin";
import {
  type MediaCallScope,
  openMediaCalls,
} from "../../shared/media-call-scope";
import { MEDIA_TOOL_NAMES } from "../../shared/media-tool-names";
import type { CreateKind } from "../create-kinds";
import { scopedTranslation } from "../i18n";
import { mediaJobKind, mediaJobRoutes } from "../recover-job/repository";
import { canRetrieveMediaJob } from "../recover-job/retrieve";
import { hasStoredToolMessage, showCutOffResult } from "./cut-off-call";
import { mediaCallJobs, type MediaCallReservation } from "./db";
import {
  closeMediaCall,
  keepMediaCallAfterStop,
  MEDIA_KIND_ALIAS,
  mediaCallTaskId,
} from "./park";

interface LiveMediaCallParams {
  kind: CreateKind;
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
  toolExecutionContext: ToolExecutionContext;
}

/** A deploy or restart took the process away: nobody asked for an end. */
function isShutdown(signal: AbortSignal): boolean {
  return (
    signal.reason instanceof Error &&
    isStreamAbort(signal.reason) &&
    signal.reason.reason === AbortReason.SERVER_SHUTDOWN
  );
}

export class LiveMediaCall implements MediaCallScope {
  /** What the generation runs under: a Stop ends it only while it can. */
  readonly toolExecutionContext: ToolExecutionContext;
  private readonly work = new AbortController();
  /** The paid request is out: the provider finishes and bills it. */
  private ordered = false;
  /** Stopped after that: the file is delivered without the turn. */
  private goesOn = false;
  /** A deploy waits for the work of a stopped call as for any request. */
  private endHold: (() => void) | undefined;
  private calledOff = false;
  private readonly stopped = Promise.withResolvers<null>();
  private readonly id = crypto.randomUUID();
  private readonly enclosingCall: EnclosingCall | undefined;
  private quote: Parameters<MediaCallScope["quoted"]>[0] | undefined;
  private reservation: MediaCallReservation | undefined;
  private releaseHold: ((transferred?: boolean) => Promise<void>) | undefined;
  /** Stored with a parked call: another process can finish the job. */
  private stored = false;
  private running = false;
  private backgroundTaskId?: string;
  private canBeAskedAgain = false;
  private write = Promise.resolve();
  private delivery: Promise<boolean> | undefined;
  private stopHeartbeat: (() => void) | undefined;
  private readonly withdrawn = Promise.withResolvers<void>();
  private readonly released = Promise.withResolvers<null>();

  constructor(private readonly p: LiveMediaCallParams) {
    const parent = p.toolExecutionContext;
    this.enclosingCall = parent.enclosingCall;
    this.toolExecutionContext = { ...parent, abortSignal: this.work.signal };
    inheritChatMediaNames(parent, this.toolExecutionContext);
    inheritCallMessages(parent, this.toolExecutionContext);
    if (parent.abortSignal.aborted) {
      this.onAbort();
    } else {
      parent.abortSignal.addEventListener("abort", this.onAbort, {
        once: true,
      });
    }
    const messageId = this.enclosingCall?.toolMessageId;
    if (messageId && this.hasOwnMessage()) {
      openMediaCalls().set(messageId, {
        ordered: false,
        callOff: () => {
          this.calledOff = true;
          this.work.abort(toolCancelledError());
        },
      });
    }
  }

  private readonly onAbort = (): void => {
    const { abortSignal } = this.p.toolExecutionContext;
    if (this.ordered && this.canGoOn() && !isShutdown(abortSignal)) {
      this.goesOn = true;
      this.endHold = holdInFlightRequest();
      this.keepForOthers();
      return;
    }
    this.work.abort(abortSignal.reason);
  };

  /**
   * Whether a stopped call has a place for its file: the stored tool message
   * it was made for. An incognito chat has none, a guest's nobody can finish
   * after a restart, and a tool that makes media on its way to another result
   * shows that result.
   */
  private hasOwnMessage(): boolean {
    const call = this.enclosingCall;
    return (
      call?.toolMessageId !== undefined &&
      call.toolName !== undefined &&
      MEDIA_TOOL_NAMES.has(call.toolName) &&
      (call.outer?.toolName ?? EXECUTE_TOOL_ALIAS) === EXECUTE_TOOL_ALIAS &&
      !this.p.user.isPublic &&
      this.p.toolExecutionContext.rootFolderId !== DefaultFolderId.INCOGNITO
    );
  }

  /** A background call is not under the turn: it delivers through its task. */
  private canGoOn(): boolean {
    return this.hasOwnMessage() && this.enclosingCall?.taskId === undefined;
  }

  order(): boolean {
    if (this.calledOff || this.p.toolExecutionContext.abortSignal.aborted) {
      // A retry or another route after the Stop is a new request.
      this.stopped.resolve(null);
      return false;
    }
    this.ordered = true;
    const open = openMediaCalls().get(this.enclosingCall?.toolMessageId ?? "");
    if (open) {
      open.ordered = true;
    }
    return true;
  }

  /**
   * From here on any server can end the call: with the file if the provider
   * can be asked for it again, otherwise as failed and not charged.
   */
  private keepForOthers(): void {
    this.write = this.write
      .then(async () => {
        if (!this.stored) {
          await this.store("", undefined, true);
          return undefined;
        }
        const { threadId } = this.p.toolExecutionContext;
        const toolMessageId = this.enclosingCall?.toolMessageId;
        if (
          (await keepMediaCallAfterStop(mediaCallTaskId(this.id))) &&
          this.enclosingCall?.handedOver &&
          threadId &&
          toolMessageId
        ) {
          // The turn parked the call, so its end leaves the message alone.
          const { TaskCompletion } =
            await import("next-vibe/execute-tool/repository/completion");
          await TaskCompletion.showStoppedCall(
            { toolMessageId, threadId, goesOn: true },
            this.p.user,
            this.p.logger,
          );
        }
        return undefined;
      })
      .catch((error: Error) => {
        this.p.logger.error(
          "[MediaStudio] Could not keep a stopped chat media call",
          {
            kind: this.p.kind,
            toolMessageId: this.enclosingCall?.toolMessageId,
            error: parseError(error).message,
          },
        );
      });
  }

  quoted(quote: Parameters<MediaCallScope["quoted"]>[0]): void {
    this.quote = quote;
  }

  reserved(
    reservation: MediaCallReservation,
    releaseHold: (transferred?: boolean) => Promise<void>,
  ): void {
    this.reservation = reservation;
    this.releaseHold = releaseHold;
  }

  /** The provider accepted the job under this id. */
  accepted(jobId: string, apiProvider?: ApiProvider): Promise<void> {
    this.write = this.write
      .then(async () => {
        await this.store(jobId.trim(), apiProvider);
        if (
          this.running &&
          this.stored &&
          this.canBeAskedAgain &&
          !this.enclosingCall?.handedOver &&
          (await this.letGo(true))
        ) {
          this.released.resolve(null);
        }
        return undefined;
      })
      .catch((error: Error) => {
        // The call goes on here as before, only without cover for a restart.
        this.p.logger.error("[MediaStudio] Could not store a chat media job", {
          kind: this.p.kind,
          providerJobId: jobId,
          error: parseError(error).message,
        });
      });
    return this.write;
  }

  claimDelivery(): Promise<boolean> {
    this.delivery ??= this.write.then(
      async () =>
        !this.enclosingCall?.handedOver &&
        (await this.canBeShown()) &&
        (!this.stored ||
          this.backgroundTaskId !== undefined ||
          (await closeMediaCall(mediaCallTaskId(this.id), "completed"))),
    );
    return this.delivery;
  }

  /**
   * The chat message of a call that was closed while it still ran. A detached
   * call keeps its dispatch message, its result goes to the task.
   */
  private cutOffMessageId(): string | undefined {
    return this.p.toolExecutionContext.abortSignal.aborted &&
      !this.enclosingCall?.taskId
      ? this.enclosingCall?.toolMessageId
      : undefined;
  }

  private async canBeShown(): Promise<boolean> {
    const messageId = this.cutOffMessageId();
    return messageId === undefined || hasStoredToolMessage(messageId);
  }

  /** Whatever was charged for is shown, also after the call was closed. */
  private async showIfCutOff<T extends WidgetData>(
    result: ResponseType<T>,
  ): Promise<void> {
    const toolMessageId = this.cutOffMessageId();
    // A stopped call that goes on also says how it failed: it still shows
    // that the file is being made.
    if (
      !toolMessageId ||
      !(this.delivery ? await this.delivery : this.goesOn)
    ) {
      return;
    }
    const { user, logger } = this.p;
    if (!result.success && !isToolCancellation(result)) {
      // The turn is over, so its result layer never sees this failure.
      const { TaskCompletion } =
        await import("next-vibe/execute-tool/repository/completion");
      await TaskCompletion.logFailedOutcome({
        toolMessageId,
        output: TaskCompletion.failedOutput(result),
        taskId: mediaCallTaskId(this.id),
        logger,
      });
    }
    await showCutOffResult({
      toolMessageId,
      result,
      // A model that answers in a chat of its own is billed there (quoted 0).
      free: !this.delivery && (this.quote?.credits ?? 0) > 0,
      user,
      logger,
    }).catch((error: Error) => {
      logger.error("[MediaStudio] Could not show a finished chat media call", {
        kind: this.p.kind,
        toolMessageId,
        error: parseError(error).message,
      });
    });
  }

  async betweenPolls(): Promise<void> {
    await this.write;
    if (this.enclosingCall?.handedOver) {
      await new Promise<never>(() => {
        // The provider already belongs to the durable worker.
      });
    }
  }

  /**
   * The call's result, or a result-less answer once this process let the job
   * go: the caller sees `enclosingCall.handedOver` and parks the turn.
   */
  async run<T extends WidgetData>(
    generate: () => Promise<ResponseType<T>>,
  ): Promise<ResponseType<T>> {
    const { locale, toolExecutionContext } = this.p;
    let completed = false;
    this.running = true;
    try {
      const result = await Promise.race([
        generate(),
        this.released.promise,
        this.stopped.promise.then(() => toolCancelledResult(locale)),
      ]).catch(async (error: Error) => {
        const { t } = scopedTranslation.scopedT(locale);
        await this.showIfCutOff(
          fail({
            message: t("failed"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
        );
        return await Promise.reject(error);
      });
      if (!result) {
        await this.releaseHold?.(true);
        const { t } = scopedTranslation.scopedT(locale);
        return fail({
          message: t("runContinues"),
          errorType: ErrorResponseTypes.STILL_RUNNING,
          expected: true,
        });
      }
      if (result.success && !(await this.claimDelivery())) {
        return toolCancelledResult(locale);
      }
      completed = result.success;
      if (!completed) {
        // The generation's own release does not run when it never got to send.
        await this.releaseHold?.();
      }
      await this.showIfCutOff(result);
      return result;
    } finally {
      this.running = false;
      toolExecutionContext.abortSignal.removeEventListener(
        "abort",
        this.onAbort,
      );
      if (this.enclosingCall?.toolMessageId) {
        openMediaCalls().delete(this.enclosingCall.toolMessageId);
      }
      const cutOffByShutdown =
        !completed && isShutdown(toolExecutionContext.abortSignal);
      await this.end(completed, cutOffByShutdown).finally(() => {
        this.endHold?.();
      });
    }
  }

  private async end(
    completed: boolean,
    cutOffByShutdown: boolean,
  ): Promise<void> {
    await this.write;
    this.stopHeartbeat?.();
    if (!this.enclosingCall?.handedOver) {
      this.withdrawn.resolve();
    }
    if (!this.stored || this.enclosingCall?.handedOver) {
      return;
    }
    try {
      if (cutOffByShutdown && this.canBeAskedAgain) {
        await this.letGo(false);
        return;
      }
      if (!this.delivery && !this.backgroundTaskId) {
        await closeMediaCall(
          mediaCallTaskId(this.id),
          completed ? "completed" : "failed",
        );
      }
      await db
        .update(mediaCallJobs)
        .set({ settledAt: new Date() })
        .where(eq(mediaCallJobs.id, this.id));
    } catch (error) {
      this.p.logger.error("[MediaStudio] Could not close a chat media job", {
        id: this.id,
        error: parseError(error).message,
      });
    }
  }

  /** Free the job for the next process. False when nothing is left to do. */
  private async letGo(parksTurn: boolean): Promise<boolean> {
    this.stopHeartbeat?.();
    const [free] = await db
      .update(mediaCallJobs)
      .set({ heartbeatAt: null, handedOverAt: new Date() })
      .where(
        and(eq(mediaCallJobs.id, this.id), isNull(mediaCallJobs.settledAt)),
      )
      .returning({ id: mediaCallJobs.id });
    if (!free) {
      return false;
    }
    if (parksTurn && this.enclosingCall) {
      this.enclosingCall.handedOver = true;
    }
    const { announceDrainHandoff } =
      await import("../../../ai-stream/repository/revival/drain-handoff-signal");
    announceDrainHandoff(mediaCallTaskId(this.id), this.p.user, this.p.logger);
    if (!isProcessLeaving()) {
      const { trackBackgroundWork } =
        await import("next-vibe/core/utils/background-work");
      const { MediaCallJobsRepository } = await import("./repository");
      trackBackgroundWork(
        MediaCallJobsRepository.finish(this.id, { logger: this.p.logger }).then(
          () => undefined,
        ),
      );
    }
    this.p.logger.info("[MediaStudio] Chat media job let go for another node", {
      id: this.id,
      kind: this.p.kind,
      threadId: this.p.toolExecutionContext.threadId,
      parksTurn,
    });
    return true;
  }

  private isDetached(): boolean {
    return this.backgroundTaskId?.startsWith("local-bg") === true;
  }

  private async store(
    providerJobId: string,
    acceptedBy?: ApiProvider,
    /** The turn is over: the file is delivered without it. */
    afterStop = false,
  ): Promise<void> {
    const { user, locale, logger, toolExecutionContext } = this.p;
    const kind = mediaJobKind(this.p.kind);
    const { threadId } = toolExecutionContext;
    const toolMessageId = this.enclosingCall?.toolMessageId;
    const quote = this.quote;
    const modelId = quote?.modelId;
    const apiProvider =
      acceptedBy ??
      Object.values(ApiProvider).find(
        (provider) => provider === quote?.apiProvider,
      );
    if (
      !kind ||
      !modelId ||
      !quote ||
      !apiProvider ||
      (!providerJobId && !afterStop) ||
      !threadId ||
      !toolMessageId ||
      user.isPublic ||
      toolExecutionContext.rootFolderId === DefaultFolderId.INCOGNITO ||
      toolExecutionContext.onAsyncTaskSettled
    ) {
      return;
    }
    const route = providerJobId
      ? mediaJobRoutes(kind, modelId).find(
          (candidate) =>
            candidate.apiProvider === apiProvider &&
            canRetrieveMediaJob(kind, candidate),
        )
      : undefined;
    this.canBeAskedAgain = route !== undefined;
    const job = {
      apiProvider,
      providerModel: route?.providerModel,
      providerJobId: route ? providerJobId : null,
      reservation: this.reservation,
    };
    if (this.stored) {
      await db
        .update(mediaCallJobs)
        .set(job)
        .where(eq(mediaCallJobs.id, this.id));
      return;
    }
    if (!this.canBeAskedAgain && !afterStop) {
      return;
    }
    const backgroundTaskId = this.enclosingCall?.taskId;
    const mode = backgroundTaskId
      ? (toolExecutionContext.callerCallbackMode ?? CallbackMode.WAKE_UP)
      : CallbackMode.WAIT;
    const taskId = backgroundTaskId ?? mediaCallTaskId(this.id);
    this.stored = await db.transaction(async (tx) => {
      const [message] = await tx
        .select({
          metadata: chatMessages.metadata,
          model: chatMessages.model,
          skill: chatMessages.skill,
          streamingState: chatThreads.streamingState,
          runId: chatThreads.streamingRunId,
        })
        .from(chatMessages)
        .innerJoin(chatThreads, eq(chatThreads.id, chatMessages.threadId))
        .where(
          and(
            eq(chatMessages.id, toolMessageId),
            eq(chatThreads.id, threadId),
            eq(chatThreads.userId, user.id),
            // A thread that runs for another instance is resumed over there.
            isNull(chatThreads.originInstanceId),
            isNull(chatThreads.loopInstanceId),
          ),
        )
        .limit(1)
        .for("update", { of: chatThreads });
      const toolCall = message?.metadata?.toolCall;
      const toolName =
        toolCall &&
        (toolCallTarget(toolCall.toolName, toolCall.args) ?? toolCall.toolName);
      // A tool that makes media on its way to another result is not this call.
      if (
        !message ||
        (!afterStop &&
          (toolName !== MEDIA_KIND_ALIAS[kind] ||
            toolExecutionContext.abortSignal.aborted ||
            (!this.enclosingCall?.taskId &&
              (message.streamingState !== ThreadStreamingState.STREAMING ||
                message.runId !== toolExecutionContext.streamRunId))))
      ) {
        return false;
      }
      const { TaskCompletion } =
        await import("next-vibe/execute-tool/repository/completion");
      await TaskCompletion.parkResumeStreamTask({
        taskId,
        callbackMode: mode,
        threadId,
        toolMessageId,
        leafMessageId: toolExecutionContext.leafMessageId ?? null,
        modelId: message.model,
        skillId: message.skill ?? toolExecutionContext.skillId ?? null,
        favoriteId: toolExecutionContext.favoriteId ?? null,
        subAgentDepth: toolExecutionContext.subAgentDepth,
        ownerUserId: user.id,
        selfInstanceId: null,
        logger,
        transaction: tx,
      });
      if (afterStop) {
        await keepMediaCallAfterStop(taskId, tx);
      }
      await tx.insert(mediaCallJobs).values({
        ...job,
        id: this.id,
        userId: user.id,
        threadId,
        toolMessageId,
        runId: toolExecutionContext.streamRunId ?? null,
        backgroundTaskId: backgroundTaskId ?? null,
        kind,
        model: modelId,
        credits: quote.credits,
        locale,
        heartbeatAt: new Date(),
      });
      return true;
    });
    if (!this.stored) {
      return;
    }
    this.backgroundTaskId = backgroundTaskId;
    if (!this.isDetached()) {
      // The waiter can live in this process while any worker delivers the result.
      void watchRemoteWakeUp({
        callId: taskId,
        threadId,
        withdrawn: this.withdrawn.promise,
        user,
        logger,
      });
    }
    this.stopHeartbeat = persistRunHeartbeat(
      async (at) => {
        await db
          .update(mediaCallJobs)
          .set({ heartbeatAt: at })
          .where(eq(mediaCallJobs.id, this.id));
      },
      (error) => {
        logger.error("[MediaStudio] Chat media job heartbeat failed", {
          id: this.id,
          error: parseError(error).message,
        });
      },
    );
  }
}
