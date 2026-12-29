/**
 * A message that never got through says so once, on its card in the chat. Only
 * a person who went to another chat meanwhile is told by a toast (not tested).
 */

import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import type { E2EFixtures } from "next-vibe/tooling/testing/e2e/harness";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import { STORAGE_KEYS } from "../../../chat/constants";
import { chatMessages, chatThreads } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { createE2ECreditUser } from "../../testing/e2e-credit-user";

const STREAM_API = /\/api\/[^/]+\/vibe\/agent\/ai-stream\/stream$/;
const NOT_DELIVERED = "Your message was not delivered";
const GIVES_UP_WITHIN_MS = 170_000;

/** A chat with one answer whose next message cannot reach the server. */
async function sendIntoTheVoid({
  page,
  context,
  loginAs,
  cleanup,
  gotoReady,
}: E2EFixtures): Promise<void> {
  const { user, remove } = await createE2ECreditUser("lost-send", 100);
  cleanup(remove);
  await loginAs(user);
  const threadId = crypto.randomUUID();
  const questionId = crypto.randomUUID();
  await db.insert(chatThreads).values({
    id: threadId,
    userId: user.id,
    title: "Lost send",
    rootFolderId: DefaultFolderId.PRIVATE,
  });
  await db.insert(chatMessages).values([
    {
      id: questionId,
      threadId,
      authorId: user.id,
      role: ChatMessageRole.USER,
      content: "First question",
    },
    {
      threadId,
      parentId: questionId,
      authorId: user.id,
      role: ChatMessageRole.ASSISTANT,
      content: "First answer",
      createdAt: new Date(Date.now() + 1_000),
    },
  ]);
  await context.addInitScript((key: string) => {
    // oxlint-disable-next-line restricted/no-browser-globals -- init script runs inside the browser page, not app code
    localStorage.setItem(key, "true");
  }, STORAGE_KEYS.SELECTOR_ONBOARDING_SHOWN);
  await page.route(STREAM_API, (route) => route.abort());
  await gotoReady(`/threads/${DefaultFolderId.PRIVATE}/${threadId}`, () =>
    page.getByText("First answer").first().waitFor({ timeout: 60_000 }),
  );
  const input = page.locator('[data-hydrated] textarea[name="prompt"]');
  await input.waitFor({ timeout: 90_000 });
  await input.fill("Lost question");
  const tried = page.waitForRequest(STREAM_API);
  await input.press("Enter");
  await tried;
}

describe("E2E: a message that never got through", () => {
  const e2e = useE2E("chat/lost-send");

  e2e.it(
    "says so on its card only, with Retry",
    async (fixtures) => {
      const { page } = fixtures;
      await sendIntoTheVoid(fixtures);
      const notice = page.getByText(NOT_DELIVERED);
      await notice.first().waitFor({ timeout: GIVES_UP_WITHIN_MS });
      await page.waitForTimeout(1_000);
      await page.screenshot({ path: ".tmp/e2e/lost-send.png" });
      expect(await notice.count()).toBe(1);
      expect(await page.getByText("Stream Error").count()).toBe(0);
      expect(
        await page.getByRole("button", { name: "Retry" }).count(),
      ).toBeGreaterThan(0);
    },
    270_000,
  );
});
