/**
 * A send whose userMessageId the server already stores is a second copy of
 * the same send (the browser resends once when an upload died on the wire and
 * the first copy may still have arrived). It is answered as accepted: no new
 * message, no second run and no second credit hold, because the stream setup
 * after runAutoQueueBranch is never reached. A run for a
 * dequeued message holds the thread already and never asks this branch.
 */

import { eq } from "drizzle-orm";
import { leads } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { UserPermissionRole } from "../../../../identity/roles/enum";
import { chatMessages, chatThreads } from "../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";
import definitions from "../../stream/definition";
import { scopedTranslation } from "../../stream/i18n";
import { stopMessage } from "../setup/early-stop";
import { releaseOwnedRun } from "../run-state/run-heartbeat";
import { QueueRegistry } from "../run-state/stream";
import { runAutoQueueBranch } from "./queue";
import { admitSend, type TurnLease } from "./turn-admission";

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
    await db.insert(leads).values({
      id: caller.leadId,
      email: null,
      businessName: "",
      status: LeadStatus.NEW,
      source: LeadSource.WEBSITE,
      country: "GLOBAL",
      language: "en",
    });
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
    await db.delete(leads).where(eq(leads.id, caller.leadId));
  });

  const run = (
    userMessageId: string,
    operation: "send" | "retry" | "edit" = "send",
    lease: TurnLease = {},
  ) =>
    runAutoQueueBranch({
      data: sendData(userMessageId, operation),
      user: caller,
      userId: undefined,
      t,
      logger,
      fixtureScopeId: undefined,
      lease,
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

  it("lets a new userMessageId on an idle thread through to the normal stream path", async () => {
    const lease: TurnLease = {};
    expect(await run(freshId, "send", lease)).toBeNull();
    // The send holds the thread from here on: no other request can start.
    const [thread] = await db
      .select({
        state: chatThreads.streamingState,
        runId: chatThreads.streamingRunId,
      })
      .from(chatThreads)
      .where(eq(chatThreads.id, threadId));
    expect(thread).toEqual({
      state: ThreadStreamingState.STREAMING,
      runId: lease.claim?.runId ?? "no claim",
    });
    releaseOwnedRun(lease.claim?.runId ?? "");
  });

  // Stop on a phone whose upload hangs, while the chat answers on a laptop:
  // the running turn took the late message in and answered it.
  for (const isStopped of [true, false]) {
    it(`${isStopped ? "stores a stopped message without letting" : "lets"} the running turn take it`, async () => {
      const busyId = crypto.randomUUID();
      const messageId = crypto.randomUUID();
      await db.insert(chatThreads).values({
        id: busyId,
        title: "busy thread",
        rootFolderId: DefaultFolderId.BACKGROUND,
        leadId: caller.leadId,
      });
      const other = await admitSend(busyId, logger);
      if (other === "wait") {
        return expect.fail("The empty thread should be free");
      }
      try {
        if (isStopped) {
          await stopMessage(caller, messageId);
        }
        const result = await runAutoQueueBranch({
          data: {
            ...sendData(messageId),
            threadId: busyId,
            rootFolderId: DefaultFolderId.BACKGROUND,
            parentMessageId: null,
          },
          user: caller,
          userId: undefined,
          t,
          logger,
          fixtureScopeId: undefined,
          lease: {},
        });
        expect(result?.success).toBe(true);
        const [row] = await db
          .select({ metadata: chatMessages.metadata })
          .from(chatMessages)
          .where(eq(chatMessages.id, messageId));
        expect(row?.metadata?.isQueued === true).toBe(!isStopped);
        expect(QueueRegistry.remove(busyId, messageId)).toBe(!isStopped);
      } finally {
        releaseOwnedRun(other?.runId ?? "");
        await db.delete(chatMessages).where(eq(chatMessages.threadId, busyId));
        await db.delete(chatThreads).where(eq(chatThreads.id, busyId));
      }
    });
  }
});
