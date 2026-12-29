import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, jest, mock, spyOn } from "bun:test";
import { eq, getTableColumns } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";

import { TOOL_CALL_FAILED } from "../../agent/ai-stream/repository/tools/tool-failure-log";
import { scopedTranslation as aiStreamTranslation } from "../../agent/ai-stream/stream/i18n";
import {
  type EnclosingCall,
  makeHeadlessContext,
  runningTaskId,
} from "../../core/execution-context";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "../../core/route/response.schema";
import type { WidgetData } from "../../core/utils/json";
import type { JwtPayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import type { EndpointLogger } from "../../logger/types";
import { scopedTranslation } from "../../platforms/ai/i18n";
import { Platform } from "../../platforms/platforms";
import { cronTaskExecutions, cronTasks } from "../../tasks/cron/db";
import { CronTaskStatus } from "../../tasks/enum";
import { scopedTranslation as awaitTaskTranslation } from "../await-task/i18n";
import reportEndpoints from "../complete/definition";
import { CallbackMode } from "../constants";
import { PendingCalls } from "./pending-calls";

const pg = new PGlite();
const db = drizzle(pg);

beforeAll(async () => {
  const originalDatabase = { ...(await import("next-vibe/database")) };
  mock.module("next-vibe/database", () => ({ ...originalDatabase, db }));
  const taskColumns = Object.values(getTableColumns(cronTasks))
    .map((column) => `${column.name} ${column.getSQLType()}`)
    .join(", ");
  const executionColumns = Object.values(getTableColumns(cronTaskExecutions))
    .map((column) => `${column.name} ${column.getSQLType()}`)
    .join(", ");
  await pg.exec(`
    CREATE TABLE cron_tasks (${taskColumns}, PRIMARY KEY (id));
    CREATE TABLE cron_task_executions (${executionColumns});
  `);
});

afterAll(async () => {
  await pg.close();
});

it("settles a deadline once and keeps its result after a late report", async () => {
  const { TaskReportRepository } = await import("../complete/repository");
  const deadlineModule = await import("./async-task-deadline");
  const { TaskCompletion } = await import("./completion");
  const { LocalExecutionAsync } = await import("./local-async");
  const { t } = scopedTranslation.scopedT("en-US");
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    error: mock<EndpointLogger["error"]>(),
    debug: () => undefined,
    info: () => undefined,
    warn: () => undefined,
    vibe: () => undefined,
  };
  const deadline = spyOn(
    deadlineModule,
    "runWithAsyncTaskDeadline",
  ).mockResolvedValue({ timedOut: true });
  const parked = spyOn(
    TaskCompletion,
    "enableAndFireParkedResumeTask",
  ).mockResolvedValue(false);
  const finished = Promise.withResolvers<void>();
  const taskId = "failed-tool-fixture";
  const context = makeHeadlessContext(undefined, undefined, "UTC");
  const user: JwtPayloadType = {
    isPublic: true,
    leadId: crypto.randomUUID(),
    roles: [],
  };
  context.remoteDispatchCallId = taskId;
  context.onAsyncTaskSettled = mock(async () => finished.resolve());
  try {
    const dispatched = await LocalExecutionAsync.executeAsync({
      ctx: {
        toolName: "fixture",
        logger,
        t,
        locale: "en-US",
        user,
        toolExecutionContext: context,
        platform: Platform.MCP,
      },
      input: {},
      mode: CallbackMode.DETACH,
    });
    expect(dispatched.success).toBe(true);
    await finished.promise;

    const lateReport = await TaskReportRepository.processReport(
      reportEndpoints.POST.requestSchema.parse({
        taskId,
        status: CronTaskStatus.COMPLETED,
        output: { result: "late response" },
      }),
      user,
      logger,
      "en-US",
      context.abortSignal,
    );
    expect(lateReport.success).toBe(true);

    const [task] = await db
      .select({
        status: cronTasks.lastExecutionStatus,
        timeout: cronTasks.timeout,
      })
      .from(cronTasks)
      .where(eq(cronTasks.id, taskId));
    const history = await db
      .select({ status: cronTaskExecutions.status })
      .from(cronTaskExecutions)
      .where(eq(cronTaskExecutions.taskId, taskId));
    expect(task).toEqual({ status: CronTaskStatus.FAILED, timeout: null });
    expect(history).toEqual([{ status: CronTaskStatus.FAILED }]);
    expect(parked).toHaveBeenCalledTimes(1);
    expect(parked.mock.calls[0]?.[0].abortSignal.aborted).toBe(false);
    expect(context.onAsyncTaskSettled).toHaveBeenCalledTimes(1);
    expect(context.onAsyncTaskSettled).toHaveBeenCalledWith(
      expect.objectContaining({ taskId, status: "failed" }),
    );
    expect(logger.error).toHaveBeenCalledTimes(1);
    expect(logger.error).toHaveBeenCalledWith(
      TOOL_CALL_FAILED,
      expect.objectContaining({
        denialCode: "async-task-deadline",
        callbackMode: CallbackMode.DETACH,
      }),
    );
  } finally {
    deadline.mockRestore();
    parked.mockRestore();
  }
});

