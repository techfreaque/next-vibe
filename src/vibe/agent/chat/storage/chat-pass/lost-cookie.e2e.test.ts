/**
 * E2E: a guest's incognito chat stays whole when the browser loses its guest
 * cookie: the text is still there and so is every image. Requires a server
 * (Atlas dev by default): `vibe dev`.
 */

import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { getLanguageAndCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { db } from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import { LEAD_ID_COOKIE_NAME } from "@/env/constants";

import { suppressOnboarding, TINY_PNG } from "../../testing/e2e-seed";
import { getStorageAdapter } from "../index";
import { incognitoChatViewers } from "./db";

describe("E2E: incognito chat after a lost guest cookie", () => {
  const e2e = useE2E("agent/chat/incognito-lost-cookie");

  e2e.it(
    "shows the images again under the new guest id",
    async ({ page, context, baseUrl, gotoReady, cleanup }) => {
      const leadId = crypto.randomUUID();
      const threadId = crypto.randomUUID();
      const { language, country } =
        getLanguageAndCountryFromLocale(defaultLocale);
      await db.insert(leads).values({
        id: leadId,
        email: null,
        businessName: "",
        country,
        language,
        source: LeadSource.WEBSITE,
        status: LeadStatus.NEW,
      });
      const storage = getStorageAdapter();
      const stored = await storage.uploadFile(TINY_PNG, {
        filename: "photo.png",
        mimeType: "image/png",
        threadId,
        leadId,
      });
      cleanup(async () => {
        await storage.deleteFile(stored.fileId, threadId);
        await db
          .delete(incognitoChatViewers)
          .where(eq(incognitoChatViewers.threadId, threadId));
        await db.delete(leads).where(eq(leads.id, leadId));
      });

      // Incognito chats live only in the browser: seed the legacy store,
      // which largeStorage migrates into IndexedDB on first read.
      await context.addInitScript(
        ({ id, imageUrl, at }) => {
          // eslint-disable-next-line restricted/no-browser-globals -- runs inside the page
          if (localStorage.getItem("__e2e_incognito_seeded")) {
            return;
          }
          const thread = {
            id,
            userId: "incognito",
            leadId: null,
            title: "Lost cookie",
            rootFolderId: "incognito",
            folderId: null,
            status: "active",
            pinned: false,
            archived: false,
            tags: [],
            published: false,
            streamingState: "idle",
            canEdit: true,
            canDelete: true,
            canPost: true,
            createdAt: at,
            updatedAt: at,
          };
          const message = {
            id: crypto.randomUUID(),
            threadId: id,
            role: "assistant",
            content: `Here is your picture\n\n![photo](${imageUrl})`,
            parentId: null,
            sequenceId: null,
            authorId: "incognito",
            authorName: null,
            isAI: true,
            model: null,
            skill: null,
            errorType: null,
            errorMessage: null,
            errorCode: null,
            metadata: {},
            upvotes: 0,
            downvotes: 0,
            createdAt: at,
            updatedAt: at,
          };
          // eslint-disable-next-line restricted/no-browser-globals -- runs inside the page
          localStorage.setItem(
            "incognito_threads",
            JSON.stringify({ [id]: thread }),
          );
          // eslint-disable-next-line restricted/no-browser-globals -- runs inside the page
          localStorage.setItem(
            "incognito_messages",
            JSON.stringify({ [message.id]: message }),
          );
          // eslint-disable-next-line restricted/no-browser-globals -- runs inside the page
          localStorage.setItem("__e2e_incognito_seeded", "1");
        },
        { id: threadId, imageUrl: stored.url, at: new Date().toISOString() },
      );
      await suppressOnboarding(context);
      await context.addCookies([
        {
          name: LEAD_ID_COOKIE_NAME,
          value: leadId,
          url: baseUrl,
          httpOnly: true,
        },
      ]);

      const chatPath = `/threads/${DefaultFolderId.INCOGNITO}/${threadId}`;
      const image = page.locator(`img[src*="${stored.fileId}"]`).first();
      const showsWholeChat = async (): Promise<void> => {
        await page.getByText("Here is your picture").first().waitFor();
        await image.waitFor({ state: "attached" });
        await waitUntil(
          () =>
            image.evaluate(
              (element) =>
                element instanceof HTMLImageElement && element.naturalWidth > 0,
            ),
          30_000,
        );
      };
      const pass = page.waitForResponse((response) =>
        response.url().includes("/files/signed-urls"),
      );
      await gotoReady(chatPath, showsWholeChat);
      // The browser keeps the chat's pass with the chat.
      expect((await pass).status()).toBe(200);
      await Bun.sleep(500);

      await context.clearCookies({ name: LEAD_ID_COOKIE_NAME });
      await gotoReady(chatPath, showsWholeChat);
      const cookie = (await context.cookies()).find(
        ({ name }) => name === LEAD_ID_COOKIE_NAME,
      );
      expect(cookie?.value).toBeDefined();
      expect(cookie?.value).not.toBe(leadId);
      if (cookie) {
        cleanup(async () => {
          await db.delete(leads).where(eq(leads.id, cookie.value));
        });
      }
    },
  );
});

async function waitUntil(
  check: () => Promise<boolean>,
  timeoutMs: number,
): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (!(await check())) {
    expect(Date.now(), "the image did not load in time").toBeLessThan(deadline);
    await Bun.sleep(250);
  }
}
