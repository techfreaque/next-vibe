/**
 * E2E: the chat list shows created and renamed threads without a reload, in
 * every open tab and on the account's other devices (T-212).
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { eq, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  type E2EFixtures,
  useE2E,
} from "next-vibe/tooling/testing/e2e/harness";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import type { BrowserContext, Page } from "playwright";
import { describe, expect } from "vitest";

import { ChatModelId } from "../../ai-stream/models";
import { chatMessages } from "../db";
import { ChatMessageRole, ThreadStreamingState } from "../enum";
import {
  chatReady,
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedMessage,
  seedThread,
  signInAs,
  suppressOnboarding,
} from "../testing/e2e-seed";
import threadEndpoints from "./[threadId]/definition";
import { createMessagesEmitter } from "./[threadId]/messages/emitter";
import threadsEndpoints from "./definition";

const SEEDED_THREADS = 45;
const rootFolderId = DefaultFolderId.PRIVATE;

function visibleText(page: Page, text: string): Promise<void> {
  return page
    .getByText(text, { exact: true })
    .locator("visible=true")
    .first()
    .waitFor({ state: "visible", timeout: 8_000 });
}

async function createThread(
  customer: E2EAccount,
  title: string,
): Promise<string> {
  const created = await sendTestRequest({
    endpoint: threadsEndpoints.POST,
    data: { rootFolderId, model: ChatModelId.GLM_5_3_FLASH_UNCENSORED, title },
    user: customer.user,
    toolExecutionContext: undefined,
  });
  expect(created.success).toBe(true);
  return created.success ? created.data.threadId : "";
}

async function renameThread(
  customer: E2EAccount,
  threadId: string,
  title: string,
): Promise<void> {
  const updated = await sendTestRequest({
    endpoint: threadEndpoints.PATCH,
    data: { rootFolderId, title },
    urlPathParams: { threadId },
    user: customer.user,
    toolExecutionContext: undefined,
  });
  expect(updated.success).toBe(true);
}

/**
 * Sign another browser in. `loginAs` only ever writes to the harness's own
 * context, so its fresh session is handed over from there.
 */
async function signInDevice(
  fixtures: Pick<E2EFixtures, "loginAs" | "context" | "baseUrl">,
  device: BrowserContext,
  customer: E2EAccount,
): Promise<void> {
  await signInAs(fixtures, customer);
  await device.addCookies(await fixtures.context.cookies());
  await suppressOnboarding(device);
}

/** A slow line: the rendered page is there, its scripts are not. */
async function holdScripts(page: Page): Promise<() => void> {
  const released = Promise.withResolvers<void>();
  await page.route("**/*", async (route) => {
    if (route.request().resourceType() === "script") {
      await released.promise;
    }
    await route.continue();
  });
  return released.resolve;
}

