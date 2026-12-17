import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import { UserRole } from "next-vibe/identity/roles/enum";
import { userRoles } from "next-vibe/identity/user/db";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import type { Page } from "playwright";
import { describe, expect } from "vitest";

import { chatMessages } from "../../../../../db";
import { getStorageAdapter } from "../../../../../storage";
import {
  chatReady,
  createE2EUser,
  deleteE2EUser,
  promotePublicChatTestAdmin,
  seedFolder,
  seedMessage,
  seedPublicChatConsent,
  seedThread,
  seedThreadFile,
  suppressOnboarding,
  TINY_PNG,
} from "../../../../../testing/e2e-seed";
import { AttachmentRemovalReason } from "../../attachment-moderation";
import messageEndpoints from "../definition";
import moderationEndpoints from "./definition";

const rootFolderId = DefaultFolderId.PUBLIC;

async function captureThemes(page: Page, state: "before" | "after"): Promise<void> {
  const directory = process.env["ATTACHMENT_SCREENSHOT_DIR"];
  if (!directory) {
    return;
  }
  for (const [layout, width, height] of [
    ["desktop", 1440, 900],
    ["mobile", 390, 844],
  ] as const) {
    await page.setViewportSize({ width, height });
    for (const theme of ["light", "dark"] as const) {
      await page.evaluate((value) => {
        document.documentElement.classList.remove("light", "dark");
        document.documentElement.classList.add(value);
        document.documentElement.style.colorScheme = value;
      }, theme);
      await page.screenshot({ path: `${directory}/${state}-${theme}-${layout}.png`, animations: "disabled" });
    }
  }
  await page.setViewportSize({ width: 1440, height: 900 });
}

