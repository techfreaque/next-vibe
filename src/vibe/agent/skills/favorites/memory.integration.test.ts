import { afterAll, beforeAll, expect, it, spyOn } from "bun:test";
import { and, eq, inArray } from "drizzle-orm";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import executeDefinition from "next-vibe/execute-tool/definition";
import { RouteExecuteRepository } from "next-vibe/execute-tool/repository";
import { createEndpointLogger } from "next-vibe/logger/server";
import { scopedTranslation as aiTranslation } from "next-vibe/platforms/ai/i18n";
import { Platform } from "next-vibe/platforms/platforms";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { ChatModelId } from "../../ai-stream/models";
import { buildDebugSystemPrompt } from "../../ai-stream/system-prompt/debug/repository";
import { chatThreads } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { createUserMessage } from "../../chat/threads/[threadId]/messages/repository/create-user-message";
import { cortexNodes } from "../../cortex/db";
import { dreamInput, dreamProgress } from "../../cortex/dream/input";
import * as autoEmbed from "../../cortex/embeddings/auto-embed";
import * as messageEmbed from "../../cortex/embeddings/message-embed";
import { CortexNodeType } from "../../cortex/enum";
import { NO_SKILL_ID } from "../constants";
import { resolveTurnSlot } from "../resolve/turn-slot";
import { chatFavorites } from "./db";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = aiTranslation.scopedT(defaultLocale);
const pinnedText = "Memory fixture: the velvet cupboard is number 43.";
let account: TestUser;

beforeAll(async () => {
  const created = await createTestUser(`favorite-memory-${crypto.randomUUID()}@example.com`);
  if (!created.success) {
    expect.unreachable(created.message);
  }
  account = created.data;
  await db.insert(cortexNodes).values({
    userId: account.user.id,
    path: "/memories/favorite-fixture-pinned.md",
    nodeType: CortexNodeType.FILE,
    content: pinnedText,
    frontmatter: { pinned: true },
  });
});

afterAll(async () => {
  if (account) {
    await deleteTestUser(account.user.id);
  }
});

it("uses the saved favorite for prompt, tool writes and Dream eligibility", async () => {
  const embed = spyOn(messageEmbed, "embedMessageContent").mockResolvedValue(null);
  const queuedEmbed = spyOn(autoEmbed, "queueEmbedding").mockImplementation(() => undefined);
  const user = account.user;
  const rootFolderId = DefaultFolderId.PRIVATE;
  try {
    for (const enabled of [true, false]) {
      const slug = enabled ? "memory-on" : "memory-off";
      const [favorite] = await db.insert(chatFavorites).values({
        userId: user.id,
        skillId: NO_SKILL_ID,
        slug,
        position: enabled ? 0 : 1,
        ...(!enabled && { memoryEnabled: false }),
      }).returning();
      const threadId = crypto.randomUUID();
      await db.insert(chatThreads).values({
        id: threadId,
        userId: user.id,
        rootFolderId,
        title: slug,
        defaultFavoriteId: favorite.id,
      });
      const slot = await resolveTurnSlot({
        user, logger, threadId, favoriteIdOverride: undefined,
        clientFavorite: null, isIncognito: false, hasHistory: false,
        interactive: true, model: undefined, skill: NO_SKILL_ID,
      });
      expect(slot?.memoryEnabled).toBe(enabled);
      const context = {
        ...makeHeadlessContext(undefined, threadId, "UTC"),
        rootFolderId,
        headless: false,
        favoriteId: favorite.id,
        memoryDisabled: slot?.memoryEnabled === false,
      };
      const prompt = await buildDebugSystemPrompt({
        rootFolderId, threadId, user, logger, locale: defaultLocale,
        toolExecutionContext: context,
        imageGenModelSelection: null, musicGenModelSelection: null,
        videoGenModelSelection: null,
      });
      if (!prompt.success) {
        expect.unreachable(prompt.message);
      }
      const assembled = `${prompt.data.systemPrompt}\n${prompt.data.trailingSystemMessage ?? ""}`;
      expect(assembled.includes(pinnedText)).toBe(enabled);
      const message = await createUserMessage({
        messageId: crypto.randomUUID(), threadId, rootFolderId,
        role: ChatMessageRole.USER, content: slug, parentId: null,
        userId: user.id, user, authorName: null, logger,
        toolExecutionContext: context,
      });
      expect(message.landed).toBe(true);
      await message.embedPromise;
      const write = await RouteExecuteRepository.execute(
        executeDefinition.POST.requestSchema.parse({
          toolName: "cortex-write",
          input: { path: `/memories/${slug}.md`, content: slug },
        }),
        user, defaultLocale, logger, t, context, Platform.AI,
      );
      expect(write.success).toBe(enabled);
    }
    const rows = await db.select({ path: cortexNodes.path }).from(cortexNodes).where(
      and(eq(cortexNodes.userId, user.id), inArray(cortexNodes.path, [
        "/memories/favorite-fixture-pinned.md",
        "/memories/memory-on.md",
        "/memories/memory-off.md",
      ])),
    );
    expect(rows.map(({ path }) => path).sort()).toEqual([
      "/memories/favorite-fixture-pinned.md",
      "/memories/memory-on.md",
    ]);
    const now = new Date();
    const input = await dreamInput(user.id, await dreamProgress(user.id, now), now);
    expect(input.items.flatMap(({ said }) => said ?? [])).toEqual(["memory-on"]);
  } finally {
    embed.mockRestore();
    queuedEmbed.mockRestore();
  }
}, 90_000);

