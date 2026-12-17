/**
 * E2E: thread messages — list and append (GET / POST threads/[threadId]/messages).
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import { chatMessages } from "../../../db";
import { ChatMessageRole } from "../../../enum";
import { chatReady, createE2EUser, deleteE2EUser, seedMessage, seedThread, signInAs, suppressOnboarding } from "../../../testing/e2e-seed";
import messagesEndpoints from "./definition";
import { scopedTranslation } from "./i18n";
import { MESSAGE_PAGE_SIZE } from "./pagination";
import { scopedTranslation as pathTranslation } from "./path/i18n";
import { pathRepository } from "./path/repository";


const MISSING_THREAD_ID = "00000000-0000-4000-8000-00000000e2e1";

describe("E2E: thread messages", () => {
  const e2e = useE2E("agent/chat/threads/threadId/messages");

  e2e.it("GET lists the thread's messages in order", async ({ open, context, baseUrl, loginAs, uniqueEmail, cleanup }) => {
    const customer = await createE2EUser(uniqueEmail("messages-get"));
    cleanup(() => deleteE2EUser(customer));
    const threadId = await seedThread(customer, { rootFolderId: DefaultFolderId.PRIVATE, title: `E2E messages ${Date.now()}` });
    const first = await seedMessage(customer, threadId, "First message");
    const second = await seedMessage(customer, threadId, "Second message", {
      parentId: first,
    });
    await signInAs({ context, baseUrl, loginAs }, customer);

    // Display-only widget (the chat transcript) — no request inputs to drive
    const form = await open(messagesEndpoints.GET, {
      query: { threadId, rootFolderId: DefaultFolderId.PRIVATE },
      ready: (page) =>
        page.getByText("Second message", { exact: true }).locator("visible=true").first().waitFor({ state: "visible" }),
    });
    const loaded = await form.firstCall();
    expect(loaded.response.success, JSON.stringify(loaded.response)).toBe(true);
    if (!loaded.response.success) return;
    expect(loaded.response.data.messages.map((m) => m.id)).toEqual([first, second]);
  });

  e2e.it("opens the continuation of a compacted thread and pages back through the original history", async (fixtures) => {
    const { page, context, gotoReady, uniqueEmail, cleanup, capture } = fixtures;
    const customer = await createE2EUser(uniqueEmail("messages-compacted"));
    cleanup(() => deleteE2EUser(customer));
    const threadId = await seedThread(customer, { rootFolderId: DefaultFolderId.PRIVATE, title: "Synthetic compaction history" });
    const rowCount = MESSAGE_PAGE_SIZE * 2 + 11;
    const ids = Array.from({ length: rowCount }, () => crypto.randomUUID());
    const markers = new Set([rowCount - 20, rowCount - 13, rowCount - 6]);
    await db.insert(chatMessages).values(ids.map((id, index) => {
      const isCompacting = markers.has(index);
      return {
        id,
        threadId,
        parentId: ids[index - 1] ?? null,
        role: isCompacting ? ChatMessageRole.ASSISTANT : ChatMessageRole.USER,
        isAI: isCompacting,
        authorId: customer.user.id,
        content: isCompacting ? "Synthetic summary" : `Original message ${index}`,
        metadata: isCompacting ? { isCompacting: true, compactedMessageCount: index } : {},
        createdAt: new Date(Date.UTC(2026, 0, 1, 0, 0, index)),
      };
    }));
    await db.insert(chatMessages).values({
      threadId,
      parentId: ids[1],
      role: ChatMessageRole.USER,
      authorId: customer.user.id,
      content: "Alternative original branch with its own archived transcript",
      createdAt: new Date(Date.UTC(2026, 0, 1, 0, 0, 2, 500)),
    });
    const preCompactionAnchor = ids[rowCount - 21];
    const path = await pathRepository.getPath(
      { threadId },
      { rootFolderId: DefaultFolderId.PRIVATE, leafMessageId: preCompactionAnchor },
      customer.user,
      pathTranslation.scopedT(defaultLocale).t,
      createEndpointLogger(false, defaultLocale),
      defaultLocale,
    );
    expect(path.success && path.data.resolvedLeafMessageId).toBe(ids.at(-1));
    expect(path.success && path.data.compactionBoundaryId).toBe(ids[rowCount - 6]);
    await signInAs(fixtures, customer);
    await suppressOnboarding(context);

    // Reopen a URL copied immediately before the first compaction.
    const latest = page.getByText(`Original message ${rowCount - 1}`, { exact: true });
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const loadOlder = page.getByRole("button", { name: t("showOlderMessages"), exact: true });
    await gotoReady(`/threads/private/${threadId}?message=${preCompactionAnchor}`, chatReady(page));
    await latest.waitFor();
    await page.getByText(t("compacting.title"), { exact: true }).first().waitFor();
    const older = await capture(messagesEndpoints.GET, () => loadOlder.click());
    expect(older.requestBody).toMatchObject({ before: ids[rowCount - MESSAGE_PAGE_SIZE] });
    await page.getByText(`Original message ${rowCount - MESSAGE_PAGE_SIZE - 5}`, { exact: true }).waitFor();
    const oldest = await capture(messagesEndpoints.GET, () => loadOlder.click());
    expect(oldest.requestBody).toMatchObject({ before: ids[rowCount - 2 * MESSAGE_PAGE_SIZE] });
    const first = page.getByText("Original message 0", { exact: true });
    await first.scrollIntoViewIfNeeded();
    expect(await first.isVisible()).toBe(true);
    expect(await latest.count()).toBe(1);
    expect(await loadOlder.count()).toBe(0);
    await page.screenshot({ path: ".tmp/e2e/compacted-history.png" });
    await page.getByTitle(t("widget.messages.branch.next")).click();
    await page.getByText("Alternative original branch with its own archived transcript", { exact: true }).waitFor();
    await page.getByTitle(t("widget.messages.branch.next")).click();
    await latest.waitFor();
  });

  e2e.it("GET rejects a thread that does not exist", async ({ open, context, baseUrl, loginAs, uniqueEmail, cleanup }) => {
    const customer = await createE2EUser(uniqueEmail("messages-get-missing"));
    cleanup(() => deleteE2EUser(customer));
    await signInAs({ context, baseUrl, loginAs }, customer);

    const form = await open(messagesEndpoints.GET, {
      query: { threadId: MISSING_THREAD_ID, rootFolderId: DefaultFolderId.PRIVATE },
      ready: (page) => page.waitForLoadState("networkidle"),
    });
    const loaded = await form.firstCall();
    expect(loaded.response.success).toBe(false);
  });

  e2e.it("POST appends a message to the thread", async ({ open, context, baseUrl, loginAs, uniqueEmail, cleanup }) => {
    const customer = await createE2EUser(uniqueEmail("messages-post"));
    cleanup(() => deleteE2EUser(customer));
    const threadId = await seedThread(customer, { rootFolderId: DefaultFolderId.PRIVATE, title: `E2E post ${Date.now()}` });
    await signInAs({ context, baseUrl, loginAs }, customer);

    const form = await open(messagesEndpoints.POST, { query: { threadId } });
    await form.fill({
      rootFolderId: DefaultFolderId.PRIVATE,
      role: ChatMessageRole.USER,
      content: "Typed in the browser",
    });
    const result = await form.submit();
    expect(result.sent).toBe(true);
    if (!result.sent) return;
    expect(result.response.success, JSON.stringify(result.response)).toBe(true);
    if (!result.response.success) return;

    const [row] = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.id, result.response.data.messageId));
    expect(row?.threadId).toBe(threadId);
    expect(row?.content).toBe("Typed in the browser");
  });

  e2e.it("POST blocks an empty message client-side", async ({ open, context, baseUrl, loginAs, uniqueEmail, cleanup }) => {
    const customer = await createE2EUser(uniqueEmail("messages-post-empty"));
    cleanup(() => deleteE2EUser(customer));
    const threadId = await seedThread(customer, { rootFolderId: DefaultFolderId.PRIVATE, title: `E2E post empty ${Date.now()}` });
    await signInAs({ context, baseUrl, loginAs }, customer);

    const form = await open(messagesEndpoints.POST, { query: { threadId } });
    await form.fill({ rootFolderId: DefaultFolderId.PRIVATE });
    const result = await form.submit();
    expect(result.sent).toBe(false);
    if (result.sent) return;
    expect(Object.keys(result.fieldErrors)).toContain("content");
  });
});
