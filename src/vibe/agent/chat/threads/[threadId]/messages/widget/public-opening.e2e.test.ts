/**
 * E2E: a public chat opens at its first message and stays there while the
 * files of its answers load below.
 */
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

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
import { DOM_IDS } from "./layout";

const rootFolderId = DefaultFolderId.PUBLIC;
const LAST = "The last line of the chat.";

describe("Opening a public chat", () => {
  const e2e = useE2E("agent/chat/public-opening");

  for (const pictures of [1, 6]) {
    e2e.it(`stays at the top with ${pictures} pictures`, async (fixture) => {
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

      await suppressOnboarding(context);
      await page.setViewportSize({ width: 390, height: 844 });
      await signInAs(fixture, owner);
      await goto(`/threads/${rootFolderId}/${threadId}`);
      const scroller = page.locator(`#${DOM_IDS.MESSAGES_CONTAINER}`);
      await scroller.getByText(LAST).waitFor({ state: "attached" });
      const image = scroller.locator("img[src*='icon-512']");
      await image.nth(pictures - 1).waitFor({ state: "attached" });
      // Two frames after the last box came in, the list has settled.
      const top = await scroller.evaluate(async (element) => {
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
        });
        return element.scrollTop;
      });
      expect(top).toBe(0);
    });
  }
});
