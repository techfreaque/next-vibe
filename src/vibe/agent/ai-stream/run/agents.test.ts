import { mkdirSync, mkdtempSync, realpathSync } from "node:fs";
import { mkdir, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, expect, it, mock, spyOn } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import {
  DefaultFolderId,
  makeHeadlessContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { withProjectFolder } from "next-vibe/core/project-scope";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import type {
  JwtPayloadType,
  JwtPrivatePayloadType,
} from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import { chatFolders, chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../chat/enum";
import type { CodingAgentPreference } from "../../chat/settings/coding-agent-preference";
import { chatSettings } from "../../chat/settings/db";
import { ModelSelectionType } from "../../skills/enum";
import { chatFavorites } from "../../skills/favorites/db";
import { ChatModelId } from "../models";
import { StreamErrorType } from "../repository/run-state/constants";
import { scopedTranslation as streamTranslation } from "../stream/i18n";
import endpoints from "./definition";
import { AgentEventType, AgentStatus } from "./enum";
import { scopedTranslation } from "./i18n";
import type { HeadlessRun } from "./headless-run";
import { aiRunNames } from "./names/db";

// The temp folder is a link, and a run policy names the real path.
const root = realpathSync(mkdtempSync(join(tmpdir(), "vibe-agents-")));
const pg = new PGlite();
const db = drizzle(pg);
const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const { t: streamT } = streamTranslation.scopedT(defaultLocale);
const toolExecutionContext = makeHeadlessContext(undefined, undefined, "UTC");
const runAndWait = mock();
let realRunAndWait: typeof HeadlessRun.runAndWait;
const guest: JwtPayloadType = {
  isPublic: true,
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.PUBLIC],
};
let admin: JwtPrivatePayloadType;
let customer: JwtPrivatePayloadType;

beforeAll(async () => {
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
  const migrated = await DatabaseMigrationRepository.runMigrations(
    migration.scopedTranslation.scopedT(defaultLocale).t,
    logger,
  );
  expect(migrated.success).toBe(true);
  const { createE2EUser } = await import("../../chat/testing/e2e-seed");
  const [first, second] = [
    await createE2EUser("agents-admin@example.invalid"),
    await createE2EUser("agents-customer@example.invalid"),
  ];
  admin = { ...first.user, roles: [UserPermissionRole.ADMIN] };
  customer = { ...second.user, roles: [UserPermissionRole.CUSTOMER] };
  const { HeadlessRun } = await import("./headless-run");
  realRunAndWait = HeadlessRun.runAndWait;
  spyOn(HeadlessRun, "runAndWait").mockImplementation(runAndWait);
}, 60_000); // Applies every migration.

beforeEach(() => {
  runAndWait.mockReset();
  runAndWait.mockResolvedValue(success({ text: "done", threadId: null }));
});

afterAll(async () => {
  await pg.close();
  await Bun.spawn(["find", root, "-depth", "-delete"]).exited;
});

async function agent(
  name: string,
  values: Partial<typeof chatThreads.$inferInsert> = {},
  ownerId = admin.id,
): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(chatThreads).values({
    id,
    userId: ownerId,
    rootFolderId: DefaultFolderId.BACKGROUND,
    title: name,
    ...values,
  });
  await db.insert(aiRunNames).values({ ownerId, name, threadId: id });
  await db.insert(chatMessages).values({
    threadId: id,
    role: ChatMessageRole.ASSISTANT,
    content: `<think>private</think>Reply of ${name}`,
    model: ChatModelId.NATIVE_CODEX_SOL,
  });
  return id;
}

async function start(
  input: typeof endpoints.POST.types.RequestInput,
  {
    user = admin,
    platform = Platform.CLI,
    context = toolExecutionContext,
  }: {
    user?: JwtPayloadType;
    platform?: Platform;
    context?: ToolExecutionContext;
  } = {},
) {
  const { AiStreamRunRepository } = await import("./repository");
  return withProjectFolder(context.projectFolder, () =>
    AiStreamRunRepository.run({
      data: endpoints.POST.requestSchema.parse(input),
      user,
      platform,
      locale: defaultLocale,
      logger,
      t: streamT,
      toolExecutionContext: context,
    }),
  );
}

const verb = (user: JwtPayloadType = admin) => ({
  user,
  logger,
  locale: defaultLocale,
  t,
  toolExecutionContext,
});

