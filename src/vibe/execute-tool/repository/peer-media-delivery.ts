import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";

import { chatThreads } from "../../agent/chat/db";
import { ThreadStreamingState } from "../../agent/chat/enum";
import type { CountryLanguage } from "../../core/i18n/core/config";
import type { RemoteEventHandlerProps } from "../../core/route/handler-realtime";
import { trackBackgroundWork } from "../../core/utils/background-work";
import type { WidgetData } from "../../core/utils/json";
import { db } from "../../database";
import type {
  JwtPayloadType,
  JwtPrivatePayloadType,
} from "../../identity/auth/types";
import type { EndpointLogger } from "../../logger/types";
import { createEndpointEmitter } from "../../realtime/core/emitter";
import { cronTasks } from "../../tasks/cron/db";
import { CronTaskStatus } from "../../tasks/enum";
import { CallbackMode } from "../constants";
import { pendingCallResults } from "../db";
import executeDefinition from "../definition";
import { TaskCompletion } from "./completion";
import { pendingResultKey } from "./inbound-guards";
import { PendingCalls } from "./pending-calls";
import { ResultSignals } from "./result-signals";
import { PARKED_RESUME_TASK_PREFIX } from "./task-id";

const peerSchema = z.object({
  instanceId: z.string(),
  signalId: z.uuid(),
  offerPending: z.boolean().optional(),
  receiptId: z.uuid().optional(),
});

export class PeerMediaDelivery {
  static async handleAcknowledgement({
    payload,
    originInstanceId,
    user,
    logger,
  }: RemoteEventHandlerProps<
    typeof executeDefinition.POST,
    "tool-media-delivered"
  >): Promise<void> {
    const { PeerMediaJobsRepository } =
      await import("../../agent/media/media-studio/call-jobs/peer-repository");
    await PeerMediaJobsRepository.acknowledge({
      id: payload.receiptId,
      callId: payload.callId,
      accepted: payload.accepted,
      requester: originInstanceId,
      userId: user.id,
      logger,
    });
  }

  static acknowledge(params: {
    callId: string;
    receiptId: string;
    instanceId: string;
    accepted: boolean;
    user: JwtPayloadType;
    logger: EndpointLogger;
  }): void {
    const { callId, receiptId, accepted, instanceId, user, logger } = params;
    createEndpointEmitter(executeDefinition.POST, logger, user, {
      targetInstanceId: instanceId,
    })("tool-media-delivered", { payload: { callId, receiptId, accepted } });
  }

  static async isProviderAccepted(
    callId: string,
    userId: string,
  ): Promise<boolean> {
    const [row] = await db
      .select({ id: cronTasks.id })
      .from(cronTasks)
      .where(
        and(
          eq(cronTasks.id, `${PARKED_RESUME_TASK_PREFIX}${callId}`),
          eq(cronTasks.userId, userId),
          sql`${cronTasks.taskInput}#>>'{mediaPeer,receiptId}' IS NOT NULL`,
        ),
      )
      .limit(1);
    return row !== undefined;
  }

  static async recordAcceptance(params: {
    callId: string;
    receiptId: string;
    signalId: string;
    instanceId: string;
    user: JwtPayloadType;
    logger: EndpointLogger;
  }): Promise<void> {
    const { callId, receiptId, signalId, instanceId, user } = params;
    if (user.isPublic || !z.uuid().safeParse(receiptId).success) {
      return;
    }
    const [parked] = await db
      .update(cronTasks)
      .set({
        taskInput: sql`jsonb_set(${cronTasks.taskInput}, '{mediaPeer}',
          ${cronTasks.taskInput}->'mediaPeer' || ${JSON.stringify({ receiptId, offerPending: false })}::jsonb)`,
      })
      .where(
        and(
          eq(cronTasks.id, `${PARKED_RESUME_TASK_PREFIX}${callId}`),
          eq(cronTasks.userId, user.id),
          sql`${cronTasks.taskInput}#>>'{mediaPeer,instanceId}' = ${instanceId}`,
          sql`${cronTasks.taskInput}#>>'{mediaPeer,signalId}' = ${signalId}`,
          sql`coalesce(${cronTasks.taskInput}#>>'{mediaPeer,receiptId}', ${receiptId}) = ${receiptId}`,
        ),
      )
      .returning({ status: cronTasks.lastExecutionStatus });
    if (parked?.status === CronTaskStatus.CANCELLED) {
      PeerMediaDelivery.acknowledge({ ...params, accepted: false });
    }
  }

