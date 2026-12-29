/**
 * A Stop pressed on a dead line reaches the server when the line is back. By
 * then another device can have a newer answer running in the same chat: that
 * one goes on. No model is called, the answers only exist as rows.
 */

import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import type { E2EFixtures } from "next-vibe/tooling/testing/e2e/harness";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import type { Route } from "playwright";
import { describe, expect } from "vitest";

import { STORAGE_KEYS } from "../../chat/constants";
import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../chat/enum";
import { createE2ECreditUser } from "../testing/e2e-credit-user";

const CANCEL_API = /\/api\/[^/]+\/vibe\/agent\/ai-stream\/cancel$/;
const STREAM_API = /\/api\/[^/]+\/vibe\/agent\/ai-stream\/stream$/;
const NEWER_RUN = crypto.randomUUID();

/** The page's line. While it is dead nothing passes and nobody is told. */
async function openLine({ page }: Pick<E2EFixtures, "page">): Promise<{
  die: () => void;
  /** Requests go on, except messages: those never arrive. */
  comeBack: () => Promise<void>;
}> {
  let dead = false;
  const held: Route[] = [];
  await page.route(/\/api\//, async (route) => {
    if (dead) {
      held.push(route);
      return;
    }
    await route.continue();
  });
  await page.routeWebSocket(/\/ws(\?|$)/, (ws) => {
    if (dead) {
      return;
    }
    const server = ws.connectToServer();
    ws.onMessage((message) => {
      if (!dead) {
        server.send(message);
      }
    });
    server.onMessage((message) => {
      if (!dead) {
        ws.send(message);
      }
    });
  });
  return {
    die: (): void => {
      dead = true;
    },
    comeBack: async (): Promise<void> => {
      dead = false;
      for (const route of held.splice(0)) {
        // A request the page gave up meanwhile has no route any more.
        await (
          STREAM_API.test(route.request().url())
            ? route.abort()
            : route.continue()
        ).catch(() => undefined);
      }
    },
  };
}

/** A chat of a new customer with one question, answered or being answered. */
async function chatOf(
  { cleanup, loginAs }: Pick<E2EFixtures, "cleanup" | "loginAs">,
  runId: string | null,
): Promise<{ threadId: string; ask: (content: string) => Promise<void> }> {
  const person = await createE2ECreditUser("late-stop", 100);
  cleanup(person.remove);
  await loginAs(person.user);
  const threadId = crypto.randomUUID();
  let parentId: string | null = null;
  const add = async (
    role: typeof ChatMessageRole.USER | typeof ChatMessageRole.ASSISTANT,
    content: string,
  ): Promise<void> => {
    const id = crypto.randomUUID();
    await db.insert(chatMessages).values({
      id,
      threadId,
      parentId,
      authorId: person.user.id,
      role,
      content,
    });
    parentId = id;
  };
  await db.insert(chatThreads).values({
    id: threadId,
    userId: person.user.id,
    title: "Late stop",
    rootFolderId: DefaultFolderId.PRIVATE,
    streamingState: runId
      ? ThreadStreamingState.STREAMING
      : ThreadStreamingState.IDLE,
    streamingRunId: runId,
  });
  const ask = async (content: string): Promise<void> => {
    await add(ChatMessageRole.USER, content);
    await add(ChatMessageRole.ASSISTANT, `Answer to: ${content}`);
  };
  await ask("First question");
  return { threadId, ask };
}

/** Another device asks something in the chat, and its answer is running. */
async function askElsewhere(chat: {
  threadId: string;
  ask: (content: string) => Promise<void>;
}): Promise<void> {
  await chat.ask("Newer question");
  await db
    .update(chatThreads)
    .set({
      streamingState: ThreadStreamingState.STREAMING,
      streamingRunId: NEWER_RUN,
    })
    .where(eq(chatThreads.id, chat.threadId));
}

