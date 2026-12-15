import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { eq, type SQL, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import { ChatModelId } from "../../ai-stream/models";
import { NativeRunJournal } from "../../ai-stream/providers/native-agent/supervision/journal";
import {
  createPrivateDirectory,
  nativeSupervisionPaths,
} from "../../ai-stream/providers/native-agent/supervision/paths";
import { aiRunNames } from "../../ai-stream/run/names/db";
import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../chat/enum";
import { agentEnv } from "../../env";
import { AgentStatus, CodingAgentProvider } from "../enum";
import { scopedTranslation } from "../i18n";
import { type AgentMeta, writeMeta } from "../runtime/meta";

const root = mkdtempSync(join(tmpdir(), "vibe-coding-native-last-"));
const workspaceRoot = join(root, "workspace");
const pg = new PGlite();
const db = drizzle(pg);
const { t } = scopedTranslation.scopedT(defaultLocale);
const logger = createEndpointLogger(false, defaultLocale);
const model = ChatModelId.NATIVE_AGY_NEON;
const priorTime = new Date("2026-01-01T10:00:00Z");
const start = new Date("2026-01-01T11:00:00Z");
const replyTime = new Date("2026-01-01T11:01:00Z");
const previousState = process.env.PCV_SUBAGENTS_HOME;
const previousWorkspace = agentEnv.NATIVE_AGENT_WORKSPACE_ROOT;

beforeAll(async () => {
  process.env.PCV_SUBAGENTS_HOME = root;
  agentEnv.NATIVE_AGENT_WORKSPACE_ROOT = workspaceRoot;
  const database = { ...(await import("next-vibe/database/index")) };
  const client = { ...(await import("next-vibe/database/client")) };
  void mock.module("next-vibe/database/index", () => ({
    ...database,
    db,
    isPglite: true,
    supportsAdvancedSql: false,
  }));
  void mock.module("next-vibe/database/client", () => ({
    ...client,
    isPglite: true,
    pool: {
      async query(query: string, values?: Array<string | number>) {
        return values
          ? await pg.query(query, values)
          : (await pg.exec(query)).at(-1);
      },
    },
  }));
  const { DatabaseMigrationRepository } =
    await import("next-vibe/database/migrate/repository");
  const migration = await import("next-vibe/database/migrate/i18n");
  expect(
    (
      await DatabaseMigrationRepository.runMigrations(
        migration.scopedTranslation.scopedT(defaultLocale).t,
        logger,
      )
    ).success,
  ).toBe(true);
});

afterAll(async () => {
  process.env.PCV_SUBAGENTS_HOME = previousState;
  agentEnv.NATIVE_AGENT_WORKSPACE_ROOT = previousWorkspace;
  await pg.close();
  await Bun.spawn(["find", root, "-depth", "-delete"]).exited;
});

async function seed(name: string) {
  const { createE2EUser } = await import("../../chat/testing/e2e-seed");
  const { user: account } = await createE2EUser(`${name}@example.invalid`);
  const user = { ...account, roles: [UserPermissionRole.ADMIN] };
  const nativeName = `cli-${crypto.randomUUID()}`;
  const threadId = crypto.randomUUID();
  await db.insert(chatThreads).values({
    id: threadId,
    userId: user.id,
    rootFolderId: DefaultFolderId.BACKGROUND,
    title: "Synthetic named agent",
  });
  await db
    .insert(aiRunNames)
    .values({ name: nativeName, ownerId: user.id, threadId });
  const meta: AgentMeta = {
    threadId,
    nativeName,
    model,
    provider: CodingAgentProvider.ANTIGRAVITY,
    startedAt: start.toISOString(),
  };
  const write = (patch: Partial<AgentMeta> = {}) =>
    writeMeta(join(root, "native", user.id), name, { ...meta, ...patch });
  const add = async (
    value: Omit<typeof chatMessages.$inferInsert, "threadId" | "metadata"> & {
      metadata?: (typeof chatMessages.$inferInsert)["metadata"] | SQL;
    },
  ) => {
    const id = value.id ?? crypto.randomUUID();
    await db.insert(chatMessages).values({
      createdAt: replyTime,
      updatedAt: replyTime,
      ...value,
      id,
      threadId,
    });
    return id;
  };
  const list = async (requestedName?: string) => {
    const { CodingAgentRouteRepository } = await import("../repository");
    return CodingAgentRouteRepository.list({
      data: { name: requestedName, lines: 0 },
      user,
      logger,
      locale: defaultLocale,
      t,
      platform: Platform.CLI,
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    });
  };
  return { write, add, list, user, threadId, nativeName };
}

it("recovers a named resume from its fenced worker without the launcher cache", async () => {
  const agent = await seed("resumed");
  const prior = await agent.add({
    role: ChatMessageRole.ASSISTANT,
    content: "Old turn",
    createdAt: priorTime,
    model,
    metadata: { finishReason: "stop" },
  });
  const runId = crypto.randomUUID();
  const sequenceId = crypto.randomUUID();
  const assistantId = await agent.add({
    role: ChatMessageRole.ASSISTANT,
    content: "<think>Private reasoning</think> Durable reply",
    parentId: prior,
    sequenceId,
    model,
    metadata: sqlRecovery(runId),
  });
  const paths = nativeSupervisionPaths(workspaceRoot, {
    ownerKey: agent.user.id,
    threadId: agent.threadId,
    runId,
    attempt: 0,
  });
  expect(paths).toBeTruthy();
  if (!paths) {
    return;
  }
  createPrivateDirectory(join(workspaceRoot, "supervision"));
  createPrivateDirectory(paths.dir);
  const journal = NativeRunJournal.create(paths, {
    ownerProcess: "fixture",
    cli: "agy",
    model: "synthetic",
    seedChars: 0,
    gateway: false,
    createdAt: start.getTime() + 1,
    chat: {
      assistantId,
      parentId: prior,
      sequenceId,
      modelId: model,
      skill: null,
      ownerMetered: true,
    },
  });
  journal.settle({
    type: "settled",
    status: "completed",
    sessionId: "fixture",
  });
  journal.close();
  agent.write({
    last: {
      message: "Old cached answer",
      status: AgentStatus.COMPLETED,
      finishedAt: priorTime.toISOString(),
    },
  });
  expect(await agent.list("resumed")).toMatchObject({
    success: true,
    data: {
      lastMessage: "Durable reply",
      agents: [{ threadId: agent.threadId, status: AgentStatus.COMPLETED }],
    },
  });
  expect(await agent.list()).toMatchObject({
    success: true,
    data: { agents: [{ name: "resumed", status: AgentStatus.COMPLETED }] },
  });
});

function sqlRecovery(runId: string) {
  return sql`${JSON.stringify({ isStreaming: false, nativeRecovery: { runId, attempt: 0 } })}::jsonb`;
}

it("uses a unique terminal error when the old native cache says completed with empty output", async () => {
  const agent = await seed("terminal-error");
  const prior = await agent.add({
    role: ChatMessageRole.ASSISTANT,
    content: "Earlier completed turn",
    createdAt: priorTime,
    model,
    metadata: { finishReason: "stop" },
  });
  await agent.add({
    parentId: prior,
    role: ChatMessageRole.ERROR,
    content: "Provider failed to start",
  });
  agent.write({
    last: {
      message: "",
      status: AgentStatus.COMPLETED,
      finishedAt: replyTime.toISOString(),
    },
  });
  expect(await agent.list("terminal-error")).toMatchObject({
    success: true,
    data: {
      lastError: "Provider failed to start",
      agents: [{ status: AgentStatus.FAILED }],
    },
  });
});

it.each([
  {
    name: "tool-terminal",
    separateSequence: false,
    sibling: false,
    failed: true,
  },
  {
    name: "tool-terminal-other-sequence",
    separateSequence: true,
    sibling: false,
    failed: false,
  },
  {
    name: "tool-terminal-sibling",
    separateSequence: false,
    sibling: true,
    failed: false,
  },
])(
  "matches the historical native tool chain in $name",
  async ({ name, separateSequence, sibling, failed }) => {
    const agent = await seed(name);
    const prompt = await agent.add({
      authorId: agent.user.id,
      role: ChatMessageRole.USER,
      content: "Current named launch",
      createdAt: start,
    });
    const sequenceId = crypto.randomUUID();
    const assistant = await agent.add({
      parentId: prompt,
      sequenceId,
      role: ChatMessageRole.ASSISTANT,
      model,
      content: "Starting the requested work",
      createdAt: new Date(start.getTime() + 1),
      metadata: { finishReason: "stop" },
    });
    let parentId = sibling ? prompt : assistant;
    for (let index = 0; index < 6; index++) {
      parentId = await agent.add({
        parentId,
        sequenceId:
          separateSequence && index === 2 ? crypto.randomUUID() : sequenceId,
        role: ChatMessageRole.TOOL,
        model,
        createdAt: new Date(start.getTime() + index + 2),
        metadata: {
          toolCall: {
            toolCallId: `fixture-${index}`,
            toolName: "native:agy:fixture",
            args: {},
          },
        },
      });
    }
    await agent.add({
      parentId,
      sequenceId,
      role: ChatMessageRole.ERROR,
      content: "Provider failed after the tool chain",
      errorType: "STREAM_ERROR",
    });
    agent.write({
      last: {
        message: "",
        status: AgentStatus.COMPLETED,
        finishedAt: replyTime.toISOString(),
      },
    });

    const listed = await agent.list(name);
    expect(listed).toMatchObject({
      success: true,
      data: {
        tail: "",
        agents: [{ status: failed ? AgentStatus.FAILED : AgentStatus.IDLE }],
      },
    });
    expect(listed.success && listed.data.lastError).toBe(
      failed ? "Provider failed after the tool chain" : undefined,
    );
    expect(listed.success && listed.data.lastMessage).toBe(
      failed ? "Starting the requested work" : undefined,
    );
  },
);

it("keeps a late answer with no launch prompt or worker identity out of last reply", async () => {
  const agent = await seed("unbound-late-reply");
  const prior = await agent.add({
    authorId: agent.user.id,
    role: ChatMessageRole.USER,
    content: "Previous prompt",
    createdAt: priorTime,
  });
  await agent.add({
    parentId: prior,
    role: ChatMessageRole.ASSISTANT,
    content: "Late prior reply",
    model,
    metadata: { finishReason: "stop" },
  });
  agent.write();
  const result = await agent.list("unbound-late-reply");
  expect(result).toMatchObject({
    success: true,
    data: { agents: [{ status: AgentStatus.IDLE }] },
  });
  expect(result.success && result.data.lastMessage).toBeUndefined();
});

it("keeps fresh, ambiguous and foreign branches from supplying terminal replies", async () => {
  const previous = await seed("previous");
  const fresh = await seed("fresh");
  await previous.add({
    role: ChatMessageRole.ASSISTANT,
    model,
    content: "Foreign reply",
    metadata: { finishReason: "stop" },
  });
  fresh.write({
    nativeHistory: [previous.nativeName],
    last: {
      message: "Prior cached reply",
      status: AgentStatus.COMPLETED,
      finishedAt: priorTime.toISOString(),
    },
  });
  const response = await fresh.list("fresh");
  expect(response).toMatchObject({
    success: true,
    data: { agents: [{ status: AgentStatus.IDLE }] },
  });
  expect(response.success && response.data.lastMessage).toBeUndefined();
  fresh.write({ nativeName: previous.nativeName, threadId: previous.threadId });
  const foreign = await fresh.list("fresh");
  expect(foreign).toMatchObject({
    success: true,
    data: { agents: [{ status: AgentStatus.IDLE }] },
  });
  expect(foreign.success && foreign.data.lastMessage).toBeUndefined();
  fresh.write();
  const prompt = await fresh.add({
    authorId: fresh.user.id,
    role: ChatMessageRole.USER,
    content: "Fresh prompt",
    createdAt: start,
  });
  await fresh.add({
    parentId: prompt,
    role: ChatMessageRole.ASSISTANT,
    model,
    content: "Fresh reply",
    metadata: { finishReason: "stop" },
  });
  expect(await fresh.list("fresh")).toMatchObject({
    success: true,
    data: {
      lastMessage: "Fresh reply",
      agents: [{ status: AgentStatus.COMPLETED }],
    },
  });
  await fresh.add({
    parentId: prompt,
    role: ChatMessageRole.ASSISTANT,
    model,
    content: "Sibling reply",
    metadata: { finishReason: "stop" },
  });
  const ambiguous = await fresh.list("fresh");
  expect(ambiguous).toMatchObject({
    success: true,
    data: { agents: [{ status: AgentStatus.IDLE }] },
  });
  expect(ambiguous.success && ambiguous.data.lastMessage).toBeUndefined();
  await db
    .update(chatThreads)
    .set({
      streamingState: ThreadStreamingState.STREAMING,
      streamingRunId: crypto.randomUUID(),
    })
    .where(eq(chatThreads.id, fresh.threadId));
  expect(await fresh.list("fresh")).toMatchObject({
    success: true,
    data: { agents: [{ status: AgentStatus.RUNNING }] },
  });
});

it("keeps the previous answer out of an unanswered named resume", async () => {
  const agent = await seed("unanswered");
  const prior = await agent.add({
    role: ChatMessageRole.ASSISTANT,
    content: "An earlier turn",
    model,
    createdAt: priorTime,
    metadata: { finishReason: "stop" },
  });
  await agent.add({
    authorId: agent.user.id,
    parentId: prior,
    role: ChatMessageRole.USER,
    content: "Still unanswered",
    createdAt: start,
  });
  agent.write({
    last: {
      message: "An earlier turn",
      status: AgentStatus.COMPLETED,
      finishedAt: priorTime.toISOString(),
    },
  });
  const result = await agent.list("unanswered");
  expect(result).toMatchObject({
    success: true,
    data: { agents: [{ status: AgentStatus.IDLE }] },
  });
  expect(result.success && result.data.lastMessage).toBeUndefined();
});
