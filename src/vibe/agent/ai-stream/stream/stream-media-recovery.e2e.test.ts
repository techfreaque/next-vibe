/**
 * E2E: a video that finishes while the page cannot hear about it still shows
 * up, without a reload (support report T-167: two finished, stored videos kept
 * showing "pending").
 *
 * - the visitor's network blocks WebSocket upgrades and holds streaming
 *   responses, and the job finishes before the page is live
 * - the connection drops while the job finishes
 * - the same blocked network in an incognito chat, whose messages exist only
 *   in the browser and the server's delivery mailbox
 *
 * No model call: the job is driven from the test process (rows in the dev DB,
 * events through the real emitter).
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { E2EFixtures } from "next-vibe/tooling/testing/e2e/harness";
import { endpointMethod } from "next-vibe/tooling/testing/e2e/endpoint-form";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import type { Page, WebSocketRoute } from "playwright";
import { describe, expect } from "vitest";

import { type ChatMessage, chatMessages, type ToolCall } from "../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../chat/enum";
import {
  createE2EUser,
  deleteE2EUser,
  seedMessage,
  seedThread,
  signInAs,
  suppressOnboarding,
} from "../../chat/testing/e2e-seed";
import { createMessagesEmitter } from "../../chat/threads/[threadId]/messages/emitter";
import { VIDEO_GEN_ALIAS } from "../../media/video-generation/constants";
import { until } from "../testing/e2e-chat";

const logger = createEndpointLogger(false, defaultLocale);
const PROMPT = "Make a short clip of a paper boat on a pond.";
const VIDEO_URL = "/e2e-recovered-clip.mp4";
const EDGE_TIMING = 'vibe-edge;desc="s1"';
const TEST_TIMEOUT_MS = 240_000;
/** Well below the ~35 s the old transport order needed, plus dev-server slack. */
const RECOVERY_MS = 25_000;

function videoCall(done: boolean): ToolCall {
  return {
    toolCallId: "e2e-video-call",
    toolName: VIDEO_GEN_ALIAS,
    args: { prompt: PROMPT },
    status: done ? "completed" : "pending",
    ...(done && { result: { videoUrl: VIDEO_URL } }),
  };
}

interface VideoJob {
  threadId: string;
  /** Store the result, then send the one-shot event, like the db writer. */
  complete: () => Promise<void>;
}

async function startVideoJob(
  account: Parameters<typeof seedThread>[0],
): Promise<VideoJob> {
  const rootFolderId = DefaultFolderId.PRIVATE;
  const threadId = await seedThread(account, {
    rootFolderId,
    title: "Paper boat",
  });
  const promptId = await seedMessage(account, threadId, PROMPT);
  const messageId = crypto.randomUUID();
  await db.insert(chatMessages).values({
    id: messageId,
    threadId,
    parentId: promptId,
    role: ChatMessageRole.TOOL,
    isAI: true,
    content: null,
    metadata: { toolCall: videoCall(false) },
  });
  const user: JwtPrivatePayloadType = account.user;
  const emit = createMessagesEmitter(logger, user, { threadId, rootFolderId });
  return {
    threadId,
    complete: async (): Promise<void> => {
      const toolCall = videoCall(true);
      await db
        .update(chatMessages)
        .set({ metadata: { toolCall }, updatedAt: new Date() })
        .where(eq(chatMessages.id, messageId));
      emit("tool-result", {
        urlPathParams: { threadId },
        responseData: { messages: [{ id: messageId, metadata: { toolCall } }] },
      });
    },
  };
}

/**
 * A network that never answers a WebSocket upgrade and holds a streaming
 * response back. Short complete responses (the long poll) get through.
 */