describe("Public message moderation", () => {
  const e2e = useE2E("agent/chat/remove-attachment");

  e2e.it("lets an admin remove another user's image and delete another message", async (fixture) => {
    const { cleanup, context, gotoReady, loginAs, page, uniqueEmail } = fixture;
    const owner = await createE2EUser(uniqueEmail("attachment-owner"));
    cleanup(() => deleteE2EUser(owner));
    const folderId = await seedFolder(owner, rootFolderId, "Moderation test");
    const threadId = await seedThread(owner, {
      title: "Test conversation about hiking",
      rootFolderId,
      folderId,
      published: true,
    });
    const file = await seedThreadFile(owner, threadId, {
      name: "test-image.png",
      mimeType: "image/png",
      bytes: TINY_PNG,
    });
    cleanup(file.remove);
    const messageId = await seedMessage(owner, threadId, "Keep this message after removing the image.", {
      attachment: file,
    });
    const deleteId = await seedMessage(owner, threadId, "A separate message to delete.", { parentId: messageId });
    const target = { threadId, messageId };
    const moderation = { reason: AttachmentRemovalReason.PRIVACY };

    const ownerAttempt = await sendTestRequest({
      endpoint: moderationEndpoints.POST,
      user: owner.user,
      urlPathParams: target,
      data: moderation,
      toolExecutionContext: undefined,
    });
    expect(ownerAttempt.success).toBe(false);

    const adminAccount = await createE2EUser(uniqueEmail("public-moderation-admin"));
    cleanup(() => deleteE2EUser(adminAccount));
    const admin = await promotePublicChatTestAdmin(adminAccount);
    await loginAs(admin);
    await suppressOnboarding(context);
    await page.setViewportSize({ width: 1440, height: 900 });
    await gotoReady(`/threads/${rootFolderId}/${folderId}/${threadId}`, chatReady(page));
    const removeAction = page.getByTitle("Remove image", { exact: true });
    await removeAction.waitFor({ state: "attached" });
    expect(await page.getByTitle("Delete message", { exact: true }).count()).toBe(2);
    const imageMessage = page.getByText("Keep this message after removing the image.", { exact: true });
    await imageMessage.waitFor({ state: "visible" });
    await captureThemes(page, "before");
    await imageMessage.hover();
    await removeAction.click();
    await page.getByRole("combobox", { name: "Reason", exact: true }).click();
    await page.getByRole("option", { name: "Privacy", exact: true }).click();
    const removed = await fixture.capture(moderationEndpoints.POST, () =>
      page.getByRole("button", { name: "Remove", exact: true }).click(),
    );
    expect(removed.response.success, JSON.stringify(removed.response)).toBe(true);
    await page.getByText("Image removed by moderators", { exact: true }).waitFor({ state: "visible" });
    await page.getByText("Privacy", { exact: true }).waitFor({ state: "visible" });
    await imageMessage.waitFor({ state: "visible" });
    await captureThemes(page, "after");

    const [row] = await db.select().from(chatMessages).where(eq(chatMessages.id, messageId));
    expect(row?.content).toBe("Keep this message after removing the image.");
    expect(row?.metadata?.attachments).toEqual([]);
    expect(row?.metadata?.removedAttachments).toMatchObject([
      { id: file.fileId, reason: AttachmentRemovalReason.PRIVACY, removedBy: "admin" },
    ]);
    const storage = getStorageAdapter();
    expect(await storage.getFileMetadata(file.fileId, threadId, { strict: true })).toBeFalsy();

    expect(await storage.getFileStat(threadId, file.filename)).toBeFalsy();

    const deleted = await sendTestRequest({
      endpoint: messageEndpoints.DELETE,
      user: admin,
      urlPathParams: { threadId, messageId: deleteId },
      data: { rootFolderId },
      toolExecutionContext: undefined,
    });
    expect(deleted.success).toBe(true);
  });

  e2e.it("lets a designated public moderator remove all attachments and retry", async ({ cleanup, uniqueEmail }) => {
    const owner = await createE2EUser(uniqueEmail("moderated-owner"));
    cleanup(() => deleteE2EUser(owner));
    const moderator = await createE2EUser(uniqueEmail("attachment-moderator"));
    cleanup(() => deleteE2EUser(moderator));
    await seedPublicChatConsent(moderator);
    await db.insert(userRoles).values({ userId: moderator.user.id, role: UserRole.PARTNER_ADMIN });
    const folderId = await seedFolder(owner, rootFolderId, "Moderated category");
    const threadId = await seedThread(owner, { rootFolderId, folderId, title: "Moderated thread", published: true });
    const file = await seedThreadFile(owner, threadId, {
      name: "test-image.png",
      mimeType: "image/png",
      bytes: TINY_PNG,
    });
    cleanup(file.remove);
    const messageId = await seedMessage(owner, threadId, "Preserved message", { attachment: file });
    const second = await seedThreadFile(owner, threadId, {
      name: "second-test-image.png",
      mimeType: "image/png",
      bytes: TINY_PNG,
    });
    cleanup(second.remove);
    const [original] = await db.select({ metadata: chatMessages.metadata })
      .from(chatMessages).where(eq(chatMessages.id, messageId));
    await db.update(chatMessages).set({
      metadata: {
        ...original?.metadata,
        attachments: [
          ...(original?.metadata?.attachments ?? []),
          { id: second.fileId, url: second.url, filename: second.name, mimeType: second.mimeType, size: second.bytes },
        ],
      },
    }).where(eq(chatMessages.id, messageId));

    const adminAccount = await createE2EUser(uniqueEmail("public-moderation-admin"));
    cleanup(() => deleteE2EUser(adminAccount));
    const admin = await promotePublicChatTestAdmin(adminAccount);
    const selective = await sendTestRequest({
      endpoint: moderationEndpoints.POST,
      user: admin,
      urlPathParams: { threadId, messageId },
      data: { attachmentId: second.fileId, reason: AttachmentRemovalReason.PRIVACY },
      toolExecutionContext: undefined,
    });
    expect(selective.success).toBe(true);
    if (!selective.success) {
      return;
    }
    expect(selective.data.removedAttachments).toMatchObject([{ id: second.fileId, removedBy: "admin" }]);
    const storage = getStorageAdapter();
    expect(await storage.getFileStat(threadId, second.filename)).toBeFalsy();
    expect(await storage.getFileStat(threadId, file.filename)).toBeTruthy();

    const remove = (): ReturnType<typeof sendTestRequest<typeof moderationEndpoints.POST>> => sendTestRequest({
      endpoint: moderationEndpoints.POST,
      user: moderator.user,
      urlPathParams: { threadId, messageId },
      data: { reason: AttachmentRemovalReason.COPYRIGHT },
      toolExecutionContext: undefined,
    });
    const first = await remove();
    expect(first.success, JSON.stringify(first)).toBe(true);
    if (!first.success) {
      return;
    }
    expect(first.data.removedAttachments).toMatchObject([{ removedBy: "admin" }, { id: file.fileId, removedBy: "moderator" }]);
    expect(await remove()).toEqual(first);
    expect(await storage.getFileStat(threadId, file.filename)).toBeFalsy();

    const deleteId = await seedMessage(owner, threadId, "A separate public message");
    const deleted = await sendTestRequest({
      endpoint: messageEndpoints.DELETE,
      user: admin,
      urlPathParams: { threadId, messageId: deleteId },
      data: { rootFolderId },
      toolExecutionContext: undefined,
    });
    expect(deleted.success).toBe(true);
    const [remaining] = await db.select({ content: chatMessages.content })
      .from(chatMessages).where(eq(chatMessages.id, messageId));
    expect(remaining?.content).toBe("Preserved message");
  });
});