it.each([CallbackMode.DETACH, CallbackMode.WAKE_UP])(
  "keeps a deadline-free video job running after five minutes in %s mode",
  async (mode) => {
    const deadlineModule = await import("./async-task-deadline");
    const { RouteExecutionExecutor } = await import("./core");
    const { TaskCompletion } = await import("./completion");
    const { LocalExecutionAsync } = await import("./local-async");
    const { t } = scopedTranslation.scopedT("en-US");
    const logger: EndpointLogger = {
      isDebugEnabled: false,
      error: mock<EndpointLogger["error"]>(),
      debug: () => undefined,
      info: () => undefined,
      warn: () => undefined,
      vibe: () => undefined,
    };
    const entered = Promise.withResolvers<AbortSignal>();
    const release = Promise.withResolvers<void>();
    const finished = Promise.withResolvers<void>();
    const runWithDeadline = deadlineModule.runWithAsyncTaskDeadline;
    const deadline = spyOn(
      deadlineModule,
      "runWithAsyncTaskDeadline",
    ).mockImplementation((...args) => {
      jest.useFakeTimers();
      return runWithDeadline(...args);
    });
    const handler = spyOn(
      RouteExecutionExecutor,
      "executeGenericHandler",
    ).mockImplementation(async ({ toolExecutionContext }) => {
      entered.resolve(toolExecutionContext.abortSignal);
      await release.promise;
      return success();
    });
    const parked = spyOn(
      TaskCompletion,
      "enableAndFireParkedResumeTask",
    ).mockResolvedValue(false);
    const context = makeHeadlessContext(undefined, undefined, "UTC");
    const user: JwtPayloadType = {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [],
    };
    const taskId = crypto.randomUUID();
    context.remoteDispatchCallId = taskId;
    context.onAsyncTaskSettled = mock(async () => finished.resolve());
    try {
      const dispatched = await LocalExecutionAsync.executeAsync({
        ctx: {
          toolName:
            mode === CallbackMode.DETACH
              ? "generate_video"
              : "vibe_agent_video-generation_POST",
          logger,
          t,
          locale: "en-US",
          user,
          toolExecutionContext: context,
          platform: Platform.MCP,
        },
        input: {},
        mode,
      });
      expect(dispatched.success).toBe(true);
      const signal = await entered.promise;
      try {
        jest.advanceTimersByTime(300_001);
        await Promise.resolve();
        expect(signal.aborted).toBe(false);
        expect(context.onAsyncTaskSettled).not.toHaveBeenCalled();
      } finally {
        jest.useRealTimers();
        release.resolve();
      }
      await finished.promise;
      expect(deadline.mock.calls[0]?.[2]).toBe(0);
      const history = await db
        .select({ status: cronTaskExecutions.status })
        .from(cronTaskExecutions)
        .where(eq(cronTaskExecutions.taskId, taskId));
      expect(history).toEqual([{ status: CronTaskStatus.COMPLETED }]);
      expect(context.onAsyncTaskSettled).toHaveBeenCalledTimes(1);
      expect(context.onAsyncTaskSettled).toHaveBeenCalledWith(
        expect.objectContaining({ taskId, status: "completed" }),
      );
      expect(logger.error).not.toHaveBeenCalled();
    } finally {
      deadline.mockRestore();
      handler.mockRestore();
      parked.mockRestore();
    }
  },
);

