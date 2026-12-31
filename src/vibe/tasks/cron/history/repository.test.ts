import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";

import { defaultLocale } from "../../../core/i18n/core/config";
import type { WidgetData } from "../../../core/utils/json";
import type { JwtPrivatePayloadType } from "../../../identity/auth/types";
import { UserPermissionRole } from "../../../identity/roles/enum";
import { createEndpointLogger } from "../../../logger/server";
import { CronTaskPriority, CronTaskStatus } from "../../enum";
import { CRON_HISTORY_ALIAS } from "./constants";
import { GET } from "./definition";
import { TaskHistoryScope } from "./enum";
import { scopedTranslation } from "./i18n";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("../../../database", () => ({ db }));

let CronHistoryRepository: typeof import("./repository").CronHistoryRepository;
const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const taskId = "audit-job-preview";
const ownerId = "00000000-0000-0000-0000-000000000001";
const otherOwnerId = "00000000-0000-0000-0000-000000000002";
const owner: JwtPrivatePayloadType = {
  id: ownerId,
  leadId: ownerId,
  isPublic: false,
  roles: [UserPermissionRole.PARTNER_ADMIN],
};
const runTime = new Date("2026-11-19T09:00:00.000Z");

beforeAll(async () => {
  ({ CronHistoryRepository } = await import("./repository"));
  await pg.exec(`
    CREATE TABLE cron_tasks (
      id text PRIMARY KEY, user_id uuid, hidden boolean DEFAULT false, enabled boolean DEFAULT true,
      display_name text NOT NULL, route_id text NOT NULL, priority text NOT NULL
    );
    CREATE TABLE cron_task_executions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      task_id text NOT NULL REFERENCES cron_tasks(id),
      task_name text NOT NULL, execution_id text NOT NULL UNIQUE,
      status text NOT NULL, priority text NOT NULL, started_at timestamp NOT NULL,
      completed_at timestamp, duration_ms integer, error jsonb, result jsonb,
      environment text, triggered_by text, config jsonb NOT NULL, created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE installation_module_settings (
      singleton boolean PRIMARY KEY DEFAULT true, disabled text[] NOT NULL,
      revision uuid NOT NULL DEFAULT gen_random_uuid()
    );
    CREATE TABLE sense_dashboards (
      dashboard text NOT NULL, company_id uuid, user_id uuid, blocks jsonb NOT NULL
    );
  `);
  await pg.query(
    "INSERT INTO cron_tasks (id, user_id, display_name, route_id, priority) VALUES ($1, $2, $3, $4, $5)",
    [
      taskId,
      ownerId,
      "Audit preview",
      "vibe.tasks.audit-preview",
      CronTaskPriority.LOW,
    ],
  );
  await pg.query(
    `INSERT INTO cron_tasks (id, user_id, hidden, enabled, display_name, route_id, priority)
     VALUES ('hidden-active', $1, true, true, 'Report scope active', 'scope-test', $2),
      ('disabled-scope', $1, false, false, 'Report scope inactive', 'scope-test', $2)`,
    [ownerId, CronTaskPriority.HIGH],
  );
  await pg.query(
    `INSERT INTO cron_task_executions
     (task_id, task_name, execution_id, started_at, status, priority, config)
     VALUES ('hidden-active', 'scope-test', 'scope-enabled', $1, $2, $3, '{}'),
            ('disabled-scope', 'scope-test', 'scope-disabled', $1, $2, $3, '{}')`,
    [runTime, CronTaskStatus.COMPLETED, CronTaskPriority.HIGH],
  );
  await pg.query(
    "INSERT INTO cron_tasks (id, user_id, display_name, route_id, priority) VALUES ($1, $2, $3, $4, $5)",
    [
      "other-audit",
      otherOwnerId,
      "Audit preview for another owner",
      "vibe.tasks.audit-preview",
      CronTaskPriority.LOW,
    ],
  );
  await pg.query(
    `INSERT INTO cron_task_executions
      (task_id, task_name, execution_id, started_at, status, priority, duration_ms, config)
      VALUES ($1, $2, 'audit-success', $3, $4, $6, 0, '{}'),
      ($1, $2, 'audit-error', $3, $5, $6, 100, '{}'),
      ($7, $2, 'audit-other', $3, $4, $6, NULL, '{}')`,
    [
      taskId,
      "vibe.tasks.audit-preview",
      runTime,
      CronTaskStatus.COMPLETED,
      CronTaskStatus.ERROR,
      CronTaskPriority.HIGH,
      "other-audit",
    ],
  );
});

