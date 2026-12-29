import "server-only";

import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "../../core/route/response.schema";
import { parseError } from "../../core/utils/parse-error";
import { db } from "../../database";
import type { EndpointLogger } from "../../logger/types";
import { CronTaskStatus } from "../enum";
import type { TasksT } from "../i18n";
import {
  type CronTaskExecution,
  cronTaskExecutions,
  type CronTaskRow,
  type NewCronTaskExecution,
} from "./db";

export function shouldRecordSuccessfulExecution(
  task: Pick<
    CronTaskRow,
    | "consecutiveFailures"
    | "historyInterval"
    | "lastExecutionStatus"
    | "lastHistoryLoggedAt"
  >,
): boolean {
  // Keep the first success after a failure or an abandoned claim in history.
  return (
    task.consecutiveFailures > 0 ||
    task.lastExecutionStatus === CronTaskStatus.RUNNING ||
    !task.historyInterval ||
    !task.lastHistoryLoggedAt ||
    Date.now() - task.lastHistoryLoggedAt.getTime() >= task.historyInterval
  );
}

/** Write task history without loading the task management repository. */
export async function createCronExecution(
  execution: NewCronTaskExecution,
  t: TasksT,
  logger: EndpointLogger,
): Promise<ResponseType<CronTaskExecution>> {
  try {
    logger.debug(`Creating execution for task "${execution.taskId}"`);
    const [newExecution] = await db
      .insert(cronTaskExecutions)
      .values(execution)
      .returning();
    return success(newExecution);
  } catch (error) {
    const parsedError = parseError(error);
    logger.error("Failed to create cron execution", {
      taskId: execution.taskId,
      error: parsedError.message,
    });
    return fail({
      message: t("common.cronRepositoryExecutionCreateFailed", {
        taskId: execution.taskId,
        error: parsedError.message,
      }),
      errorType: ErrorResponseTypes.DATABASE_ERROR,
    });
  }
}
