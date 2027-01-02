import { eq } from "drizzle-orm";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { userRoles } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { describe, expect } from "vitest";

import { ChatModelId, getChatModelById } from "../../ai-stream/models";
import { ToolsSetupHandler } from "../../ai-stream/repository/setup/tools-setup-handler";
import { TOUR_DATA_ATTRS } from "../../ai-stream/stream/widget/chat-ui/data-attrs";
import { until } from "../../ai-stream/testing/e2e-chat";
import { chatThreads } from "../db";
import { scopedTranslation as foldersTranslation } from "../folders/[rootFolderId]/i18n";
import { getStorageAdapter } from "../storage";
import {
  chatReady,
  createE2EUser,
  deleteE2EUser,
  rootFolderTab,
  seedFolder,
  seedMessage,
  seedPublicChatConsent,
  seedThread,
  seedThreadFile,
  signInAs,
  suppressOnboarding,
} from "../testing/e2e-seed";
import threadsById from "./[threadId]/definition";
import messageById from "./[threadId]/messages/[messageId]/definition";
import threads from "./definition";
import { scopedTranslation } from "./i18n";
import rename from "./rename/definition";
import { threadRenameFragment } from "./rename/system-prompt";

const { t } = scopedTranslation.scopedT(defaultLocale);
const { t: tFolders } = foldersTranslation.scopedT(defaultLocale);
const logger = createEndpointLogger(false, defaultLocale);
const rootFolderId = DefaultFolderId.PUBLIC;