it("refuses to wait for the task the caller itself runs in (prod 2026-12-24)", async () => {
  const { AwaitTaskRepository } = await import("../await-task/repository");
  const { TaskCompletion } = await import("./completion");
  const { LocalControl } = await import("./local-control");
  const { t } = scopedTranslation.scopedT("en-US");
  const { t: awaitT } = awaitTaskTranslation.scopedT("en-US");
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    error: mock<EndpointLogger["error"]>(),
    debug: () => undefined,
    info: () => undefined,
    warn: () => undefined,
    vibe: () => undefined,
  };
  const user: JwtPayloadType = {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.CUSTOMER],
  };
  const parent = makeHeadlessContext(undefined, undefined, "UTC");
  const taskId = `local-wu-fixture-${crypto.randomUUID()}`;
  parent.remoteDispatchCallId = taskId;
  const parked = spyOn(
    TaskCompletion,
    "enableAndFireParkedResumeTask",
  ).mockResolvedValue(true);
  const run = Promise.withResolvers<ResponseType<WidgetData>>();
  const finished = PendingCalls.waitForTaskCompletion(taskId, 5_000);
  // The sub-agent already runs when its call becomes a background task.
  const enclosingCall: EnclosingCall = { threadId: crypto.randomUUID() };
  const subAgentTool = makeHeadlessContext(
    AbortSignal.timeout(1_500),
    undefined,
    "UTC",
  );
  subAgentTool.enclosingCall = { outer: enclosingCall };
  const awaitTask = (
    context: typeof subAgentTool,
  ): ReturnType<typeof AwaitTaskRepository.awaitTask> =>
    AwaitTaskRepository.awaitTask(
      { taskId },
      user,
      logger,
      awaitT,
      context,
      Platform.AI,
    );
  try {
    const converted = await LocalControl.settle({
      control: { signal: Promise.resolve("wakeUp"), cancel: () => undefined },
      execPromise: run.promise,
      perCallAbort: new AbortController(),
      releaseFromStream: () => undefined,
      enclosingCall,
      ctx: {
        toolName: "ai-run",
        logger,
        t,
        locale: "en-US",
        user,
        toolExecutionContext: parent,
        platform: Platform.AI,
      },
      input: {},
      controlCallId: undefined,
    });
    expect(converted?.success).toBe(true);
    // The run already working below the call counts for the new task.
    expect(runningTaskId(subAgentTool)).toBe(taskId);
    expect(runningTaskId(parent)).toBeUndefined();
    const [moved] = await db
      .select({ tags: cronTasks.tags })
      .from(cronTasks)
      .where(eq(cronTasks.id, taskId));
    expect(moved?.tags).toEqual([
      "wakeup",
      "local",
      "goal:moved-from-chat",
      `thread:${enclosingCall.threadId}`,
    ]);
    expect(await awaitTask(subAgentTool)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.CONFLICT,
      message: awaitT("post.errors.ownRun.title"),
    });

    // Anyone outside the run still gets its result.
    const outside = awaitTask(
      makeHeadlessContext(AbortSignal.timeout(5_000), undefined, "UTC"),
    );
    run.resolve(success({ answer: "done" }));
    await finished;
    expect(await outside).toMatchObject({
      success: true,
      data: { status: CronTaskStatus.COMPLETED, waiting: false },
    });
  } finally {
    run.resolve(success({ answer: "done" }));
    parked.mockRestore();
  }
});

