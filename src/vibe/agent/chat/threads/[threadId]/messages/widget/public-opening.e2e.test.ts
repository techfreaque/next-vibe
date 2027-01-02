/**
 * E2E: a public chat opens at its first message and stays there while the
 * files of its answers load below. The next message is followed, unless the
 * reader has scrolled to a place of their own.
 */
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { buildWsChannel } from "next-vibe/realtime/core/channel";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";
import { z } from "zod";

import { ChatModelId } from "../../../../../ai-stream/models";
import { chatMessages } from "../../../../db";
import { ChatMessageRole } from "../../../../enum";
import {
  createE2EUser,
  deleteE2EUser,
  seedPublicChatConsent,
  seedThread,
  signInAs,
  suppressOnboarding,
} from "../../../../testing/e2e-seed";
import messagesDefinition from "../definition";
import { DOM_IDS } from "./layout";

const rootFolderId = DefaultFolderId.PUBLIC;
const LAST = "The last line of the chat.";
const NEXT = "End of the next message.";

describe("Opening a public chat", () => {
  const e2e = useE2E("agent/chat/public-opening");

  for (const pictures of [1, 6]) {
    e2e.it(`opens at the top with ${pictures} pictures and follows the next message`, async (fixture) => {
      const { page, context, goto, uniqueEmail, cleanup } = fixture;
      const owner = await createE2EUser(uniqueEmail("public-opening"));
      cleanup(() => deleteE2EUser(owner));
      await seedPublicChatConsent(owner);
      const threadId = await seedThread(owner, {
        rootFolderId,
        title: "Lamps",
        published: true,
      });
      const start = Date.now() - 3_600_000;
      const run = crypto.randomUUID();
      let parentId: string | null = null;
      const rows: (typeof chatMessages.$inferInsert)[] = [];
      const add = (
        role: typeof ChatMessageRole.USER | typeof ChatMessageRole.TOOL | typeof ChatMessageRole.ASSISTANT,
        content: string | null,
        metadata: (typeof chatMessages.$inferInsert)["metadata"] = {},
      ): void => {
        const id = crypto.randomUUID();
        const asks = role === ChatMessageRole.USER;
        const at = new Date(start + rows.length * 1000);
        rows.push({
          id,
          threadId,
          parentId,
          role,
          isAI: !asks,
          model: asks ? null : ChatModelId.UNCENSORED_LM_V1_2,
          sequenceId: asks ? null : run,
          authorId: asks ? owner.user.id : null,
          content,
          metadata,
          createdAt: at,
          updatedAt: at,
        });
        parentId = id;
      };
      add(ChatMessageRole.USER, "Draw lamps.");
      for (let index = 0; index < pictures; index++) {
        add(ChatMessageRole.TOOL, null, {
          toolCall: {
            toolCallId: crypto.randomUUID(),
            toolName: "generate_image",
            args: { prompt: `Lamp ${index}` },
            result: {
              imageUrl: `/images/icon-512.png?lamp=${index}`,
              creditCost: 1,
              model: "chroma",
            },
          },
        });
      }
      add(ChatMessageRole.ASSISTANT, LAST);
      await db.insert(chatMessages).values(rows);

      // The next message comes in as the server would send it.
      const channel = buildWsChannel(
        messagesDefinition.GET,
        { threadId },
        { rootFolderId },
        createEndpointLogger(false, E2E_LOCALE),
      );
      const subscribe = z.object({
        type: z.literal("subscribe"),
        channel: z.string().endsWith(channel),
      });
      const live = Promise.withResolvers<(name: string) => void>();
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
            live.resolve((text) => {
              const at = new Date().toISOString();
              const id = crypto.randomUUID();
              connection.send(
                JSON.stringify({
                  channel: subscribed.data.channel,
                  event: "__event__",
                  data: {
                    channel,
                    endpointPath: messagesDefinition.GET.path,
                    endpointMethod: messagesDefinition.GET.method,
                    eventName: "message-created",
                    urlPathParams: { threadId },
                    requestData: { rootFolderId },
                    responseData: {
                      messages: [
                        {
                          id,
                          threadId,
                          parentId,
                          role: ChatMessageRole.USER,
                          isAI: false,
                          authorId: owner.user.id,
                          model: null,
                          metadata: {},
                          content: `${"More words about lamps.\n\n".repeat(60)}${text}`,
                          createdAt: at,
                          updatedAt: at,
                        },
                      ],
                    },
                    payload: {},
                  },
                }),
              );
              parentId = id;
            });
          });
        },
      );

      await suppressOnboarding(context);
      await page.setViewportSize({ width: 390, height: 844 });
      await signInAs(fixture, owner);
      await goto(`/threads/${rootFolderId}/${threadId}`);
      const scroller = page.locator(`#${DOM_IDS.MESSAGES_CONTAINER}`);
      await scroller.getByText(LAST).waitFor({ state: "attached" });
      const image = scroller.locator("img[src*='icon-512']");
      await image.nth(pictures - 1).waitFor({ state: "attached" });
      // Two frames after a change came in, the list has settled.
      const readPlace = (): Promise<{ top: number; distance: number }> =>
        scroller.evaluate(async (element) => {
          await new Promise<void>((resolve) => {
            requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
          });
          return {
            top: element.scrollTop,
            distance:
              element.scrollHeight - element.clientHeight - element.scrollTop,
          };
        });
      expect((await readPlace()).top).toBe(0);

      const showNext = await live.promise;
      showNext(NEXT);
      await scroller.getByText(NEXT).waitFor();
      expect((await readPlace()).distance).toBeLessThan(3);

      await scroller.evaluate((element) => {
        element.scrollTop = 200;
      });
      expect((await readPlace()).top).toBe(200);
      showNext("One more.");
      await scroller.getByText("One more.").waitFor({ state: "attached" });
      expect((await readPlace()).top).toBe(200);
    });
  }
});
