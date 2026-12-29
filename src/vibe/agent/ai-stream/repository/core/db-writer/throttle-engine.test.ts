/**
 * advanceQueuedMessages must never close a parentId cycle.
 *
 * Prod 2026-11-25: a message stayed queued after its run ended, the user
 * replied UNDER it, and the next stream's frontier (a descendant of the queued
 * row) became its new parent: user -> queued -> tool -> assistant -> user.
 * Rendering that thread pinned the Next.js renderer at 100% CPU on both nodes.
 */

import { eq, inArray } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";

import { chatMessages, chatThreads } from "../../../../chat/db";
import { ChatMessageRole } from "../../../../chat/enum";
import { createMessagesEmitter } from "../../../../chat/threads/[threadId]/messages/emitter";
import { ThrottleEngine } from "./throttle-engine";

const logger = createEndpointLogger(false, defaultLocale);

describe("ThrottleEngine.advanceQueuedMessages", () => {
  let admin: JwtPrivatePayloadType;
  const threadId = crypto.randomUUID();
  const ids = {
    root: crypto.randomUUID(),
    firstAnswer: crypto.randomUUID(),
    queuedWithReply: crypto.randomUUID(),
    replyUnderQueued: crypto.randomUUID(),
    frontier: crypto.randomUUID(),
    queuedPlain: crypto.randomUUID(),
    queuedOtherBranch: crypto.randomUUID(),
    replyOtherBranch: crypto.randomUUID(),
  };

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    const at = (s: number): Date => new Date(Date.now() - 60_000 + s * 1000);
    await db.insert(chatThreads).values({
      id: threadId,
      userId: admin.id,
      leadId: admin.leadId,
      title: "queued cycle guard test",
      rootFolderId: DefaultFolderId.PRIVATE,
    });
    await db.insert(chatMessages).values([
      {
        id: ids.root,
        threadId,
        role: ChatMessageRole.USER,
        content: "first",
        createdAt: at(1),
        updatedAt: at(1),
      },
      {
        id: ids.firstAnswer,
        threadId,
        role: ChatMessageRole.ASSISTANT,
        content: "answer",
        isAI: true,
        parentId: ids.root,
        createdAt: at(2),
        updatedAt: at(2),
      },
      {
        // Still flagged queued, but the user already replied under it.
        id: ids.queuedWithReply,
        threadId,
        role: ChatMessageRole.USER,
        content: "queued",
        parentId: ids.firstAnswer,
        metadata: { isQueued: true },
        createdAt: at(3),
        updatedAt: at(3),
      },
      {
        id: ids.replyUnderQueued,
        threadId,
        role: ChatMessageRole.USER,
        content: "reply under queued",
        parentId: ids.queuedWithReply,
        createdAt: at(4),
        updatedAt: at(4),
      },
      {
        id: ids.frontier,
        threadId,
        role: ChatMessageRole.ASSISTANT,
        content: "streaming",
        isAI: true,
        parentId: ids.replyUnderQueued,
        createdAt: at(5),
        updatedAt: at(5),
      },
      {
        // A normal queued message (no descendants) keeps rolling forward.
        id: ids.queuedPlain,
        threadId,
        role: ChatMessageRole.USER,
        content: "plain queued",
        parentId: ids.firstAnswer,
        metadata: { isQueued: true },
        createdAt: at(6),
        updatedAt: at(6),
      },
      {
        // Queued on ANOTHER branch, replied under there (prod 2026-12-06,
        // thread 1ef47656): moving it carried the reply subtree over here.
        id: ids.queuedOtherBranch,
        threadId,
        role: ChatMessageRole.USER,
        content: "queued on another branch",
        parentId: ids.root,
        metadata: { isQueued: true },
        createdAt: at(7),
        updatedAt: at(7),
      },
      {
        id: ids.replyOtherBranch,
        threadId,
        role: ChatMessageRole.USER,
        content: "reply on the other branch",
        parentId: ids.queuedOtherBranch,
        createdAt: at(8),
        updatedAt: at(8),
      },
    ]);
  }, 60_000);

  afterAll(async () => {
    await db
      .delete(chatMessages)
      .where(inArray(chatMessages.id, Object.values(ids)));
    await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
  });

  it("skips queued ancestors of the frontier and replied-under rows, advances the rest", async () => {
    const engine = new ThrottleEngine({
      isIncognito: false,
      logger,
      creditsT: creditsScopedTranslation.scopedT(defaultLocale).t,
      locale: defaultLocale,
      wsEmit: createMessagesEmitter(logger, admin, {
        threadId,
        rootFolderId: DefaultFolderId.PRIVATE,
      }),
      emitTitle: () => undefined,
    });

    engine.advanceQueuedMessages(threadId, ids.frontier);

    // Fire-and-forget: poll until the plain queued row moved.
    let parents = new Map<string, string | null>();
    for (let attempt = 0; attempt < 50; attempt++) {
      const rows = await db
        .select({ id: chatMessages.id, parentId: chatMessages.parentId })
        .from(chatMessages)
        .where(
          inArray(chatMessages.id, [
            ids.queuedPlain,
            ids.queuedWithReply,
            ids.queuedOtherBranch,
          ]),
        );
      parents = new Map(rows.map((r) => [r.id, r.parentId]));
      if (parents.get(ids.queuedPlain) === ids.frontier) {
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    expect(parents.get(ids.queuedPlain)).toBe(ids.frontier);
    // Moving it under the frontier would close the cycle.
    expect(parents.get(ids.queuedWithReply)).toBe(ids.firstAnswer);
    // Replied under on its own branch: stays where the user left it.
    expect(parents.get(ids.queuedOtherBranch)).toBe(ids.root);
  });

  it("stores a running answer while it streams, however fast its deltas come", async () => {
    const intervalMs = 200;
    const engine = new ThrottleEngine(
      {
        isIncognito: false,
        logger,
        creditsT: creditsScopedTranslation.scopedT(defaultLocale).t,
        locale: defaultLocale,
        wsEmit: createMessagesEmitter(logger, admin, {
          threadId,
          rootFolderId: DefaultFolderId.PRIVATE,
        }),
        emitTitle: () => undefined,
      },
      intervalMs,
    );
    const stored = async (): Promise<string> => {
      const [row] = await db
        .select({ content: chatMessages.content })
        .from(chatMessages)
        .where(eq(chatMessages.id, ids.frontier));
      return row?.content ?? "";
    };
    // A delta every 20 ms, never a pause as long as the write interval.
    let content = " ";
    const sent: { at: number; length: number }[] = [];
    const startedAt = Date.now();
    let checked = 0;
    while (Date.now() - startedAt < 3_000) {
      content += `w${sent.length} `;
      engine.scheduleUpdate(ids.frontier, content);
      sent.push({ at: Date.now(), length: content.length });
      await new Promise((resolve) => setTimeout(resolve, 20));
      if (sent.length % 25 === 0) {
        const askedAt = Date.now();
        const text = await stored();
        // Positions of content-delta count from the start: nothing trimmed.
        expect(content.startsWith(text)).toBe(true);
        const due = sent.findLast(({ at }) => at < askedAt - 5 * intervalMs);
        if (due) {
          expect(text.length).toBeGreaterThanOrEqual(due.length);
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(0);
    await engine.flush(ids.frontier);
    expect(await stored()).toBe(content.trim());
  });

  it("names a text the database refused until a later write lands", async () => {
    const engine = new ThrottleEngine({
      isIncognito: false,
      logger,
      creditsT: creditsScopedTranslation.scopedT(defaultLocale).t,
      locale: defaultLocale,
      wsEmit: createMessagesEmitter(logger, admin, {
        threadId,
        rootFolderId: DefaultFolderId.PRIVATE,
      }),
      emitTitle: () => undefined,
    });
    const update = vi.spyOn(db, "update").mockImplementationOnce(() => {
      // eslint-disable-next-line restricted/restricted-syntax -- a failing driver
      throw Object.assign(new Error("value too long"), { code: "22001" });
    });
    await engine.writeNow(ids.frontier, "first");
    update.mockRestore();
    expect([...engine.unsaved.keys()]).toEqual([ids.frontier]);

    // A NUL character is stored as a replacement, never refused.
    await engine.writeNow(ids.frontier, "second\u0000");
    expect(engine.unsaved.size).toBe(0);
    const [row] = await db
      .select({ content: chatMessages.content })
      .from(chatMessages)
      .where(eq(chatMessages.id, ids.frontier));
    expect(row?.content).toBe("second\uFFFD");
  });
});
