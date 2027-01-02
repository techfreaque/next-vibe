/**
 * Cron Tasks Database Schema
 * Database tables specific to cron task functionality
 */

import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

import type { ErrorResponseType } from "../../core/route/response.schema";
import type { WidgetData } from "../../core/utils/json";
import { WidgetDataSchema } from "../../core/utils/json";
import { users } from "../../identity/user/db";
import {
  CronTaskPriorityDB,
  CronTaskStatusDB,
  TaskCategoryDB,
  TaskOutputModeDB,
} from "../enum";
import type { NotificationTarget } from "../unified-runner/types";

const taskSkipReasons = ["credits", "nothingNew", "coalesced"] as const;
export const taskSkipReasonSchema = z.enum(taskSkipReasons);

/**
 * Cron Tasks Table
 * Stores cron task definitions and metadata
 */
export const cronTasks = pgTable("cron_tasks", {
  /**
   * id - stable, human-readable identity (e.g. "db-health", "credits-expire").
   * System tasks get this from code; user/remote tasks get it generated.
   */
  id: text("id").primaryKey(),
  /**
   * shortId - short, user-scoped display identifier (nanoid ~8 chars).
   * For system tasks (userId IS NULL): mirrors id (already a short slug).
   * For user tasks: nanoid(8), unique per user via partial index.
   * Use this for display/formatter output; use id for internal DB references.
   */
  shortId: text("short_id").notNull(),
  /**
   * routeId - which handler to call.
   * NOT an identity key - multiple tasks can call the same endpoint.
   * Accepts: task name, endpoint alias, or full endpoint path.
   */
  routeId: text("route_id").notNull(),
  /** Human-readable label - separate from routeId for display */
  displayName: text("display_name").notNull(),
  description: text("description"),
  version: text("version").notNull().default("1.0.0"),
  category: text("category", { enum: TaskCategoryDB }).notNull(),
  /** Cron line. For a rule the closest one: see schedule/stored.ts. */
  schedule: text("schedule").notNull(),
  /** What no cron line can say, as written in schedule/rule.ts. */
  repeatRule: text("repeat_rule"),
  timezone: text("timezone").default("UTC"),
  enabled: boolean("enabled").notNull().default(true),
  /** When true, task is hidden from AI system prompt and default task list views */
  hidden: boolean("hidden").notNull().default(false),
  priority: text("priority", { enum: CronTaskPriorityDB }).notNull(),
  timeout: integer("timeout").default(300000), // 5 minutes default
  retries: integer("retries").default(3),
  retryDelay: integer("retry_delay").default(30000), // 30 seconds default
  /**
   * taskInput - the input the task executes with (body + URL path params merged flat).
   * Can be overridden per DB instance. splitTaskArgs() splits by schema at execution time.
   */
  taskInput: jsonb("task_input")
    .$type<Record<string, WidgetData>>()
    .notNull()
    .default({}),
  /**
   * runOnce - when true, the task disables itself after the first execution
   * (success or failure). Re-enable by setting enabled=true again.
   */
  runOnce: boolean("run_once").notNull().default(false),

  /** Output mode after execution */
  outputMode: text("output_mode", { enum: TaskOutputModeDB })
    .notNull()
    .default(TaskOutputModeDB[0]),
  /** Notification targets (email/sms/webhook) for non-store-only modes */
  notificationTargets: jsonb("notification_targets")
    .$type<NotificationTarget[]>()
    .notNull()
    .default([]),

  // Execution tracking
  scheduleValidFrom: timestamp("schedule_valid_from").defaultNow().notNull(),
  lastRanAt: timestamp("last_ran_at"),
  lastSkippedAt: timestamp("last_skipped_at"),
  lastSkipReason: text("last_skip_reason", { enum: taskSkipReasons }),
  lastExecutedAt: timestamp("last_executed_at"),
  lastExecutionStatus: text("last_execution_status", {
    enum: CronTaskStatusDB,
  }),
  lastExecutionDuration: integer("last_execution_duration"),
  /**
   * When the CURRENT run claimed the task (set with status=running, cleared on
   * completion). The task watchdog measures wall-clock age from this.
   */
  runStartedAt: timestamp("run_started_at"),
  /**
   * Process holding the CURRENT run: `<node hostname>|<process identity>`
   * (see tasks/cron/run-owner.ts). A node that boots marks its own node's
   * RUNNING rows whose process is gone as orphaned at once, instead of
   * waiting for the watchdog's duration limit. Null for runs executed
   * elsewhere (remote reports) or claimed before the column existed.
   */
  runOwner: text("run_owner"),
  nextExecutionAt: timestamp("next_execution_at"),

  // History logging throttle
  /** Minimum interval (ms) between successful execution history records. null = log every run. */
  historyInterval: integer("history_interval"),
  /** Last time a history record was written for this task (success or error). */
  lastHistoryLoggedAt: timestamp("last_history_logged_at"),

  // Statistics
  executionCount: integer("execution_count").notNull().default(0),
  successCount: integer("success_count").notNull().default(0),
  errorCount: integer("error_count").notNull().default(0),
  averageExecutionTime: integer("average_execution_time").default(0),

  // Failure tracking (informational only)
  /** Running count of consecutive failures - reset to 0 on success */
  consecutiveFailures: integer("consecutive_failures").notNull().default(0),

  // Instance routing - null means "run only on host instance"
  targetInstance: text("target_instance"),

  // Metadata
  tags: jsonb("tags").$type<string[]>().notNull().default([]),

  // Ownership - null means system task (admin-seeded), otherwise user who created it
  // Use SYSTEM_TASK_OWNER in application code instead of null for clarity.
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),

  // Timestamps
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

/**
 * Typed task owner - discriminated union so callers must handle both cases explicitly.
 * DB stores null for system tasks; use dbUserIdToOwner() / toDbUserId() at the boundary.
 */
export type TaskOwner = { type: "user"; userId: string } | { type: "system" };

/** The system owner singleton - for seed files and system tasks only. */
export const SYSTEM_OWNER: TaskOwner & { type: "system" } = {
  type: "system",
};

/**
 * Convert a nullable DB userId to a TaskOwner.
 * ONLY use this at the DB read boundary (reading raw DB rows).
 * Do NOT use this to silently coerce unknown values - the null case
 * must be intentional (seeded system tasks only).
 */
export function dbUserIdToOwner(userId: string | null | undefined): TaskOwner {
  if (userId) {
    return { type: "user", userId };
  }
  return SYSTEM_OWNER;
}

/** Convert a TaskOwner back to a nullable DB userId. */
export function toDbUserId(owner: TaskOwner): string | null {
  return owner.type === "user" ? owner.userId : null;
}

/**
 * Cron Task Executions Table
 * Stores individual cron task execution records
 */
export const cronTaskExecutions = pgTable(
  "cron_task_executions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    taskId: text("task_id")
      .notNull()
      .references(() => cronTasks.id, { onDelete: "cascade" }),
    /** Snapshot of routeId at execution time */
    taskName: text("task_name").notNull(),
    executionId: text("execution_id").notNull().unique(),
    status: text("status", { enum: CronTaskStatusDB }).notNull(),
    priority: text("priority", { enum: CronTaskPriorityDB }).notNull(),

    // Timing
    scheduledAt: timestamp("scheduled_at"),
    startedAt: timestamp("started_at").notNull(),
    completedAt: timestamp("completed_at"),
    durationMs: integer("duration_ms"),

    // Configuration and results
    config: jsonb("config").notNull(),
    result: jsonb("result").$type<Record<string, WidgetData>>(),
    error: jsonb("error").$type<ErrorResponseType>(),

    // Execution context
    isManual: boolean("is_manual").notNull().default(false),
    isDryRun: boolean("is_dry_run").notNull().default(false),
    retryAttempt: integer("retry_attempt").notNull().default(0),
    parentExecutionId: text("parent_execution_id"), // For retry chains

    // Instance context
    /** IANA timezone of the server that executed this task (e.g. "Europe/Vienna") */
    serverTimezone: text("server_timezone"),
    /** Executing HA node or standalone instance ID, when known. */
    executedByInstance: text("executed_by_instance"),

    // Metadata
    triggeredBy: text("triggered_by"), // user, schedule, dependency, manual
    environment: text("environment").default("production"),

    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("cron_task_executions_scheduled_at_idx").on(table.scheduledAt),
  ],
);

