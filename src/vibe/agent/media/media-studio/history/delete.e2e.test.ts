import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { describe, expect } from "vitest";

import { LEAD_ID_COOKIE_NAME } from "@/env/constants";

import { createE2EFreeGuest } from "../../../ai-stream/testing/e2e-credit-user";
import { chatMessages } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { type FileMetadata, getStorageAdapter } from "../../../chat/storage";
import {
  createE2EUser,
  deleteE2EUser,
  seedMessage,
  seedThread,
  signInAs,
  suppressOnboarding,
  TINY_PNG as image,
} from "../../../chat/testing/e2e-seed";
import { IMAGE_GEN_ALIAS } from "../../image-generation/constants";
import { studioGenerations } from "../db";
import definition from "./definition";
import { scopedTranslation } from "./i18n";

const screenshots = process.env["STUDIO_DELETE_SCREENSHOTS"];
const historyRoute = "**/vibe/agent/media-studio/history";

function guestUser(leadId: string): JWTPublicPayloadType {
  return { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] };
}

/** The purge deletes the file right after the answer. */
async function isGone(file: FileMetadata): Promise<boolean> {
  const storage = getStorageAdapter();
  for (let attempt = 0; attempt < 100; attempt++) {
    if (
      (await storage.getFileSize(file.threadId, file.filename)) === null &&
      (await storage.getFileMetadata(file.id, file.threadId)) === null
    ) {
      return true;
    }
    await Bun.sleep(100);
  }
  return false;
}

