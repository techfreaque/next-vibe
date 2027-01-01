import "server-only";

import { eq, or } from "drizzle-orm";

import { getEndpoint } from "@/generated/endpoints/endpoint";

import { AI_RUN_ALIAS } from "../../agent/ai-stream/run/constants";
import { getFullPath, getPreferredName } from "../../core/core-utils/path";
import type { ToolExecutionContext } from "../../core/execution-context";
import type { CountryLanguage } from "../../core/i18n/core/config";
import { resolveEndpointAccessDenial } from "../../core/permissions/denial-message";
import { permissionsRegistry } from "../../core/permissions/registry";
import type { ErrorResponseType } from "../../core/route/response.schema";
import type { WidgetData } from "../../core/utils/json";
import { db } from "../../database";
import {
  asksFirst,
  toolsNamedForRun,
} from "../../execute-tool/approval-rules/asks-first";
import { scopedTranslation as approvalRulesTranslation } from "../../execute-tool/approval-rules/i18n";
import { EXECUTE_TOOL_ALIAS } from "../../execute-tool/constants";
import { needsApproval } from "../../execute-tool/needs-approval";
import { Platform } from "../../platforms/platforms";
import { extractAllFields } from "../../unified-ui/_shared/field-helpers";
import { cronTasks } from "./db";

interface TaskTarget {
  routeId: string;
  taskInput?: WidgetData;
}

/** What an AI may do with a tool: run it, run it after a yes, or never. */
type AiAnswer = "free" | "asks" | "closed";

const toRecord = (
  input: WidgetData | undefined,
): Readonly<Record<string, WidgetData>> =>
  input &&
  typeof input === "object" &&
  !Array.isArray(input) &&
  !(input instanceof Date)
    ? input
    : {};

async function aiAnswer(
  toolName: string,
  input: WidgetData | undefined,
): Promise<AiAnswer> {
  const path = getFullPath(toolName);
  const endpoint = path ? await getEndpoint(path) : null;
  const given = toRecord(input);
  if (
    !endpoint ||
    !permissionsRegistry.checkPlatformAccess(endpoint.allowedRoles, Platform.AI)
      .allowed
  ) {
    return "closed";
  }
  if (asksFirst(endpoint)) {
    // The scheduler would accept a field the AI itself never gets.
    return extractAllFields(endpoint.fields).some(
      ([name, field]) =>
        Object.hasOwn(given, name) &&
        "hiddenForPlatforms" in field &&
        field.hiddenForPlatforms?.includes(Platform.AI),
    )
      ? "closed"
      : "asks";
  }
  if (path === getFullPath(EXECUTE_TOOL_ALIAS)) {
    return typeof given["toolName"] === "string"
      ? aiAnswer(given["toolName"], given["input"])
      : "closed";
  }
  if (path === getFullPath(AI_RUN_ALIAS)) {
    // On a schedule these would run without a question.
    const named = await Promise.all(toolsNamedForRun(given).map(getEndpoint));
    return named.some((tool) => tool && asksFirst(tool)) ? "asks" : "free";
  }
  return "free";
}

/** Who wants to handle a task, and whether a person already said yes to it. */
export interface TaskCaller {
  platform: Platform;
  toolExecutionContext: Pick<ToolExecutionContext, "isConfirmedReExecution">;
}

/**
 * A task runs as the scheduler, which no AI marker binds. Where no person acts
 * (an AI, or a task that handles tasks), a tool closed to AI cannot be planned,
 * changed, removed or started, and one that asks first needs the same yes here.
 * Null: go on.
 */
export async function refuseTaskForAi(
  { platform, toolExecutionContext }: TaskCaller,
  target: TaskTarget,
  locale: CountryLanguage,
): Promise<ErrorResponseType | null> {
  if (platform !== Platform.AI && platform !== Platform.CRON) {
    return null;
  }
  const answer = await aiAnswer(target.routeId, target.taskInput);
  if (
    answer === "free" ||
    (answer === "asks" && toolExecutionContext.isConfirmedReExecution === true)
  ) {
    return null;
  }
  if (answer === "asks") {
    const { t } = approvalRulesTranslation.scopedT(locale);
    return needsApproval(
      t("refusedUnwatched", { tool: getPreferredName(target.routeId) }),
      "task-of-tool-that-asks-first",
    );
  }
  return resolveEndpointAccessDenial(
    {
      cause: "platformDenied",
      platform: Platform.AI,
      reason: "platformExcluded",
    },
    locale,
  );
}

/** The same for a stored task, with the input it is about to get. */
export async function refuseStoredTaskForAi(
  caller: TaskCaller,
  id: string,
  locale: CountryLanguage,
  taskInput?: TaskTarget["taskInput"],
): Promise<ErrorResponseType | null> {
  if (caller.platform !== Platform.AI && caller.platform !== Platform.CRON) {
    return null;
  }
  const [task] = await db
    .select({ routeId: cronTasks.routeId, taskInput: cronTasks.taskInput })
    .from(cronTasks)
    .where(or(eq(cronTasks.id, id), eq(cronTasks.shortId, id)))
    .limit(1);
  return task
    ? refuseTaskForAi(
        caller,
        { ...task, taskInput: taskInput ?? task.taskInput },
        locale,
      )
    : null;
}