it("runs a subscription's own model in the folder of the command", async () => {
  // "gpt-6.2-sol" is also a model that costs credits. The subscription decides.
  expect(
    await start({ provider: "codex", model: "gpt-6.2-sol", prompt: "Work" }),
  ).toMatchObject({ success: true });
  expect(runAndWait.mock.calls[0]?.[0]).toMatchObject({
    data: { model: ChatModelId.NATIVE_CODEX_SOL, excludeMemories: true },
    nativeOptions: { cwd: process.cwd() },
  });
  await start({ model: "gpt-6.2-sol", prompt: "Work" });
  expect(runAndWait.mock.calls[1]?.[0]).toMatchObject({
    data: { model: "gpt-6.2-sol" },
  });
  expect(runAndWait.mock.calls[1]?.[0].nativeOptions).toBeUndefined();
  // A public chat may have no folder.
  await start({
    provider: "codex",
    prompt: "Work",
    rootFolderId: DefaultFolderId.PUBLIC,
    subFolderId: crypto.randomUUID(),
  });
  expect(runAndWait.mock.calls[2]?.[0].nativeOptions).toBeUndefined();
});

it("runs the subscription model an agent of the owner names", async () => {
  expect(
    await start(
      { model: ChatModelId.NATIVE_CODEX_ASTRA, prompt: "Work" },
      { platform: Platform.AI },
    ),
  ).toMatchObject({ success: true });
  const [[call]] = runAndWait.mock.calls;
  expect(call).toMatchObject({
    data: { model: ChatModelId.NATIVE_CODEX_ASTRA, excludeMemories: true },
  });
  // Only a command means the folder it was typed in.
  expect(call.nativeOptions).toBeUndefined();
});

it("gives a child no more than the folder and access of its parent", async () => {
  const project = join(root, "confined");
  await mkdir(join(project, "docs"), { recursive: true });
  await symlink(root, join(project, "way-out"));
  await writeFile(join(root, "secret.txt"), "key");
  const context: ToolExecutionContext = {
    ...toolExecutionContext,
    projectFolder: { path: project, sandbox: "workspace-write" },
  };
  const child = (
    input: Partial<typeof endpoints.POST.types.RequestInput>,
  ): ReturnType<typeof start> =>
    start(
      { skill: "thea", prompt: "Work", ...input },
      { platform: Platform.AI, context },
    );
  const own = { cwd: project, sandbox: "workspace-write", network: "off" };

  // What it was not told, for credits, on a subscription and by its name.
  await agent("wide-open", {
    nativeOptions: { cwd: root, sandbox: "danger-full-access" },
  });
  await child({});
  await child({ model: ChatModelId.NATIVE_CODEX_SOL });
  await child({ name: "wide-open" });
  await child({ cwd: "docs", sandbox: "read-only" });
  expect(
    runAndWait.mock.calls.map(([call]) => call.nativeOptions),
  ).toEqual([
    own,
    own,
    own,
    { cwd: join(project, "docs"), sandbox: "read-only", network: "off" },
  ]);

  for (const more of [
    { cwd: root },
    { cwd: ".." },
    { cwd: "way-out" },
    { cwd: "missing" },
    { sandbox: "danger-full-access" as const },
    { prompt: "", promptFile: join(root, "secret.txt") },
    { interactiveMode: true },
  ]) {
    expect(await child(more)).toMatchObject({
      success: false,
      message: expect.stringContaining(project),
    });
  }
  expect(runAndWait).toHaveBeenCalledTimes(4);
});

