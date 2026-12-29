import { DefaultFolderId } from "next-vibe/core/execution-context";
import { createEndpointLogger } from "next-vibe/logger/server";
import { buildWsChannel } from "next-vibe/realtime/core/channel";
import {
  E2E_LOCALE,
  E2E_TEST_TIMEOUT_MS,
  resolveE2EBaseUrl,
} from "next-vibe/tooling/testing/e2e/config";
import { launchTestBrowser } from "next-vibe/tooling/testing/e2e/harness";
import { newTestBrowserPage } from "next-vibe/tooling/testing/playwright-test-guard.mjs";
import { protectTestBrowserContext } from "next-vibe/tooling/testing/production-guard.mjs";
import { devices, type Locator, webkit } from "playwright";
import { expect, it } from "vitest";
import { z } from "zod";

import { STORAGE_KEYS } from "../../../../constants";
import { ChatMessageRole, ThreadStatus, ThreadStreamingState } from "../../../../enum";
import messagesDefinition from "../definition";
import { DOM_IDS } from "./layout";

const phone = { width: 390, height: 844 };
const withKeyboard = { width: phone.width, height: 505 };
const finalParagraph = "End of the synthetic answer.";

function readScroll(scroller: Locator): Promise<{
  top: number;
  distance: number;
  height: number;
}> {
  return scroller.evaluate(async (element) => {
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    });
    return {
      top: element.scrollTop,
      distance: element.scrollHeight - element.clientHeight - element.scrollTop,
      height: element.clientHeight,
    };
  });
}

for (const engine of ["Chromium", "WebKit"]) {
  const run = engine === "Chromium" || process.env["E2E_WEBKIT"] === "1";
  (run ? it : it.skip)(
    `chat follows viewport changes and replies only at the bottom in ${engine}`,
    async () => {
      const baseURL = resolveE2EBaseUrl();
      expect(baseURL).toBeTruthy();
      if (!baseURL) {
        return;
      }

      const browser =
        engine === "WebKit"
          ? await webkit.launch({
              proxy: {
                server: "http://127.0.0.1:9",
                bypass: "localhost,127.0.0.1",
              },
            })
          : await launchTestBrowser();
      try {
        const context = await browser.newContext({
          ...devices["iPhone 13"],
          baseURL,
          viewport: phone,
          serviceWorkers: "block",
        });
        await protectTestBrowserContext(context);

        const threadId = crypto.randomUUID();
        const messageId = crypto.randomUUID();
        const leafId = crypto.randomUUID();
        const replyId = crypto.randomUUID();
        const at = new Date().toISOString();
        const thread = {
          id: threadId,
          userId: "incognito",
          title: "Phone viewport scroll",
          rootFolderId: DefaultFolderId.INCOGNITO,
          folderId: null,
          status: ThreadStatus.ACTIVE,
          tags: [],
          streamingState: ThreadStreamingState.IDLE,
          canEdit: true,
          canDelete: true,
          canPost: true,
          createdAt: at,
          updatedAt: at,
        };
        const message = {
          id: messageId,
          threadId,
          role: ChatMessageRole.ASSISTANT,
          content: "A paragraph of synthetic text.\n\n".repeat(75),
          parentId: null,
          authorId: "incognito",
          isAI: true,
          model: null,
          metadata: {},
          createdAt: at,
          updatedAt: at,
        };
        const leaf = {
          ...message,
          id: leafId,
          parentId: messageId,
          role: ChatMessageRole.USER,
          isAI: false,
          content: finalParagraph,
        };
        await context.addInitScript(
          (entries) => {
            for (const [key, value] of Object.entries(entries)) {
              // oxlint-disable-next-line restricted/no-browser-globals -- seeds the isolated browser profile
              localStorage.setItem(key, value);
            }
          },
          {
            [STORAGE_KEYS.SELECTOR_ONBOARDING_SHOWN]: "true",
            incognito_threads: JSON.stringify({ [threadId]: thread }),
            incognito_messages: JSON.stringify({
              [messageId]: message,
              [leafId]: leaf,
            }),
          },
        );

        const rootFolderId = DefaultFolderId.INCOGNITO;
        const pathChannel = buildWsChannel(
          messagesDefinition.GET,
          { threadId },
          { rootFolderId },
          createEndpointLogger(false, E2E_LOCALE),
        );
        const subscribe = z.object({
          type: z.literal("subscribe"),
          channel: z.string().endsWith(pathChannel),
        });
        const replyText = "Replayed reply to the linked question.";
        const replay = Promise.withResolvers<() => void>();
        await context.routeWebSocket(
          (url) => url.pathname === "/ws",
          (connection) => {
            const upstream = connection.connectToServer();
            connection.onMessage((frame) => {
              upstream.send(frame);
              if (typeof frame !== "string" || !frame.startsWith("{")) {
                return;
              }
              const subscribed = subscribe.safeParse(JSON.parse(frame));
              if (!subscribed.success) {
                return;
              }
              replay.resolve(() => {
                connection.send(
                  JSON.stringify({
                    channel: subscribed.data.channel,
                    event: "__event__",
                    data: {
                      channel: pathChannel,
                      endpointPath: messagesDefinition.GET.path,
                      endpointMethod: messagesDefinition.GET.method,
                      eventName: "message-created",
                      urlPathParams: { threadId },
                      requestData: { rootFolderId },
                      responseData: {
                        streamingState: ThreadStreamingState.STREAMING,
                        messages: [
                          {
                            ...message,
                            id: replyId,
                            parentId: leafId,
                            content: replyText,
                          },
                        ],
                      },
                      payload: {},
                    },
                  }),
                );
              });
            });
          },
        );

        const page =
          engine === "WebKit"
            ? await context.newPage()
            : await newTestBrowserPage(context);
        await page.goto(
          `/${E2E_LOCALE}/threads/${rootFolderId}/${threadId}?message=${leafId}`,
        );
        const scroller = page.locator(`#${DOM_IDS.MESSAGES_CONTAINER}`);
        await scroller.getByText(finalParagraph, { exact: true }).waitFor();
        const initial = await readScroll(scroller);
        expect(initial.distance).toBeLessThan(3);

        await page.setViewportSize(withKeyboard);
        const shrunk = await readScroll(scroller);
        expect(shrunk.height).toBeLessThan(initial.height - 100);
        expect(shrunk.distance).toBeLessThan(3);
        await page.setViewportSize(phone);
        expect((await readScroll(scroller)).distance).toBeLessThan(3);

        await scroller.evaluate((element) => {
          element.scrollTop = Math.round(element.scrollTop / 2);
        });
        const middle = await readScroll(scroller);
        expect(middle.top).toBeGreaterThan(800);
        expect(middle.distance).toBeGreaterThan(800);
        await page.setViewportSize(withKeyboard);
        expect((await readScroll(scroller)).top).toBe(middle.top);
        await page.setViewportSize(phone);
        expect((await readScroll(scroller)).top).toBe(middle.top);

        const showReply = await replay.promise;
        showReply();
        await scroller.getByText(replyText, { exact: true }).waitFor();
        await page.waitForURL((url) => url.searchParams.get("message") === replyId);
        expect((await readScroll(scroller)).top).toBe(middle.top);
      } finally {
        await browser.close();
      }
    },
    E2E_TEST_TIMEOUT_MS,
  );
}
