import "server-only";

import { and, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { RemoteConnectionRepository } from "next-vibe/remote-connection/repository";
import { BACKGROUND_AGENT_PROMPT_ROUTE } from "next-vibe/tasks/background-agent/constants";
import {
  backgroundAgentJobs,
  backgroundAgentMains,
} from "next-vibe/tasks/background-agent/db";
import { backgroundAgentPromptInput } from "next-vibe/tasks/background-agent/input";
import { cronTasks } from "next-vibe/tasks/cron/db";
import {
  CronTaskPriority,
  TaskCategory,
  TaskOutputMode,
} from "next-vibe/tasks/enum";
import { scopedTranslation } from "next-vibe/tasks/i18n";
import { scheduleColumns, scheduleOf } from "next-vibe/tasks/schedule/stored";

import { chatThreads } from "../../../chat/db";
import type { BackgroundAgentSetup } from "./definition";
import type { scopedTranslation as setupTranslation } from "./i18n";
import { ownedBackgroundThread } from "./ownership";

type SetupT = ReturnType<typeof setupTranslation.scopedT>["t"];

export class BackgroundAgentSetupRepository {
  /** Only the signed-in owner may configure it directly, never a tool, cron or peer. */
  static async handle({
    data,
    user,
    platform,
    toolExecutionContext,
    locale,
    logger,
    t,
  }: {
    data: { setup: BackgroundAgentSetup };
    user: JwtPrivatePayloadType;
    platform: Platform;
    toolExecutionContext: ToolExecutionContext | undefined;
    locale: CountryLanguage;
    logger: EndpointLogger;
    t: SetupT;
  }): Promise<
    ResponseType<{
      threadId: string;
      scheduleId?: string;
      executionId?: string;
    }>
  > {
    if (
      user.isPublic ||
      platform === Platform.CRON ||
      toolExecutionContext?.callerToolCallId ||
      toolExecutionContext?.remoteOriginInstanceId ||
      toolExecutionContext?.remoteHttpDispatch ||
      toolExecutionContext?.relayReceiver
    ) {
      return fail({
        message: t("failureDescription"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    return await BackgroundAgentSetupRepository.configure(
      data.setup,
      user,
      locale,
      logger,
    );
  }

  static async configure(
    data: BackgroundAgentSetup,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<
    ResponseType<{
      threadId: string;
      scheduleId?: string;
      executionId?: string;
    }>
  > {
    const { t } = scopedTranslation.scopedT(locale);
    const notFound = fail({
      message: t("errors.repositoryNotFound"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    const conflict = fail({
      message: t("errors.invalidTaskInput"),
      errorType: ErrorResponseTypes.CONFLICT,
    });
    if (!user.roles.includes(UserPermissionRole.ADMIN)) {
      return fail({
        message: t("errors.invalidTaskInput"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    try {
      const instanceId =
        await RemoteConnectionRepository.resolveSystemInstanceId();
      return await db.transaction(async (tx) => {
        // Lock the owner row even before an initial main binding exists.
        const [owner] = await tx
          .select({ id: users.id })
          .from(users)
          .where(eq(users.id, user.id))
          .for("no key update");
        if (!owner) {
          return notFound;
        }
        const mainScope = and(
          eq(backgroundAgentMains.instanceId, instanceId),
          eq(backgroundAgentMains.ownerId, user.id),
        );
        const [main] = await tx
          .select()
          .from(backgroundAgentMains)
          .where(mainScope);

        if (data.action === "main") {
          const threadId =
            data.threadId ?? main?.threadId ?? crypto.randomUUID();
          if (main && threadId !== main.threadId) {
            return conflict;
          }
          if (data.threadId || main) {
            const [thread] = await tx
              .update(chatThreads)
              .set({ syncEligible: false })
              .where(ownedBackgroundThread(threadId, user.id))
              .returning({ id: chatThreads.id });
            if (!thread) {
              return notFound;
            }
          } else {
            await tx.insert(chatThreads).values({
              id: threadId,
              userId: user.id,
              title: data.title,
              rootFolderId: DefaultFolderId.BACKGROUND,
              defaultModel: data.model,
              defaultSkill: data.skill,
              syncEligible: false,
            });
          }
          const settings = {
            model: data.model,
            skill: data.skill,
            instructions: data.instructions ?? null,
          };
          await tx
            .insert(backgroundAgentMains)
            .values({
              instanceId,
              ownerId: user.id,
              threadId,
              ...settings,
            })
            .onConflictDoUpdate({
              target: [
                backgroundAgentMains.instanceId,
                backgroundAgentMains.ownerId,
              ],
              set: settings,
            });
          return success({ threadId });
        }

        if (!main || main.threadId !== data.threadId) {
          return notFound;
        }
        const [thread] = await tx
          .select({ id: chatThreads.id })
          .from(chatThreads)
          .where(ownedBackgroundThread(data.threadId, user.id));
        if (!thread) {
          return notFound;
        }

        if (data.action === "job") {
          await tx
            .insert(backgroundAgentJobs)
            .values({
              id: data.executionId,
              instanceId,
              ownerId: user.id,
              threadId: thread.id,
              kind: data.job,
            })
            .onConflictDoNothing({ target: backgroundAgentJobs.id });
          const [job] = await tx
            .select({ id: backgroundAgentJobs.id })
            .from(backgroundAgentJobs)
            .where(
              and(
                eq(backgroundAgentJobs.id, data.executionId),
                eq(backgroundAgentJobs.instanceId, instanceId),
                eq(backgroundAgentJobs.ownerId, user.id),
                eq(backgroundAgentJobs.threadId, thread.id),
                eq(backgroundAgentJobs.kind, data.job),
              ),
            );
          return job
            ? success({ threadId: thread.id, executionId: job.id })
            : conflict;
        }

        const taskInput = backgroundAgentPromptInput.safeParse({
          threadId: thread.id,
          prompt: data.prompt,
        });
        const columns = scheduleColumns(data.schedule, data.timezone);
        if (!taskInput.success || !columns) {
          return fail({
            message: t("errors.invalidTaskInput"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const now = new Date();
        const settings = {
          displayName: data.title,
          ...columns,
          timezone: data.timezone,
          taskInput: taskInput.data,
          enabled: data.enabled,
          updatedAt: now,
        };
        if (data.scheduleId) {
          const [existing] = await tx
            .select()
            .from(cronTasks)
            .where(
              and(
                eq(cronTasks.id, data.scheduleId),
                eq(cronTasks.routeId, BACKGROUND_AGENT_PROMPT_ROUTE),
                eq(cronTasks.userId, user.id),
                eq(cronTasks.targetInstance, instanceId),
              ),
            )
            .for("no key update");
          if (!existing || existing.taskInput.threadId !== thread.id) {
            return notFound;
          }
          await tx
            .update(cronTasks)
            .set({
              ...settings,
              // An edit/enable starts the new cadence at its next occurrence.
              lastExecutedAt:
                scheduleOf(existing) !== scheduleOf(columns) ||
                existing.timezone !== data.timezone ||
                (!existing.enabled && data.enabled)
                  ? now
                  : existing.lastExecutedAt,
            })
            .where(eq(cronTasks.id, existing.id));
          return success({ threadId: thread.id, scheduleId: existing.id });
        }
        const scheduleId = crypto.randomUUID();
        await tx.insert(cronTasks).values({
          ...settings,
          id: scheduleId,
          shortId: nanoid(8),
          routeId: BACKGROUND_AGENT_PROMPT_ROUTE,
          category: TaskCategory.SYSTEM,
          priority: CronTaskPriority.LOW,
          outputMode: TaskOutputMode.STORE_ONLY,
          userId: user.id,
          targetInstance: instanceId,
          lastExecutedAt: now,
        });
        return success({ threadId: thread.id, scheduleId });
      });
    } catch (error) {
      logger.error("[Background Agent] Configuration failed", {
        ownerId: user.id,
        error: parseError(error).message,
      });
      return fail({
        message: t("errors.repositoryInternalError"),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      });
    }
  }
}
