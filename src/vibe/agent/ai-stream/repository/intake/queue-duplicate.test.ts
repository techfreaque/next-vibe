/**
 * A send whose userMessageId the server already stores is a second copy of
 * the same send (the browser resends once when an upload died on the wire and
 * the first copy may still have arrived). It is answered as accepted: no new
 * message, no second run and no second credit hold, because the stream setup
 * after runAutoQueueBranch is never reached. The queue processor's own run
 * for a message it just dequeued is the exception: that row is stored by
 * design and must reach the stream.
 */

import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { UserPermissionRole } from "../../../../identity/roles/enum";
import { chatMessages, chatThreads } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import definitions from "../../stream/definition";
import { scopedTranslation } from "../../stream/i18n";
import { runAutoQueueBranch } from "./queue";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

describe("runAutoQueueBranch duplicate send", () => {
  // The duplicate check only reads chat tables; a public caller is enough.
  const caller: JWTPublicPayloadType = {
    isPublic: true,
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.PUBLIC],
  };
  const threadId = crypto.randomUUID();
  const storedId = crypto.randomUUID();
  const freshId = crypto.randomUUID();

  const sendData = (
    userMessageId: string,
    operation: "send" | "retry" | "edit" = "send",
  ) => ({
    ...definitions.POST.requestSchema.parse(
      definitions.POST.examples.requests?.default,
    ),
    operation,
    threadId,
    rootFolderId: DefaultFolderId.PRIVATE,
    userMessageId,
  });

  beforeAll(async () => {
    await db.insert(chatThreads).values({
      id: threadId,
      title: "duplicate send test",
      rootFolderId: DefaultFolderId.PRIVATE,
    });
    await db.insert(chatMessages).values({
      id: storedId,
      threadId,
      role: ChatMessageRole.USER,
      content: "already stored",
    });
  }, 60_000);

  afterAll(async () => {
    await db.delete(chatMessages).where(eq(chatMessages.threadId, threadId));
    await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
  });

  const run = (
    userMessageId: string,
    operation: "send" | "retry" | "edit" = "send",
  ) =>
    runAutoQueueBranch({
      data: sendData(userMessageId, operation),
      user: caller,
      userId: undefined,
      t,
      logger,
      fixtureScopeId: undefined,
    });

  it("answers a stored userMessageId as accepted without storing a second message", async () => {
    const result = await run(storedId);
    expect(result?.success).toBe(true);
    if (result?.success) {
      expect(result.data.messageId).toBe(storedId);
    }
    const rows = await db
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .where(eq(chatMessages.threadId, threadId));
    expect(rows).toHaveLength(1);
  });

  for (const operation of ["retry", "edit"] as const) {
    it(`answers a copy of a stored ${operation} as accepted and lets a new one through`, async () => {
      const copy = await run(storedId, operation);
      expect(copy?.success).toBe(true);
      expect(await run(freshId, operation)).toBeNull();
    });
  }

  it("lets the queue processor's dequeued message through to the normal stream path", async () => {
    // The dequeued row is stored by design. Answering it as a duplicate
    // started no run and stranded the message (support report 2026-12-19).
    const result = await runAutoQueueBranch({
      data: sendData(storedId),
      user: caller,
      userId: undefined,
      t,
      logger,
      fixtureScopeId: undefined,
      fromQueue: true,
    });
    expect(result).toBeNull();
  });

  it("lets a new userMessageId on an idle thread through to the normal stream path", async () => {
    expect(await run(freshId)).toBeNull();
  });
});
