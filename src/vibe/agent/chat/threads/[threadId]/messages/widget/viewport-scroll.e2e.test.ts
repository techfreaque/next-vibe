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

import {
  getTourSelector,
  TOUR_DATA_ATTRS,
} from "../../../../../ai-stream/stream/widget/chat-ui/data-attrs";
import {
  ChatMessageRole,
  ThreadStatus,
  ThreadStreamingState,
} from "../../../../enum";
import messagesDefinition from "../definition";
import { scopedTranslation } from "../i18n";
import { DOM_IDS } from "./layout";

const phone = { width: 390, height: 844 };
const withKeyboard = { width: phone.width, height: 505 };
const finalParagraph = "End of the synthetic history.";
const messageCount = 675;
/** An approval nobody answered, screens above the end: the chat went on without it. */
const abandonedCallIndex = 649;
const renderedCount = messageCount + 1;

function readScroll(scroller: Locator): Promise<{
  top: number;
  distance: number;
  height: number;
  documentTop: number;
  viewportTop: number;
}> {
  return scroller.evaluate(async (element) => {
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    });
    return {
      top: element.scrollTop,
      distance: element.scrollHeight - element.clientHeight - element.scrollTop,
      height: element.clientHeight,
      documentTop: element.ownerDocument.scrollingElement?.scrollTop ?? 0,
      viewportTop:
        element.ownerDocument.defaultView?.visualViewport?.offsetTop ?? 0,
    };
  });
}

