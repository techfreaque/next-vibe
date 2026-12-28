import { eq, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import { DOM_IDS } from "next-vibe/agent/chat/threads/[threadId]/messages/widget/layout";

import {
  getTourSelector,
  TOUR_DATA_ATTRS,
} from "../../ai-stream/stream/widget/chat-ui/data-attrs";
import { scopedTranslation as consentTranslation } from "../../models/uncensored-consent/i18n";
import { chatMessages } from "../db";
import { ChatMessageRole, ThreadStreamingState } from "../enum";
import {
  chatReady,
  createE2EUser,
  deleteE2EUser,
  rootFolderTab,
  seedFolder,
  seedMessage,
  seedThread,
  signInAs,
  suppressOnboarding,
} from "../testing/e2e-seed";
import { createMessagesEmitter } from "./[threadId]/messages/emitter";

describe("E2E: chat browser history", () => {
  const e2e = useE2E("agent/chat/browser-history");

  e2e.it(
    "restores the visible chat and linked message after traversal and reload",
    async (fixtures) => {
      const { page, context, uniqueEmail, cleanup, gotoReady } = fixtures;
      const account = await createE2EUser(uniqueEmail("history"));
      cleanup(() => deleteE2EUser(account));
      await signInAs(fixtures, account);
      await suppressOnboarding(context);

      const rootFolderId = DefaultFolderId.PRIVATE;
      const folderId = await seedFolder(
        account,
        rootFolderId,
        "History folder",
      );
      const first = await seedThread(account, {
        rootFolderId,
        folderId,
        title: "History chat alpha",
      });
      const second = await seedThread(account, {
        rootFolderId,
        title: "History chat beta",
        streamingState: ThreadStreamingState.STREAMING,
      });
      const parent = crypto.randomUUID();
      const message = crypto.randomUUID();
      await db.insert(chatMessages).values([
        {
          id: parent,
          threadId: first,
          role: ChatMessageRole.USER,
          content: "Alpha root message",
          authorId: account.user.id,
        },
        {
          id: message,
          parentId: parent,
          threadId: first,
          role: ChatMessageRole.USER,
          content: "Visible alpha message",
          authorId: account.user.id,
        },
        {
          parentId: parent,
          threadId: first,
          role: ChatMessageRole.USER,
          content: "Other alpha branch",
          authorId: account.user.id,
        },
      ]);
      const betaQuestion = await seedMessage(
        account,
        second,
        "Visible beta message",
      );
      const betaAnswer = await seedMessage(
        account,
        second,
        "Answer in progress",
        {
          parentId: betaQuestion,
          role: ChatMessageRole.ASSISTANT,
        },
      );
      const emit = createMessagesEmitter(
        createEndpointLogger(false, defaultLocale),
        account.user,
        { threadId: second, rootFolderId },
        { fanOut: false },
      );

      const firstPath = `/threads/${rootFolderId}/${folderId}/${first}?message=${message}`;
      const messages = page.locator(`#${DOM_IDS.MESSAGES_CONTAINER}`);
      const alpha = messages
        .locator(`[data-chat-message-ids~="${message}"]`)
        .getByText("Visible alpha message", { exact: true });
      const beta = messages.getByText("Visible beta message", { exact: true });
      await gotoReady(firstPath, chatReady(page));
      await alpha.waitFor();
      const input = page
        .locator(`${getTourSelector(TOUR_DATA_ATTRS.CHAT_INPUT)} textarea`)
        .first();
      await input.fill("Alpha draft survives navigation");
      const betaLink = page
        .getByRole("link", { name: "History chat beta", exact: true })
        .first();
      const openedInNewTab = context.waitForEvent("page");
      await betaLink.click({ button: "middle" });
      const newTab = await openedInNewTab;
      await newTab
        .locator(`#${DOM_IDS.MESSAGES_CONTAINER}`)
        .getByText("Visible beta message", { exact: true })
        .waitFor();
      await newTab.close();
      expect(new URL(page.url()).searchParams.get("message")).toBe(message);
      await betaLink.click();
      await beta.waitFor();
      await messages.getByText("Answer in progress", { exact: true }).waitFor();

      await page.goBack();
      await page.waitForURL((url) => url.pathname.endsWith(first));
      await alpha.waitFor({ timeout: 10_000 });
      await page.waitForURL(
        (url) => url.searchParams.get("message") === message,
      );
      await page.waitForFunction(
        (selector) => {
          // eslint-disable-next-line restricted/no-browser-globals -- runs in isolated Chromium
          const composer = document.querySelector(selector);
          return (
            composer instanceof HTMLTextAreaElement &&
            composer.value === "Alpha draft survives navigation"
          );
        },
        `${getTourSelector(TOUR_DATA_ATTRS.CHAT_INPUT)} textarea`,
      );
      expect(await input.inputValue()).toBe("Alpha draft survives navigation");

      const more = " continues while away";
      await db
        .update(chatMessages)
        .set({ content: sql`${chatMessages.content} || ${more}` })
        .where(eq(chatMessages.id, betaAnswer));
      emit("content-delta", {
        responseData: { messages: [{ id: betaAnswer, content: more }] },
        payload: { offset: "Answer in progress".length },
      });
      await page.goForward();
      await beta.waitFor();
      await messages
        .getByText(`Answer in progress${more}`, { exact: true })
        .waitFor();
      await page
        .locator(getTourSelector(TOUR_DATA_ATTRS.NEW_CHAT_BUTTON))
        .first()
        .click();
      await page.waitForURL((url) => url.pathname.endsWith("/new"));
      await page.goBack();
      await beta.waitFor();
      await page.goBack();
      await alpha.waitFor();
      await page.goForward();
      await beta.waitFor();
      await page.reload();
      await chatReady(page)();
      await beta.waitFor();
      await page.goBack();
      await alpha.waitFor();
      await page.waitForURL(
        (url) => url.searchParams.get("message") === message,
      );
    },
  );

  e2e.it(
    "restores guest public chats and the feed at phone width",
    async (fixtures) => {
      const { page, context, uniqueEmail, cleanup, gotoReady } = fixtures;
      const author = await createE2EUser(uniqueEmail("guest-history"));
      cleanup(() => deleteE2EUser(author));
      const rootFolderId = DefaultFolderId.PUBLIC;
      const first = await seedThread(author, {
        rootFolderId,
        title: "Guest history alpha",
        published: true,
      });
      const second = await seedThread(author, {
        rootFolderId,
        title: "Guest history beta",
        published: true,
      });
      await db.insert(chatMessages).values([
        {
          threadId: first,
          role: ChatMessageRole.USER,
          content: "Guest alpha message",
          authorId: author.user.id,
        },
        {
          threadId: second,
          role: ChatMessageRole.USER,
          content: "Guest beta message",
          authorId: author.user.id,
        },
      ]);

      await page.setViewportSize({ width: 390, height: 844 });
      await suppressOnboarding(context);
      const { t } = consentTranslation.scopedT(defaultLocale);
      await gotoReady("/threads/public", async () => {
        await page
          .getByRole("heading", { name: t("publicRules.heading") })
          .waitFor();
      });
      for (const box of await page.getByRole("checkbox").all()) {
        await box.check();
      }
      await page.getByRole("button", { name: t("publicRules.enter") }).click();
      const feed = page.getByTestId("public-feed-thread");
      await feed.getByText("Guest history alpha", { exact: true }).click();
      const messages = page.locator(`#${DOM_IDS.MESSAGES_CONTAINER}`);
      const alpha = messages.getByText("Guest alpha message", { exact: true });
      const beta = messages.getByText("Guest beta message", { exact: true });
      await alpha.waitFor();
      await page
        .locator(getTourSelector(TOUR_DATA_ATTRS.SIDEBAR_TOGGLE))
        .first()
        .click();
      await rootFolderTab(page, rootFolderId).waitFor();
      await page
        .getByRole("link", { name: "Guest history beta", exact: true })
        .first()
        .click();
      await beta.waitFor();
      await page.goBack();
      await alpha.waitFor();
      await page.goForward();
      await beta.waitFor();
      await page.goBack();
      await page.goBack();
      await feed.getByText("Guest history alpha", { exact: true }).waitFor();
    },
  );
});
