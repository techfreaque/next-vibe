/**
 * The line under a chat answer: one row with the buttons, cost, tokens and
 * speed. It never names a channel the reader already knows or one that was
 * never recorded, and only the person who paid for the answer sees the cost.
 */
import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import {
  type E2EFixtures,
  useE2E,
} from "next-vibe/tooling/testing/e2e/harness";
import type { Page } from "playwright";
import { describe, expect } from "vitest";

import { CreditUsageChannel } from "@/credits/usage-channel";
import { FEATURE_COSTS } from "@/products/repository-client";

import { ChatModelId } from "../../../../../ai-stream/models";
import { chatMessages, type MessageMetadata } from "../../../../db";
import { ChatMessageRole } from "../../../../enum";
import { chatSettings } from "../../../../settings/db";
import { DetailsDisplay } from "../../../../settings/enum";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedMessage,
  seedPublicChatConsent,
  seedThread,
  signInAs,
  suppressOnboarding,
} from "../../../../testing/e2e-seed";

const screenshots = process.env["CHAT_FOOTER_SCREENSHOTS"];

const COST = "7.3 Credits";
const usage: MessageMetadata = {
  promptTokens: 21_112,
  completionTokens: 287,
  creditCost: 7.3,
  streamingTime: 9100,
  timeToFirstToken: 3300,
};

const LONG = Array.from(
  { length: 60 },
  (...[, index]) =>
    `Paragraph ${index + 1}. A long answer that runs over many screens.`,
).join("\n\n");

/** Every answer of one thread, by the text that identifies it. */
const answers: Array<{
  text: string;
  content: string;
  metadata: MessageMetadata;
}> = [
  // Stored before 2026-12-13: the channel was not recorded yet.
  {
    text: "Answer without a channel",
    content: "Answer without a channel.",
    metadata: usage,
  },
  {
    text: "Answer from the web",
    content: "Answer from the web.",
    metadata: { ...usage, usageChannel: CreditUsageChannel.WEB },
  },
  // Stopped by the person: part of the text, no finish reason.
  {
    text: "Answer that was stopp",
    content: "Answer that was stopp",
    metadata: {
      ...usage,
      usageChannel: CreditUsageChannel.WEB,
      completionTokens: 12,
    },
  },
  {
    text: "Paragraph 60.",
    content: LONG,
    metadata: { ...usage, usageChannel: CreditUsageChannel.WEB },
  },
];

async function seedAnswers(
  owner: E2EAccount,
  rootFolderId: DefaultFolderId,
): Promise<string> {
  const open = rootFolderId !== DefaultFolderId.PRIVATE;
  const threadId = await seedThread(owner, {
    rootFolderId,
    title: "Answer footer",
    published: open,
    rolesView: open
      ? [UserPermissionRole.PUBLIC, UserPermissionRole.CUSTOMER]
      : null,
  });
  let parentId: string | undefined;
  for (const { content, metadata } of answers) {
    const question = await seedMessage(owner, threadId, "A question", {
      parentId,
    });
    parentId = await seedMessage(owner, threadId, content, {
      parentId: question,
      role: ChatMessageRole.ASSISTANT,
    });
    await db
      .update(chatMessages)
      .set({ metadata, isAI: true, model: ChatModelId.UNCENSORED_LM_V1_2 })
      .where(eq(chatMessages.id, parentId));
  }
  return threadId;
}

async function openThread(
  { gotoReady, page }: E2EFixtures,
  rootFolderId: DefaultFolderId,
  threadId: string,
): Promise<void> {
  await gotoReady(`/threads/${rootFolderId}/${threadId}`, async () => {
    const enter = page.getByRole("button", { name: "Enter public folder" });
    const answer = page.getByText("Paragraph 60.").first();
    await answer.or(enter).first().waitFor();
    if (await enter.isVisible()) {
      for (const box of await page
        .getByRole("dialog")
        .getByRole("checkbox")
        .all()) {
        await box.check();
      }
      await enter.click();
    }
    await answer.waitFor();
  });
  // On a phone an open sidebar covers the thread.
  const sidebar = page
    .locator('[data-tour="root-folders"]')
    .filter({ visible: true });
  if ((page.viewportSize()?.width ?? 0) < 640 && (await sidebar.count()) > 0) {
    // It closes by itself once the page hydrates, or on its button.
    await sidebar
      .first()
      .waitFor({ state: "hidden", timeout: 5000 })
      .catch(() =>
        page
          .getByRole("button", { name: /sidebar/iu })
          .first()
          .click(),
      );
    await sidebar.first().waitFor({ state: "hidden" });
  }
}

