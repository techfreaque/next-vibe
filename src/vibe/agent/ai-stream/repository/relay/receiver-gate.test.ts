/**
 * Relay receiver gate (incident 2026-12-01): a signed-in account that posts
 * executionContext {mode: relay | inference-provider} without owning an
 * ACTIVE remote connection for the claimed instance is refused and audited.
 * Before the fix the branch ran the loop with ADMIN roles for any caller.
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import * as databaseModule from "next-vibe/database";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { agentEnv } from "../../../env";
import { ApiProvider } from "../../../models/models";
import { ChatModelId, getChatModelById } from "../../models";
import { RELAY_RECEIVER_NO_PROVIDER_KEY } from "./constants";

const pg = new PGlite();
const database = { ...databaseModule };
mock.module("next-vibe/database", () => ({
  ...database,
  db: drizzle(pg),
  isPglite: true,
}));
afterAll(() => pg.close());

const USER_ID = "12000000-0000-4000-8000-000000000001";
const LEAD_ID = "12000000-0000-4000-8000-000000000002";

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE remote_connections (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id uuid NOT NULL,
      instance_id text NOT NULL,
      is_active boolean NOT NULL DEFAULT true
    );
    CREATE TABLE remote_connection_audit (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id uuid NOT NULL,
      instance_id text,
      action text NOT NULL,
      reason text,
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE fixtures (thread_id text PRIMARY KEY);
    CREATE TABLE chat_threads (id uuid PRIMARY KEY, parent_thread_id uuid);
  `);
});

async function runAsCustomer(
  mode: "relay" | "inference-provider",
  instanceId: string,
  model?: ChatModelId,
): Promise<{ success: boolean; errorKey: string | null; message?: string }> {
  const { runWsProviderStream } = await import("./receiver");
  const { default: definitions } = await import("../../stream/definition");
  const { scopedTranslation } = await import("../../stream/i18n");
  const data = definitions.POST.requestSchema.parse({
    ...definitions.POST.examples.requests.default,
    ...(model === undefined ? {} : { model }),
    executionContext:
      mode === "relay"
        ? { mode, instanceId, threadMirrorMode: "off" }
        : { mode, instanceId },
  });
  if (data.executionContext.mode === "local") {
    return { success: true, errorKey: "unexpected-local" };
  }
  const result = await runWsProviderStream({
    data,
    executionContext: data.executionContext,
    locale: defaultLocale,
    logger: createEndpointLogger(false, defaultLocale),
    user: {
      id: USER_ID,
      leadId: LEAD_ID,
      isPublic: false,
      roles: [UserPermissionRole.CUSTOMER],
    },
    t: scopedTranslation.scopedT(defaultLocale).t,
  });
  return {
    success: result.success,
    errorKey: result.success ? null : result.errorType.errorKey,
    message: result.message,
  };
}

it("refuses a relay request from an account without a connection", async () => {
  for (const mode of ["relay", "inference-provider"] as const) {
    const result = await runAsCustomer(mode, "zz_poc_relay");
    expect(result.success).toBe(false);
    expect(result.errorKey).toBe(ErrorResponseTypes.FORBIDDEN.errorKey);
  }
  // Audit is fire-and-forget: give the insert a tick.
  await new Promise((resolve) => setTimeout(resolve, 50));
  const audit = await pg.query<{ action: string; reason: string }>(
    "SELECT action, reason FROM remote_connection_audit WHERE user_id = $1",
    [USER_ID],
  );
  expect(audit.rows.map((row) => row.reason).toSorted()).toEqual([
    "relay:noConnection:inference-provider",
    "relay:noConnection:relay",
  ]);
  expect(audit.rows.every((row) => row.action === "denied")).toBe(true);
});

it("reports a missing model provider key to an authenticated relay caller", async () => {
  const instanceId = "provider-key-test";
  await pg.query(
    "INSERT INTO remote_connections (user_id, instance_id) VALUES ($1, $2)",
    [USER_ID, instanceId],
  );
  const model = ChatModelId.GAB_AI_ARYA;
  expect(getChatModelById(model).apiProvider).toBe(ApiProvider.GAB_AI);
  const savedKey = agentEnv.GAB_AI_API_KEY;
  agentEnv.GAB_AI_API_KEY = undefined;
  try {
    const result = await runAsCustomer("relay", instanceId, model);
    expect(result.success).toBe(false);
    expect(result.errorKey).toBe(ErrorResponseTypes.BAD_REQUEST.errorKey);
    expect(result.message).toContain(RELAY_RECEIVER_NO_PROVIDER_KEY);
  } finally {
    agentEnv.GAB_AI_API_KEY = savedKey;
  }
});

it("refuses a deactivated connection and a connection for another instance", async () => {
  await pg.query(
    "INSERT INTO remote_connections (user_id, instance_id, is_active) VALUES ($1, 'old-box', false), ($1, 'my-box', true)",
    [USER_ID],
  );
  expect((await runAsCustomer("inference-provider", "old-box")).success).toBe(
    false,
  );
  expect((await runAsCustomer("inference-provider", "other-box")).success).toBe(
    false,
  );
});
