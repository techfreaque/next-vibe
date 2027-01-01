import "server-only";

import { eq, or } from "drizzle-orm";

import { getEndpoint } from "@/generated/endpoints/endpoint";

import { getFullPath } from "../../core/core-utils/path";
import type { CountryLanguage } from "../../core/i18n/core/config";
import { resolveEndpointAccessDenial } from "../../core/permissions/denial-message";
import { permissionsRegistry } from "../../core/permissions/registry";
import type { ErrorResponseType } from "../../core/route/response.schema";
import type { WidgetData } from "../../core/utils/json";
import { db } from "../../database";
import { EXECUTE_TOOL_ALIAS } from "../../execute-tool/constants";
import { Platform } from "../../platforms/platforms";
import { cronTasks } from "./db";

interface TaskTarget {
  routeId: string;
  taskInput?: WidgetData;
}

async function aiMayCall(
  toolName: string,
  input: WidgetData | undefined,
): Promise<boolean> {
  const path = getFullPath(toolName);
  const endpoint = path ? await getEndpoint(path) : null;
  if (
    !endpoint ||
    !permissionsRegistry.checkPlatformAccess(endpoint.allowedRoles, Platform.AI)
      .allowed
  ) {
    return false;
  }
  if (path !== getFullPath(EXECUTE_TOOL_ALIAS)) {
    return true;
  }
  const inner =
    input &&
    typeof input === "object" &&
    !Array.isArray(input) &&
    !(input instanceof Date)
      ? input
      : {};
  return (
    typeof inner["toolName"] === "string" &&
    (await aiMayCall(inner["toolName"], inner["input"]))
  );
}

/**
 * A task runs as the scheduler, which AI_TOOL_OFF does not bind. Where no person
 * acts (an AI, or a task that handles tasks), only tools an AI may call itself
 * can be planned, changed, removed or started. Null: go on.
 */
export async function refuseTaskForAi(
  platform: Platform,
  target: TaskTarget,
  locale: CountryLanguage,
): Promise<ErrorResponseType | null> {
  if (
    (platform !== Platform.AI && platform !== Platform.CRON) ||
    (await aiMayCall(target.routeId, target.taskInput))
  ) {
    return null;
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
  platform: Platform,
  id: string,
  locale: CountryLanguage,
  taskInput?: TaskTarget["taskInput"],
): Promise<ErrorResponseType | null> {
  if (platform !== Platform.AI && platform !== Platform.CRON) {
    return null;
  }
  const [task] = await db
    .select({ routeId: cronTasks.routeId, taskInput: cronTasks.taskInput })
    .from(cronTasks)
    .where(or(eq(cronTasks.id, id), eq(cronTasks.shortId, id)))
    .limit(1);
  return task
    ? refuseTaskForAi(
        platform,
        { ...task, taskInput: taskInput ?? task.taskInput },
        locale,
      )
    : null;
}
