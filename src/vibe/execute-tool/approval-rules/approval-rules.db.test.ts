/**
 * "Always ask first" on every way an AI reaches a tool: a run nobody watches,
 * a chat, an MCP client. Runs on a real database with a local server that
 * speaks the OpenAI format as provider and calls the tool like a model.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import type { Server } from "bun";
import { and, eq } from "drizzle-orm";
import ownServers from "next-vibe/agent/ai-providers/own-servers/definition";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import runEndpoints from "next-vibe/agent/ai-stream/run/definition";
import { HeadlessRun } from "next-vibe/agent/ai-stream/run/headless-run";
import { scopedTranslation as streamTranslation } from "next-vibe/agent/ai-stream/stream/i18n";
import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import { runTestStream } from "next-vibe/agent/ai-stream/testing/headless-test-runner";
import { chatMessages } from "next-vibe/agent/chat/db";
import { ChatMessageRole } from "next-vibe/agent/chat/enum";
import { agentEnv } from "next-vibe/agent/env";
import {
  installationModelSettings,
  ownModels,
  ownModelServers,
} from "next-vibe/agent/models/access/db";
import access from "next-vibe/agent/models/access/definition";
import { reloadInstallationModels } from "next-vibe/agent/models/access/store.server";
import { ModelSelectionType } from "next-vibe/agent/skills/enum";
import { NO_SKILL_ID } from "next-vibe/agent/skills/constants";
import { buildFavoriteConfig } from "next-vibe/agent/skills/favorites/repository";
import {
  DefaultFolderId,
  makeHeadlessContext,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { z } from "zod";

import { notifications } from "@/notifications/db";
import { NotificationType } from "@/notifications/enum";

import { runEndpointByName } from "../repository/run-endpoint-by-name";
import { toolApprovalRules } from "./db";
import rules from "./definition";
import { reloadApprovalRules } from "./store.server";

const logger = createEndpointLogger(false, defaultLocale);
const TOOL = "cortex-write";
const PATH = "/documents/asked-first.md";
const originalOpenRouterKey = agentEnv.OPENROUTER_API_KEY;

let provider: Server<undefined>;
let customer: E2ECreditUser;
let admin: JwtPrivatePayloadType;

/** Writes a file when asked to, and says so once the tool answered. */
async function answer(request: Request): Promise<Response> {
  if (new URL(request.url).pathname === "/v1/models") {
    return Response.json({
      data: [{ id: "town/large", max_model_len: 131_072 }],
    });
  }
  const body = z
    .object({
      stream: z.boolean().optional(),
      messages: z.array(z.object({ role: z.string(), content: z.unknown() })),
    })
    .parse(await request.json());
  const asked = JSON.stringify(
    body.messages.findLast(({ role }) => role === "user")?.content ?? "",
  );
  const calls =
    asked.includes("WRITE THE FILE") &&
    !body.messages.some(({ role }) => role === "tool");
  const content = calls ? null : "All done.";
  const call = {
    index: 0,
    id: "call_1",
    type: "function",
    function: {
      name: TOOL,
      arguments: JSON.stringify({ path: PATH, content: "Written." }),
    },
  };
  const usage = { prompt_tokens: 100, completion_tokens: 10, total_tokens: 110 };
  const finish = calls ? "tool_calls" : "stop";
  const message = {
    role: "assistant",
    content,
    ...(calls ? { tool_calls: [call] } : {}),
  };
  const envelope = { id: "1", created: 1, model: "town/large" };
  if (!body.stream) {
    return Response.json({
      ...envelope,
      object: "chat.completion",
      choices: [{ index: 0, message, finish_reason: finish }],
      usage,
    });
  }
  const chunk = (delta: object, reason: string | null): string =>
    `data: ${JSON.stringify({
      ...envelope,
      object: "chat.completion.chunk",
      choices: [{ index: 0, delta, finish_reason: reason }],
      ...(reason ? { usage } : {}),
    })}\n\n`;
  return new Response(
    `${chunk(message, null)}${chunk({}, finish)}data: [DONE]\n\n`,
    { headers: { "content-type": "text/event-stream" } },
  );
}

