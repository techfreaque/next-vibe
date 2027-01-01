/**
 * A task runs as the scheduler, past AI_TOOL_OFF. An AI must not reach through
 * it what it may not call itself. Requires the dev DB.
 */
import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";

import {
  makeHeadlessContext,
  type ToolExecutionContext,
} from "../../core/execution-context";
import { defaultLocale } from "../../core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
} from "../../core/route/response.schema";
import type { WidgetData } from "../../core/utils/json";
import { db } from "../../database";
import { runEndpointByName } from "../../execute-tool/repository/run-endpoint-by-name";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { createEndpointLogger } from "../../logger/server";
import { Platform } from "../../platforms/platforms";
import { resolveTestAdminUser } from "../../tooling/testing/testing-suite/resolve-test-user";
import { cronTasks } from "./db";

const logger = createEndpointLogger(false, defaultLocale);
const id = `ai-target-${crypto.randomUUID()}`;
const refused = {
  success: false,
  errorType: ErrorResponseTypes.FORBIDDEN,
};
let admin: JwtPrivatePayloadType;

const call = (
  toolName: string,
  input: Record<string, WidgetData>,
  platform: Platform = Platform.AI,
  context: Partial<ToolExecutionContext> = {},
): Promise<ResponseType<WidgetData>> =>
  runEndpointByName({
    toolName,
    input,
    user: admin,
    locale: defaultLocale,
    logger,
    platform,
    toolExecutionContext: {
      ...makeHeadlessContext(undefined, undefined, "UTC"),
      ...context,
    },
  });

const task = (
  routeId: string,
  taskInput: Record<string, WidgetData> = {},
): Record<string, WidgetData> => ({
  id,
  routeId,
  taskInput,
  displayName: "ai target",
  schedule: "0 0 1 1 *",
  enabled: false,
});

const needsYes = {
  success: false,
  errorType: ErrorResponseTypes.APPROVAL_REQUIRED,
};
const inChat = { headless: false, callerToolCallId: "call-1" };
const ticketChange = { ticketId: "T-0", status: "status.closed" };
const ticketTool = "support-ticket-admin-update";

const roleInput = { userId: crypto.randomUUID(), role: "admin" };

describe("a task planned by an AI", () => {
  beforeAll(async () => {
    admin = await resolveTestAdminUser();
  });
  afterAll(async () => {
    await db.delete(cronTasks).where(eq(cronTasks.id, id));
  });

  it("names no tool the AI may not call, however it is wrapped", async () => {
    for (const planned of [
      task("users_user_id_roles_POST"),
      task("mark-refund-protective"),
      task("execute-tool", {
        toolName: "users_user_id_roles_POST",
        input: roleInput,
      }),
      task("execute-tool", {
        toolName: "execute-tool",
        input: { toolName: "mark-refund-protective", input: {} },
      }),
      task("execute-tool", { toolName: "a-tool-of-tomorrow", input: {} }),
    ]) {
      for (const platform of [Platform.AI, Platform.CRON]) {
        expect(
          [planned["routeId"], await call("cron-create", planned, platform)],
        ).toMatchObject([planned["routeId"], refused]);
      }
    }
  });

  it("still plans, changes and removes what the AI may call", async () => {
    expect(await call("cron-create", task("cron-list"))).toMatchObject({
      success: true,
    });
    expect(await call("cron-update", { id, enabled: false })).toMatchObject({
      success: true,
    });
    expect(await call("cron-delete", { id })).toMatchObject({ success: true });
  });

  it("leaves a person's task with such a tool alone", async () => {
    expect(
      await call("cron-create", task("mark-refund-protective"), Platform.CLI),
    ).toMatchObject({ success: true });
    expect(await call("cron-update", { id, enabled: true })).toMatchObject(
      refused,
    );
    expect(await call("execute-task", { taskId: id })).toMatchObject(refused);
    expect(await call("cron-delete", { id })).toMatchObject(refused);
    expect(await call("cron-delete", { id }, Platform.CLI)).toMatchObject({
      success: true,
    });
  });

  it("waits for a yes when its tool asks first, and never takes one from a schedule", async () => {
    for (const planned of [
      task(ticketTool, ticketChange),
      task("execute-tool", { toolName: ticketTool, input: ticketChange }),
      task("ai-run", {
        prompt: "Close the ticket",
        skill: "thea",
        availableTools: [{ toolId: ticketTool }],
      }),
      task("ai-run", {
        prompt: "Close the ticket",
        skill: "thea",
        preCalls: [{ routeId: ticketTool, args: ticketChange }],
      }),
    ]) {
      for (const platform of [Platform.AI, Platform.CRON]) {
        expect(await call("cron-create", planned, platform)).toMatchObject(
          needsYes,
        );
      }
      expect(
        await call("cron-create", planned, Platform.AI, inChat),
      ).toMatchObject({
        success: true,
        data: { status: "waiting_for_confirmation" },
      });
    }
    expect(
      await db.select().from(cronTasks).where(eq(cronTasks.id, id)),
    ).toEqual([]);
  });

  it("is made after the yes, and asks again when an AI changes it", async () => {
    expect(
      await call("cron-create", task(ticketTool, ticketChange), Platform.AI, {
        ...inChat,
        isConfirmedReExecution: true,
      }),
    ).toMatchObject({ success: true });
    for (const [tool, input] of [
      ["cron-update", { id, enabled: true }],
      ["execute-task", { taskId: id }],
      ["cron-delete", { id }],
    ] as const) {
      expect([tool, await call(tool, input)]).toMatchObject([tool, needsYes]);
    }
    expect(await call("cron-delete", { id }, Platform.CLI)).toMatchObject({
      success: true,
    });
  });

  it("carries no reward for a ticket, not even after a yes", async () => {
    expect(
      await call(
        "cron-create",
        task(ticketTool, {
          ticketId: "T-0",
          feedbackImpact: "feedback.impact.bug",
        }),
        Platform.AI,
        { ...inChat, isConfirmedReExecution: true },
      ),
    ).toMatchObject(refused);
  });
});