/** The row's own text and whether its parts share one line. */
async function readFooter(
  page: Page,
  answer: string,
): Promise<{ text: string; height: number; overflow: number }> {
  const text = page.getByText(answer).last();
  const row = page
    .getByText(answer)
    .last()
    .locator("xpath=following::button[contains(@title,'opy')][1]")
    .locator("xpath=ancestor::div[.//span[contains(.,'21K')]][1]");
  await row.waitFor();
  // Scroll the thread itself, like a wheel does, until nothing covers the row.
  let covered = true;
  for (let attempt = 0; covered && attempt < 20; attempt++) {
    covered = await row.evaluate((element) => {
      let list = element.parentElement;
      while (list && !/auto|scroll/.test(getComputedStyle(list).overflowY)) {
        list = list.parentElement;
      }
      const { bottom, left, top } = element.getBoundingClientRect();
      const middle = (top + bottom) / 2;
      if (element.contains(document.elementFromPoint(left + 8, middle))) {
        return false;
      }
      list?.scrollBy({ top: middle - window.innerHeight / 3 });
      return true;
    });
    if (covered) {
      await page.waitForTimeout(300);
    }
  }
  expect(covered).toBe(false);
  await text.hover();
  // A row wider than the thread scrolls every message sideways.
  const scrolled = await row.evaluate((element) => {
    let left = 0;
    for (
      let parent: Element | null = element;
      parent;
      parent = parent.parentElement
    ) {
      left += parent.scrollLeft;
    }
    return left;
  });
  expect(scrolled).toBe(0);
  const box = await row.boundingBox();
  const viewport = page.viewportSize();
  expect(box).not.toBeNull();
  return {
    text: (await row.innerText()).replaceAll(/\s+/g, " "),
    height: box?.height ?? 0,
    overflow: box && viewport ? box.x + box.width - viewport.width : 0,
  };
}

async function expectFooters(
  page: Page,
  shot: string,
  seesCost: boolean,
): Promise<void> {
  const phone = (page.viewportSize()?.width ?? 0) < 640;
  for (const [index, { text }] of answers.entries()) {
    const footer = await readFooter(page, text);
    expect(footer.text).not.toMatch(/unknown|web chat|enums\./i);
    expect(footer.text).toMatch(/21,\d{3} Tokens|21K/);
    expect(footer.text.includes(COST)).toBe(seesCost);
    if (!seesCost) {
      expect(footer.text).not.toContain("Credits");
    }
    if (!phone) {
      expect(footer.text).toContain("3.3s to first token");
    }
    expect(footer.height).toBeLessThanOrEqual(40);
    expect(footer.overflow).toBeLessThanOrEqual(0);
    if (screenshots) {
      await page.waitForTimeout(400);
      await page.screenshot({
        path: `${screenshots}/${shot}-${index + 1}.png`,
        animations: "disabled",
      });
    }
  }
}

