import { afterEach, beforeAll, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { E2E_TEST_TIMEOUT_MS } from "next-vibe/tooling/testing/e2e/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { userRoles, users } from "next-vibe/identity/user/db";
import { CreditRepository } from "@/credits/repository";
import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import { agentUsageLedger } from "../../usage-meter/db";
import { createE2EUser } from "../../chat/testing/e2e-seed";
import { chatFolders, chatThreads } from "../../chat/db";
import { ChatModelId } from "../models";
import { isolateNativeIndexing } from "../providers/native-agent/tests/replay-user";
import { AiStreamRepository } from "../repository";
import { scopedTranslation } from "../stream/i18n";
import { seedFixtureThread } from "../testing/fixture-seed";
import { fixtures } from "../testing/fixtures.db";
import endpoints from "./definition";

const cleanup: Array<() => Promise<void>> = [];
const logger = createEndpointLogger(false, defaultLocale);
isolateNativeIndexing();
beforeAll(async () => {
  await pgliteReady;
}, E2E_TEST_TIMEOUT_MS);
afterEach(async () => {
  for (const remove of cleanup.splice(0).reverse()) {
    await remove();
  }
});

const recordings = [
  {
    model: ChatModelId.NATIVE_CLAUDE_HAIKU,
    promptTokens: 28660,
    completionTokens: 15,
  },
  {
    model: ChatModelId.NATIVE_CODEX_SOL,
    promptTokens: 21267,
    completionTokens: 9,
  },
  {
    model: ChatModelId.NATIVE_AGY_NEON,
    promptTokens: 16312,
    completionTokens: 85,
  },
];

it.skipIf(process.env.VIBE_FIXTURE_REPLAY_ONLY !== "1")(
  "replays child runs from one private parent into one pinned Subagents folder",
  async () => {
    const { user } = await createE2EUser(
      `child-replay-${crypto.randomUUID()}@example.invalid`,
    );
    cleanup.push(async () => {
      await db
        .delete(agentUsageLedger)
        .where(eq(agentUsageLedger.actorId, user.id));
      await db.delete(userRoles).where(eq(userRoles.userId, user.id));
      await db.delete(userLeadLinks).where(eq(userLeadLinks.userId, user.id));
      await db.delete(users).where(eq(users.id, user.id));
      await db.delete(leads).where(eq(leads.id, user.leadId));
    });
    user.roles.push(UserPermissionRole.ADMIN);
    await db
      .insert(userRoles)
      .values({ userId: user.id, role: UserPermissionRole.ADMIN });
    const credit = await CreditRepository.addUserCredits(
      user.id,
      100,
      "permanent",
      logger,
      creditsTranslation.scopedT(defaultLocale).t,
    );
    expect(credit.success).toBe(true);
    const parentId = crypto.randomUUID();
    await db.insert(chatThreads).values({
      id: parentId,
      userId: user.id,
      title: "Parent",
      rootFolderId: DefaultFolderId.PRIVATE,
    });
    const prompt = "Reply with exactly NATIVE_PARITY_OK. Use no tools.";
    const runRecorded = async (
      { model, promptTokens, completionTokens }: (typeof recordings)[number],
      name?: string,
    ) => {
      const fixtureScopeId = crypto.randomUUID();
      cleanup.push(async () => {
        await db.delete(fixtures).where(eq(fixtures.threadId, fixtureScopeId));
      });
      await seedFixtureThread(
        fixtureScopeId,
        "native-subscription-smoke",
        false,
      );
      const context = makeHeadlessContext(undefined, undefined, "UTC");
      context.rootFolderId = DefaultFolderId.PRIVATE;
      context.callerToolCallId = fixtureScopeId;
      context.threadId = parentId;
      context.fixtureScopeId = fixtureScopeId;
      const result = await AiStreamRepository.runAndWait({
        user,
        logger,
        locale: defaultLocale,
        t: scopedTranslation.scopedT(defaultLocale).t,
        toolExecutionContext: context,
        data: endpoints.POST.requestSchema.parse({
          prompt,
          model,
          ...(name ? { name } : { rootFolderId: DefaultFolderId.PRIVATE }),
          excludeMemories: true,
          availableTools: [],
        }),
      });
      expect(result).toMatchObject({
        success: true,
        data: { text: "NATIVE_PARITY_OK", promptTokens, completionTokens },
      });
      const [played] = await db
        .select()
        .from(fixtures)
        .where(eq(fixtures.threadId, fixtureScopeId));
      expect(played?.counter).toBe(1);
      return result.success ? result.data.threadId : undefined;
    };
    const children = await Promise.all(
      recordings.map((recording) => runRecorded(recording)),
    );
    expect(children.every(Boolean)).toBe(true);
    const first = await runRecorded(recordings[0], "recorded-inventory");
    const second = await runRecorded(recordings[0], "recorded-inventory");
    expect(first).toBeTruthy();
    expect(second).toBe(first);

    const persisted = await db
      .select({
        owner: chatThreads.userId,
        parent: chatThreads.parentThreadId,
        root: chatThreads.rootFolderId,
        origin: chatThreads.originInstanceId,
        loop: chatThreads.loopInstanceId,
        folder: chatFolders.name,
        folderId: chatFolders.id,
        folderOwner: chatFolders.userId,
        folderRoot: chatFolders.rootFolderId,
        standardKind: chatFolders.standardKind,
        pinned: chatFolders.pinned,
      })
      .from(chatThreads)
      .innerJoin(chatFolders, eq(chatFolders.id, chatThreads.folderId))
      .where(eq(chatThreads.parentThreadId, parentId));
    expect(persisted).toHaveLength(recordings.length + 1);
    expect(new Set(persisted.map((child) => child.folderId)).size).toBe(1);
    expect(persisted).toEqual(
      persisted.map(() =>
        expect.objectContaining({
          owner: user.id,
          parent: parentId,
          root: DefaultFolderId.BACKGROUND,
          origin: null,
          loop: null,
          folder: "Subagents",
          standardKind: "subagents",
          pinned: true,
          folderOwner: user.id,
          folderRoot: DefaultFolderId.BACKGROUND,
        }),
      ),
    );
  },
  E2E_TEST_TIMEOUT_MS,
);