async function blockLiveTransports(
  page: Page,
): Promise<{ polls: () => number }> {
  await page.addInitScript(() => {
    const Native = globalThis.WebSocket;
    class HungUpgrade extends EventTarget {
      readyState = 0;
      constructor(readonly url: string) {
        super();
        performance.mark("e2e-live-connect");
      }
      send(): void {}
      close(code = 1000, reason = ""): void {
        this.readyState = 3;
        queueMicrotask(() =>
          this.dispatchEvent(new CloseEvent("close", { code, reason })),
        );
      }
    }
    // The dev server's own HMR socket stays native.
    globalThis.WebSocket = new Proxy(Native, {
      construct: (target, [url, protocols]: [string, string | undefined]) =>
        new URL(url, location.href).pathname === "/ws"
          ? new HungUpgrade(url)
          : new target(url, protocols),
    });
  });
  // Production answers through the edge, which names its node here.
  await page.route(/^https?:\/\/[^/]+\/api\//, async (route) => {
    const response = await route.fetch().catch(() => null);
    if (!response) {
      await route.abort().catch(() => undefined);
      return;
    }
    await route
      .fulfill({
        response,
        headers: { ...response.headers(), "server-timing": EDGE_TIMING },
      })
      .catch(() => undefined);
  });
  let polls = 0;
  await page.route(/\/ws\/events\?/, async (route) => {
    const request = route.request();
    if (endpointMethod(request) === "GET" && !request.url().includes("lp=1")) {
      return; // held: no byte ever reaches the page
    }
    polls++;
    await route.continue();
  });
  return { polls: () => polls };
}

/** Cuts the app's own traffic; the dev server's modules keep loading. */
async function cuttableLink(page: Page): Promise<{
  opened: () => number;
  cut: () => Promise<void>;
  restore: () => void;
}> {
  let down = false;
  let opened = 0;
  const live = new Set<WebSocketRoute>();
  await page.routeWebSocket(/\/ws(\?|$)/, async (socket) => {
    if (down) {
      await socket.close({ code: 1011 });
      return;
    }
    opened++;
    live.add(socket);
    socket.connectToServer();
  });
  await page.route(/^https?:\/\/[^/]+\/(api|ws)\//, (route) =>
    down ? route.abort("internetdisconnected") : route.fallback(),
  );
  return {
    opened: () => opened,
    cut: async (): Promise<void> => {
      down = true;
      for (const socket of live) {
        await socket.close({ code: 1011 }).catch(() => undefined);
      }
      live.clear();
    },
    restore: (): void => {
      down = false;
    },
  };
}

/** The app is running and has started its first live connection. */
function liveConnectStarted(page: Page): Promise<boolean> {
  return page.evaluate(
    () => performance.getEntriesByName("e2e-live-connect").length > 0,
  );
}

async function openThread(
  { page, gotoReady }: Pick<E2EFixtures, "page" | "gotoReady">,
  path: string,
): Promise<void> {
  await gotoReady(path, () =>
    page
      .getByText(PROMPT)
      .filter({ visible: true })
      .first()
      .waitFor({ timeout: 60_000 }),
  );
}

/**
 * The tool card says the video is done, or already plays it (it opens itself
 * once its definition has loaded). Steps fold under one line: open that first.
 */
async function videoShown(page: Page): Promise<boolean> {
  await page
    .locator('[data-testid="steps-summary"][aria-expanded="false"]')
    .first()
    .click({ timeout: 1_000 })
    .catch(() => undefined);
  const player = page.locator(
    `video[src*="${VIDEO_URL}"], video:has(source[src*="${VIDEO_URL}"])`,
  );
  const completed = page.getByText("Complete", { exact: true });
  return (await player.or(completed).count()) > 0;
}

