/**
 * Pulse Task Repository
 * Creates and manages user-owned cron tasks for Dreaming and Autopilot modes.
 * Called from chat settings upsert when user enables/disables these modes.
 */

import "server-only";

import { and, eq, isNull, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import type { WidgetData } from "next-vibe/core/utils/json";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { TASK_TIMEOUTS } from "next-vibe/tasks/constants";
import { type CronTaskRow, cronTasks } from "next-vibe/tasks/cron/db";
import { CronTasksRepository } from "next-vibe/tasks/cron/repository";
import { CronTaskPriority, TaskCategory } from "next-vibe/tasks/enum";
import {
  type ScheduleColumns,
  scheduleOf,
} from "next-vibe/tasks/schedule/stored";

import { AI_RUN_ALIAS } from "../../../ai-stream/run/constants";
import {
  CORTEX_DREAM_RUN_ALIAS,
  DREAM_SKILL_ID,
} from "../../../cortex/dream/constants";
import { ensureStandardFolder } from "../../folders/standard";
import type { ChatSettings } from "../db";
import {
  AUTOPILOT_DEFAULT_SCHEDULE,
  AUTOPILOT_MAX_TURNS,
  defaultAutopilotScheduleForUser,
  defaultDreamerScheduleForUser,
  DREAM_DEFAULT_PROMPT,
  DREAM_DEFAULT_SCHEDULE,
  DREAM_MAX_TURNS,
  MAMA_DEFAULT_SCHEDULE,
} from "./constants";

export {
  AUTOPILOT_DEFAULT_SCHEDULE,
  DREAM_DEFAULT_SCHEDULE,
  MAMA_DEFAULT_SCHEDULE,
};

/** Stable task ID prefix for dreaming tasks */
const DREAM_TASK_PREFIX = "dream-";

/** Stable task ID prefix for autopilot tasks */
const AUTOPILOT_TASK_PREFIX = "autopilot-";

/** Generate a stable, user-scoped task ID for dreaming */
function dreamTaskId(userId: string): string {
  return `${DREAM_TASK_PREFIX}${userId.slice(0, 8)}`;
}

/** Generate a stable, user-scoped task ID for autopilot */
function autopilotTaskId(userId: string): string {
  return `${AUTOPILOT_TASK_PREFIX}${userId.slice(0, 8)}`;
}

/** Existing user-owned pulse task state needed to sync it. */
interface ExistingPulseTask {
  id: string;
  enabled: boolean;
  schedule: string;
  repeatRule: string | null;
}

/**
 * The columns a save writes. The settings hold only the cron line, so a save
 * that chooses no schedule keeps the rule of the task.
 */
function pulseSchedule(
  line: string,
  existing: ScheduleColumns | null,
  chosen: ScheduleColumns | undefined,
): ScheduleColumns {
  return (
    chosen ?? {
      schedule: line,
      repeatRule:
        existing?.schedule === line ? (existing.repeatRule ?? null) : null,
    }
  );
}

/**
 * Find an existing user-owned pulse task by display name.
 * Used to reuse the existing task row instead of creating duplicates.
 */
async function findExistingPulseTask(
  userId: string,
  displayName: string,
): Promise<ExistingPulseTask | null> {
  const [existing] = await db
    .select({
      id: cronTasks.id,
      enabled: cronTasks.enabled,
      schedule: cronTasks.schedule,
      repeatRule: cronTasks.repeatRule,
    })
    .from(cronTasks)
    .where(
      and(
        eq(cronTasks.userId, userId),
        sql`lower(${cronTasks.displayName}) = lower(${displayName})`,
      ),
    )
    .limit(1);
  return existing ?? null;
}

/**
 * Due-check watermark for a pulse task that is being switched on (or moved
 * to a new schedule while on).
 *
 * The pulse treats a never-run recurring task, or one whose last run is
 * older than its latest scheduled slot, as overdue and fires it on the next
 * tick. For Dreaming/Autopilot that meant "enable" = an immediate billed
 * session at whatever hour the user clicked (prod 2026-11-14: Dreaming
 * switched on at 00:48 Paris ran at once, ~80 credits, instead of at its
 * 2 AM slot). Moving lastExecutedAt to now makes the first run the next
 * scheduled slot. Run now still starts a session on demand.
 */
function pulseEnableWatermark(
  existing: ExistingPulseTask | null,
  enabled: boolean,
  columns: ScheduleColumns,
): Date | undefined {
  if (!enabled) {
    return undefined;
  }
  if (!existing?.enabled || scheduleOf(existing) !== scheduleOf(columns)) {
    return new Date();
  }
  return undefined;
}

/** Default user message to kick off an autopilot session */
const AUTOPILOT_DEFAULT_PROMPT =
  "Run your autopilot session. Pick up where active projects left off - advance next steps, handle queued work, keep things moving.";

/**
 * Ensure the dreaming cron task exists and is in the correct enabled state.
 * Creates if missing, updates schedule/favoriteId if changed, enables/disables as needed.
 */
export async function ensureDreamTask(
  userId: string,
  settings: Partial<
    Pick<
      ChatSettings,
      | "dreamerEnabled"
      | "dreamerFavoriteId"
      | "dreamerSchedule"
      | "dreamerPrompt"
    >
  >,
  locale: CountryLanguage,
  logger: EndpointLogger,
  chosen?: ScheduleColumns,
): Promise<ResponseType<CronTaskRow>> {
  const existing = await findExistingPulseTask(userId, "Dreaming");
  const id = existing?.id ?? dreamTaskId(userId);
  const enabled = settings.dreamerEnabled ?? false;
  const columns = pulseSchedule(
    settings.dreamerSchedule ?? defaultDreamerScheduleForUser(userId),
    existing,
    chosen,
  );
  const lastExecutedAt = pulseEnableWatermark(existing, enabled, columns);
  const rawFavoriteId = settings.dreamerFavoriteId ?? undefined;
  // Never store the bare skill slug as a favoriteId (legacy tasks did this
  // and failed resolveFavorite on every scheduled Dreaming run).
  const favoriteId =
    rawFavoriteId && rawFavoriteId !== DREAM_SKILL_ID
      ? rawFavoriteId
      : undefined;
  const prompt = settings.dreamerPrompt ?? DREAM_DEFAULT_PROMPT;

  const { id: subFolderId } = await ensureStandardFolder(userId, "dreams");

  // With instructions of their own it is a normal run of the Dreamer.
  const isMemoryRun = prompt === DREAM_DEFAULT_PROMPT;
  const routeId = isMemoryRun ? CORTEX_DREAM_RUN_ALIAS : AI_RUN_ALIAS;
  const taskInput: Record<string, WidgetData> = isMemoryRun
    ? { favoriteId, subFolderId }
    : {
        favoriteId,
        skill: DREAM_SKILL_ID,
        prompt,
        maxTurns: DREAM_MAX_TURNS,
        rootFolderId: DefaultFolderId.BACKGROUND,
        subFolderId,
        appendThreadId: undefined,
        excludeMemories: false,
      };

  return CronTasksRepository.saveTask(
    {
      id,
      shortId: id,
      routeId,
      displayName: "Dreaming",
      description:
        "AI reorganizes your cortex while you sleep - consolidates memories, cleans up documents, surfaces what matters.",
      ...columns,
      enabled,
      hidden: false,
      category: TaskCategory.SYSTEM,
      priority: CronTaskPriority.LOW,
      timeout: TASK_TIMEOUTS.EXTENDED,
      taskInput,
      userId,
      lastExecutedAt,
    },
    locale,
    logger,
    {
      routeId,
      enabled,
      ...columns,
      taskInput,
      lastExecutedAt,
    },
  );
}

/**
 * Ensure the autopilot cron task exists and is in the correct enabled state.
 * Creates if missing, updates schedule/favoriteId if changed, enables/disables as needed.
 */
export async function ensureAutopilotTask(
  userId: string,
  settings: Partial<
    Pick<
      ChatSettings,
      | "autopilotEnabled"
      | "autopilotFavoriteId"
      | "autopilotSchedule"
      | "autopilotPrompt"
    >
  >,
  locale: CountryLanguage,
  logger: EndpointLogger,
  chosen?: ScheduleColumns,
): Promise<ResponseType<CronTaskRow>> {
  const existing = await findExistingPulseTask(userId, "Autopilot");
  const id = existing?.id ?? autopilotTaskId(userId);
  const enabled = settings.autopilotEnabled ?? false;
  const columns = pulseSchedule(
    settings.autopilotSchedule ?? defaultAutopilotScheduleForUser(userId),
    existing,
    chosen,
  );
  const lastExecutedAt = pulseEnableWatermark(existing, enabled, columns);
  const rawFavoriteId = settings.autopilotFavoriteId ?? undefined;
  const favoriteId =
    rawFavoriteId && rawFavoriteId !== "hermes-autopilot"
      ? rawFavoriteId
      : undefined;
  const prompt = settings.autopilotPrompt ?? AUTOPILOT_DEFAULT_PROMPT;

  const { id: subFolderId } = await ensureStandardFolder(userId, "autopilot");

  const taskInput: Record<string, WidgetData> = {
    favoriteId: favoriteId ?? undefined,
    skill: "hermes-autopilot",
    prompt,
    maxTurns: AUTOPILOT_MAX_TURNS,
    rootFolderId: DefaultFolderId.BACKGROUND,
    subFolderId,
    appendThreadId: undefined,
    excludeMemories: false,
  };

  return CronTasksRepository.saveTask(
    {
      id,
      shortId: id,
      routeId: AI_RUN_ALIAS,
      displayName: "Autopilot",
      description:
        "AI works your queue while you're away - advances projects, handles next steps, picks up where you left off.",
      ...columns,
      enabled,
      hidden: false,
      category: TaskCategory.SYSTEM,
      priority: CronTaskPriority.LOW,
      timeout: TASK_TIMEOUTS.EXTENDED,
      taskInput,
      userId,
      lastExecutedAt,
    },
    locale,
    logger,
    {
      routeId: AI_RUN_ALIAS,
      enabled,
      ...columns,
      taskInput,
      lastExecutedAt,
    },
  );
}

/** Stable task ID for the global mama heartbeat (shared across all admins, userId = null) */
const MAMA_TASK_ID = "thea-mama";

/** Default prompt for mama sessions */
const MAMA_DEFAULT_PROMPT =
  "Run your mama session. Check platform health, review error logs, advance any pending feature work, and draft any needed announcements. Leave a summary in /documents/mama/log/.";

/**
 * Ensure the mama heartbeat cron task exists and is in the correct enabled state.
 * This is a global system task (userId = null) - shared across all admins.
 * Last-write-wins: whichever admin saves settings controls the shared task.
 * userId is the admin who triggered the settings save - used to scope the mama folder.
 */
export async function ensureMamaTask(
  userId: string,
  settings: Partial<
    Pick<ChatSettings, "mamaEnabled" | "mamaSchedule" | "mamaPrompt">
  >,
  locale: CountryLanguage,
  logger: EndpointLogger,
  chosen?: ScheduleColumns,
): Promise<ResponseType<CronTaskRow>> {
  // Mama is a global system task (userId=null) - find by displayName with null userId
  const [existingMama] = await db
    .select({
      id: cronTasks.id,
      schedule: cronTasks.schedule,
      repeatRule: cronTasks.repeatRule,
    })
    .from(cronTasks)
    .where(
      and(
        isNull(cronTasks.userId),
        sql`lower(${cronTasks.displayName}) = lower('Mama Heartbeat')`,
      ),
    )
    .limit(1);
  const mamaId = existingMama?.id ?? MAMA_TASK_ID;
  const enabled = settings.mamaEnabled ?? false;
  const columns = pulseSchedule(
    settings.mamaSchedule ?? MAMA_DEFAULT_SCHEDULE,
    existingMama ?? null,
    chosen,
  );
  const prompt = settings.mamaPrompt ?? MAMA_DEFAULT_PROMPT;

  const { id: subFolderId } = await ensureStandardFolder(userId, "mama");

  const taskInput: Record<string, WidgetData> = {
    skill: "thea-mama",
    prompt,
    maxTurns: 15,
    rootFolderId: DefaultFolderId.BACKGROUND,
    subFolderId,
    appendThreadId: undefined,
    excludeMemories: false,
  };

  return CronTasksRepository.saveTask(
    {
      id: mamaId,
      shortId: mamaId,
      routeId: AI_RUN_ALIAS,
      displayName: "Mama Heartbeat",
      description:
        "Thea monitors the production instance - checks health, advances features, handles marketing, sends news.",
      ...columns,
      enabled,
      hidden: false,
      category: TaskCategory.SYSTEM,
      priority: CronTaskPriority.LOW,
      timeout: TASK_TIMEOUTS.EXTENDED,
      taskInput,
      userId: null,
    },
    locale,
    logger,
    {
      routeId: AI_RUN_ALIAS,
      enabled,
      ...columns,
      taskInput,
    },
  );
}