describe("E2E: line under a chat answer", () => {
  const e2e = useE2E("chat/answer-footer");
  const phone = { width: 390, height: 844 };
  const desktop = { width: 1280, height: 800 };

  e2e.it(
    "shows the settled debit on a fixed-price tool card",
    async (fixtures) => {
      const { cleanup, context, gotoReady, page, uniqueEmail } = fixtures;
      const owner = await createE2EUser(uniqueEmail("tool-debit"));
      cleanup(() => deleteE2EUser(owner));
      await seedPublicChatConsent(owner);
      await db.insert(chatSettings).values({
        id: crypto.randomUUID(),
        userId: owner.user.id,
        detailsDisplay: DetailsDisplay.EXPANDED,
      });
      const rootFolderId = DefaultFolderId.PRIVATE;
      const threadId = await seedThread(owner, {
        rootFolderId,
        title: "Tool debit",
      });
      const questionId = await seedMessage(owner, threadId, "Fetch a page");
      const toolId = crypto.randomUUID();
      const sequenceId = crypto.randomUUID();
      const listPrice = FEATURE_COSTS.FETCH_URL_CONTENT;
      const paid = Number((listPrice * 0.96).toFixed(6));
      const url = "https://example.com";
      await db.insert(chatMessages).values({
        id: toolId,
        threadId,
        parentId: questionId,
        sequenceId,
        role: ChatMessageRole.TOOL,
        authorId: owner.user.id,
        isAI: true,
        model: ChatModelId.UNCENSORED_LM_V1_2,
        metadata: {
          toolCall: {
            toolCallId: toolId,
            toolName: "fetch-url",
            args: { url },
            creditsUsed: listPrice,
            result: { fetchedUrl: url, statusCode: 200, creditCost: paid },
            status: "completed",
          },
        },
      });
      const answerId = await seedMessage(owner, threadId, "Page fetched.", {
        parentId: toolId,
        role: ChatMessageRole.ASSISTANT,
      });
      await db
        .update(chatMessages)
        .set({ isAI: true, sequenceId, model: ChatModelId.UNCENSORED_LM_V1_2 })
        .where(eq(chatMessages.id, answerId));

      await page.setViewportSize(desktop);
      await suppressOnboarding(context);
      await signInAs(fixtures, owner);
      await gotoReady(`/threads/${rootFolderId}/${threadId}`, async () => {
        await page.getByText("Page fetched.").waitFor();
      });
      await page.getByText(`${paid} credits used`, { exact: true }).waitFor();
      expect(
        await page
          .getByText(`${listPrice} credits used`, { exact: true })
          .count(),
      ).toBe(0);
      if (screenshots) {
        await page.screenshot({
          path: `${screenshots}/fixed-price-tool-debit.png`,
          animations: "disabled",
        });
      }
    },
  );

  for (const theme of ["dark", "light"] as const) {
    for (const [size, viewport] of Object.entries({ desktop, phone })) {
      e2e.it(
        `shows cost, tokens and speed to the owner (${size}, ${theme})`,
        async (fixtures) => {
          const { cleanup, context, page, uniqueEmail } = fixtures;
          const owner = await createE2EUser(uniqueEmail("footer-owner"));
          cleanup(() => deleteE2EUser(owner));
          await seedPublicChatConsent(owner);
          const threadId = await seedAnswers(owner, DefaultFolderId.PRIVATE);
          await page.setViewportSize(viewport);
          await page.emulateMedia({ colorScheme: theme });
          await context.addInitScript((value) => {
            // eslint-disable-next-line restricted/no-browser-globals -- init script runs inside the browser page, not app code
            localStorage.setItem("theme_v2", value);
          }, theme);
          await context.addCookies([
            { name: "theme_v2", value: theme, url: fixtures.baseUrl },
          ]);
          await suppressOnboarding(context);
          await signInAs(fixtures, owner);
          await openThread(fixtures, DefaultFolderId.PRIVATE, threadId);
          await expectFooters(page, `own-${size}-${theme}`, true);
        },
      );
    }
  }

  for (const [size, viewport] of Object.entries({ desktop, phone })) {
    for (const [viewer, rootFolderId, seesCost] of [
      ["guest", DefaultFolderId.PUBLIC, false],
      ["reader", DefaultFolderId.SHARED, false],
      ["owner", DefaultFolderId.SHARED, true],
    ] as const) {
      e2e.it(
        `${seesCost ? "shows" : "hides"} the cost in a ${rootFolderId} thread to the ${viewer} (${size})`,
        async (fixtures) => {
          const { cleanup, context, page, uniqueEmail } = fixtures;
          const owner = await createE2EUser(uniqueEmail("footer-owner"));
          cleanup(() => deleteE2EUser(owner));
          await seedPublicChatConsent(owner);
          const threadId = await seedAnswers(owner, rootFolderId);
          await page.setViewportSize(viewport);
          await suppressOnboarding(context);
          if (viewer === "reader") {
            const reader = await createE2EUser(uniqueEmail("footer-reader"));
            cleanup(() => deleteE2EUser(reader));
            await seedPublicChatConsent(reader);
            await signInAs(fixtures, reader);
          } else if (viewer === "owner") {
            await signInAs(fixtures, owner);
          }
          await openThread(fixtures, rootFolderId, threadId);
          await expectFooters(
            page,
            `${viewer}-${rootFolderId}-${size}`,
            seesCost,
          );
        },
      );
    }
  }
});
