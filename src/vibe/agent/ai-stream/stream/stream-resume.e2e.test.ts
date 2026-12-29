/**
 * E2E: an Android phone puts the chat in the background mid-answer.
 *
 * Android Chrome (tab or installed PWA) freezes a hidden page and the OS can
 * kill its WebSocket without the page ever seeing a close. The answer
 * finishes on the server meanwhile. Back in front, the chat must show the
 * finished answer on its own: no manual reload (prod report 2026-12-06).
 *
 * Emulated over CDP on a mobile profile: Page.setWebLifecycleState
 * frozen/active, document hidden/visible, and a WebSocket that goes silent in
 * both directions without a close (routeWebSocket black hole).
 *
 * Replays the recording of stream.e2e.test.ts (same suite, same prompt and
 * model, same fixture folder): no paid call. The offline variant lives in
 * stream-resume-offline.e2e.test.ts (one Chromium per spec file).
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import type { Page } from "playwright";
import { describe, expect } from "vitest";

import { ChatMessageRole, ThreadStreamingState } from "../../chat/enum";
import { suppressOnboarding } from "../../chat/testing/e2e-seed";
import { buildSseMessageRow } from "../repository/messages/db-writer/sse-row";
import { until } from "../testing/e2e-chat";
import { createE2ECreditUser } from "../testing/e2e-credit-user";
import { startLiveRun } from "../testing/e2e-live-run";
import {
  backgroundMidAnswerAndReturn,
  setVisibility,
} from "../testing/e2e-resume";
import { scopedTranslation } from "./i18n";

const { t } = scopedTranslation.scopedT(defaultLocale);

async function observePark(page: Page, threadId: string): Promise<{
  subscribed: () => boolean;
  parked: () => boolean;
}> {
  let subscribed = false;
  let parked = false;
  page.on("websocket", (socket) => {
    socket.on("framereceived", ({ payload }) => {
      if (
        typeof payload === "string" &&
        payload.includes('"type":"subscribed"') &&
        payload.includes("-messages-GET-") &&
        payload.includes(threadId)
      ) {
        subscribed = true;
      }
    });
  });
  await page.routeWebSocket(/\/ws(\?|$)/, (socket) => {
    const server = socket.connectToServer();
    socket.onClose((code, reason) => {
      server.close({ code, reason });
      parked ||= reason === "background-park";
    });
  });
  return { subscribed: () => subscribed, parked: () => parked };
}

describe("E2E: chat stream resume (socket killed silently)", () => {
  const e2e = useE2E("vibe/agent/ai-stream/stream");
  e2e.it(
    "sends a message from the composer, frozen mid-answer with a silently dead socket, shows the answer on return",
    (fixtures) => backgroundMidAnswerAndReturn(fixtures, "silent-socket"),
  );
});

describe("E2E: chat resumes after an intentional background park", () => {
  const e2e = useE2E("chat/background-park");

  e2e.it("reads the finished incognito mailbox on return", async ({ page, context, gotoReady }) => {
    await suppressOnboarding(context);
    const threadId = crypto.randomUUID();
    const promptId = crypto.randomUUID();
    const answerId = crypto.randomUUID();
    const deliveryId = crypto.randomUUID();
    const prompt = "Where will the browser keep my answer?";
    const answer = "Your complete incognito answer is here.";
    const socket = await observePark(page, threadId);
    let finished = false;
    let acknowledged = false;
    const question = buildSseMessageRow({
      id: promptId,
      threadId,
      role: ChatMessageRole.USER,
      content: prompt,
    });
    const completion = buildSseMessageRow({
      id: answerId,
      threadId,
      role: ChatMessageRole.ASSISTANT,
      parentId: promptId,
      sequenceId: answerId,
      isAI: true,
      content: answer,
    });
    // The test controls when the independent server process's mailbox settles.
    await page.route(/\/agent\/ai-stream\/resume(\?|$)/, async (route) => {
      if (route.request().method() === "POST") {
        acknowledged = true;
        await route.fulfill({ json: { success: true, data: { acknowledged } } });
        return;
      }
      await route.fulfill({
        json: {
          success: true,
          data: {
            deliveryId,
            streamingState: finished
              ? ThreadStreamingState.IDLE
              : ThreadStreamingState.STREAMING,
            messages: finished ? [question, completion] : [question],
          },
        },
      });
    });
    await gotoReady(`/threads/incognito/${threadId}`, () =>
      page.getByText(prompt, { exact: true }).first().waitFor(),
    );
    await until("incognito messages subscribed", async () => socket.subscribed());
    await setVisibility(page, true);
    await until("browser parks the incognito socket", async () => socket.parked());
    finished = true;
    const reply = page.getByText(answer, { exact: true });
    expect(await reply.count()).toBe(0);
    await setVisibility(page, false);
    await reply.waitFor({ state: "visible", timeout: 4_000 });
    expect(await reply.count()).toBe(1);
    await until("completed delivery acknowledged", async () => acknowledged);
  }, 60_000);

  for (const surface of ["private chat", "embedded chat"]) {
    e2e.it(`shows an answer completed while ${surface} was hidden`, async (fixture) => {
      const { page, gotoReady } = fixture;
      await suppressOnboarding(fixture.context);
      const account = await createE2ECreditUser("chat-park", 10);
      fixture.cleanup(account.remove);
      const prompt = "What should I see when I return?";
      const answer = "Your complete answer is here.";
      const run = await startLiveRun(account.user, prompt, {
        pairs: 0,
        charsPerAnswer: 0,
      });
      await fixture.loginAs(account.user);

      const socket = await observePark(page, run.threadId);
      if (surface === "embedded chat") {
        await page.setViewportSize({ width: 800, height: 900 });
        await gotoReady("/frame/ai-stream", () =>
          page.locator('[data-hydrated] textarea[name="prompt"]').waitFor(),
        );
        const thread = page.getByRole("link", { name: "Live run", exact: true });
        await page.getByRole("button", { name: "Toggle sidebar" }).first().click();
        await thread.click();
      } else {
        await gotoReady(`/threads/private/${run.threadId}`, () =>
          page.getByText(prompt, { exact: true }).first().waitFor(),
        );
      }
      await page.getByText(prompt, { exact: true }).first().waitFor();
      if (surface === "embedded chat") {
        expect(new URL(page.url()).pathname).toContain("/frame/ai-stream");
      }
      await until("messages subscribed", async () => socket.subscribed());
      const reply = page.getByText(answer, { exact: true });

      await setVisibility(page, true);
      await until("browser parks the socket", async () => socket.parked());
      const messageId = await run.startStep(run.userMessageId, answer);
      await run.finishStep(messageId);
      await run.finish();
      expect(await reply.count()).toBe(0);

      await setVisibility(page, false);
      await reply.waitFor({ state: "visible", timeout: 4_000 });
      expect(await reply.count()).toBe(1);
      await page
        .getByRole("button", { name: t("actions.stopGeneration"), exact: true })
        .waitFor({ state: "detached", timeout: 4_000 });
    }, 60_000);
  }
});
