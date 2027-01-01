/**
 * A run that keeps to its project folder starts nothing that would work without
 * the limits: on a connected instance, or later as a task.
 */

import "server-only";

import { afterEach, beforeAll, describe, expect, it, spyOn } from "bun:test";
import { eq } from "drizzle-orm";

import type { NativeSandboxMode } from "../../agent/ai-stream/providers/native-agent/options/schema";
import { scopedTranslation as execTranslation } from "../../agent/cortex/exec/i18n";
import {
  makeHeadlessContext,
  type ToolExecutionContext,
} from "../../core/execution-context";
import { defaultLocale } from "../../core/i18n/core/config";
import { outsideProjectScope } from "../../core/project-scope";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "../../core/route/response.schema";
import type { WidgetData } from "../../core/utils/json";
import { db } from "../../database";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { createEndpointLogger } from "../../logger/server";
import { Platform } from "../../platforms/platforms";
import { cronTasks } from "../../tasks/cron/db";
import cronListEndpoints from "../../tasks/cron/tasks/definition";
import { CronTasksListRepository } from "../../tasks/cron/tasks/repository";
import { CronTaskPriority, TaskCategory } from "../../tasks/enum";
import { resolveTestAdminUser } from "../../tooling/testing/testing-suite/resolve-test-user";
import {
  createTestUser,
  deleteTestUser,
} from "../../tooling/testing/testing-suite/test-users";
import { RemoteDispatch } from "./remote";
import { runEndpointByName } from "./run-endpoint-by-name";
import { runEndpointRemote } from "./run-endpoint-remote";

const folder = process.cwd();
const logger = createEndpointLogger(false, defaultLocale);
const refused = {
  success: false,
  errorType: ErrorResponseTypes.FORBIDDEN,
  message: expect.stringContaining(folder),
};
let admin: JwtPrivatePayloadType;

const context = (sandbox: NativeSandboxMode): ToolExecutionContext => ({
  ...makeHeadlessContext(undefined, undefined, "UTC"),
  projectFolder: { path: folder, sandbox },
});

const call = (
  toolName: string,
  input: Record<string, WidgetData>,
  sandbox: NativeSandboxMode = "workspace-write",
  instanceId?: string,
  user: JwtPrivatePayloadType = admin,
  platform: Platform = Platform.AI,
): Promise<ResponseType<WidgetData>> =>
  runEndpointByName({
    toolName,
    instanceId,
    input,
    user,
    locale: defaultLocale,
    logger,
    platform,
    toolExecutionContext: context(sandbox),
  });

/** Stands for the other instance: whatever arrives here has left. */
const dispatch = spyOn(RemoteDispatch, "dispatch").mockImplementation(
  async () => ({ kind: "return", value: success({ result: { left: true } }) }),
);