afterAll(async () => {
  await pg.close();
});

it("keeps execution rows when the only dashboard block is removed and restores the default on reset", async () => {
  const request = GET.requestSchema.parse({ taskId, editing: true });
  const open = () =>
    CronHistoryRepository.open(request, owner, t, logger, defaultLocale);
  const initial = await open();
  expect(initial.success && initial.data).toMatchObject({
    totalCount: 2,
    dashboardView: {
      origin: "default",
      blocks: [{ id: "collectionSummary" }],
    },
  });
  await pg.query(
    "INSERT INTO sense_dashboards (dashboard, user_id, blocks) VALUES ($1, $2, '[]')",
    [CRON_HISTORY_ALIAS, owner.id],
  );
  try {
    const customized = await open();
    expect(customized.success && customized.data).toMatchObject({
      totalCount: 2,
      dashboardView: { origin: "own", blocks: [] },
    });
  } finally {
    await pg.query(
      "DELETE FROM sense_dashboards WHERE dashboard = $1 AND user_id = $2",
      [CRON_HISTORY_ALIAS, owner.id],
    );
  }
  const restored = await open();
  expect(restored).toEqual(initial);
});

it("counts the same owner-scoped runs matched by display name and execution priority", async () => {
  const result = await CronHistoryRepository.getTaskHistory(
    GET.requestSchema.parse({
      taskName: "Audit PREVIEW",
      priority: CronTaskPriority.HIGH,
      limit: 1,
    }),
    owner,
    t,
    logger,
    defaultLocale,
  );
  expect(result.success && result.data.totalCount).toBe(2);
  expect(result.success && result.data.statusCounts.all).toBe(2);
  expect(result.success && result.data.statusCounts.failed).toBe(1);
  expect(result.success && result.data.hasMore).toBe(true);
  expect(result.success && result.data.executions[0]?.taskId).toBe(taskId);
  expect(result.success && result.data.executions[0]?.priority).toBe(
    CronTaskPriority.HIGH,
  );
});

it("keeps task identity in a filtered run view and does not reveal another owner's task", async () => {
  const selected = await CronHistoryRepository.getTaskHistory(
    GET.requestSchema.parse({
      taskId,
      status: CronTaskStatus.COMPLETED,
    }),
    owner,
    t,
    logger,
    defaultLocale,
  );
  expect(selected.success && selected.data.selectedTask).toEqual({
    id: taskId,
    name: "Audit preview",
  });
  expect(selected.success && selected.data.totalCount).toBe(1);
  expect(selected.success && selected.data.summary.averageDuration).toBe(0);
  const other = await CronHistoryRepository.getTaskHistory(
    GET.requestSchema.parse({
      taskId: "other-audit",
    }),
    owner,
    t,
    logger,
    defaultLocale,
  );
  expect(other.success && other.data.totalCount).toBe(0);
  expect(other.success && other.data.selectedTask).toBeUndefined();
});

it("matches report scope, including hidden enabled tasks and optionally disabled ones", async () => {
  const run = (
    taskScope: (typeof TaskHistoryScope)[keyof typeof TaskHistoryScope],
  ): ReturnType<typeof CronHistoryRepository.getTaskHistory> =>
    CronHistoryRepository.getTaskHistory(
      GET.requestSchema.parse({ taskName: "Report scope", taskScope }),
      owner,
      t,
      logger,
      defaultLocale,
    );
  const [enabled, all] = await Promise.all([
    run(TaskHistoryScope.ENABLED),
    run(TaskHistoryScope.ALL),
  ]);
  expect(
    enabled.success && enabled.data.executions.map((r) => r.taskId),
  ).toEqual(["hidden-active"]);
  expect(all.success && all.data.totalCount).toBe(2);
});