/**
 * Zod schemas for validation
 */
export const taskInputSchema = z.record(z.string(), WidgetDataSchema);

/** Zod schema for the TaskOwner discriminated union - use in response schemas. */
export const taskOwnerSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("user"), userId: z.string() }),
  z.object({ type: z.literal("system") }),
]);
const notificationTargetsSchema = z.array(
  z.object({ type: z.enum(["email", "sms", "webhook"]), target: z.string() }),
);
const tagsSchema = z.array(z.string());

export const insertCronTaskSchema = createInsertSchema(cronTasks, {
  taskInput: taskInputSchema.optional(),
  notificationTargets: notificationTargetsSchema.optional(),
  tags: tagsSchema.optional(),
});
export const selectCronTaskSchema = createSelectSchema(cronTasks, {
  taskInput: taskInputSchema,
  notificationTargets: notificationTargetsSchema,
  tags: tagsSchema,
});

export const insertCronTaskExecutionSchema =
  createInsertSchema(cronTaskExecutions);
export const selectCronTaskExecutionSchema =
  createSelectSchema(cronTaskExecutions);

/**
 * Type exports for cron tasks
 *
 * Use $inferSelect / $inferInsert so that db.select().from(table) and
 * .insert().returning() unify to the same types without casts.
 */
export type CronTaskRow = typeof cronTasks.$inferSelect;
export type NewCronTask<TTaskInput> = typeof cronTasks.$inferInsert & {
  taskInput: TTaskInput;
};

export type CronTaskExecution = typeof cronTaskExecutions.$inferSelect;
export type NewCronTaskExecution = typeof cronTaskExecutions.$inferInsert;