async function setRule(
  asks: boolean,
  roles: (typeof UserPermissionRole.ADMIN)[] = [],
): Promise<void> {
  const saved = await sendTestRequest({
    endpoint: rules.PATCH,
    data: { tool: TOOL, asks, roles },
    user: admin,
    toolExecutionContext: undefined,
  });
  expect(saved.success).toBe(true);
}

async function runAgent(): ReturnType<typeof HeadlessRun.runAndWait> {
  return await HeadlessRun.runAndWait({
    user: customer.user,
    logger,
    locale: defaultLocale,
    t: streamTranslation.scopedT(defaultLocale).t,
    toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    data: runEndpoints.POST.requestSchema.parse({
      prompt: "WRITE THE FILE",
      taskTitle: "Weekly report",
      model: "own-model-1",
      excludeMemories: true,
      availableTools: [{ toolId: TOOL }],
    }),
  });
}

async function toolCallOf(threadId: string): Promise<{
  id: string;
  waits: boolean;
  result: string;
}> {
  const [row] = await db
    .select({ id: chatMessages.id, metadata: chatMessages.metadata })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.threadId, threadId),
        eq(chatMessages.role, ChatMessageRole.TOOL),
      ),
    );
  const call = row?.metadata?.toolCall;
  return {
    id: row?.id ?? "",
    waits: call?.waitingForConfirmation === true,
    result: JSON.stringify(call?.result ?? null),
  };
}

function waiting(): Promise<{ title: string; link: string | null }[]> {
  return db
    .select({ title: notifications.title, link: notifications.link })
    .from(notifications)
    .where(
      and(
        eq(notifications.userId, customer.user.id),
        eq(notifications.type, NotificationType.WAITS_FOR_APPROVAL),
      ),
    );
}

/** Only tables that were empty at the start may be emptied at the end. */
let tablesAreOurs = false;

async function clean(): Promise<void> {
  if (!tablesAreOurs) {
    return;
  }
  await db.delete(toolApprovalRules);
  await reloadApprovalRules();
  await db.delete(ownModels);
  await db.delete(ownModelServers);
  await db.delete(installationModelSettings);
  await reloadInstallationModels();
}

beforeAll(async () => {
  // Rules of a real installation are never test data.
  expect(await db.select().from(toolApprovalRules)).toEqual([]);
  expect(await db.select().from(installationModelSettings)).toEqual([]);
  expect(await db.select().from(ownModelServers)).toEqual([]);
  tablesAreOurs = true;
  agentEnv.OPENROUTER_API_KEY ??= "not-a-real-key";
  provider = Bun.serve({ port: 0, hostname: "127.0.0.1", fetch: answer });
  customer = await createE2ECreditUser("approval-rules", 500);
  admin = { ...customer.user, roles: [UserPermissionRole.ADMIN] };
  const server = await sendTestRequest({
    endpoint: ownServers.POST,
    data: {
      name: "Town hall",
      baseUrl: `127.0.0.1:${provider.port}`,
      models: [{ remoteId: "town/large" }],
    },
    user: admin,
    toolExecutionContext: undefined,
  });
  expect(server).toMatchObject({ success: true });
  const chosen = await sendTestRequest({
    endpoint: access.PATCH,
    data: {
      onlyApproved: true,
      approved: [{ id: "own-model-1", roles: [] }],
      defaults: { chat: "own-model-1" },
    },
    user: admin,
    toolExecutionContext: undefined,
  });
  expect(chosen).toMatchObject({ success: true });
}, 60_000);

afterAll(async () => {
  await clean();
  agentEnv.OPENROUTER_API_KEY = originalOpenRouterKey;
  await provider.stop(true);
  await customer.remove();
});

