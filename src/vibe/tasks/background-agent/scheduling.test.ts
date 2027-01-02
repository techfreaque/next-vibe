import { applyTestMigrations } from "next-vibe/tooling/testing/testing-suite/test-database";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { and, eq, isNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import type { BackgroundAgentSetupRepository } from "next-vibe/agent/ai-stream/run/scheduling/repository";
import type { reviveBackgroundAgent } from "next-vibe/agent/ai-stream/run/scheduling/revive";
import { chatMessages, chatThreads } from "next-vibe/agent/chat/db";
import {
  ChatMessageRole,
  ThreadStreamingState,
} from "next-vibe/agent/chat/enum";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  failInline,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { cronTaskExecutions, cronTasks } from "../cron/db";
import { CronTaskStatus } from "../enum";
import {
  BACKGROUND_AGENT_JOB,
  BACKGROUND_AGENT_PROMPT_ROUTE,
} from "./constants";
import {
  backgroundAgentDeliveries,
  backgroundAgentJobs,
  backgroundAgentMains,
} from "./db";

let pg = new PGlite();
let db = drizzle(pg);
const logger = createEndpointLogger(false, defaultLocale);
const instanceId = "disposable-scheduler";
let setupInstanceId = instanceId;
const first: JwtPrivatePayloadType = {
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  isPublic: false,
  roles: [UserPermissionRole.ADMIN],
};
const second: JwtPrivatePayloadType = {
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  isPublic: false,
  roles: [UserPermissionRole.ADMIN],
};
const model = ChatModelId.NATIVE_CLAUDE_HAIKU;
const interrupted: typeof reviveBackgroundAgent = async () =>
  failInline({
    message: "Synthetic interrupted handoff",
    errorType: ErrorResponseTypes.INTERNAL_ERROR,
  });

void mock.module("next-vibe/database", () => ({ db }));
void mock.module("next-vibe/remote-connection/repository", () => ({
  RemoteConnectionRepository: {
    resolveSystemInstanceId: async (): Promise<string> => setupInstanceId,
  },
}));
void mock.module("next-vibe/identity/auth/repository", () => ({
  AuthRepository: {
    authenticateUserByEmail: async (): Promise<
      ResponseType<JwtPrivatePayloadType>
    > => success(first),
  },
}));
void mock.module("../cron/resolve-task-user", () => ({
  resolveTaskOwnerUser: async ({
    userId,
  }: {
    userId: string;
  }): Promise<{
    user: JwtPrivatePayloadType;
    locale: typeof defaultLocale;
  }> => ({
    user: userId === first.id ? first : second,
    locale: defaultLocale,
  }),
}));
void mock.module(
  "next-vibe/agent/chat/threads/[threadId]/messages/emitter",
  () => ({
    createMessagesEmitter: (): (() => undefined) => () => undefined,
    createMessagesGetEmitter: (): (() => undefined) => () => undefined,
  }),
);
void mock.module("next-vibe/agent/chat/threads/emitter", () => ({
  createThreadsGetEmitter: (): (() => undefined) => () => undefined,
}));
void mock.module(
  "next-vibe/agent/chat/folder-contents/[rootFolderId]/emitter",
  () => ({
    createFolderContentsEmitter: (): (() => undefined) => () => undefined,
  }),
);

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY);
    CREATE TABLE pulse_health (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), status text, last_pulse_at timestamp,
      consecutive_failures integer DEFAULT 0, avg_execution_time_ms integer, success_rate integer,
      total_executions integer DEFAULT 0, total_successes integer DEFAULT 0,
      total_failures integer DEFAULT 0, metadata jsonb, alerts_sent integer DEFAULT 0,
      last_alert_at timestamp, is_maintenance_mode boolean DEFAULT false,
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE pulse_executions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), pulse_id text, execution_id text,
      status text, health_status text, started_at timestamp, completed_at timestamp,
      duration_ms integer, total_tasks_discovered integer, tasks_due jsonb,
      tasks_executed jsonb, tasks_succeeded jsonb, tasks_failed jsonb, tasks_skipped jsonb,
      total_execution_time_ms integer, result jsonb, errors jsonb, environment text,
      triggered_by text, created_at timestamp DEFAULT now()
    );
    ${looseTable(chatThreads)}
    ALTER TABLE chat_threads ADD FOREIGN KEY (user_id) REFERENCES users(id);
    ${looseTable(chatMessages).replace(/\bvector\(\d+\)/g, "text")}
    ALTER TABLE chat_messages ADD FOREIGN KEY (thread_id) REFERENCES chat_threads(id);
    ALTER TABLE chat_messages ADD FOREIGN KEY (parent_id) REFERENCES chat_messages(id);
    CREATE TABLE cron_tasks (
      id text PRIMARY KEY, short_id text NOT NULL, route_id text NOT NULL, display_name text NOT NULL,
      description text, version text DEFAULT '1.0.0', category text, schedule text NOT NULL,
      timezone text DEFAULT 'UTC', enabled boolean DEFAULT true, hidden boolean DEFAULT false,
      priority text, timeout integer DEFAULT 60000, retries integer DEFAULT 0, retry_delay integer DEFAULT 30000,
      task_input jsonb DEFAULT '{}', run_once boolean DEFAULT false, output_mode text,
      notification_targets jsonb DEFAULT '[]', last_executed_at timestamp, last_execution_status text,
      last_execution_duration integer, run_started_at timestamp, run_owner text, next_execution_at timestamp,
      repeat_rule text, schedule_valid_from timestamp DEFAULT now(), last_ran_at timestamp, last_skipped_at timestamp, last_skip_reason text,
      history_interval integer, last_history_logged_at timestamp, execution_count integer DEFAULT 0,
      success_count integer DEFAULT 0, error_count integer DEFAULT 0, average_execution_time integer DEFAULT 0,
      consecutive_failures integer DEFAULT 0, target_instance text, tags jsonb DEFAULT '[]', user_id uuid REFERENCES users(id),
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE cron_task_executions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), task_id text REFERENCES cron_tasks(id),
      task_name text, execution_id text UNIQUE, status text, priority text, started_at timestamp,
      scheduled_at timestamp, completed_at timestamp, duration_ms integer, config jsonb, result jsonb, error jsonb,
      is_manual boolean DEFAULT false, is_dry_run boolean DEFAULT false, retry_attempt integer DEFAULT 0,
      parent_execution_id text, server_timezone text, executed_by_instance text, triggered_by text,
      environment text DEFAULT 'test', created_at timestamp DEFAULT now()
    );
  `);
  await applyTestMigrations(pg, "20261213144504_faithful_captain_universe");
  await pg.query("INSERT INTO users (id) VALUES ($1), ($2)", [
    first.id,
    second.id,
  ]);
});

afterAll(async () => {
  await pg.close();
});

async function configureMain(
  actor: JwtPrivatePayloadType,
): ReturnType<typeof BackgroundAgentSetupRepository.configure> {
  const { BackgroundAgentSetupRepository } =
    await import("next-vibe/agent/ai-stream/run/scheduling/repository");
  return await BackgroundAgentSetupRepository.configure(
    {
      action: "main",
      title: "Synthetic main",
      model,
      skill: "default",
    },
    actor,
    defaultLocale,
    logger,
  );
}

async function configureSchedule(
  actor: JwtPrivatePayloadType,
  threadId: string,
  title: string,
): ReturnType<typeof BackgroundAgentSetupRepository.configure> {
  const { BackgroundAgentSetupRepository } =
    await import("next-vibe/agent/ai-stream/run/scheduling/repository");
  return await BackgroundAgentSetupRepository.configure(
    {
      action: "schedule",
      threadId,
      title,
      prompt: `Synthetic prompt ${title}`,
      schedule: "* * * * *",
      timezone: "Europe/Vienna",
      enabled: true,
    },
    actor,
    defaultLocale,
    logger,
  );
}

const finishTurn: typeof reviveBackgroundAgent = async (params) => {
  const [main] = await db
    .select({ ownerId: backgroundAgentMains.ownerId })
    .from(backgroundAgentMains)
    .where(eq(backgroundAgentMains.threadId, params.threadId));
  const [message] = await db
    .select({
      authorId: chatMessages.authorId,
      threadId: chatMessages.threadId,
    })
    .from(chatMessages)
    .where(eq(chatMessages.id, params.messageId));
  expect(main?.ownerId).toBe(params.user.id);
  expect(message).toEqual({
    authorId: params.user.id,
    threadId: params.threadId,
  });
  const lastAiMessageId = crypto.randomUUID();
  await db.insert(chatMessages).values({
    id: lastAiMessageId,
    threadId: params.threadId,
    parentId: params.messageId,
    sequenceId: params.sequenceId,
    authorId: params.user.id,
    role: ChatMessageRole.ASSISTANT,
    content: "Synthetic reply",
    metadata: { finishReason: "stop" },
  });
  return success({
    threadId: params.threadId,
    lastAiMessageId,
    lastAiMessageContent: "Synthetic reply",
    assistantMessageWritten: true,
    totalCreditsDeducted: 0,
    pinnedToolCount: 0,
  });
};

test("coalesces repeated busy ticks and fences owners, instances, retries and delivery races", async () => {
  const { enqueueBackgroundSchedule } = await import("./schedules");
  const { runNextBackgroundDelivery } = await import("./deliveries");
  const { BackgroundAgentSetupRepository } =
    await import("next-vibe/agent/ai-stream/run/scheduling/repository");
  const [ownerMain, duplicateMain, otherMain] = await Promise.all([
    configureMain(first),
    configureMain(first),
    configureMain(second),
  ]);
  expect(
    ownerMain.success && duplicateMain.success && ownerMain.data.threadId,
  ).toBe(duplicateMain.success && duplicateMain.data.threadId);
  expect(await db.select().from(backgroundAgentMains)).toHaveLength(2);
  if (!ownerMain.success || !otherMain.success) {
    return;
  }
  const { threadId } = ownerMain.data;
  expect(otherMain.data.threadId).not.toBe(threadId);
  expect(
    (await configureSchedule(second, threadId, "wrong owner")).success,
  ).toBe(false);
  const foreignThreadId = crypto.randomUUID();
  await db.insert(chatThreads).values({
    id: foreignThreadId,
    userId: second.id,
    title: "Synthetic foreign copy",
    rootFolderId: DefaultFolderId.BACKGROUND,
    originInstanceId: "foreign-test",
  });
  expect(
    (
      await BackgroundAgentSetupRepository.configure(
        {
          action: "main",
          threadId: foreignThreadId,
          title: "Synthetic foreign copy",
          model,
          skill: "default",
        },
        second,
        defaultLocale,
        logger,
      )
    ).success,
  ).toBe(false);

  const janitor = await configureSchedule(first, threadId, "JANITOR");
  const pacer = await configureSchedule(first, threadId, "PACER");
  const otherSchedule = await configureSchedule(
    second,
    otherMain.data.threadId,
    "other account",
  );
  const scheduleId = janitor.success ? janitor.data.scheduleId : undefined;
  const secondId = pacer.success ? pacer.data.scheduleId : undefined;
  const otherId = otherSchedule.success
    ? otherSchedule.data.scheduleId
    : undefined;
  expect(Boolean(scheduleId && secondId && otherId)).toBe(true);
  if (!scheduleId || !secondId || !otherId) {
    return;
  }

  await db
    .update(chatThreads)
    .set({ streamingState: ThreadStreamingState.STREAMING })
    .where(eq(chatThreads.id, threadId));
  const tick = new Date(Date.now() + 120_000);
  expect(
    await enqueueBackgroundSchedule(scheduleId, "foreign-test", tick, logger),
  ).toBe("skipped");
  const [beforeDrain] = await db
    .select({ lastExecutedAt: cronTasks.lastExecutedAt })
    .from(cronTasks)
    .where(eq(cronTasks.id, scheduleId));
  expect(
    await enqueueBackgroundSchedule(
      scheduleId,
      instanceId,
      tick,
      logger,
      () => true,
    ),
  ).toBe("skipped");
  const [unclaimedSchedule] = await db
    .select({ lastExecutedAt: cronTasks.lastExecutedAt })
    .from(cronTasks)
    .where(eq(cronTasks.id, scheduleId));
  expect(unclaimedSchedule).toEqual(beforeDrain);
  expect(await db.select().from(backgroundAgentDeliveries)).toHaveLength(0);
  expect(
    (
      await Promise.all([
        enqueueBackgroundSchedule(scheduleId, instanceId, tick, logger),
        enqueueBackgroundSchedule(scheduleId, instanceId, tick, logger),
      ])
    ).toSorted((a, b) => a.localeCompare(b)),
  ).toEqual(["enqueued", "skipped"]);
  const nextTick = new Date(tick.getTime() + 60_000);
  expect(
    await enqueueBackgroundSchedule(scheduleId, instanceId, nextTick, logger),
  ).toBe("coalesced");
  expect(
    await enqueueBackgroundSchedule(secondId, instanceId, nextTick, logger),
  ).toBe("enqueued");
  expect(
    await enqueueBackgroundSchedule(otherId, instanceId, nextTick, logger),
  ).toBe("enqueued");
  const scheduleHistory = await db.select().from(cronTaskExecutions);
  expect(scheduleHistory).toHaveLength(3);
  expect(scheduleHistory.find((record) => record.taskId === scheduleId)).toMatchObject({
    status: CronTaskStatus.SKIPPED,
    result: { coalesced: true },
  });

  // The other owner keeps progressing while the first owner's thread is busy.
  const reviveDuringDrain = mock(finishTurn);
  expect(
    await runNextBackgroundDelivery(
      instanceId,
      defaultLocale,
      logger,
      reviveDuringDrain,
      () => true,
    ),
  ).toBe(false);
  expect(reviveDuringDrain).not.toHaveBeenCalled();
  expect(
    await runNextBackgroundDelivery(
      instanceId,
      defaultLocale,
      logger,
      finishTurn,
    ),
  ).toBe(true);
  expect(
    await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.threadId, threadId)),
  ).toHaveLength(0);
  expect(
    await runNextBackgroundDelivery(
      instanceId,
      defaultLocale,
      logger,
      finishTurn,
    ),
  ).toBe(false);

  await db
    .update(cronTasks)
    .set({ enabled: false })
    .where(eq(cronTasks.id, secondId));
  await db
    .update(chatThreads)
    .set({ streamingState: ThreadStreamingState.IDLE })
    .where(eq(chatThreads.id, threadId));
  expect(
    await runNextBackgroundDelivery(
      instanceId,
      defaultLocale,
      logger,
      interrupted,
    ),
  ).toBe(false);
  const [prompt] = await db
    .select({ id: chatMessages.id })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.threadId, threadId),
        eq(chatMessages.role, ChatMessageRole.USER),
      ),
    );
  expect(prompt?.id).toBeDefined();
  expect(
    (
      await Promise.all([
        runNextBackgroundDelivery(
          instanceId,
          defaultLocale,
          logger,
          finishTurn,
        ),
        runNextBackgroundDelivery(
          instanceId,
          defaultLocale,
          logger,
          finishTurn,
        ),
      ])
    ).toSorted((a, b) => Number(a) - Number(b)),
  ).toEqual([false, true]);
  const deliveredUserRows = await db
    .select({ id: chatMessages.id })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.threadId, threadId),
        eq(chatMessages.role, ChatMessageRole.USER),
      ),
    );
  expect(deliveredUserRows).toEqual([prompt]);
  expect(
    await runNextBackgroundDelivery(
      instanceId,
      defaultLocale,
      logger,
      finishTurn,
    ),
  ).toBe(false);
  expect(
    await db
      .select()
      .from(backgroundAgentDeliveries)
      .where(isNull(backgroundAgentDeliveries.consumedAt)),
  ).toHaveLength(1);
  await db
    .update(cronTasks)
    .set({ enabled: true })
    .where(eq(cronTasks.id, secondId));
  expect(
    await runNextBackgroundDelivery(
      instanceId,
      defaultLocale,
      logger,
      finishTurn,
    ),
  ).toBe(true);
  expect(
    await enqueueBackgroundSchedule(
      scheduleId,
      instanceId,
      new Date(nextTick.getTime() + 60_000),
      logger,
    ),
  ).toBe("enqueued");

  // Simulate process loss after a committed provider reply and before its
  // worker could record consumption. The next pulse consumes the same ID.
  const endedAfterReply: typeof reviveBackgroundAgent = async (params) => {
    await finishTurn(params);
    return await interrupted(params);
  };
  expect(
    await runNextBackgroundDelivery(
      instanceId,
      defaultLocale,
      logger,
      endedAfterReply,
    ),
  ).toBe(false);
  const checkpoint = await pg.dumpDataDir();
  await pg.close();
  pg = new PGlite({ loadDataDir: checkpoint });
  db = drizzle(pg);
  void mock.module("next-vibe/database", () => ({ db }));
  const mustNotReplay = mock(finishTurn);
  expect(
    await runNextBackgroundDelivery(
      instanceId,
      defaultLocale,
      logger,
      mustNotReplay,
    ),
  ).toBe(true);
  expect(mustNotReplay).not.toHaveBeenCalled();
  expect(
    await db
      .select()
      .from(backgroundAgentDeliveries)
      .where(isNull(backgroundAgentDeliveries.consumedAt)),
  ).toHaveLength(0);
});

test("settles a detached fixed test-runner job once and wakes only its main", async () => {
  const { BackgroundAgentSetupRepository } =
    await import("next-vibe/agent/ai-stream/run/scheduling/repository");
  const {
    finishBackgroundJob,
    runNextBackgroundJob,
    runRegisteredBackgroundJob,
  } = await import("./jobs");
  const { runNextBackgroundDelivery } = await import("./deliveries");
  const main = await configureMain(first);
  expect(main.success).toBe(true);
  if (!main.success) {
    return;
  }
  const { threadId } = main.data;
  const executionId = crypto.randomUUID();
  const input = {
    action: "job",
    threadId,
    executionId,
    job: BACKGROUND_AGENT_JOB,
  } as const;
  expect(
    (
      await BackgroundAgentSetupRepository.configure(
        input,
        first,
        defaultLocale,
        logger,
      )
    ).success,
  ).toBe(true);
  expect(
    (
      await BackgroundAgentSetupRepository.configure(
        input,
        first,
        defaultLocale,
        logger,
      )
    ).success,
  ).toBe(true);
  expect(
    (
      await BackgroundAgentSetupRepository.configure(
        input,
        second,
        defaultLocale,
        logger,
      )
    ).success,
  ).toBe(false);
  const otherMain = await configureMain(second);
  expect(otherMain.success).toBe(true);
  if (otherMain.success) {
    expect(
      (
        await BackgroundAgentSetupRepository.configure(
          {
            ...input,
            threadId: otherMain.data.threadId,
          },
          second,
          defaultLocale,
          logger,
        )
      ).success,
    ).toBe(false);
  }
  expect(await runNextBackgroundJob("foreign-test", logger)).toBe(false);

  const executeDuringDrain = mock(runRegisteredBackgroundJob);
  expect(
    await runNextBackgroundJob(instanceId, logger, executeDuringDrain, () => true),
  ).toBe(false);
  expect(executeDuringDrain).not.toHaveBeenCalled();

  const started = Promise.withResolvers<void>();
  const finish = Promise.withResolvers<void>();
  const completion = runNextBackgroundJob(instanceId, logger, async (kind) => {
    started.resolve();
    await finish.promise;
    return await runRegisteredBackgroundJob(kind);
  });
  await started.promise;
  const [job] = await db
    .select()
    .from(backgroundAgentJobs)
    .where(eq(backgroundAgentJobs.id, executionId));
  expect(job?.status).toBe(CronTaskStatus.RUNNING);
  try {
    expect(await runNextBackgroundJob(instanceId, logger)).toBe(false);
    expect(
      await finishBackgroundJob(
        executionId,
        crypto.randomUUID(),
        CronTaskStatus.FAILED,
      ),
    ).toBe(false);
  } finally {
    finish.resolve();
  }
  expect(await completion).toBe(true);
  expect(
    await finishBackgroundJob(
      executionId,
      job?.claimId ?? crypto.randomUUID(),
      CronTaskStatus.FAILED,
    ),
  ).toBe(false);
  const [receipt] = await db
    .select()
    .from(backgroundAgentDeliveries)
    .where(eq(backgroundAgentDeliveries.jobId, executionId));
  expect(receipt).toMatchObject({
    instanceId,
    ownerId: first.id,
    threadId,
    consumedAt: null,
  });
  expect(receipt?.content).toContain('"status":"completed"');

  expect(
    await runNextBackgroundDelivery(
      instanceId,
      defaultLocale,
      logger,
      finishTurn,
    ),
  ).toBe(true);
  expect(
    await runNextBackgroundDelivery(
      instanceId,
      defaultLocale,
      logger,
      finishTurn,
    ),
  ).toBe(false);
  const rows = await db
    .select({
      id: chatMessages.id,
      threadId: chatMessages.threadId,
      authorId: chatMessages.authorId,
    })
    .from(chatMessages)
    .where(eq(chatMessages.id, receipt?.id ?? crypto.randomUUID()));
  expect(rows).toEqual([{ id: receipt?.id, threadId, authorId: first.id }]);
  expect(
    await db
      .select()
      .from(backgroundAgentJobs)
      .where(eq(backgroundAgentJobs.id, executionId)),
  ).toHaveLength(1);
  expect(
    await db
      .select()
      .from(cronTasks)
      .where(eq(cronTasks.routeId, BACKGROUND_AGENT_PROMPT_ROUTE)),
  ).toHaveLength(3);

  if (!otherMain.success) {
    return;
  }
  const recoveringId = crypto.randomUUID();
  const abandonedClaim = crypto.randomUUID();
  expect(
    (
      await BackgroundAgentSetupRepository.configure(
        {
          ...input,
          threadId: otherMain.data.threadId,
          executionId: recoveringId,
        },
        second,
        defaultLocale,
        logger,
      )
    ).success,
  ).toBe(true);
  await db
    .update(backgroundAgentJobs)
    .set({
      status: CronTaskStatus.RUNNING,
      claimId: abandonedClaim,
      heartbeatAt: new Date(0),
    })
    .where(eq(backgroundAgentJobs.id, recoveringId));
  expect(
    await runNextBackgroundJob(
      instanceId,
      logger,
      async () => CronTaskStatus.FAILED,
    ),
  ).toBe(true);
  expect(
    await finishBackgroundJob(
      recoveringId,
      abandonedClaim,
      CronTaskStatus.COMPLETED,
    ),
  ).toBe(false);
  const recovered = await db
    .select()
    .from(backgroundAgentDeliveries)
    .where(eq(backgroundAgentDeliveries.jobId, recoveringId));
  expect(recovered).toHaveLength(1);
  expect(recovered[0]).toMatchObject({
    ownerId: second.id,
    threadId: otherMain.data.threadId,
    instanceId,
  });
  expect(recovered[0]?.content).toContain('"status":"failed"');
  expect(
    await runNextBackgroundDelivery(
      instanceId,
      defaultLocale,
      logger,
      finishTurn,
    ),
  ).toBe(true);
});

test("the setup schema and normal filtered pulse use the durable schedule path", async () => {
  const { default: definition } =
    await import("next-vibe/agent/ai-stream/run/scheduling/definition");
  const { PulseHealthRepository } = await import("../pulse/repository");
  const main = await configureMain(first);
  expect(main.success).toBe(true);
  if (!main.success) {
    return;
  }
  const { threadId } = main.data;
  const job = {
    action: "job",
    threadId,
    executionId: crypto.randomUUID(),
    job: BACKGROUND_AGENT_JOB,
  };
  expect(definition.POST.requestSchema.safeParse({ setup: job }).success).toBe(
    true,
  );
  expect(
    definition.POST.requestSchema.safeParse({
      setup: { ...job, path: "/tmp/example" },
    }).success,
  ).toBe(false);

  const task = await configureSchedule(first, threadId, "pulse fixture");
  expect(task.success && task.data.scheduleId).toBeDefined();
  if (!task.success || !task.data.scheduleId) {
    return;
  }
  const { scheduleId } = task.data;
  const options = {
    taskNames: [BACKGROUND_AGENT_PROMPT_ROUTE],
    systemLocale: defaultLocale,
  };
  await db
    .update(cronTasks)
    .set({ lastExecutedAt: new Date(Date.now() - 120_000) })
    .where(eq(cronTasks.id, scheduleId));
  const dryRun = await PulseHealthRepository.executePulse(
    { ...options, dryRun: true },
    logger,
    defaultLocale,
  );
  expect(dryRun.success && dryRun.data.summary.tasksDue).toEqual([scheduleId]);
  expect(
    await db
      .select()
      .from(backgroundAgentDeliveries)
      .where(eq(backgroundAgentDeliveries.scheduleId, scheduleId)),
  ).toHaveLength(0);

  const report = await PulseHealthRepository.executePulse(
    options,
    logger,
    defaultLocale,
  );
  expect(report.success && report.data.summary.tasksSucceeded).toEqual([
    scheduleId,
  ]);
  expect(
    await db
      .select()
      .from(backgroundAgentDeliveries)
      .where(eq(backgroundAgentDeliveries.scheduleId, scheduleId)),
  ).toHaveLength(1);
});

test("the scheduler wins admission once and a racing owner send is durably queued once", async () => {
  const { claimBackgroundMainStream, releaseThreadRun } =
    await import("next-vibe/agent/ai-stream/repository/run-state/streaming-state");
  const { ownedRunIds } =
    await import("next-vibe/agent/ai-stream/repository/run-state/run-heartbeat");
  const { persistBackgroundQueuedMessage } =
    await import("next-vibe/agent/ai-stream/run/scheduling/queue");
  const { runNextBackgroundDelivery } = await import("./deliveries");
  const { enqueueBackgroundSchedule } = await import("./schedules");
  const raceInstanceId = "reservation-race";
  setupInstanceId = raceInstanceId;
  const main = await configureMain(first);
  expect(main.success).toBe(true);
  if (!main.success) {
    return;
  }
  const { threadId } = main.data;
  const schedule = await configureSchedule(first, threadId, "fenced winner");
  expect(schedule.success && schedule.data.scheduleId).toBeDefined();
  if (!schedule.success || !schedule.data.scheduleId) {
    return;
  }
  setupInstanceId = instanceId;
  expect(
    await enqueueBackgroundSchedule(
      schedule.data.scheduleId,
      raceInstanceId,
      new Date(Date.now() + 120_000),
      logger,
    ),
  ).toBe("enqueued");
  const entered =
    Promise.withResolvers<Parameters<typeof reviveBackgroundAgent>[0]>();
  const proceed = Promise.withResolvers<void>();
  const messageId = crypto.randomUUID();
  const delivery = runNextBackgroundDelivery(
    raceInstanceId,
    defaultLocale,
    logger,
    async (params) => {
      entered.resolve(params);
      await proceed.promise;
      const occurrence = {
        attemptId: params.sequenceId,
        messageId: params.messageId,
      };
      const claims = await Promise.all([
        claimBackgroundMainStream({
          threadId,
          user: first,
          logger,
          occurrence,
        }),
        claimBackgroundMainStream({
          threadId,
          user: first,
          logger,
          occurrence,
        }),
      ]);
      expect(
        claims
          .map(({ status }) => status)
          .toSorted((a, b) => a.localeCompare(b)),
      ).toEqual(["claimed", "lost"]);
      const winner = claims.find((claim) => claim.status === "claimed");
      if (!winner) {
        return failInline({
          message: "Synthetic claim missing",
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      expect(winner.claim.runId).toBe(params.sequenceId);
      expect(ownedRunIds()).toEqual([winner.claim.runId]);
      expect(
        (
          await claimBackgroundMainStream({
            threadId,
            user: first,
            logger,
            toolRevival: true,
          })
        ).status,
      ).toBe("busy");
      try {
        return await finishTurn(params);
      } finally {
        await releaseThreadRun(winner.claim, first, logger);
      }
    },
  );
  const reserved = await entered.promise;
  try {
    expect(reserved.threadId).toBe(threadId);
    const occurrence = {
      attemptId: reserved.sequenceId,
      messageId: reserved.messageId,
    };
    expect(
      (
        await claimBackgroundMainStream({
          threadId,
          user: second,
          logger,
          occurrence,
        })
      ).status,
    ).toBe("lost");
    expect(
      (
        await claimBackgroundMainStream({
          threadId,
          user: first,
          logger,
          occurrence: { ...occurrence, messageId: crypto.randomUUID() },
        })
      ).status,
    ).toBe("lost");
    expect(
      (
        await claimBackgroundMainStream({
          threadId,
          user: first,
          logger,
          userMessageId: messageId,
        })
      ).status,
    ).toBe("busy");
    const input = {
      threadId,
      messageId,
      authorId: first.id,
      authorName: null,
      content: "Synthetic concurrent message",
      parentId: reserved.messageId,
      metadata: { isQueued: true },
    };
    const queued = await Promise.all([
      persistBackgroundQueuedMessage(input),
      persistBackgroundQueuedMessage(input),
    ]);
    expect(
      queued.map(({ status }) => status).toSorted((a, b) => a.localeCompare(b)),
    ).toEqual(["existing", "queued"]);
    expect(
      (
        await claimBackgroundMainStream({
          threadId,
          user: first,
          logger,
          userMessageId: messageId,
        })
      ).status,
    ).toBe("duplicate");
  } finally {
    proceed.resolve();
  }
  expect(await delivery).toBe(true);
  expect(ownedRunIds()).toEqual([]);
  expect(
    await db
      .select({
        runId: chatThreads.streamingRunId,
        heartbeat: chatThreads.streamingHeartbeatAt,
      })
      .from(chatThreads)
      .where(eq(chatThreads.id, threadId)),
  ).toEqual([{ runId: null, heartbeat: null }]);
  const rows = await db
    .select({ id: chatMessages.id, metadata: chatMessages.metadata })
    .from(chatMessages)
    .where(eq(chatMessages.id, messageId));
  expect(rows).toEqual([{ id: messageId, metadata: { isQueued: true } }]);
});

test("the registered revival forwards the stable occurrence and owner to headless intake", async () => {
  const { reviveBackgroundAgent } =
    await import("next-vibe/agent/ai-stream/run/scheduling/revive");
  const createAiStream = mock(
    async (params: {
      user: JwtPrivatePayloadType;
      backgroundOccurrence: { attemptId: string; messageId: string };
      data: { threadId: string; parentMessageId: string };
      awaitResult: boolean;
      isRevival: boolean;
    }): Promise<ResponseType<{ threadId: string }>> =>
      success({ threadId: params.data.threadId }),
  );
  void mock.module("next-vibe/agent/ai-stream/repository/index", () => ({
    AiStreamRepository: { createAiStream },
  }));
  void mock.module(
    "next-vibe/agent/models/uncensored-consent/repository",
    () => ({
      UncensoredConsentRepository: {
        gate: async (): Promise<ReturnType<typeof success>> => success(),
      },
    }),
  );
  const threadId = crypto.randomUUID();
  const messageId = crypto.randomUUID();
  const sequenceId = crypto.randomUUID();
  await reviveBackgroundAgent({
    threadId,
    messageId,
    sequenceId,
    folderId: null,
    scheduleId: null,
    model,
    skill: "default",
    instructions: null,
    user: first,
    locale: defaultLocale,
    logger,
  });
  const [call] = createAiStream.mock.calls;
  expect(createAiStream).toHaveBeenCalledTimes(1);
  expect(call?.[0].user).toBe(first);
  expect(call?.[0].backgroundOccurrence).toEqual({
    attemptId: sequenceId,
    messageId,
  });
  expect(call?.[0].data.threadId).toBe(threadId);
  expect(call?.[0].data.parentMessageId).toBe(messageId);
  expect(call?.[0].awaitResult).toBe(true);
  expect(call?.[0].isRevival).toBe(true);
});

test("a stale scheduler attempt leaves its event pending and preserves a replacement owner's heartbeat", async () => {
  const { claimBackgroundMainStream, releaseThreadRun } =
    await import("next-vibe/agent/ai-stream/repository/run-state/streaming-state");
  const { ownedRunIds, registerOwnedRun } =
    await import("next-vibe/agent/ai-stream/repository/run-state/run-heartbeat");
  const { takeNextQueued } =
    await import("next-vibe/agent/ai-stream/repository/intake/turn-admission");
  const { persistBackgroundQueuedMessage } =
    await import("next-vibe/agent/ai-stream/run/scheduling/queue");
  const { runNextBackgroundDelivery } = await import("./deliveries");
  const { enqueueBackgroundSchedule } = await import("./schedules");
  const raceInstanceId = "reservation-retry";
  setupInstanceId = raceInstanceId;
  const main = await configureMain(second);
  expect(main.success).toBe(true);
  if (!main.success) {
    return;
  }
  const { threadId } = main.data;
  const schedule = await configureSchedule(second, threadId, "fenced retry");
  expect(schedule.success && schedule.data.scheduleId).toBeDefined();
  if (!schedule.success || !schedule.data.scheduleId) {
    return;
  }
  setupInstanceId = instanceId;
  expect(
    await enqueueBackgroundSchedule(
      schedule.data.scheduleId,
      raceInstanceId,
      new Date(Date.now() + 120_000),
      logger,
    ),
  ).toBe("enqueued");
  const ready = Promise.withResolvers<string>();
  const proceed = Promise.withResolvers<void>();
  const delivery = runNextBackgroundDelivery(
    raceInstanceId,
    defaultLocale,
    logger,
    async (params) => {
      ready.resolve(params.messageId);
      await proceed.promise;
      expect(
        (
          await claimBackgroundMainStream({
            threadId,
            user: second,
            logger,
            occurrence: {
              attemptId: params.sequenceId,
              messageId: params.messageId,
            },
          })
        ).status,
      ).toBe("lost");
      return failInline({
        message: "Synthetic replaced attempt",
        errorType: ErrorResponseTypes.CONFLICT,
      });
    },
  );
  const occurrenceId = await ready.promise;
  const replacementId = crypto.randomUUID();
  const heartbeat = new Date();
  try {
    await db
      .update(chatThreads)
      .set({
        streamingRunId: replacementId,
        streamingHeartbeatAt: heartbeat,
      })
      .where(eq(chatThreads.id, threadId));
    registerOwnedRun(replacementId, threadId, logger);
  } finally {
    proceed.resolve();
  }
  expect(await delivery).toBe(false);
  expect(ownedRunIds()).toEqual([replacementId]);
  expect(
    await db
      .select({
        runId: chatThreads.streamingRunId,
        heartbeat: chatThreads.streamingHeartbeatAt,
      })
      .from(chatThreads)
      .where(eq(chatThreads.id, threadId)),
  ).toEqual([{ runId: replacementId, heartbeat }]);
  const [event] = await db
    .select()
    .from(backgroundAgentDeliveries)
    .where(eq(backgroundAgentDeliveries.id, occurrenceId));
  expect(event?.consumedAt).toBeNull();
  await releaseThreadRun(
    {
      threadId,
      runId: replacementId,
      rootFolderId: DefaultFolderId.BACKGROUND,
      folderId: null,
      backgroundMain: true,
      restoreState: ThreadStreamingState.IDLE,
    },
    second,
    logger,
  );
  const textId = crypto.randomUUID();
  expect(
    (
      await persistBackgroundQueuedMessage({
        threadId,
        messageId: textId,
        authorId: second.id,
        authorName: null,
        content: "Synthetic send after idle",
        parentId: null,
        metadata: { isQueued: true },
      })
    ).status,
  ).toBe("queued");
  // A later send never passes the waiting one, idle thread or not.
  expect(
    (
      await claimBackgroundMainStream({
        threadId,
        user: second,
        logger,
        userMessageId: crypto.randomUUID(),
      })
    ).status,
  ).toBe("busy");
  const { next: interactive } = await takeNextQueued({ threadId, logger });
  expect(interactive?.message.id).toBe(textId);
  if (!interactive) {
    return;
  }
  try {
    expect(
      await runNextBackgroundDelivery(
        raceInstanceId,
        defaultLocale,
        logger,
        finishTurn,
      ),
    ).toBe(false);
  } finally {
    await releaseThreadRun(interactive.claim, second, logger);
  }
  expect(
    await runNextBackgroundDelivery(
      raceInstanceId,
      defaultLocale,
      logger,
      finishTurn,
    ),
  ).toBe(true);
  expect(ownedRunIds()).toEqual([]);
  expect(
    await db
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .where(eq(chatMessages.id, occurrenceId)),
  ).toEqual([{ id: occurrenceId }]);
});

test("two schedules and two independently completing jobs preserve a pending main-thread approval", async () => {
  const { BackgroundAgentSetupRepository } =
    await import("next-vibe/agent/ai-stream/run/scheduling/repository");
  const { enqueueBackgroundSchedule } = await import("./schedules");
  const { runNextBackgroundJob } = await import("./jobs");
  const { runNextBackgroundDelivery } = await import("./deliveries");
  const rehearsal = "synthetic-main-rehearsal";
  setupInstanceId = rehearsal;
  try {
    const main = await configureMain(first);
    expect(main.success).toBe(true);
    if (!main.success) return;
    const { threadId } = main.data;
    const approvalId = crypto.randomUUID();
    const toolCall = {
      toolCallId: "review-pending",
      toolName: "execute-tool",
      args: {},
      requiresConfirmation: true,
      waitingForConfirmation: true,
      isConfirmed: false,
    };
    await db.insert(chatMessages).values({
      id: approvalId,
      threadId,
      role: ChatMessageRole.TOOL,
      metadata: { toolCall },
    });

    const tick = new Date(Date.now() + 120_000);
    const scheduleIds: string[] = [];
    for (const title of ["Maintenance rehearsal", "Usage rehearsal"]) {
      const bound = await configureSchedule(first, threadId, title);
      const scheduleId = bound.success && bound.data.scheduleId;
      expect(scheduleId).toBeTruthy();
      if (!scheduleId) return;
      scheduleIds.push(scheduleId);
      expect(
        await enqueueBackgroundSchedule(scheduleId, rehearsal, tick, logger),
      ).toBe("enqueued");
      expect(
        await enqueueBackgroundSchedule(scheduleId, rehearsal, tick, logger),
      ).toBe("skipped");
    }

    const jobIds = [crypto.randomUUID(), crypto.randomUUID()];
    for (const executionId of jobIds) {
      const job = await BackgroundAgentSetupRepository.configure(
        { action: "job", threadId, executionId, job: BACKGROUND_AGENT_JOB },
        first,
        defaultLocale,
        logger,
      );
      expect(job.success).toBe(true);
    }
    const started = Promise.withResolvers<void>();
    const finish = Promise.withResolvers<void>();
    const firstJob = runNextBackgroundJob(rehearsal, logger, async () => {
      started.resolve();
      await finish.promise;
      return CronTaskStatus.COMPLETED;
    });
    try {
      await started.promise;
      expect(
        await runNextBackgroundJob(
          rehearsal,
          logger,
          async () => CronTaskStatus.FAILED,
        ),
      ).toBe(true);
    } finally {
      finish.resolve();
      expect(await firstJob).toBe(true);
    }

    for (let occurrence = 0; occurrence < 4; occurrence++) {
      expect(
        await runNextBackgroundDelivery(
          rehearsal,
          defaultLocale,
          logger,
          finishTurn,
        ),
      ).toBe(true);
    }
    expect(
      await runNextBackgroundDelivery(
        rehearsal,
        defaultLocale,
        logger,
        finishTurn,
      ),
    ).toBe(false);
    const receipts = await db
      .select()
      .from(backgroundAgentDeliveries)
      .where(eq(backgroundAgentDeliveries.threadId, threadId));
    expect(receipts).toHaveLength(4);
    expect(receipts.every((row) => row.consumedAt !== null)).toBe(true);
    expect(receipts.flatMap((row) => row.jobId ?? []).sort()).toEqual(
      jobIds.toSorted(),
    );
    const executions = await db
      .select()
      .from(cronTaskExecutions)
      .where(eq(cronTaskExecutions.executedByInstance, rehearsal));
    expect(executions.map((row) => row.taskId).sort()).toEqual(
      scheduleIds.toSorted(),
    );
    for (const row of executions) {
      const delivery = receipts.find((item) => item.scheduleId === row.taskId);
      expect(row).toMatchObject({
        scheduledAt: expect.any(Date),
        result: { deliveryId: delivery?.id },
        config: { threadId },
        status: CronTaskStatus.COMPLETED,
        triggeredBy: "pulse",
      });
    }
    const messages = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.threadId, threadId));
    expect(
      messages.find((row) => row.id === approvalId)?.metadata?.toolCall,
    ).toEqual(toolCall);
    expect(
      messages
        .filter((row) => row.role === ChatMessageRole.USER)
        .map((row) => row.id)
        .sort(),
    ).toEqual(receipts.map((row) => row.id).sort());
  } finally {
    setupInstanceId = instanceId;
  }
});