describe("E2E: live thread list", () => {
  const e2e = useE2E("agent/chat/threads-live");

  e2e.it(
    "shows a created and renamed thread in every tab and on a second device",
    async ({
      page,
      context,
      gotoReady,
      baseUrl,
      loginAs,
      uniqueEmail,
      cleanup,
    }) => {
      const customer = await createE2EUser(uniqueEmail("threads-live"));
      cleanup(() => deleteE2EUser(customer));
      const stamp = Date.now();
      let openThreadId = "";
      for (let i = 0; i < SEEDED_THREADS; i++) {
        openThreadId = await seedThread(customer, {
          rootFolderId,
          title: `Seeded ${stamp} ${i}`,
        });
      }
      const newest = `Seeded ${stamp} ${SEEDED_THREADS - 1}`;
      await signInAs({ context, baseUrl, loginAs }, customer);
      await suppressOnboarding(context);

      // Tab 1: an existing thread. Tab 2: the new-chat page.
      await gotoReady(
        `/threads/${rootFolderId}/${openThreadId}`,
        chatReady(page),
      );
      await visibleText(page, newest);
      const second = await context.newPage();
      await second.goto(`${baseUrl}/en-US/threads/${rootFolderId}`);
      await chatReady(second)();
      await visibleText(second, newest);

      // Another device: its own browser context with its own session.
      const browser = context.browser();
      expect(browser).not.toBeNull();
      if (!browser) {
        return;
      }
      const deviceContext = await browser.newContext({
        viewport: { width: 1280, height: 900 },
      });
      cleanup(() => deviceContext.close());
      await signInDevice(
        { context, baseUrl, loginAs },
        deviceContext,
        customer,
      );
      const device = await deviceContext.newPage();
      await device.goto(`${baseUrl}/en-US/threads/${rootFolderId}`);
      await chatReady(device)();
      await visibleText(device, newest);

      const title = `Created ${stamp}`;
      const threadId = await createThread(customer, title);
      const renamed = `${title} renamed`;
      for (const view of [page, second, device]) {
        await visibleText(view, title);
      }
      await renameThread(customer, threadId, renamed);
      for (const view of [page, second, device]) {
        await visibleText(view, renamed);
      }
    },
  );

  e2e.it(
    "shows a thread created between the page's data read and its first live connection",
    async ({ page, context, baseUrl, loginAs, uniqueEmail, cleanup }) => {
      const customer = await createE2EUser(uniqueEmail("threads-live-gap"));
      cleanup(() => deleteE2EUser(customer));
      const stamp = Date.now();
      const seeded = `Seeded ${stamp}`;
      await seedThread(customer, { rootFolderId, title: seeded });
      await signInAs({ context, baseUrl, loginAs }, customer);
      await suppressOnboarding(context);

      const releaseScripts = await holdScripts(page);
      const listReads: string[] = [];
      page.on("request", (request) => {
        if (/\/api\/.*\/folder-contents\//.test(request.url())) {
          listReads.push(request.url());
        }
      });
      const url = `${baseUrl}/en-US/threads/${rootFolderId}`;
      await page.goto(url, { waitUntil: "commit" });
      await visibleText(page, seeded);
      const title = `Created ${stamp}`;
      await createThread(customer, title);
      releaseScripts();
      await chatReady(page)();
      await visibleText(page, title);
      expect(await page.getByText(title, { exact: true }).count()).toBe(1);
      expect(listReads).toHaveLength(1);

      // Nothing happens in the gap: the rendered list is used as it is.
      await page.waitForTimeout(2_000);
      listReads.length = 0;
      await page.goto(url);
      await chatReady(page)();
      await visibleText(page, title);
      await page.waitForTimeout(3_000);
      expect(listReads).toEqual([]);
    },
  );

  e2e.it(
    "shows an answer once that began between the page's data read and its first live connection",
    async ({ page, context, baseUrl, loginAs, uniqueEmail, cleanup }) => {
      const customer = await createE2EUser(uniqueEmail("threads-live-answer"));
      cleanup(() => deleteE2EUser(customer));
      const question = `Question ${Date.now()}`;
      const threadId = await seedThread(customer, {
        rootFolderId,
        title: question,
        streamingState: ThreadStreamingState.STREAMING,
      });
      const questionId = await seedMessage(customer, threadId, question);
      await signInAs({ context, baseUrl, loginAs }, customer);
      await suppressOnboarding(context);

      const releaseScripts = await holdScripts(page);
      await page.goto(`${baseUrl}/en-US/threads/${rootFolderId}/${threadId}`, {
        waitUntil: "commit",
      });
      await visibleText(page, question);

      // The answer starts: stored and announced, as the stream does it.
      const emit = createMessagesEmitter(
        createEndpointLogger(false, defaultLocale),
        customer.user,
        { threadId, rootFolderId },
        { fanOut: false },
      );
      const answerId = await seedMessage(customer, threadId, "Alpha", {
        parentId: questionId,
        role: ChatMessageRole.ASSISTANT,
      });
      const addText = async (id: string, content: string): Promise<void> => {
        await db
          .update(chatMessages)
          .set({ content: sql`${chatMessages.content} || ${content}` })
          .where(eq(chatMessages.id, id));
        emit("content-delta", {
          responseData: { messages: [{ id, content }] },
          payload: {},
        });
      };
      await addText(answerId, " Bravo");
      releaseScripts();
      await page
        .locator("[data-hydrated]")
        .first()
        .waitFor({ state: "attached" });
      for (const word of [" Charlie", " Delta", " Echo", " Foxtrot"]) {
        await addText(answerId, word);
        await page.waitForTimeout(400);
      }
      await visibleText(page, "Alpha Bravo Charlie Delta Echo Foxtrot");
    },
  );

  e2e.it(
    "shows a thread created after the page loaded when a phone opens the sidebar",
    async ({ context, baseUrl, loginAs, uniqueEmail, cleanup }) => {
      const customer = await createE2EUser(uniqueEmail("threads-live-phone"));
      cleanup(() => deleteE2EUser(customer));
      const stamp = Date.now();
      await seedThread(customer, { rootFolderId, title: `Seeded ${stamp}` });
      const browser = context.browser();
      expect(browser).not.toBeNull();
      if (!browser) {
        return;
      }
      const phoneContext = await browser.newContext({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      });
      cleanup(() => phoneContext.close());
      await signInDevice({ context, baseUrl, loginAs }, phoneContext, customer);
      const phone = await phoneContext.newPage();
      await phone.goto(`${baseUrl}/en-US/threads/${rootFolderId}`);
      // Not chatReady: a phone starts with the sidebar, and its folders, closed.
      await phone
        .locator("[data-hydrated]")
        .first()
        .waitFor({ state: "attached" });
      const toggle = phone.locator('[data-tour="sidebar-toggle"]').first();
      await toggle.waitFor({ state: "visible" });

      // The list was read at page load.
      const title = `Created ${stamp}`;
      await createThread(customer, title);
      await toggle.click();
      await visibleText(phone, `Seeded ${stamp}`);
      await visibleText(phone, title);
    },
  );
});