async function runOf(
  threadId: string,
): Promise<{ state: string; runId: string | null } | undefined> {
  const [thread] = await db
    .select({
      state: chatThreads.streamingState,
      runId: chatThreads.streamingRunId,
    })
    .from(chatThreads)
    .where(eq(chatThreads.id, threadId));
  return thread;
}

async function showChat(
  { page, context, gotoReady }: E2EFixtures,
  threadId: string,
): Promise<void> {
  await context.addInitScript((key: string) => {
    // oxlint-disable-next-line restricted/no-browser-globals -- init script runs inside the browser page, not app code
    localStorage.setItem(key, "true");
  }, STORAGE_KEYS.SELECTOR_ONBOARDING_SHOWN);
  await gotoReady(`/threads/${DefaultFolderId.PRIVATE}/${threadId}`, () =>
    page
      .getByText("Answer to: First question")
      .first()
      .waitFor({ timeout: 60_000 }),
  );
  await page
    .locator('[data-hydrated] textarea[name="prompt"]')
    .waitFor({ timeout: 90_000 });
}

describe("E2E: a Stop that arrives late", () => {
  const e2e = useE2E("chat/late-stop");

  e2e.it(
    "ends only the answer the page saw",
    async (fixtures) => {
      const { page } = fixtures;
      const seenRun = crypto.randomUUID();
      const line = await openLine(fixtures);
      const chat = await chatOf(fixtures, seenRun);
      await showChat(fixtures, chat.threadId);
      const stop = page.locator("button:has(svg.lucide-square)").last();
      await stop.waitFor({ timeout: 30_000 });

      line.die();
      const cancel = page.waitForRequest(CANCEL_API);
      await stop.click();
      expect((await cancel).postDataJSON()).toMatchObject({ runId: seenRun });
      await askElsewhere(chat);
      const answered = page.waitForResponse(CANCEL_API);
      await line.comeBack();
      const { data } = await (await answered).json();

      expect(data.cancelled).toBe(false);
      expect(await runOf(chat.threadId)).toEqual({
        state: ThreadStreamingState.STREAMING,
        runId: NEWER_RUN,
      });
    },
    200_000,
  );

  // At first the message may be on its way: the Stop names it. Once the page
  // says that it did not arrive, the Stop takes it back.
  for (const isGivenUp of [false, true]) {
    e2e.it(
      `spares a newer answer when the own message never arrived, ${isGivenUp ? "after" : "before"} the page says so`,
      async (fixtures) => {
        const { page } = fixtures;
        const line = await openLine(fixtures);
        const chat = await chatOf(fixtures, null);
        await showChat(fixtures, chat.threadId);
        const composer = page.locator(
          '[data-hydrated] textarea[name="prompt"]',
        );

        await composer.fill("This one never arrives");
        // Usable once the page knows its models.
        await page
          .locator("button:enabled:has(svg.lucide-send)")
          .waitFor({ timeout: 60_000 });

        line.die();
        const sent = page.waitForRequest(STREAM_API, { timeout: 60_000 });
        await composer.press("Enter");
        await sent;
        if (isGivenUp) {
          await page
            .getByText("has not arrived yet")
            .first()
            .waitFor({ timeout: 60_000 });
        }
        const cancel = page.waitForRequest(CANCEL_API);
        await page.locator("button:has(svg.lucide-square)").last().click();
        const names = (await cancel).postDataJSON();
        expect(names.messageId).toEqual(expect.any(String));
        expect(names.withdraw).toBe(isGivenUp ? true : undefined);
        await askElsewhere(chat);
        const answered = page.waitForResponse(CANCEL_API);
        await line.comeBack();
        expect((await answered).ok()).toBe(true);

        // The page may follow up with a Stop of its own message.
        await page.waitForTimeout(5_000);
        expect(await runOf(chat.threadId)).toEqual({
          state: ThreadStreamingState.STREAMING,
          runId: NEWER_RUN,
        });
      },
      200_000,
    );
  }
});