it("localizes an older run and its selected task in each viewer's locale", async () => {
  const systemTaskId = "session-cleanup";
  const routeId = "user_session-cleanup_POST";
  await pg.query(
    "INSERT INTO cron_tasks (id, display_name, route_id, priority) VALUES ($1, 'task.name', $2, $3)",
    [systemTaskId, routeId, CronTaskPriority.LOW],
  );
  await pg.query(
    `INSERT INTO cron_task_executions
     (task_id, task_name, execution_id, started_at, status, priority, config)
     VALUES ($1, 'task.name', 'old-session-cleanup-run', $2, $3, $4, '{}')`,
    [systemTaskId, runTime, CronTaskStatus.COMPLETED, CronTaskPriority.LOW],
  );

  const admin: JwtPrivatePayloadType = {
    ...owner,
    roles: [UserPermissionRole.ADMIN],
  };
  for (const [locale, displayName] of [
    ["en-US", "Session Cleanup"],
    ["de-DE", "Sitzungsbereinigung"],
    ["pl-PL", "Czyszczenie sesji"],
    ["es-ES", "Limpieza de sesiones"],
    ["fr-FR", "Nettoyage des sessions"],
    ["it-IT", "Pulizia delle sessioni"],
  ] as const) {
    const result = await CronHistoryRepository.getTaskHistory(
      GET.requestSchema.parse({ taskId: systemTaskId }),
      admin,
      scopedTranslation.scopedT(locale).t,
      logger,
      locale,
    );
    expect(result.success && result.data.selectedTask?.name).toBe(displayName);
    expect(result.success && result.data.executions[0]).toMatchObject({
      taskId: systemTaskId,
      taskName: routeId,
      taskDisplayName: displayName,
    });
  }
});

it("gives an admin the numbers of another person's run, not its content", async () => {
  const run = {
    changeId: crypto.randomUUID(),
    messages: 12,
    files: 1,
    changed: ["/memories/health.md", "/documents/plan.md"],
    lines: [
      {
        id: crypto.randomUUID(),
        text: "Private appointment",
        source: "According to a private chat",
        target: "/memories/health.md",
      },
    ],
    more: false,
  };
  const result = { text: "Private", creditCost: 3.5, memoryRun: run };
  await pg.query(
    `INSERT INTO cron_tasks (id, user_id, display_name, route_id, priority)
     VALUES ('dream-private', $1, 'Dreaming', 'ai-run', $2)`,
    [ownerId, CronTaskPriority.LOW],
  );
  await pg.query(
    `INSERT INTO cron_task_executions
     (task_id, task_name, execution_id, started_at, status, priority, config, result)
     VALUES ('dream-private', 'ai-run', 'dream-private-run', $1, $2, $3, '{}', $4)`,
    [runTime, CronTaskStatus.COMPLETED, CronTaskPriority.LOW, result],
  );
  const seenBy = async (
    id: string,
  ): Promise<Record<string, WidgetData> | null | undefined> => {
    const history = await CronHistoryRepository.getTaskHistory(
      GET.requestSchema.parse({ taskId: "dream-private" }),
      { ...owner, id, roles: [UserPermissionRole.ADMIN] },
      t,
      logger,
      defaultLocale,
    );
    return history.success ? history.data.executions[0]?.result : undefined;
  };
  expect(await seenBy(ownerId)).toEqual(result);
  expect(await seenBy(otherOwnerId)).toEqual({
    creditCost: 3.5,
    memoryRun: {
      ...run,
      changeId: null,
      changed: [],
      lines: [],
      changedCount: 2,
    },
  });
});