describe("E2E: finished media reaches a page that missed the event", () => {
  const e2e = useE2E("agent/ai-stream/media-recovery");

  e2e.it(
    "shows a video that finished before a blocked network got its live updates",
    async (fixtures) => {
      const { page, context, baseUrl, loginAs, uniqueEmail, cleanup } =
        fixtures;
      const account = await createE2EUser(uniqueEmail("media-blocked"));
      cleanup(() => deleteE2EUser(account));
      const job = await startVideoJob(account);
      await signInAs({ context, baseUrl, loginAs }, account);
      await suppressOnboarding(context);
      const transport = await blockLiveTransports(page);

      await openThread(fixtures, `/threads/private/${job.threadId}`);
      // The page has read the pending state and no transport is live yet.
      await until(
        "the first live connection starts",
        () => liveConnectStarted(page),
        90_000,
      );
      expect(transport.polls()).toBe(0);
      await job.complete();

      await until(
        "the finished video replaces the pending one",
        () => videoShown(page),
        RECOVERY_MS,
      );
      expect(transport.polls()).toBeGreaterThan(0);
    },
    TEST_TIMEOUT_MS,
  );

  e2e.it(
    "shows a video that finished while the connection was down",
    async (fixtures) => {
      const { page, context, baseUrl, loginAs, uniqueEmail, cleanup } =
        fixtures;
      const account = await createE2EUser(uniqueEmail("media-dropped"));
      cleanup(() => deleteE2EUser(account));
      const job = await startVideoJob(account);
      await signInAs({ context, baseUrl, loginAs }, account);
      await suppressOnboarding(context);
      const link = await cuttableLink(page);

      await openThread(fixtures, `/threads/private/${job.threadId}`);
      await until("the page is live", async () => link.opened() > 0);
      await page.waitForTimeout(3_000);
      const loadedAt = await page.evaluate(() => performance.timeOrigin);
      await link.cut();
      await job.complete();
      await page.waitForTimeout(8_000);
      expect(await videoShown(page)).toBe(false);
      link.restore();

      await until(
        "the finished video shows after the reconnect",
        () => videoShown(page),
        RECOVERY_MS,
      );
      // Not because the dev server reloaded the page meanwhile.
      expect(await page.evaluate(() => performance.timeOrigin)).toBe(loadedAt);
    },
    TEST_TIMEOUT_MS,
  );

  e2e.it(
    "shows an incognito video that finished before a blocked network went live",
    async (fixtures) => {
      const { page, context } = fixtures;
      await suppressOnboarding(context);
      const transport = await blockLiveTransports(page);
      const threadId = crypto.randomUUID();
      const promptId = crypto.randomUUID();
      const now = new Date();
      const row = (
        id: string,
        role: ChatMessage["role"],
        patch: Partial<ChatMessage>,
      ): ChatMessage => ({
        id,
        threadId,
        role,
        content: null,
        parentId: null,
        sequenceId: null,
        authorId: null,
        authorName: null,
        isAI: role !== ChatMessageRole.USER,
        model: null,
        skill: null,
        errorType: null,
        errorMessage: null,
        errorCode: null,
        metadata: {},
        upvotes: 0,
        downvotes: 0,
        createdAt: now,
        updatedAt: now,
        ...patch,
      });
      const deliveryId = crypto.randomUUID();
      const videoId = crypto.randomUUID();
      let done = false;
      let doneReads = 0;
      // The mailbox lives in the server process. Answer for it, so the test
      // decides when the job ends.
      await page.route(/\/agent\/ai-stream\/resume(\?|$)/, async (route) => {
        if (endpointMethod(route.request()) === "GET" && done) {
          doneReads++;
        }
        await route.fulfill({
          json: {
            success: true,
            data:
              endpointMethod(route.request()) === "GET"
                ? {
                    deliveryId,
                    streamingState: done
                      ? ThreadStreamingState.IDLE
                      : ThreadStreamingState.STREAMING,
                    messages: [
                      row(promptId, ChatMessageRole.USER, { content: PROMPT }),
                      row(videoId, ChatMessageRole.TOOL, {
                        parentId: promptId,
                        metadata: { toolCall: videoCall(done) },
                      }),
                    ],
                  }
                : { acknowledged: true },
          },
        });
      });

      await openThread(fixtures, `/threads/incognito/${threadId}`);
      await until(
        "the first live connection starts",
        () => liveConnectStarted(page),
        90_000,
      );
      expect(transport.polls()).toBe(0);
      done = true;

      await until(
        "the finished incognito video replaces the pending one",
        () => videoShown(page),
        RECOVERY_MS,
      );
      expect(doneReads).toBeGreaterThan(0);

      // Kept in the browser: a reload shows it without the mailbox.
      await page.unroute(/\/agent\/ai-stream\/resume(\?|$)/);
      await page.reload();
      await until(
        "the video survives a reload",
        () => videoShown(page),
        60_000,
      );
    },
    TEST_TIMEOUT_MS,
  );
});
