import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, expect, it, mock, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import {
  DefaultFolderId,
  makeHeadlessContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import type {
  JwtPayloadType,
  JwtPrivatePayloadType,
} from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../chat/enum";
import { chatSettings } from "../../chat/settings/db";
import { ModelSelectionType } from "../../skills/enum";
import { chatFavorites } from "../../skills/favorites/db";
import { ChatModelId } from "../models";
import { scopedTranslation as streamTranslation } from "../stream/i18n";
import endpoints from "./definition";
import { scopedTranslation } from "./i18n";
import { aiRunNames } from "./names/db";

const root = mkdtempSync(join(tmpdir(), "vibe-agents-"));
const pg = new PGlite();
const db = drizzle(pg);
const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const { t: streamT } = streamTranslation.scopedT(defaultLocale);
const toolExecutionContext = makeHeadlessContext(undefined, undefined, "UTC");
const runAndWait = mock();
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
  const { AiStreamRepository } = await import("../repository");
  spyOn(AiStreamRepository, "runAndWait").mockImplementation(runAndWait);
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
  return AiStreamRunRepository.run({
    data: endpoints.POST.requestSchema.parse(input),
    user,
    platform,
    locale: defaultLocale,
    logger,
    t: streamT,
    toolExecutionContext: context,
  });
}

const verb = (user = admin) => ({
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
    data: { model: ChatModelId.NATIVE_CODEX_ASTRA, instructions: undefined },
  });
  expect(plain.nativeOptions).toBeUndefined();
  expect(same.data.model).toBe(ChatModelId.NATIVE_CODEX_ASTRA);
  expect(other.data.model).toBe(ChatModelId.NATIVE_CLAUDE_SONNET_56);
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
});

it("keeps a message to an idle agent in its chat for the next run", async () => {
  const { AgentSayRepository } = await import("./say/repository");
  const threadId = await agent("told");
  expect(
    await AgentSayRepository.say({
      ...verb(),
      data: { name: "told", message: "Use the blue one" },
    }),
  ).toMatchObject({ success: true });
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
  const { resolveTurnNativePolicy } =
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
    resolveTurnNativePolicy({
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