  static async acceptResult(params: {
    callId: string;
    receiptId: string;
    instanceId: string;
    status: "completed" | "failed";
    output: Record<string, WidgetData> | null;
    user: JwtPayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
  }): Promise<void> {
    const {
      callId,
      receiptId,
      instanceId,
      status,
      output,
      user,
      locale,
      logger,
    } = params;
    if (user.isPublic) {
      return;
    }
    const accountCallId = pendingResultKey(user.id, callId);
    const parkedId = `${PARKED_RESUME_TASK_PREFIX}${callId}`;
    const toolOutput =
      status === "completed"
        ? PendingCalls.peelReceiverEnvelope(output)
        : output;
    const decision = await db.transaction(async (tx) => {
      const [parked] = await tx
        .select({
          input: cronTasks.taskInput,
        })
        .from(cronTasks)
        .where(and(eq(cronTasks.id, parkedId), eq(cronTasks.userId, user.id)))
        .for("update");
      const [old] = await tx
        .select({
          receipt: pendingCallResults.mediaReceiptId,
          accepted: pendingCallResults.mediaAccepted,
          peer: pendingCallResults.mediaPeerId,
        })
        .from(pendingCallResults)
        .where(eq(pendingCallResults.callId, accountCallId));
      if (
        old?.receipt === receiptId &&
        old.peer === instanceId &&
        old.accepted !== null
      ) {
        return { accepted: old.accepted, fresh: false, wake: false, end: null };
      }

      const peer = peerSchema.safeParse(parked?.input["mediaPeer"]);
      if (
        !parked ||
        !peer.success ||
        peer.data.instanceId !== instanceId ||
        peer.data.offerPending
      ) {
        return null;
      }
      if (peer.data.receiptId && peer.data.receiptId !== receiptId) {
        return null;
      }
      const accepted = !old && parked.input["wakeUpStatus"] === undefined;
      const mode = parked.input["callbackMode"];
      const threadId = parked.input["threadId"];
      const toolMessageId = parked.input["wakeUpToolMessageId"];
      const end =
        accepted &&
        mode === CallbackMode.END_LOOP &&
        typeof threadId === "string" &&
        typeof toolMessageId === "string"
          ? { threadId, toolMessageId }
          : null;
      const wake =
        accepted &&
        mode !== CallbackMode.DETACH &&
        mode !== CallbackMode.END_LOOP;
      if (
        accepted &&
        // A stopped turn does not wait for it, whatever the thread does now.
        parked.input["turnStopped"] !== true &&
        (mode === CallbackMode.WAIT || mode === CallbackMode.END_LOOP) &&
        typeof threadId === "string"
      ) {
        const [thread] = await tx
          .select({ state: chatThreads.streamingState })
          .from(chatThreads)
          .where(eq(chatThreads.id, threadId));
        if (
          thread?.state === ThreadStreamingState.STREAMING ||
          thread?.state === ThreadStreamingState.ABORTING
        ) {
          return null;
        }
      }
      const [recorded] = await tx
        .insert(pendingCallResults)
        .values({
          callId: accountCallId,
          status: accepted ? status : "failed",
          output: accepted ? output : null,
          mediaReceiptId: receiptId,
          mediaAccepted: accepted,
          mediaPeerId: instanceId,
        })
        .onConflictDoNothing()
        .returning();
      if (!recorded && accepted) {
        return null;
      }
      if (accepted) {
        await tx
          .update(cronTasks)
          .set({
            enabled: wake,
            updatedAt: new Date(),
            taskInput: sql`${cronTasks.taskInput} || ${JSON.stringify({
              wakeUpStatus: status,
              mediaRevivalAt: wake ? new Date().toISOString() : undefined,
              wakeUpResult: toolOutput ?? undefined,
            })}::jsonb`,
          })
          .where(eq(cronTasks.id, parkedId));
      }
      return { accepted, fresh: accepted, wake, end };
    });
    if (!decision) {
      return;
    }
    PeerMediaDelivery.acknowledge({ ...params, accepted: decision.accepted });
    if (!decision.fresh) {
      return;
    }
    PendingCalls.complete(callId, { status, output }, user.id);
    ResultSignals.deliver(callId, { status, output }, user, logger);
    if (decision.end) {
      const { threadId, toolMessageId } = decision.end;
      trackBackgroundWork(
        PeerMediaDelivery.endLoop({
          threadId,
          toolMessageId,
          callId,
          status,
          toolOutput,
          user,
          locale,
          logger,
        }),
      );
    }
    if (decision.wake) {
      trackBackgroundWork(
        TaskCompletion.fireSettledParkedResumeTask({
          taskId: callId,
          status,
          output: toolOutput,
          locale,
          logger,
          abortSignal: new AbortController().signal,
        }),
      );
    }
  }
  private static async endLoop(params: {
    threadId: string;
    toolMessageId: string;
    callId: string;
    status: "completed" | "failed";
    toolOutput: Record<string, WidgetData> | null;
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
  }): Promise<void> {
    const {
      threadId,
      toolMessageId,
      callId,
      status,
      toolOutput,
      user,
      locale,
      logger,
    } = params;
    await TaskCompletion.handle({
      threadId,
      toolMessageId,
      taskId: callId,
      callbackMode: CallbackMode.END_LOOP,
      status,
      output: toolOutput,
      ownerUser: user,
      logger,
      directResumeLocale: locale,
      abortSignal: new AbortController().signal,
      modelId: null,
      subAgentDepth: 0,
    });
    const [thread] = await db
      .select({ folder: chatThreads.rootFolderId })
      .from(chatThreads)
      .where(eq(chatThreads.id, threadId));
    if (thread) {
      const [{ processNextQueuedMessage }, { scopedTranslation }] =
        await Promise.all([
          import("../../agent/ai-stream/repository/intake/queue"),
          import("../../agent/ai-stream/stream/i18n"),
        ]);
      await processNextQueuedMessage(
        threadId,
        logger,
        user,
        locale,
        scopedTranslation.scopedT(locale).t,
        thread.folder,
        0,
      );
    }
  }
}
