/**
 * The process side of a media tool call in a stored chat: from the moment the
 * provider accepted the job, any process can finish it (./repository).
 *
 * Accepted: the job and the call's parked resume task are stored. Finished
 * here: this process ends the parked task itself and returns the result as
 * always. Process leaving (deploy drain, restart): it lets go of the job, the
 * turn parks and stops holding the drain. Process gone: the heartbeat stops.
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
import { CallbackMode } from "next-vibe/execute-tool/constants";
import { watchRemoteWakeUp } from "next-vibe/execute-tool/repository/remote-wake-ups";
import { toolCancelledResult } from "next-vibe/execute-tool/tool-cancel";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isProcessLeaving } from "next-vibe/platforms/web/drain";

import {
  AbortReason,
  isStreamAbort,
} from "../../../ai-stream/repository/run-state/constants";
import { toolCallTarget } from "../../../ai-stream/repository/tools/tool-failure-log";
import { chatMessages, chatThreads } from "../../../chat/db";
import { ThreadStreamingState } from "../../../chat/enum";
import type { ApiProvider } from "../../../models/models";
import type { MediaCallScope } from "../../shared/media-call-scope";
import type { CreateKind } from "../create-kinds";
import { scopedTranslation } from "../i18n";
import { mediaJobKind, mediaJobRoutes } from "../recover-job/repository";
import { canRetrieveMediaJob } from "../recover-job/retrieve";
import { hasStoredToolMessage, showCutOffResult } from "./cut-off-call";
import { mediaCallJobs, type MediaCallReservation } from "./db";
import { closeMediaCall, MEDIA_KIND_ALIAS, mediaCallTaskId } from "./park";

interface LiveMediaCallParams {
  kind: CreateKind;
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
  toolExecutionContext: ToolExecutionContext;
}

export class LiveMediaCall implements MediaCallScope {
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
    this.enclosingCall = p.toolExecutionContext.enclosingCall;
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
    if (!toolMessageId || !(await this.delivery)) {
      return;
    }
    const { user, logger } = this.p;
    await showCutOffResult({ toolMessageId, result, user, logger }).catch(
      (error: Error) => {
        logger.error(
          "[MediaStudio] Could not show a finished chat media call",
          {
            kind: this.p.kind,
            toolMessageId,
            error: parseError(error).message,
          },
        );
      },
    );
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
      const result = await Promise.race([generate(), this.released.promise]);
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
      await this.showIfCutOff(result);
      return result;
    } finally {
      this.running = false;
      const shutdownReason = (): boolean => {
        const signal = toolExecutionContext.abortSignal;
        return (
          signal.reason instanceof Error &&
          isStreamAbort(signal.reason) &&
          signal.reason.reason === AbortReason.SERVER_SHUTDOWN
        );
      };
      const cutOffByShutdown = !completed && shutdownReason();
      await this.end(completed, cutOffByShutdown);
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
    apiProvider?: ApiProvider,
  ): Promise<void> {
    const { user, locale, logger, toolExecutionContext } = this.p;
    const kind = mediaJobKind(this.p.kind);
    const { threadId } = toolExecutionContext;
    const toolMessageId = this.enclosingCall?.toolMessageId;
    const quote = this.quote;
    const modelId = quote?.modelId;
    if (
      !kind ||
      !modelId ||
      !quote ||
      !apiProvider ||
      !providerJobId ||
      !threadId ||
      !toolMessageId ||
      user.isPublic ||
      toolExecutionContext.rootFolderId === DefaultFolderId.INCOGNITO ||
      toolExecutionContext.onAsyncTaskSettled
    ) {
      return;
    }
    const route = mediaJobRoutes(kind, modelId).find(
      (candidate) =>
        candidate.apiProvider === apiProvider &&
        canRetrieveMediaJob(kind, candidate),
    );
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
    if (!this.canBeAskedAgain) {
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
        toolName !== MEDIA_KIND_ALIAS[kind] ||
        toolExecutionContext.abortSignal.aborted ||
        (!this.enclosingCall?.taskId &&
          (message.streamingState !== ThreadStreamingState.STREAMING ||
            message.runId !== toolExecutionContext.streamRunId))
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