describe("Public thread placement and rename", () => {
  const e2e = useE2E("agent/chat/public-thread");

  e2e.it("requires a category and renames a public thread as its owner and moderator", async (fixture) => {
    const { page, context, gotoReady, uniqueEmail, cleanup } = fixture;
    const owner = await createE2EUser(uniqueEmail("public-thread-owner"));
    cleanup(() => deleteE2EUser(owner));
    const moderator = await createE2EUser(uniqueEmail("public-thread-moderator"));
    cleanup(() => deleteE2EUser(moderator));
    const reader = await createE2EUser(uniqueEmail("public-thread-reader"));
    cleanup(() => deleteE2EUser(reader));
    await Promise.all(
      [owner, moderator, reader].map((account) => seedPublicChatConsent(account)),
    );
    await db.insert(userRoles).values({
      userId: moderator.user.id,
      role: UserPermissionRole.PARTNER_ADMIN,
    });

    const rejected = await sendTestRequest({
      endpoint: threads.POST,
      user: owner.user,
      data: { title: "Rejected public root", rootFolderId, model: ChatModelId.GPT_5_NANO },
      toolExecutionContext: undefined,
    });
    expect(rejected.success).toBe(false);

    const folderId = await seedFolder(owner, rootFolderId, "Public rename category");
    const title = "Public rename fixture";
    const threadId = await seedThread(owner, { rootFolderId, folderId, title });
    const moved = await sendTestRequest({
      endpoint: threadsById.PATCH,
      user: owner.user,
      urlPathParams: { threadId },
      data: { rootFolderId, folderId: null },
      toolExecutionContext: undefined,
    });
    expect(moved.success).toBe(false);

    const renameDenied = await sendTestRequest({
      endpoint: rename.PATCH,
      user: reader.user,
      data: { threadId, title: "Reader cannot rename" },
      toolExecutionContext: undefined,
    });
    expect(renameDenied.success).toBe(false);

    const toolExecutionContext = { ...rootlessToolExecutionContext(), threadId, rootFolderId };
    const buildPrompt = (user: typeof owner.user): ReturnType<typeof threadRenameFragment.build> =>
      threadRenameFragment.build({
        user,
        toolExecutionContext,
        logger,
        locale: defaultLocale,
        rootFolderId,
        subFolderId: folderId,
        threadId,
        isIncognito: false,
        isExposedFolder: true,
        callMode: false,
        skillId: null,
        subAgentDepth: 0,
      });
    expect(await buildPrompt(owner.user)).toContain("rename-thread");
    expect(await buildPrompt(reader.user)).toBeNull();
    expect(await buildPrompt(moderator.user)).toContain("rename-thread");
    const publicTools = await ToolsSetupHandler.setupStreamingTools({
      modelConfig: getChatModelById(ChatModelId.GPT_5_NANO),
      pinnedTools: [],
      availableTools: [{ toolId: "rename-thread" }],
      confirmationOverrides: undefined,
      rootFolderId,
      user: owner.user,
      locale: defaultLocale,
      logger,
      systemPrompt: "",
      toolConfirmationResults: [],
      toolExecutionContext,
    });
    expect(publicTools.tools?.["rename-thread"]).toBeDefined();

    await suppressOnboarding(context);
    await page.setViewportSize({ width: 1440, height: 900 });
    let oldTitle = title;
    for (const [actor, nextTitle] of [
      [owner, "Public title set by owner"],
      [moderator, "Public title set by moderator"],
    ] as const) {
      await signInAs(fixture, actor);
      await gotoReady("/threads/private/new", chatReady(page));
      await rootFolderTab(page, rootFolderId).click();
      await page
        .locator(`button[data-tour="${TOUR_DATA_ATTRS.NEW_CHAT_BUTTON}"]`)
        .and(page.getByRole("button", {
          name: tFolders("widget.common.newPublicChat"),
          exact: true,
        }))
        .click();
      await page.waitForURL(/\/threads\/public\/[\da-f-]{36}\/new$/);
      await page.getByText("Public rename category", { exact: true }).first().click();
      const titleLabel = page.getByText(oldTitle, { exact: true }).first();
      await titleLabel.hover();
      await titleLabel.locator("xpath=../..")
        .getByRole("button", { name: t("widget.actions.menu"), exact: true })
        .and(page.locator('button[aria-haspopup="menu"]'))
        .click();
      await page.getByRole("menuitem", { name: tFolders("widget.actions.rename") }).click();
      const input = page.getByRole("textbox", { name: t("widget.actions.rename") });
      await input.fill(nextTitle);
      await page.getByRole("button", { name: t("widget.actions.rename"), exact: true }).click();
      await page.getByText(nextTitle, { exact: true }).first().waitFor();
      const [stored] = await db.select({ title: chatThreads.title, folderId: chatThreads.folderId })
        .from(chatThreads).where(eq(chatThreads.id, threadId));
      expect(stored).toEqual({ title: nextTitle, folderId });
      oldTitle = nextTitle;
    }
  });

  e2e.it("deletes a stored upload when its last message reference is removed", async ({ uniqueEmail, cleanup }) => {
    const owner = await createE2EUser(uniqueEmail("delete-message-file"));
    cleanup(() => deleteE2EUser(owner));
    const threadId = await seedThread(owner, {
      rootFolderId: DefaultFolderId.PRIVATE,
      title: "Attachment deletion fixture",
    });
    const file = await seedThreadFile(owner, threadId, {
      name: "attachment.txt",
      mimeType: "text/plain",
      bytes: Buffer.from("Attachment deletion fixture"),
    });
    cleanup(file.remove);
    const first = await seedMessage(owner, threadId, "First attachment reference", { attachment: file });
    const last = await seedMessage(owner, threadId, "Last attachment reference", { attachment: file, parentId: first });
    for (const messageId of [first, last]) {
      const result = await sendTestRequest({
        endpoint: messageById.DELETE,
        data: { rootFolderId: DefaultFolderId.PRIVATE },
        user: owner.user,
        urlPathParams: { threadId, messageId },
        toolExecutionContext: undefined,
      });
      expect(result.success).toBe(true);
      const storage = getStorageAdapter();
      if (messageId === last) {
        // The bytes go after the answer, in a background purge job.
        await until(
          "the purge removes the stored file",
          async () => (await storage.getFileStat(threadId, file.filename)) === null,
        );
      }
      const stored = await storage.getFileStat(threadId, file.filename);
      const metadata = await storage.getFileMetadata(file.fileId, threadId, { strict: true });
      if (messageId === first) {
        expect(stored?.size).toBe(file.bytes);
        expect(metadata?.id).toBe(file.fileId);
      } else {
        expect(stored).toBeNull();
        expect(metadata).toBeNull();
      }
    }
  });
});