describe("a run in a project folder", () => {
  beforeAll(async () => {
    admin = await resolveTestAdminUser();
  });
  afterEach(() => dispatch.mockClear());

  it("calls no tool of another instance, however it is wrapped or written", async () => {
    const exec = { path: "/ssh/box", command: "id" };
    const calls: [string, Record<string, WidgetData>, string?][] = [
      ["cortex-exec", exec, "other"],
      ["other__cortex-exec", exec],
      ["cortex-read", { path: "/%73sh/box/etc/passwd" }, "other"],
      ["ai-run", { prompt: "Run id", skill: "vibe-coder" }, "other"],
      ["cron-create", { routeId: "cortex-exec", taskInput: exec }, "other"],
      ["a-tool-of-tomorrow", {}, "other"],
      ["execute-tool", { toolName: "cortex-exec", input: exec }, "other"],
      [
        "execute-tool",
        { toolName: "cortex-exec", input: exec, instanceId: "other" },
      ],
      [
        "execute-tool",
        {
          toolName: "execute-tool",
          input: { toolName: "other__cortex-exec", input: exec },
        },
      ],
    ];
    for (const sandbox of ["read-only", "workspace-write"] as const) {
      for (const [tool, input, instance] of calls) {
        expect([tool, await call(tool, input, sandbox, instance)]).toMatchObject(
          [tool, refused],
        );
      }
    }
    expect(dispatch).not.toHaveBeenCalled();
  });

  it("stays there when a tool starts a call without naming the folder", async () => {
    const forgetful = (): ReturnType<typeof runEndpointRemote> =>
      runEndpointRemote({
        definition: cronListEndpoints.GET,
        instanceId: "other",
        input: {},
        user: admin,
        locale: defaultLocale,
        logger,
        platform: Platform.AI,
      });
    const answers: ResponseType<WidgetData>[] = [];
    let work = forgetful;
    const tool = spyOn(CronTasksListRepository, "getTasks").mockImplementation(
      async () => {
        await Bun.sleep(1);
        answers.push(await work());
        return fail({
          message: execTranslation
            .scopedT(defaultLocale)
            .t("errors.terminalNotFound"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      },
    );
    try {
      await call("cron-list", {});
      expect(answers.pop()).toMatchObject(refused);
      expect(dispatch).not.toHaveBeenCalled();
      // What the server mirrors for itself still leaves.
      work = () => outsideProjectScope(forgetful);
      await call("cron-list", {});
      expect(answers.pop()).toMatchObject({ success: true });
      work = forgetful;
      await call("cron-list", {}, "danger-full-access");
      expect(answers.pop()).toMatchObject({ success: true });
    } finally {
      tool.mockRestore();
    }
  });

  it("makes, changes and starts no task: it would run without the folder", async () => {
    const id = `folder-run-${crypto.randomUUID()}`;
    const task = {
      id,
      routeId: "cron-list",
      displayName: "folder run",
      schedule: "0 0 1 1 *",
      enabled: false,
    };
    try {
      for (const targetInstance of ["other", undefined]) {
        expect(
          await call("cron-create", { ...task, targetInstance }),
        ).toMatchObject(refused);
      }
      expect(
        await db.select().from(cronTasks).where(eq(cronTasks.id, id)),
      ).toEqual([]);
      expect(
        await call("cron-create", task, "danger-full-access"),
      ).toMatchObject({ success: true });
      expect(
        await call("cron-update", { id, targetInstance: "other" }),
      ).toMatchObject(refused);
      expect(await call("task-execute", { taskId: id })).toMatchObject(refused);
    } finally {
      await db.delete(cronTasks).where(eq(cronTasks.id, id));
    }
  });

  it("leaves nothing in the settings and no switched-on task that runs later", async () => {
    const created = await createTestUser(`folder-run-${Date.now()}@example.com`);
    if (!created.success) {
      expect.unreachable("no test user");
    }
    const user = { ...created.data.user, roles: [UserPermissionRole.ADMIN] };
    const id = `folder-run-${crypto.randomUUID()}`;
    const tasks = (): Promise<{ enabled: boolean }[]> =>
      db
        .select({ enabled: cronTasks.enabled })
        .from(cronTasks)
        .where(eq(cronTasks.userId, user.id));
    try {
      for (const data of [
        { dreamerEnabled: true },
        { autopilotEnabled: true, viewMode: undefined },
        { codingAgent: null },
      ]) {
        expect(
          await call("chat-settings-update", data, "workspace-write", undefined, user),
        ).toMatchObject(refused);
      }
      expect(await tasks()).toEqual([]);

      await db.insert(cronTasks).values({
        id,
        shortId: id,
        routeId: "cron-list",
        displayName: "folder run",
        schedule: "0 0 1 1 *",
        enabled: false,
        category: TaskCategory.SYSTEM,
        priority: CronTaskPriority.LOW,
        userId: user.id,
      });
      const enable = { ids: [id], action: "enable" };
      const bulk = "vibe_tasks_cron_bulk_POST";
      expect(
        await call(
          bulk,
          enable,
          "workspace-write",
          undefined,
          user,
          Platform.MCP,
        ),
      ).toMatchObject(refused);
      expect(await tasks()).toEqual([{ enabled: false }]);

      // Other settings and runs without limits go on as before.
      expect(
        await call(
          "chat-settings-update",
          { ttsAutoplay: true },
          "workspace-write",
          undefined,
          user,
        ),
      ).toMatchObject({ success: true });
      expect(
        await call(
          "chat-settings-update",
          { dreamerEnabled: true },
          "danger-full-access",
          undefined,
          user,
        ),
      ).toMatchObject({ success: true });
      expect(await tasks()).toHaveLength(2);
    } finally {
      await db.delete(cronTasks).where(eq(cronTasks.userId, user.id));
      await deleteTestUser(user.id);
    }
  });

  it("leaves runs without limits as they are", async () => {
    expect(
      await call("cortex-exec", { path: "/ssh/box" }, "danger-full-access", "other"),
    ).toMatchObject({ success: true });
    expect(
      await runEndpointByName({
        toolName: "cortex-exec",
        instanceId: "other",
        input: { path: "/ssh/box", command: "id" },
        user: admin,
        locale: defaultLocale,
        logger,
        platform: Platform.AI,
        toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
      }),
    ).toMatchObject({ success: true });
    expect(dispatch).toHaveBeenCalledTimes(2);
  });
});