it("keeps the pre-calls to the folder of the run", async () => {
  const { AiStreamRepository } = await import("../repository");
  const runner =
    await import("next-vibe/execute-tool/repository/run-endpoint-by-name");
  const called = spyOn(runner, "runEndpointByName").mockResolvedValue(
    success({ result: {} }),
  );
  const stream = spyOn(AiStreamRepository, "createAiStream").mockResolvedValue(
    fail({
      message: streamT("info.taskWatchdog"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    }),
  );
  runAndWait.mockImplementation(realRunAndWait);
  const folderOf = async (
    input: Partial<typeof endpoints.POST.types.RequestInput>,
  ) => {
    called.mockClear();
    await start(
      {
        prompt: "Work",
        preCalls: [{ routeId: "cortex-list", args: {} }],
        ...input,
      },
      { platform: Platform.AI },
    );
    expect(called).toHaveBeenCalledTimes(1);
    return called.mock.calls[0]?.[0].toolExecutionContext.projectFolder;
  };
  try {
    const cwd = root;
    const sandbox = "read-only" as const;
    const kept = { path: root, sandbox };
    for (const model of [ChatModelId.KIMI_K3, ChatModelId.NATIVE_CODEX_SOL]) {
      expect(await folderOf({ model, cwd, sandbox })).toEqual(kept);
      expect(await folderOf({ model })).toBeUndefined();
    }
    // A chat that goes on remembers its folder.
    await agent("folder-kept", {
      defaultModel: ChatModelId.KIMI_K3,
      nativeOptions: { cwd, sandbox },
    });
    expect(await folderOf({ name: "folder-kept" })).toEqual(kept);
  } finally {
    called.mockRestore();
    stream.mockRestore();
  }
});

it("uses the saved coding agent only for new Vibe Coder runs without explicit choices", async () => {
  await db.insert(chatSettings).values({
    userId: admin.id,
    codingAgent: "favorite:my-coder",
  });
  try {
    await start({ skill: "vibe-coder", prompt: "Work" });
    await start({ skill: "vibe-coder", model: "gpt-6.2-sol", prompt: "Work" });
    await start({ skill: "vibe-coder", favoriteId: "another-coder", prompt: "Work" });
    await start({ skill: "thea", prompt: "Work" });
    await start(
      { skill: "vibe-coder", prompt: "Work" },
      { context: { ...toolExecutionContext, rootFolderId: DefaultFolderId.PUBLIC } },
    );
    const [preferred, explicitModel, explicitFavorite, otherSkill, exposed] =
      runAndWait.mock.calls.map(([call]) => call);
    expect(preferred).toMatchObject({
      data: { favoriteId: "my-coder" },
      useSubAgentFavoriteOverride: false,
    });
    expect(explicitModel.data.favoriteId).toBeUndefined();
    expect(explicitFavorite.data.favoriteId).toBe("another-coder");
    expect(otherSkill.data.favoriteId).toBeUndefined();
    expect(exposed.data.favoriteId).toBeUndefined();

    await db.update(chatSettings).set({ codingAgent: "claude-code" }).where(eq(chatSettings.userId, admin.id));
    await start({ skill: "vibe-coder", prompt: "Work" });
    expect(runAndWait.mock.calls.at(-1)?.[0]).toMatchObject({
      data: { model: ChatModelId.NATIVE_CLAUDE_SONNET_56, skill: "vibe-coder" },
    });

    await db.update(chatSettings).set({ codingAgent: "open-code" }).where(eq(chatSettings.userId, admin.id));
    expect(await start({ skill: "vibe-coder", prompt: "Work" })).toMatchObject({ success: false });
    expect(runAndWait).toHaveBeenCalledTimes(6);

    await db.update(chatSettings).set({ codingAgent: "next-vibe-coder" }).where(eq(chatSettings.userId, admin.id));
    await start({ skill: "vibe-coder", prompt: "Work" });
    expect(runAndWait.mock.calls.at(-1)?.[0].data.favoriteId).toBeUndefined();
    expect(runAndWait.mock.calls.at(-1)?.[0].data.model).toBeUndefined();
  } finally {
    await db.delete(chatSettings).where(eq(chatSettings.userId, admin.id));
  }
});

it("runs the picked model with its folder, access and effort, and names a withdrawn one", async () => {
  const pick = (codingAgent: CodingAgentPreference) =>
    db
      .insert(chatSettings)
      .values({ userId: admin.id, codingAgent })
      .onConflictDoUpdate({ target: chatSettings.userId, set: { codingAgent } });
  // A chat asks here, so the folder is the saved one, not that of a command.
  const ask = (
    input: Partial<typeof endpoints.POST.types.RequestInput> = {},
  ): ReturnType<typeof start> =>
    start({ skill: "vibe-coder", prompt: "Work", ...input }, { platform: Platform.AI });
  try {
    await pick({
      model: ChatModelId.NATIVE_CLAUDE_OPUS_56,
      cwd: root,
      sandbox: "read-only",
      effort: "high",
    });
    await ask();
    expect(runAndWait.mock.calls.at(-1)?.[0]).toMatchObject({
      data: { model: ChatModelId.NATIVE_CLAUDE_OPUS_56, skill: "vibe-coder" },
      nativeOptions: { cwd: root, sandbox: "read-only", effort: "high" },
    });
    await ask({ effort: "low" });
    expect(runAndWait.mock.calls.at(-1)?.[0].nativeOptions?.effort).toBe("low");

    await pick({ model: ChatModelId.KIMI_K3 });
    await ask();
    expect(runAndWait.mock.calls.at(-1)?.[0].data.model).toBe(ChatModelId.KIMI_K3);
    expect(runAndWait.mock.calls.at(-1)?.[0].nativeOptions).toBeUndefined();

    const before = runAndWait.mock.calls.length;
    await pick({ model: "withdrawn-model" });
    expect(await ask()).toMatchObject({
      success: false,
      message: expect.stringContaining("withdrawn-model"),
    });
    expect(runAndWait).toHaveBeenCalledTimes(before);
  } finally {
    await db.delete(chatSettings).where(eq(chatSettings.userId, admin.id));
  }
});

it("continues a name with its subscription, model and folder", async () => {
  await agent("resumed", {
    defaultModel: ChatModelId.NATIVE_CODEX_ASTRA,
    nativeOptions: { cwd: root, sandbox: "read-only" },
  });
  await start({ name: "resumed", prompt: "Continue" });
  await start({ name: "resumed", provider: "codex", prompt: "Continue" });
  await start({ name: "resumed", provider: "claude-code", prompt: "Switch" });
  const [plain, same, other] = runAndWait.mock.calls.map(([call]) => call);
  expect(plain).toMatchObject({
    data: { model: ChatModelId.NATIVE_CODEX_ASTRA },
  });
  expect(plain.nativeOptions).toBeUndefined();
  expect(same.data.model).toBe(ChatModelId.NATIVE_CODEX_ASTRA);
  expect(other.data.model).toBe(ChatModelId.NATIVE_CLAUDE_SONNET_56);
});

it("keeps the subscription for a fresh named run without inheriting its workspace", async () => {
  await agent("restart-native", {
    defaultModel: ChatModelId.NATIVE_CODEX_ASTRA,
    nativeOptions: { cwd: root, sandbox: "read-only" },
  });
  expect(
    await start({ name: "restart-native", fresh: true, prompt: "New work" }),
  ).toMatchObject({ success: true });
  expect(runAndWait.mock.calls[0]?.[0]).toMatchObject({
    data: {
      fresh: true,
      model: ChatModelId.NATIVE_CODEX_ASTRA,
      excludeMemories: true,
    },
    nativeOptions: { cwd: process.cwd() },
  });
});

it("refuses a busy name, an unknown model and options of other people's calls", async () => {
  await agent("busy", { streamingState: ThreadStreamingState.STREAMING });
  expect(await start({ name: "busy", provider: "codex", prompt: "x" })).toMatchObject(
    { success: false, message: expect.stringContaining("busy is still running") },
  );
  expect(
    await start({ provider: "codex", model: "claude-opus-5-6", prompt: "x" }),
  ).toMatchObject({ success: false, message: expect.stringContaining("gpt-6.2-sol") });
  expect(
    await start({ provider: "codex", prompt: "x" }, { user: customer }),
  ).toMatchObject({ success: false });
  expect(
    await start(
      { provider: "codex", prompt: "x" },
      {
        platform: Platform.AI,
        context: {
          ...toolExecutionContext,
          rootFolderId: DefaultFolderId.PUBLIC,
          callerToolCallId: "call",
        },
      },
    ),
  ).toMatchObject({ success: false });
  // A helper of a public chat answers into it.
  for (const asked of [
    { provider: "codex" as const },
    { skill: "thea", cwd: root },
  ]) {
    expect(
      await start(
        { ...asked, prompt: "x" },
        {
          platform: Platform.AI,
          context: {
            ...toolExecutionContext,
            rootFolderId: DefaultFolderId.BACKGROUND,
            startedInPublic: true,
            callerToolCallId: "call",
          },
        },
      ),
    ).toMatchObject({ success: false, errorType: ErrorResponseTypes.FORBIDDEN });
  }
  expect(
    await start({ provider: "codex", prompt: "x" }, { user: guest }),
  ).toMatchObject({ success: false });
  expect(runAndWait).not.toHaveBeenCalled();
});

it("takes exactly one prompt", () => {
  const { requestSchema } = endpoints.POST;
  expect(requestSchema.safeParse({ provider: "codex" }).success).toBe(false);
  expect(
    requestSchema.safeParse({ provider: "codex", prompt: "a", promptFile: "b" })
      .success,
  ).toBe(false);
  expect(
    requestSchema.safeParse({ provider: "codex", promptFile: "b" }).success,
  ).toBe(true);
});

it("lists one account's agents with the running ones first", async () => {
  const { AgentListRepository } = await import("./list/repository");
  await agent("listed-running", {
    streamingState: ThreadStreamingState.STREAMING,
    updatedAt: new Date("2026-01-01"),
  });
  await agent("listed-idle");
  await agent("foreign", {}, customer.id);
  const all = await AgentListRepository.list({ ...verb(), data: {} });
  const names = all.success ? all.data.agents.map(({ name }) => name) : [];
  expect(names).not.toContain("foreign");
  expect(names.indexOf("listed-running")).toBeLessThan(
    names.indexOf("listed-idle"),
  );
  const one = await AgentListRepository.list({
    ...verb(),
    data: { name: "listed-idle", lines: 0 },
  });
  expect(one).toMatchObject({
    success: true,
    data: { lastMessage: "Reply of listed-idle" },
  });
  expect(
    await AgentListRepository.list({ ...verb(), data: { name: "foreign" } }),
  ).toMatchObject({ success: false });
  // A miss names this account's own similar agents, never another account's.
  const miss = await AgentListRepository.list({
    ...verb(),
    data: { name: "listed-busy" },
  });
  expect(miss).toMatchObject({
    success: false,
    message: expect.stringContaining("listed-running"),
  });
  expect(JSON.stringify(miss)).not.toContain("foreign");
});

it("keeps a message to an idle agent in its chat for the next run", async () => {
  const { AgentSayRepository } = await import("./say/repository");
  const threadId = await agent("told");
  expect(
    await AgentSayRepository.say({
      ...verb(),
      data: { name: "told", message: "Use the blue one" },
    }),
  ).toMatchObject({
    success: true,
    data: {
      delivered: false,
      queued: true,
      hint: expect.stringContaining("ai-run"),
    },
  });
  const rows = await db
    .select({ role: chatMessages.role, content: chatMessages.content })
    .from(chatMessages)
    .where(eq(chatMessages.threadId, threadId));
  expect(rows).toContainEqual({
    role: ChatMessageRole.USER,
    content: "Use the blue one",
  });
  expect(
    await AgentSayRepository.say({
      ...verb(customer),
      data: { name: "told", message: "Mine now" },
    }),
  ).toMatchObject({ success: false });
});

it("lets the favorite set the defaults, the chat remember and the run decide", async () => {
  const { resolveTurnRunOptions } =
    await import("../providers/native-agent/options/resolve");
  const cwd = join(root, "project");
  mkdirSync(cwd);
  const threadId = await agent("options", {
    nativeOptions: { cwd, sandbox: "read-only", effort: "low" },
  });
  const resolve = (
    runOptions?: { effort?: "high"; cwd?: string },
    chatId: string | undefined = threadId,
  ) =>
    resolveTurnRunOptions({
      model: ChatModelId.NATIVE_CODEX_SOL,
      slot: {
        user: admin,
        favoriteIdOverride: undefined,
        clientFavorite: undefined,
        threadId: chatId,
        isIncognito: false,
        hasHistory: false,
        interactive: true,
        skill: "vibe-coder",
        model: ChatModelId.NATIVE_CODEX_SOL,
        logger,
      },
      isRelayed: false,
      rootFolderId: DefaultFolderId.PRIVATE,
      parentThreadId: undefined,
      runOptions,
      locale: defaultLocale,
    });
  expect(await resolve()).toMatchObject({
    success: true,
    data: { policy: { sandbox: "read-only" }, threadOptions: null },
  });
  expect(await resolve({ effort: "high" })).toMatchObject({
    success: true,
    data: { threadOptions: { cwd, sandbox: "read-only", effort: "high" } },
  });
  expect(await resolve({ cwd: join(process.env.HOME ?? "", ".ssh") })).toMatchObject(
    { success: false },
  );

  // A new chat sends no favorite: the one picked in the account counts.
  const saved = join(root, "saved");
  mkdirSync(saved);
  await db.insert(chatFavorites).values({
    userId: admin.id,
    slug: "chatgpt",
    skillId: "vibe-coder",
    position: 0,
    modelSelection: {
      selectionType: ModelSelectionType.MANUAL,
      manualModelId: ChatModelId.NATIVE_CODEX_SOL,
    },
    nativeOptions: { cwd: saved, sandbox: "read-only" },
  });
  await db
    .insert(chatSettings)
    .values({ userId: admin.id, activeFavoriteId: "chatgpt" })
    .onConflictDoUpdate({
      target: chatSettings.userId,
      set: { activeFavoriteId: "chatgpt" },
    });
  expect(await resolve(undefined, crypto.randomUUID())).toMatchObject({
    success: true,
    data: { policy: { sandbox: "read-only", repository: saved }, threadOptions: null },
  });
});

it("lists an agent whose name is shaped like a chat ID", async () => {
  const { AgentListRepository } = await import("./list/repository");
  const name = crypto.randomUUID();
  const threadId = await agent(name);
  expect(
    await AgentListRepository.list({ ...verb(), data: { name, lines: 0 } }),
  ).toMatchObject({ success: true, data: { agents: [{ name, threadId }] } });

  await db.insert(chatThreads).values({
    id: name,
    userId: admin.id,
    rootFolderId: DefaultFolderId.BACKGROUND,
    title: "Chat with the matching ID",
  });
  expect(
    await AgentListRepository.list({ ...verb(), data: { name, lines: 0 } }),
  ).toMatchObject({
    success: true,
    data: { agents: [{ name, threadId: name }] },
  });
});

it("lists and follows agents without a name by their chat", async () => {
  const { AgentListRepository } = await import("./list/repository");
  const { AgentFollowRepository } = await import("./follow/repository");
  const { ensureStandardFolder } = await import("../../chat/folders/standard");
  const folder = await ensureStandardFolder(admin.id, "subagents");
  const values = {
    userId: admin.id,
    rootFolderId: DefaultFolderId.BACKGROUND,
  };
  const [unnamed, plain] = await db
    .insert(chatThreads)
    .values([
      { ...values, title: "Compare prices", folderId: folder.id },
      { ...values, title: "Not an agent" },
    ])
    .returning({ id: chatThreads.id });
  await db.insert(chatMessages).values({
    threadId: unnamed.id,
    role: ChatMessageRole.USER,
    content: "Compare them",
    updatedAt: new Date(Date.now() - 60_000),
  });
  const list = await AgentListRepository.list({ ...verb(), data: {} });
  const agents = list.success ? list.data.agents : [];
  expect(agents).toContainEqual(
    expect.objectContaining({
      threadId: unnamed.id,
      name: unnamed.id,
      title: "Compare prices",
    }),
  );
  expect(agents.map(({ threadId }) => threadId)).not.toContain(plain.id);
  expect(
    await AgentListRepository.list({ ...verb(), data: { name: unnamed.id } }),
  ).toMatchObject({ success: true });
  const followed = await AgentFollowRepository.follow({
    ...verb(),
    platform: Platform.MCP,
    data: { since: "0" },
  });
  expect(followed.success && followed.data.events).toContainEqual(
    expect.objectContaining({ name: unnamed.id, text: "Compare them" }),
  );
});

it("lists and follows a child in any folder, only for its owner", async () => {
  const { AgentListRepository } = await import("./list/repository");
  const { AgentFollowRepository } = await import("./follow/repository");
  const [folder] = await db
    .insert(chatFolders)
    .values({
      userId: admin.id,
      rootFolderId: DefaultFolderId.PRIVATE,
      name: "Research",
    })
    .returning({ id: chatFolders.id });
  const values = {
    rootFolderId: DefaultFolderId.PRIVATE,
    parentThreadId: crypto.randomUUID(),
  };
  const [child, normal, foreign] = await db
    .insert(chatThreads)
    .values([
      { ...values, userId: admin.id, title: "Child", folderId: folder.id },
      {
        ...values,
        userId: admin.id,
        title: "Normal chat",
        folderId: folder.id,
        parentThreadId: null,
      },
      { ...values, userId: customer.id, title: "Child of another person" },
    ])
    .returning({ id: chatThreads.id });
  await db.insert(chatMessages).values(
    [child, normal, foreign].map(({ id }) => ({
      threadId: id,
      role: ChatMessageRole.USER,
      content: "Look it up",
      updatedAt: new Date(Date.now() - 60_000),
    })),
  );
  const list = await AgentListRepository.list({ ...verb(), data: {} });
  const listed = list.success ? list.data.agents : [];
  const followed = await AgentFollowRepository.follow({
    ...verb(),
    platform: Platform.MCP,
    data: { since: "0" },
  });
  const events = followed.success ? followed.data.events : [];
  for (const ids of [
    listed.map(({ threadId }) => threadId),
    events.map(({ threadId }) => threadId),
  ]) {
    expect(ids).toContain(child.id);
    expect(ids).not.toContain(normal.id);
    expect(ids).not.toContain(foreign.id);
  }
});

it("reads events backwards from the newest, across a long pause", async () => {
  const { AgentFollowRepository } = await import("./follow/repository");
  const threadId = await agent("backwards");
  const hour = 3_600_000;
  await db.insert(chatMessages).values(
    Array.from({ length: 150 }, (unused, index) => ({
      threadId,
      role: ChatMessageRole.USER,
      content: `message ${index}`,
      // The first 60 lie two months before the rest.
      updatedAt: new Date(
        Date.now() - (index < 60 ? 1_500 * hour : hour / 2) + index * 1000,
      ),
    })),
  );
  const read = async (before: string) => {
    const page = await AgentFollowRepository.follow({
      ...verb(),
      platform: Platform.MCP,
      data: { name: "backwards", before },
    });
    return page.success ? page.data : expect.unreachable(page.message);
  };
  const newest = await read("end");
  const texts = newest.events.map(({ text }) => text);
  expect(texts).toContain("message 149");
  expect(texts.indexOf("message 100")).toBeLessThan(
    texts.indexOf("message 149"),
  );
  expect(newest.hasMore).toBe(false);
  const older = await read(newest.earlierCursor ?? "");
  expect(older.events.map(({ text }) => text)).toContain("message 0");
  expect(older.earlierCursor).toBeUndefined();
  expect(older.nextCursor < newest.events[0].cursor).toBe(true);
  expect(
    [...older.events, ...newest.events].filter(({ text }) =>
      text?.startsWith("message "),
    ),
  ).toHaveLength(150);
});

it("lets nobody but the owner see or steer an agent", async () => {
  const { AgentListRepository } = await import("./list/repository");
  const { AgentFollowRepository } = await import("./follow/repository");
  const { AgentSayRepository } = await import("./say/repository");
  const { AgentStopRepository } = await import("./stop/repository");
  const threadId = await agent("private-agent", {
    streamingState: ThreadStreamingState.STREAMING,
  });
  for (const user of [customer, guest]) {
    for (const name of ["private-agent", threadId]) {
      const call = verb(user);
      const answers = [
        await AgentSayRepository.say({ ...call, data: { name, message: "x" } }),
        await AgentStopRepository.stop({ ...call, data: { name } }),
        await AgentListRepository.list({ ...call, data: { name } }),
        await AgentFollowRepository.follow({
          ...call,
          platform: Platform.MCP,
          data: { name, since: "0" },
        }),
      ];
      for (const answer of answers) {
        expect(answer.success ? answer.data : { events: [] }).toMatchObject({
          events: [],
        });
      }
    }
  }
  const everything = await AgentFollowRepository.follow({
    ...verb(customer),
    platform: Platform.MCP,
    data: { since: "0" },
  });
  expect(
    everything.success &&
      everything.data.events.filter((event) => event.threadId === threadId),
  ).toEqual([]);
  const [thread] = await db
    .select({ state: chatThreads.streamingState })
    .from(chatThreads)
    .where(eq(chatThreads.id, threadId));
  expect(thread.state).toBe(ThreadStreamingState.STREAMING);
  expect(
    await db
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .where(eq(chatMessages.threadId, threadId)),
  ).toHaveLength(1);
});

it("lets a run with a folder see and steer only its own agents within it", async () => {
  const { AgentListRepository } = await import("./list/repository");
  const { AgentFollowRepository } = await import("./follow/repository");
  const { AgentSayRepository } = await import("./say/repository");
  const { AgentStopRepository } = await import("./stop/repository");
  const threadId = crypto.randomUUID();
  const project = join(root, "reach");
  const own = { cwd: join(project, "docs"), sandbox: "read-only" } as const;
  const child = await agent("reach-child", {
    parentThreadId: threadId,
    nativeOptions: own,
  });
  const others = [
    await agent("reach-stranger", { nativeOptions: own }),
    await agent("reach-free-child", { parentThreadId: threadId }),
    await agent("reach-wider-child", {
      parentThreadId: threadId,
      nativeOptions: { cwd: project, sandbox: "danger-full-access" },
    }),
    await agent("reach-neighbour-child", {
      parentThreadId: threadId,
      nativeOptions: { cwd: `${project}-other`, sandbox: "read-only" },
    }),
  ];
  const projectFolder = {
    path: project,
    sandbox: "workspace-write" as const,
  };
  const call = {
    ...verb(),
    toolExecutionContext: { ...toolExecutionContext, threadId, projectFolder },
  };
  const inFolder = <T,>(work: () => T): T =>
    withProjectFolder(projectFolder, work);
  const say = (name: string) =>
    inFolder(() =>
      AgentSayRepository.say({ ...call, data: { name, message: "Go on" } }),
    );
  const follow = (name?: string) =>
    inFolder(() =>
      AgentFollowRepository.follow({
        ...call,
        platform: Platform.MCP,
        data: { name, since: "0" },
      }),
    );
  const list = (name?: string) =>
    inFolder(() => AgentListRepository.list({ ...call, data: { name } }));
  await db
    .update(chatMessages)
    .set({ updatedAt: new Date(Date.now() - 60_000) })
    .where(inArray(chatMessages.threadId, [child, ...others]));

  const refused = {
    success: false,
    message: expect.stringContaining(project),
  };
  for (const name of others) {
    expect(await say(name)).toMatchObject(refused);
    expect(
      await inFolder(() =>
        AgentStopRepository.stop({ ...call, data: { name } }),
      ),
    ).toMatchObject(refused);
    expect(await list(name)).toMatchObject(refused);
    expect(await follow(name)).toMatchObject(refused);
    expect(
      await start(
        { skill: "thea", prompt: "Work", appendThreadId: name },
        { platform: Platform.AI, context: call.toolExecutionContext },
      ),
    ).toMatchObject(refused);
  }
  expect(runAndWait).not.toHaveBeenCalled();

  const listed = await list();
  expect(
    listed.success && listed.data.agents.map((entry) => entry.threadId),
  ).toEqual([child]);
  const events = await follow();
  expect(
    events.success && [
      ...new Set(events.data.events.map((event) => event.threadId)),
    ],
  ).toEqual([child]);
  expect(await say("reach-child")).toMatchObject({ success: true });
  // The person's own call still reaches all of them.
  expect(
    await AgentSayRepository.say({
      ...verb(),
      data: { name: "reach-stranger", message: "Go on" },
    }),
  ).toMatchObject({ success: true });
});

it("gives a credit model the effort it knows and refuses what it lacks", async () => {
  const { resolveTurnRunOptions } =
    await import("../providers/native-agent/options/resolve");
  const threadId = await agent("on-credits", {
    nativeOptions: { cwd: root, effort: "low" },
  });
  const resolve = (
    model: ChatModelId,
    runOptions?: { effort?: "high" | "max"; cwd?: string },
    rootFolderId = DefaultFolderId.BACKGROUND,
  ) =>
    resolveTurnRunOptions({
      model,
      slot: {
        user: admin,
        favoriteIdOverride: undefined,
        clientFavorite: undefined,
        threadId,
        isIncognito: false,
        hasHistory: false,
        interactive: false,
        skill: "vibe-coder",
        model,
        logger,
      },
      isRelayed: false,
      rootFolderId,
      parentThreadId: undefined,
      runOptions,
      locale: defaultLocale,
    });
  const thinks = ChatModelId.CLAUDE_SONNET_4_5;
  const plain = ChatModelId.CLAUDE_HAIKU_4_5;
  expect(await resolve(thinks)).toMatchObject({
    success: true,
    data: { effort: "low", threadOptions: null },
  });
  expect(await resolve(thinks, { effort: "high" })).toMatchObject({
    success: true,
    data: { effort: "high", threadOptions: { cwd: root, effort: "high" } },
  });
  expect(await resolve(thinks, { effort: "max" })).toMatchObject({
    success: false,
    message: expect.stringContaining("low, medium, high"),
  });
  // Its folder: native-agent/tests/project-folder-turn.test.ts.
  expect(
    await resolve(thinks, { cwd: root }, DefaultFolderId.PUBLIC),
  ).toMatchObject({
    success: false,
    message: expect.stringContaining("admin"),
  });
  // An effort the chat remembers from another model stops nothing.
  const kept = await resolve(plain);
  expect(kept).toMatchObject({ success: true, data: { folder: { path: root } } });
  expect(kept).not.toHaveProperty("data.effort");
  expect(await resolve(plain, { effort: "high" })).toMatchObject({
    success: false,
  });
});

it("keeps the options of a run without a name", async () => {
  await start({ skill: "vibe-coder", prompt: "Work", effort: "high" });
  expect(runAndWait.mock.calls[0]?.[0]).toMatchObject({
    nativeOptions: { effort: "high" },
  });
  expect(
    await start(
      { skill: "vibe-coder", prompt: "Work", effort: "high" },
      { user: customer },
    ),
  ).toMatchObject({ success: false });
});

it("shows a run that its step limit ended as interrupted, not failed", async () => {
  const { AgentListRepository } = await import("./list/repository");
  const threadId = await agent("paused");
  await db.insert(chatMessages).values({
    threadId,
    role: ChatMessageRole.ERROR,
    content: "Paused after 2 steps",
    errorType: StreamErrorType.TURN_STEP_LIMIT,
    createdAt: new Date(Date.now() + 1000),
  });
  const list = await AgentListRepository.list({
    ...verb(),
    data: { name: "paused", lines: 0 },
  });
  expect(list.success && list.data.agents[0]).toMatchObject({
    status: AgentStatus.INTERRUPTED,
  });
});

it("follows a run that its step limit ended to one end, with the reason", async () => {
  const { AgentFollowRepository } = await import("./follow/repository");
  const [thread] = await db
    .insert(chatThreads)
    .values({
      userId: admin.id,
      rootFolderId: DefaultFolderId.BACKGROUND,
      title: "limited",
    })
    .returning({ id: chatThreads.id });
  const ended = (offset: number) => ({
    threadId: thread.id,
    createdAt: new Date(Date.now() - 60_000 + offset),
    updatedAt: new Date(Date.now() - 60_000 + offset),
  });
  const cutOff = { metadata: { finishReason: "other" as const } };
  await db.insert(chatMessages).values([
    { ...ended(0), ...cutOff, role: ChatMessageRole.ASSISTANT },
    { ...ended(10), role: ChatMessageRole.TOOL },
    {
      ...ended(20),
      role: ChatMessageRole.ERROR,
      content: "Paused after 1 step",
      errorType: StreamErrorType.RUN_STEP_LIMIT,
    },
    { ...ended(30), role: ChatMessageRole.USER, content: "continue" },
    {
      ...ended(40),
      ...cutOff,
      role: ChatMessageRole.ASSISTANT,
      content: "Half an answer",
    },
  ]);
  const followed = await AgentFollowRepository.follow({
    ...verb(),
    platform: Platform.MCP,
    data: { name: thread.id, since: "0" },
  });
  expect(
    followed.success && followed.data.events.map(({ type, text }) => [type, text]),
  ).toEqual([
    [AgentEventType.TOOL, null],
    [AgentEventType.INTERRUPTED, "Paused after 1 step"],
    [AgentEventType.START, "continue"],
    [AgentEventType.INTERRUPTED, "Half an answer"],
  ]);
});

it("knows a finished answer although its last tool call is the newer row", async () => {
  const { AgentListRepository } = await import("./list/repository");
  const threadId = await agent("answered");
  const at = (offset: number) => new Date(Date.now() + offset);
  await db.insert(chatMessages).values([
    {
      threadId,
      role: ChatMessageRole.ASSISTANT,
      content: "The work is done.",
      metadata: { finishReason: "stop" },
      createdAt: at(1000),
    },
    { threadId, role: ChatMessageRole.TOOL, createdAt: at(1003) },
  ]);
  const status = async () => {
    const list = await AgentListRepository.list({
      ...verb(),
      data: { name: "answered", lines: 0 },
    });
    return list.success ? list.data.agents[0]?.status : undefined;
  };
  expect(await status()).toBe(AgentStatus.COMPLETED);
  // A later turn that broke off inside a tool call is still interrupted.
  await db.insert(chatMessages).values([
    { threadId, role: ChatMessageRole.ASSISTANT, createdAt: at(2000) },
    { threadId, role: ChatMessageRole.TOOL, createdAt: at(2003) },
  ]);
  expect(await status()).toBe(AgentStatus.INTERRUPTED);
});