it.each([CallbackMode.DETACH, CallbackMode.WAKE_UP])(
  "reports an async provider failure through await-task in %s mode",
  async (mode) => {
    const { AwaitTaskRepository } = await import("../await-task/repository");
    const { TaskCompletion } = await import("./completion");
    const { LocalExecutionAsync } = await import("./local-async");
    const { t } = scopedTranslation.scopedT("en-US");
    const { t: awaitT } = awaitTaskTranslation.scopedT("en-US");
    const logger: EndpointLogger = {
      isDebugEnabled: false,
      error: mock<EndpointLogger["error"]>(),
      debug: () => undefined,
      info: () => undefined,
      warn: () => undefined,
      vibe: () => undefined,
    };
    const context = makeHeadlessContext(undefined, undefined, "UTC");
    const user: JwtPayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.CUSTOMER],
    };
    const taskId = `local-bg-fixture-${crypto.randomUUID()}`;
    context.remoteDispatchCallId = taskId;
    const parked = spyOn(
      TaskCompletion,
      "enableAndFireParkedResumeTask",
    ).mockResolvedValue(false);
    const result = fail({
      message: awaitT("post.errors.internal.title"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
    try {
      const finished = PendingCalls.waitForTaskCompletion(taskId, 5_000);
      const dispatched = await LocalExecutionAsync.convertInFlightToAsync({
        ctx: {
          toolName: "generate_video",
          logger,
          t,
          locale: "en-US",
          user,
          toolExecutionContext: context,
          platform: Platform.MCP,
        },
        input: {},
        mode,
        execPromise: Promise.resolve(result),
        callId: undefined,
      });
      expect(dispatched.success).toBe(true);
      await finished;
      const [task] = await db
        .select({ status: cronTasks.lastExecutionStatus })
        .from(cronTasks)
        .where(eq(cronTasks.id, taskId));
      expect(task?.status).toBe(CronTaskStatus.FAILED);

      await db
        .update(cronTasks)
        .set({ lastExecutionStatus: CronTaskStatus.COMPLETED })
        .where(eq(cronTasks.id, taskId));
      jest.useFakeTimers();
      const awaited = await AwaitTaskRepository.awaitTask(
        { taskId },
        user,
        logger,
        awaitT,
        context,
        Platform.MCP,
      );
      expect(awaited).toMatchObject({
        success: true,
        data: {
          status: CronTaskStatus.FAILED,
          result: {
            success: false,
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          },
          waiting: false,
        },
      });
      // The detached call failed after its turn moved on: one row for it, and
      // none for the await-task call that only reported it.
      expect(logger.error).toHaveBeenCalledTimes(1);
      expect(logger.error).toHaveBeenCalledWith(
        TOOL_CALL_FAILED,
        expect.objectContaining({
          toolName: "generate_video",
          errorKey: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR.errorKey,
          callbackMode: mode,
          occurrenceEvidence: expect.objectContaining({
            routeStage: "handler-result",
          }),
        }),
      );
    } finally {
      jest.clearAllTimers();
      jest.useRealTimers();
      parked.mockRestore();
    }
  },
);

it.each([Platform.AI, Platform.NEXT_API, Platform.CLI])(
  "runs a detached task under the caller's own platform (%s)",
  async (platform) => {
    const { RouteExecutionExecutor } = await import("./core");
    const { TaskCompletion } = await import("./completion");
    const { LocalExecutionAsync } = await import("./local-async");
    const { t } = scopedTranslation.scopedT("en-US");
    const logger: EndpointLogger = {
      isDebugEnabled: false,
      error: () => undefined,
      debug: () => undefined,
      info: () => undefined,
      warn: () => undefined,
      vibe: () => undefined,
    };
    const seenPlatform = Promise.withResolvers<Platform>();
    const handler = spyOn(
      RouteExecutionExecutor,
      "executeGenericHandler",
    ).mockImplementation(async (params) => {
      seenPlatform.resolve(params.platform);
      return success();
    });
    const parked = spyOn(
      TaskCompletion,
      "enableAndFireParkedResumeTask",
    ).mockResolvedValue(false);
    const finished = Promise.withResolvers<void>();
    const context = makeHeadlessContext(undefined, undefined, "UTC");
    const taskId = crypto.randomUUID();
    context.remoteDispatchCallId = taskId;
    context.onAsyncTaskSettled = mock(async () => finished.resolve());
    const user: JwtPayloadType = {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.ADMIN],
    };
    try {
      const dispatched = await LocalExecutionAsync.executeAsync({
        ctx: {
          toolName: "fixture",
          logger,
          t,
          locale: "en-US",
          user,
          toolExecutionContext: context,
          platform,
        },
        input: {},
        mode: CallbackMode.DETACH,
      });
      expect(dispatched.success).toBe(true);
      // A detached call must pass the same platform gate as a WAIT call:
      // running it as MCP skipped AI_TOOL_OFF and WEB_OFF for AI callers.
      expect(await seenPlatform.promise).toBe(platform);
      await finished.promise;
    } finally {
      handler.mockRestore();
      parked.mockRestore();
    }
  },
);

it.each([
  { name: "a stop", message: "stop", remoteInbound: false },
  {
    name: "a call the requesting instance logs",
    message: "failure",
    remoteInbound: true,
  },
])("writes no failure row for $name", async ({ message, remoteInbound }) => {
  const { RouteExecutionExecutor } = await import("./core");
  const { TaskCompletion } = await import("./completion");
  const { LocalExecutionAsync } = await import("./local-async");
  const { t } = scopedTranslation.scopedT("en-US");
  const { t: awaitT } = awaitTaskTranslation.scopedT("en-US");
  const { t: streamT } = aiStreamTranslation.scopedT("de-DE");
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    error: mock<EndpointLogger["error"]>(),
    debug: () => undefined,
    info: () => undefined,
    warn: () => undefined,
    vibe: () => undefined,
  };
  const handler = spyOn(
    RouteExecutionExecutor,
    "executeGenericHandler",
  ).mockResolvedValue(
    fail({
      message:
        message === "stop"
          ? streamT("errors.userDeclinedTool")
          : awaitT("post.errors.internal.title"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    }),
  );
  const parked = spyOn(
    TaskCompletion,
    "enableAndFireParkedResumeTask",
  ).mockResolvedValue(false);
  const finished = Promise.withResolvers<void>();
  const context = makeHeadlessContext(undefined, undefined, "UTC");
  context.remoteInbound = remoteInbound;
  context.remoteDispatchCallId = crypto.randomUUID();
  context.onAsyncTaskSettled = mock(async () => finished.resolve());
  try {
    await LocalExecutionAsync.executeAsync({
      ctx: {
        toolName: "generate_video",
        logger,
        t,
        locale: "en-US",
        user: { isPublic: true, leadId: crypto.randomUUID(), roles: [] },
        toolExecutionContext: context,
        platform: Platform.MCP,
      },
      input: {},
      mode: CallbackMode.DETACH,
    });
    await finished.promise;
    expect(logger.error).not.toHaveBeenCalled();
  } finally {
    handler.mockRestore();
    parked.mockRestore();
  }
});