it("sends as much memory as the saved favorite allows, held to the chat's model", async () => {
  const user = account.user;
  const rootFolderId = DefaultFolderId.PRIVATE;
  await db.insert(cortexNodes).values(
    Array.from({ length: 120 }, (_, index) => ({
      userId: user.id,
      path: `/memories/life/budget-${index}.md`,
      nodeType: CortexNodeType.FILE,
      content: `Note ${index}. ${`Fact ${index} of the fixture. `.repeat(60)}`,
    })),
  );
  const measure = async (
    memoryLimit: number | null,
    defaultModel: ChatModelId,
    memoryEnabled = true,
  ): Promise<{ chars: number; trailing: string }> => {
    const [favorite] = await db.insert(chatFavorites).values({
      userId: user.id,
      skillId: NO_SKILL_ID,
      slug: `budget-${crypto.randomUUID()}`,
      position: 0,
      memoryLimit,
      memoryEnabled,
    }).returning();
    const threadId = crypto.randomUUID();
    await db.insert(chatThreads).values({
      id: threadId, userId: user.id, rootFolderId, title: "budget",
      defaultFavoriteId: favorite.id, defaultModel,
    });
    const prompt = await buildDebugSystemPrompt({
      rootFolderId, threadId, user, logger, locale: defaultLocale,
      toolExecutionContext: makeHeadlessContext(undefined, threadId, "UTC"),
      imageGenModelSelection: null, musicGenModelSelection: null,
      videoGenModelSelection: null,
    });
    if (!prompt.success) {
      expect.unreachable(prompt.message);
    }
    const trailing = prompt.data.trailingSystemMessage ?? "";
    return {
      chars: (trailing.match(/Fact \d+ of the fixture\. ?/g) ?? []).join("").length,
      trailing,
    };
  };
  const big = ChatModelId.KIMI_K3;
  const standard = await measure(null, big);
  const stored = await measure(7_500, big);
  const small = await measure(500, big);
  const full = await measure(17_500, big);
  const smallModel = await measure(17_500, ChatModelId.UNCENSORED_LM_V1_2);
  const off = await measure(17_500, big, false);
  logger.info("memory in the prompt", {
    standard: standard.chars, small: small.chars, full: full.chars,
    smallModel: smallModel.chars, off: off.chars,
  });
  expect(stored.chars).toBe(standard.chars);
  expect(standard.chars).toBeLessThanOrEqual(30_000);
  expect(standard.trailing).not.toContain("none is lost");
  expect(small.chars).toBeLessThanOrEqual(2_000);
  expect(small.trailing).toContain("none is lost");
  expect(full.chars).toBeGreaterThan(standard.chars * 1.5);
  expect(full.chars).toBeLessThanOrEqual(70_000);
  // The same choice, held to what the small model has room for.
  expect(smallModel.chars).toBeLessThan(standard.chars);
  expect(smallModel.chars).toBeGreaterThan(small.chars);
  expect(off.chars).toBe(0);
}, 90_000);