for (const engine of ["Chromium", "WebKit"]) {
  const run = engine === "Chromium" || process.env["E2E_WEBKIT"] === "1";
  (run ? it : it.skip)(
    `long chat keeps its place through viewport changes, model selection and replies in ${engine}`,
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
        const replyId = crypto.randomUUID();
        const nextReplyId = crypto.randomUUID();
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
          threadId,
          authorId: "incognito",
          model: null,
          metadata: {},
        };
        const ids = Array.from({ length: messageCount }, () =>
          crypto.randomUUID(),
        );
        const leafId = ids.at(-1) ?? "";
        const abandonedCallId = crypto.randomUUID();
        const conversation = ids.map((id, index) => {
          const isAssistant = index % 2 !== 0;
          const timestamp = new Date(Date.parse(at) + index).toISOString();
          return {
            ...message,
            id,
            parentId:
              index === abandonedCallIndex + 1
                ? abandonedCallId
                : (ids[index - 1] ?? null),
            role: isAssistant ? ChatMessageRole.ASSISTANT : ChatMessageRole.USER,
            isAI: isAssistant,
            content:
              id === leafId ? finalParagraph : `Synthetic message ${index + 1}.`,
            createdAt: timestamp,
            updatedAt: timestamp,
          };
        });
        const askedAt = conversation[abandonedCallIndex]?.createdAt ?? at;
        const rows = [
          ...conversation,
          {
            ...message,
            id: abandonedCallId,
            parentId: ids[abandonedCallIndex] ?? null,
            role: ChatMessageRole.TOOL,
            isAI: true,
            content: null,
            metadata: {
              toolCall: {
                toolCallId: "abandoned-call",
                toolName: "web-search",
                args: { query: "synthetic" },
                requiresConfirmation: true,
                waitingForConfirmation: true,
              },
            },
            createdAt: askedAt,
            updatedAt: askedAt,
          },
        ];
        await context.addInitScript(
          (entries) => {
            for (const [key, value] of Object.entries(entries)) {
              // oxlint-disable-next-line restricted/no-browser-globals -- seeds the isolated browser profile
              localStorage.setItem(key, value);
            }
          },
          {
            incognito_threads: JSON.stringify({ [threadId]: thread }),
            incognito_messages: JSON.stringify(
              Object.fromEntries(rows.map((row) => [row.id, row])),
            ),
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
        const replay = Promise.withResolvers<{
          create: (id: string, parentId: string, content: string) => void;
          append: (id: string, content: string, offset: number) => void;
        }>();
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
              const send = (
                eventName: "message-created" | "content-delta",
                responseData: {
                  messages: Array<{ id: string; content: string }>;
                  streamingState?: typeof ThreadStreamingState.STREAMING;
                },
                payload: { offset?: number } = {},
              ): void => {
                connection.send(
                  JSON.stringify({
                    channel: subscribed.data.channel,
                    event: "__event__",
                    data: {
                      channel: pathChannel,
                      endpointPath: messagesDefinition.GET.path,
                      endpointMethod: messagesDefinition.GET.method,
                      eventName,
                      urlPathParams: { threadId },
                      requestData: { rootFolderId },
                      responseData,
                      payload,
                    },
                  }),
                );
              };
              replay.resolve({
                create: (id, parentId, content) => {
                  const timestamp = new Date().toISOString();
                  const reply = {
                    ...message,
                    id,
                    parentId,
                    content,
                    role: ChatMessageRole.ASSISTANT,
                    isAI: true,
                    createdAt: timestamp,
                    updatedAt: timestamp,
                  };
                  send("message-created", {
                    streamingState: ThreadStreamingState.STREAMING,
                    messages: [reply],
                  });
                },
                append: (id, content, offset) =>
                  send(
                    "content-delta",
                    { messages: [{ id, content }] },
                    { offset },
                  ),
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
        await page.getByTestId("selector-signin-continue").tap();
        await page.getByTestId("selector-setup-start").tap();
        await page.locator("[data-favorite-row]").first().waitFor();
        await page.keyboard.press("Escape");
        expect((await readScroll(scroller)).distance).toBeLessThan(3);
        const oldestButton = scroller.getByRole("button", {
          name: scopedTranslation.scopedT(E2E_LOCALE).t("showOlderMessages"),
          exact: true,
        });
        const renderedMessages = scroller.locator("[data-chat-message-ids]");
        // Load every page through the same control a reader uses.
        for (
          let loaded = await renderedMessages.count();
          loaded < renderedCount;
          loaded = await renderedMessages.count()
        ) {
          await oldestButton.click();
          await renderedMessages.nth(loaded).waitFor({ state: "attached" });
        }
        expect(await renderedMessages.count()).toBe(renderedCount);
        const scrollToBottom = (): Promise<void> =>
          scroller.evaluate((element) => {
            element.scrollTop = element.scrollHeight;
          });
        await scrollToBottom();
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

        const trigger = page
          .locator(`button${getTourSelector(TOUR_DATA_ATTRS.MODEL_SELECTOR)}`)
          .first();
        const dialog = page.getByRole("dialog").filter({
          has: page.locator("[data-favorite-row]"),
        });
        const beforeChoice = await trigger.textContent();
        await trigger.tap();
        expect((await readScroll(scroller)).top).toBe(middle.top);
        await dialog
          .locator('[data-favorite-row]:not(:has([aria-current="true"]))')
          .first()
          .getByRole("button")
          .filter({ hasText: /\w/ })
          .first()
          // The price in the middle of the row opens its own card.
          .tap({ position: { x: 8, y: 8 } });
        await dialog.waitFor({ state: "hidden" });
        expect(await trigger.textContent()).not.toBe(beforeChoice);
        expect(await readScroll(scroller)).toEqual(middle);

        const showReply = await replay.promise;
        showReply.create(replyId, leafId, replyText);
        await scroller.getByText(replyText, { exact: true }).waitFor();
        await page.waitForURL(
          (url) => url.searchParams.get("message") === replyId,
        );
        const afterReply = await readScroll(scroller);
        expect(afterReply).toMatchObject({
          top: middle.top,
          documentTop: middle.documentTop,
          viewportTop: middle.viewportTop,
        });

        await scrollToBottom();
        expect((await readScroll(scroller)).distance).toBeLessThan(3);
        const nextReplyText = "Next reply starts here.";
        showReply.create(nextReplyId, replyId, nextReplyText);
        await page.waitForURL(
          (url) => url.searchParams.get("message") === nextReplyId,
        );
        expect((await readScroll(scroller)).distance).toBeLessThan(3);

        const lastChunk = "End of the streamed reply.";
        const delta =
          "\n\nMore synthetic text.".repeat(80) + `\n\n${lastChunk}`;
        showReply.append(nextReplyId, delta, nextReplyText.length);
        await scroller.getByText(lastChunk, { exact: true }).waitFor();
        const afterDelta = await readScroll(scroller);
        expect(afterDelta.distance).toBeLessThan(3);
        expect(afterDelta).toMatchObject({
          documentTop: middle.documentTop,
          viewportTop: middle.viewportTop,
        });
      } finally {
        await browser.close();
      }
    },
    E2E_TEST_TIMEOUT_MS,
  );
}