describe("a run nobody watches", () => {
  it("uses the tool while no rule exists", async () => {
    const run = await runAgent();
    expect(run).toMatchObject({ success: true, data: { text: "All done." } });
    expect(await waiting()).toEqual([]);
  }, 60_000);

  it("waits in its chat, tells its owner, and goes on after the approval", async () => {
    await setRule(true);
    const run = await runAgent();
    expect(run.success).toBe(true);
    const threadId = (run.success && run.data.threadId) || "";
    expect(run).toMatchObject({
      data: {
        text: null,
        endedEarly: expect.stringContaining("waits for a person"),
      },
    });
    const parked = await toolCallOf(threadId);
    expect(parked).toMatchObject({ waits: true });
    expect(parked.result).not.toContain("asked-first.md");
    expect(await waiting()).toEqual([
      {
        title: "Weekly report waits for your OK",
        link: `/threads/${DefaultFolderId.BACKGROUND}/${threadId}`,
      },
    ]);

    const { result, messages } = await runTestStream({
      user: customer.user,
      prompt: "",
      threadId,
      rootFolderId: DefaultFolderId.BACKGROUND,
      favoriteConfig: buildFavoriteConfig({
        id: crypto.randomUUID(),
        skillId: NO_SKILL_ID,
        modelSelection: {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: ChatModelId.OWN_MODEL_1,
        },
      }),
      toolConfirmations: [{ messageId: parked.id, confirmed: true }],
      toolExecutionContext: rootlessToolExecutionContext(),
    });
    expect(result.success).toBe(true);
    const done = await toolCallOf(threadId);
    expect(done.waits).toBe(false);
    expect(done.result).toContain("asked-first.md");
    expect(messages.at(-1)?.content).toContain("All done.");
  }, 90_000);

  it("does not ask roles the rule leaves out", async () => {
    await setRule(true, [UserPermissionRole.ADMIN]);
    const run = await runAgent();
    expect(run).toMatchObject({ success: true, data: { text: "All done." } });
  }, 60_000);
});

describe("other places", () => {
  const call = (
    platform: Platform,
    context = makeHeadlessContext(undefined, undefined, "UTC"),
    toolName = TOOL,
    input: Parameters<typeof runEndpointByName>[0]["input"] = {
      path: PATH,
      content: "Again.",
    },
    user: JwtPrivatePayloadType = customer.user,
  ): ReturnType<typeof runEndpointByName> =>
    runEndpointByName({
      toolName,
      input,
      user,
      locale: defaultLocale,
      logger,
      toolExecutionContext: context,
      platform,
    });

  it("refuses an MCP client and says what to do", async () => {
    await setRule(true);
    const refused = await call(Platform.MCP);
    expect(refused.success).toBe(false);
    expect(refused).toMatchObject({
      errorType: ErrorResponseTypes.APPROVAL_REQUIRED,
      message: expect.stringContaining("Start it from a chat"),
    });
  });

  it("shows the request in a chat and runs a call the person approved", async () => {
    const chat = {
      ...makeHeadlessContext(undefined, undefined, "UTC"),
      headless: false,
    };
    expect(await call(Platform.AI, chat)).toMatchObject({
      success: true,
      data: { status: "waiting_for_confirmation" },
    });
    expect(
      await call(Platform.AI, { ...chat, isConfirmedReExecution: true }),
    ).toMatchObject({ success: true, data: { responsePath: PATH } });
  });

  it("leaves what a person starts in a terminal alone", async () => {
    expect((await call(Platform.CLI)).success).toBe(true);
  });

  it("does not let an AI schedule the tool or loosen the list by itself", async () => {
    const schedule = await call(
      Platform.MCP,
      undefined,
      "cron-create",
      { routeId: TOOL, displayName: "Later", schedule: "0 0 * * *" },
      admin,
    );
    const loosen = await call(
      Platform.MCP,
      undefined,
      "always-ask-first-save",
      { tool: TOOL, asks: false },
      admin,
    );
    for (const refused of [schedule, loosen]) {
      expect(refused).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.APPROVAL_REQUIRED,
      });
    }
  });

  it("only takes tools that exist", async () => {
    const saved = await sendTestRequest({
      endpoint: rules.PATCH,
      data: { tool: "no-such-tool", asks: true, roles: [] },
      user: admin,
      toolExecutionContext: undefined,
    });
    expect(saved).toMatchObject({
      success: false,
      message: "There is no tool called no-such-tool.",
    });
  });
});
