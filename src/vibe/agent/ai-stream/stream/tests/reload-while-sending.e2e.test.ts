/**
 * The page is reloaded while the first message of a new chat is on its way,
 * and the message reaches the server after the new page has asked for it. No
 * model is called: its arrival is the rows the server would write.
 */

import { DefaultFolderId } from "next-vibe/core/execution-context";
import { IdempotentRequestRepository } from "next-vibe/core/route/idempotency/repository";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { E2EFixtures } from "next-vibe/tooling/testing/e2e/harness";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import type { Locator } from "playwright";
import { describe, expect } from "vitest";

import { STORAGE_KEYS } from "../../../chat/constants";
import { chatMessages, chatThreads } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { createE2ECreditUser } from "../../testing/e2e-credit-user";
import { messageClaim } from "../withdraw-message";

const STREAM_API = /\/api\/[^/]+\/vibe\/agent\/ai-stream\/stream$/;
const MESSAGE_API =
  /\/api\/[^/]+\/vibe\/agent\/chat\/threads\/[^/]+\/messages\/[^/?]+/;
const TEXT = "Which way did it go?";

/** Sends the first message of a chat, which stays on its way. */
async function sendFirst({
  page,
  context,
  loginAs,
  cleanup,
  gotoReady,
}: E2EFixtures): Promise<{
  input: Locator;
  threadId: string;
  /** Loads the page again, which has the text back. */
  reload: () => Promise<void>;
  arrive: () => Promise<void>;
}> {
  const { user, remove } = await createE2ECreditUser("reload-send", 100);
  cleanup(remove);
  await loginAs(user);
  await context.addInitScript((key: string) => {
    // oxlint-disable-next-line restricted/no-browser-globals -- init script runs inside the browser page, not app code
    localStorage.setItem(key, "true");
  }, STORAGE_KEYS.SELECTOR_ONBOARDING_SHOWN);
  // On its way for ever.
  await page.route(STREAM_API, () => undefined);
  const input = page.locator('[data-hydrated] textarea[name="prompt"]');
  const open = (): Promise<void> =>
    gotoReady(`/threads/${DefaultFolderId.PRIVATE}/new`, () =>
      input.waitFor({ timeout: 90_000 }),
    );
  await open();
  await input.fill(TEXT);
  const sent = page.waitForRequest(STREAM_API);
  await input.press("Enter");
  const body = (await sent).postData() ?? "";
  const idOf = (name: string): string =>
    new RegExp(`${name}"[^0-9a-f]+([0-9a-f-]{36})`).exec(body)?.[1] ?? "";
  const threadId = idOf("threadId");
  const messageId = idOf("userMessageId");
  return {
    input,
    reload: async () => {
      await open();
      await page.waitForFunction(
        // oxlint-disable-next-line restricted/no-browser-globals -- runs inside the browser page, not app code
        (text) => document.querySelector("textarea")?.value === text,
        TEXT,
        { timeout: 20_000 },
      );
    },
    threadId,
    arrive: async () => {
      // What the server notes before it stores the message.
      const claim = await IdempotentRequestRepository.claim({
        user,
        ...messageClaim({ threadId, messageId }),
        logger: createEndpointLogger(false, "en-GLOBAL"),
        runBoundMs: null,
        takeover: false,
      });
      expect(claim.kind).toBe("claimed");
      await db.insert(chatThreads).values({
        id: threadId,
        userId: user.id,
        title: "Reloaded chat",
        rootFolderId: DefaultFolderId.PRIVATE,
      });
      const row = { threadId, authorId: user.id };
      await db.insert(chatMessages).values([
        { ...row, id: messageId, role: ChatMessageRole.USER, content: TEXT },
        {
          ...row,
          parentId: messageId,
          role: ChatMessageRole.ASSISTANT,
          content: "To the left.",
          createdAt: new Date(Date.now() + 1_000),
        },
      ]);
    },
  };
}

describe("E2E: a reload while the first message is on its way", () => {
  const e2e = useE2E("chat/reload-while-sending");

  e2e.it(
    "opens the chat once the message has arrived",
    async (fixtures) => {
      const { page } = fixtures;
      const { input, threadId, reload, arrive } = await sendFirst(fixtures);
      await reload();

      await arrive();
      await page.getByText("To the left.").first().waitFor({ timeout: 30_000 });
      expect(page.url()).toContain(threadId);
      expect(await input.inputValue()).toBe("");
    },
    200_000,
  );

  e2e.it(
    "shows the chat once when the text is sent again",
    async (fixtures) => {
      const { page } = fixtures;
      const { input, reload, arrive } = await sendFirst(fixtures);
      const doubled: string[] = [];
      page.on("console", (line) => {
        if (line.text().includes("two children with the same key")) {
          doubled.push(line.text());
        }
      });
      // The side bar learns that the message arrived, the composer does not.
      await page.route(MESSAGE_API, (route) => route.abort());
      await arrive();
      await reload();
      await page
        .getByText("Reloaded chat")
        .first()
        .waitFor({ timeout: 30_000 });
      const again = page.waitForRequest(STREAM_API);
      await input.press("Enter");
      await again;
      await page.waitForTimeout(1_000);

      expect(doubled).toEqual([]);
    },
    200_000,
  );

  e2e.it(
    "keeps a changed text out of the chat whose first message arrived",
    async (fixtures) => {
      const { page } = fixtures;
      const { input, threadId, reload, arrive } = await sendFirst(fixtures);
      await reload();
      // The composer does not learn that the message arrived.
      await page.route(MESSAGE_API, (route) => route.abort());
      await arrive();
      await input.fill("Which way did they go?");
      const own = page.waitForRequest(STREAM_API);
      await input.press("Enter");
      const body = (await own).postData() ?? "";

      expect(body).toContain("Which way did they go?");
      expect(body).not.toContain(threadId);
    },
    200_000,
  );
});
