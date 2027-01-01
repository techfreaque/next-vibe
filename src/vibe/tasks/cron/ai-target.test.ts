/**
 * A task runs as the scheduler, past AI_TOOL_OFF. An AI must not reach through
 * it what it may not call itself. Requires the dev DB.
 */
import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";

import { makeHeadlessContext } from "../../core/execution-context";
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
): Promise<ResponseType<WidgetData>> =>
  runEndpointByName({
    toolName,
    input,
    user: admin,
    locale: defaultLocale,
    logger,
    platform,
    toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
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
      task("payment-renewal-reminder"),
      task("execute-tool", {
        toolName: "users_user_id_roles_POST",
        input: roleInput,
      }),
      task("execute-tool", {
        toolName: "execute-tool",
        input: { toolName: "payment-renewal-reminder", input: {} },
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
      await call("cron-create", task("payment-renewal-reminder"), Platform.CLI),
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
});