describe("E2E: delete one Media Studio item", () => {
  const e2e = useE2E("media-studio/delete");

  for (const locale of ["en-US", "de-DE"] as const) {
    e2e.it(
      `confirms and deletes a guest file in ${locale}`,
      async (fixture) => {
        const { baseUrl, capture, cleanup, context, gotoReady, page } = fixture;
        const { t } = scopedTranslation.scopedT(locale);
        const guest = await createE2EFreeGuest("studio-delete");
        cleanup(guest.remove);
        const owner = guestUser(guest.leadId);
        const storage = getStorageAdapter();
        const generated = await storage.uploadFile(image, {
          filename: "generated-image.png",
          mimeType: "image/png",
          threadId: crypto.randomUUID(),
          leadId: owner.leadId,
        });
        cleanup(async () => {
          await storage.deleteFileContent(generated.metadata);
          await storage.deleteFileMetadata(generated.metadata);
        });
        const id = crypto.randomUUID();
        const title = "A lighthouse on the coast";
        await db.insert(studioGenerations).values({
          id,
          leadId: owner.leadId,
          kind: "image",
          title,
          model: "test",
          status: "completed",
          url: generated.url,
        });

        const visitor = await createE2EFreeGuest("studio-delete-other");
        cleanup(visitor.remove);
        const rejected = await sendTestRequest({
          endpoint: definition.DELETE,
          data: { id, source: "studio" },
          user: guestUser(visitor.leadId),
          toolExecutionContext: undefined,
        });
        expect(rejected.success).toBe(false);
        if (!rejected.success) {
          expect(rejected.message).toBe(
            scopedTranslation.scopedT(defaultLocale).t("delete.notFound"),
          );
        }
        expect(
          await storage.getFileSize(
            generated.metadata.threadId,
            generated.metadata.filename,
          ),
        ).toBe(image.length);
        expect(
          await storage.getFileMetadata(
            generated.fileId,
            generated.metadata.threadId,
          ),
        ).not.toBeNull();

        if (locale === "de-DE") {
          await page.setViewportSize({ width: 390, height: 844 });
        }
        await context.addCookies([
          {
            name: LEAD_ID_COOKIE_NAME,
            value: owner.leadId,
            url: baseUrl,
            httpOnly: true,
          },
        ]);
        const item = page.getByText(title, { exact: true });
        const deleteButton = page.getByRole("button", {
          name: t("delete.action"),
          exact: true,
        });
        const dialog = page.getByRole("alertdialog", {
          name: t("delete.confirmTitle"),
        });
        const confirm = dialog.getByRole("button", {
          name: t("delete.action"),
          exact: true,
        });
        await gotoReady(
          "/media-studio/image",
          async () => {
            await page.locator("[data-hydrated]").first().waitFor();
            await deleteButton.waitFor();
          },
          locale,
        );
        await deleteButton.click();
        await dialog.waitFor();
        if (screenshots) {
          await page.screenshot({
            path: `${screenshots}/confirm-${locale}.png`,
            animations: "disabled",
          });
        }
        await dialog
          .getByRole("button", { name: t("delete.cancel"), exact: true })
          .click();
        expect(await item.isVisible()).toBe(true);
        await dialog.waitFor({ state: "hidden" });

        const release = Promise.withResolvers<void>();
        try {
          await deleteButton.click();
          const removed = await capture(definition.DELETE, async () => {
            await page.route(historyRoute, async (route) => {
              if (route.request().method() === "DELETE") {
                await release.promise;
              }
              await route.fallback();
            });
            try {
              await confirm.click();
              await item.waitFor({ state: "hidden" });
              expect(
                await storage.getFileSize(
                  generated.metadata.threadId,
                  generated.metadata.filename,
                ),
              ).toBe(image.length);
            } finally {
              release.resolve();
            }
          });
          expect(removed.response.success).toBe(true);
          expect(removed.requestBody).toMatchObject({ id, source: "studio" });
        } finally {
          release.resolve();
          await page.unroute(historyRoute);
        }
        await page
          .getByRole("status")
          .filter({ hasText: t("delete.deleted") })
          .waitFor();
        expect(await isGone(generated.metadata)).toBe(true);
        if (screenshots) {
          await page.screenshot({
            path: `${screenshots}/deleted-${locale}.png`,
          });
        }
        await page.reload();
        await page.getByText(t("widget.emptyTitle"), { exact: true }).waitFor();
        expect(await item.count()).toBe(0);
      },
    );
  }

  e2e.it("leaves a placeholder for an owned chat result", async (fixture) => {
    const { capture, cleanup, context, gotoReady, page, uniqueEmail } = fixture;
    const { t } = scopedTranslation.scopedT("en-US");
    const account = await createE2EUser(uniqueEmail("studio-delete-chat"));
    cleanup(() => deleteE2EUser(account));
    await signInAs(fixture, account);
    await suppressOnboarding(context);
    const threadId = await seedThread(account, {
      rootFolderId: DefaultFolderId.PRIVATE,
      title: "Media deletion in chat",
    });
    const storage = getStorageAdapter();
    const generated = await storage.uploadFile(image, {
      filename: "generated-image.png",
      mimeType: "image/png",
      threadId,
      userId: account.user.id,
    });
    cleanup(async () => {
      await storage.deleteFileContent(generated.metadata);
      await storage.deleteFileMetadata(generated.metadata);
    });
    const userMessage = await seedMessage(account, threadId, "Sketch an oak.");
    const assistant = await seedMessage(
      account,
      threadId,
      `The rest of the message stays.\n\n![Oak sketch](${generated.url})`,
      { role: ChatMessageRole.ASSISTANT, parentId: userMessage },
    );
    const id = crypto.randomUUID();
    await db.insert(chatMessages).values({
      id,
      threadId,
      parentId: assistant,
      role: ChatMessageRole.TOOL,
      metadata: {
        toolCall: {
          toolCallId: id,
          toolName: IMAGE_GEN_ALIAS,
          status: "completed",
          args: { prompt: "A sketch of an oak" },
          result: { imageUrl: generated.url },
        },
      },
    });

    const rejected = await sendTestRequest({
      endpoint: definition.DELETE,
      data: { id, source: "chat" },
      user: guestUser(account.user.leadId),
      toolExecutionContext: undefined,
    });
    expect(rejected.success).toBe(false);
    const deleteButton = page.getByRole("button", {
      name: t("delete.action"),
      exact: true,
    });
    await gotoReady(
      "/media-studio/image",
      async () => {
        await page.locator("[data-hydrated]").first().waitFor();
        await deleteButton.waitFor();
      },
      "en-US",
    );
    await deleteButton.click();
    const dialog = page.getByRole("alertdialog", {
      name: t("delete.confirmTitle"),
    });
    const removed = await capture(definition.DELETE, () =>
      dialog
        .getByRole("button", { name: t("delete.action"), exact: true })
        .click(),
    );
    expect(removed.response.success).toBe(true);
    const [message] = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.id, id));
    expect(message?.parentId).toBe(assistant);
    expect(message?.metadata?.toolCall?.result).toEqual({ mediaDeleted: true });
    expect(await isGone(generated.metadata)).toBe(true);

    await gotoReady(
      `/threads/private/${threadId}`,
      () => page.getByText("The rest of the message stays.").waitFor(),
      "en-US",
    );
    // The image in the text failed while the page was still server HTML.
    await page.getByText(t("delete.unavailable"), { exact: true }).waitFor();
    // Finished tool calls are folded into one row.
    await page.getByTestId("steps-summary").click();
    await page.getByText(t("delete.deleted"), { exact: true }).waitFor();
    expect(
      await page
        .getByText("The rest of the message stays.", { exact: true })
        .isVisible(),
    ).toBe(true);
    if (screenshots) {
      await page.screenshot({
        path: `${screenshots}/chat-placeholder-en-US.png`,
      });
    }
  });
});
