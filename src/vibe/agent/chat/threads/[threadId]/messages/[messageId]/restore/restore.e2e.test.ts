import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { describe, expect } from "vitest";

import { toAiSdkMessage } from "../../../../../../ai-stream/repository/context/convert";
import { chatMessages } from "../../../../../db";
import { ChatMessageRole } from "../../../../../enum";
import { getStorageAdapter } from "../../../../../storage";
import { storagePurgeJobs } from "../../../../../storage/storage-purge/db";
import { recordFileDeletion } from "../../../../../storage/storage-purge/file-deletion";
import {
  createE2EUser,
  deleteE2EUser,
  promotePublicChatTestAdmin,
  seedFolder,
  seedMessage,
  seedThread,
  seedThreadFile,
  TINY_PNG,
} from "../../../../../testing/e2e-seed";
import { deriveBranchIndices } from "../../hooks/use-branch-management";
import { MessagesRepository } from "../../repository";
import { groupMessagesBySequence } from "../../widget/message-grouping";
import messageEndpoints from "../definition";
import definitions from "./definition";

const rootFolderId = DefaultFolderId.PUBLIC;

describe("Public message restoration and deletion", () => {
  const e2e = useE2E("agent/chat/restore-message");

  e2e.it("restores a user message and image while reconnecting the original reply", async ({
    cleanup, loginAs, open, uniqueEmail,
  }) => {
    const owner = await createE2EUser(uniqueEmail("restore-owner"));
    cleanup(() => deleteE2EUser(owner));
    const folderId = await seedFolder(owner, rootFolderId, "Recovery test");
    const threadId = await seedThread(owner, { rootFolderId, folderId, published: true, title: "Recovery test" });
    const parentId = await seedMessage(owner, threadId, "Parent");
    const createdAt = new Date();
    const childId = await seedMessage(owner, threadId, "Reply", { parentId, role: ChatMessageRole.ASSISTANT });
    // The reply came after the lost message; in one millisecond they are equal.
    await db
      .update(chatMessages)
      .set({ createdAt: new Date(createdAt.getTime() + 1000) })
      .where(eq(chatMessages.id, childId));
    const messageId = crypto.randomUUID();
    const file = await seedThreadFile(owner, threadId, {
      name: "restore-test.png", mimeType: "image/png", bytes: TINY_PNG,
    });
    cleanup(file.remove);
    const data = {
      authorId: owner.user.id,
      authorName: owner.publicName,
      createdAt: createdAt.toISOString(),
      parentId,
      childId,
      attachmentId: file.fileId,
      content: "Recovered text",
      auditReference: "Test recovery",
    };
    const target = { threadId, messageId };
    const denied = await sendTestRequest({
      endpoint: definitions.POST, user: owner.user, urlPathParams: target, data, toolExecutionContext: undefined,
    });
    expect(denied.success).toBe(false);

    const adminAccount = await createE2EUser(uniqueEmail("public-moderation-admin"));
    cleanup(() => deleteE2EUser(adminAccount));
    const admin = await promotePublicChatTestAdmin(adminAccount);
    const conflict = await sendTestRequest({
      endpoint: definitions.POST, user: admin, urlPathParams: target,
      data: { ...data, parentId: undefined }, toolExecutionContext: undefined,
    });
    expect(conflict.success).toBe(false);

    // Its message was deleted and the file still waits for the purge.
    const purgeJobId = await recordFileDeletion(db, [
      { threadId, filename: file.filename },
    ]);
    expect(purgeJobId).not.toBeNull();
    const queued = await sendTestRequest({
      endpoint: definitions.POST, user: admin, urlPathParams: target, data, toolExecutionContext: undefined,
    });
    await db.delete(storagePurgeJobs).where(eq(storagePurgeJobs.id, purgeJobId ?? crypto.randomUUID()));
    expect(queued).toMatchObject({ success: false, errorType: ErrorResponseTypes.CONFLICT });

    await loginAs(admin);
    const form = await open(definitions.POST, { query: target });
    await form.fill(data);
    const restored = await form.submit();
    expect(restored.sent).toBe(true);
    if (!restored.sent) {
      return;
    }
    expect(restored.response.success, JSON.stringify(restored.response)).toBe(true);
    const logger = createEndpointLogger(false, defaultLocale);
    const history = await MessagesRepository.fetchMessageHistory(threadId, logger, childId);
    expect(history.map((message) => message.id)).toEqual([parentId, messageId, childId]);
    expect(history[1]).toMatchObject({
      authorId: data.authorId,
      authorName: data.authorName,
      role: ChatMessageRole.USER,
      content: data.content,
      createdAt,
      metadata: {
        attachments: [{ id: file.fileId, url: file.url, filename: file.name, size: file.bytes, mimeType: file.mimeType }],
      },
    });
    expect(history[2]?.parentId).toBe(messageId);
    const recovered = history[1];
    const image = recovered?.metadata?.attachments?.[0];
    expect(image).toBeDefined();
    if (recovered && image) {
      // Hydrate the storage-backed image the same way AI history does.
      image.data = (await getStorageAdapter().readFileAsBase64(image.id, threadId)) ?? undefined;
      expect(image.data).toBeTruthy();
      expect(await toAiSdkMessage(recovered, logger)).toMatchObject({
        role: "user",
        content: [{ type: "text", text: data.content }, { type: "image" }],
      });
    }

  });

  e2e.it("reparents every branch while preserving assistant groupings on deletion", async ({ cleanup, uniqueEmail }) => {
    const owner = await createE2EUser(uniqueEmail("delete-chain-owner"));
    cleanup(() => deleteE2EUser(owner));
    const folderId = await seedFolder(owner, rootFolderId, "Branch test");
    const threadId = await seedThread(owner, { rootFolderId, folderId, published: true, title: "Branch test" });
    const parent = await seedMessage(owner, threadId, "Parent");
    const deleted = await seedMessage(owner, threadId, "Delete this", { parentId: parent });
    const first = await seedMessage(owner, threadId, "First response", { parentId: deleted, role: ChatMessageRole.ASSISTANT });
    const continuation = await seedMessage(owner, threadId, "Continuation", { parentId: first, role: ChatMessageRole.ASSISTANT });
    const alternate = await seedMessage(owner, threadId, "Alternate response", { parentId: deleted, role: ChatMessageRole.ASSISTANT });
    const sequenceStart = Date.now();
    for (const [index, id] of [first, continuation, alternate].entries()) {
      await db
        .update(chatMessages)
        .set({
          sequenceId: id === alternate ? alternate : first,
          createdAt: new Date(sequenceStart + index),
        })
        .where(eq(chatMessages.id, id));
    }
    const adminAccount = await createE2EUser(uniqueEmail("branch-admin"));
    cleanup(() => deleteE2EUser(adminAccount));
    const result = await sendTestRequest({
      endpoint: messageEndpoints.DELETE,
      user: await promotePublicChatTestAdmin(adminAccount),
      urlPathParams: { threadId, messageId: deleted },
      data: { rootFolderId },
      toolExecutionContext: undefined,
    });
    expect(result.success, JSON.stringify(result)).toBe(true);
    const rows = await db.select().from(chatMessages).where(eq(chatMessages.threadId, threadId));
    expect(rows).toHaveLength(4);
    expect(rows.find((row) => row.id === first)?.parentId).toBe(parent);
    expect(rows.find((row) => row.id === alternate)?.parentId).toBe(parent);
    expect(rows.find((row) => row.id === continuation)?.parentId).toBe(first);
    expect(deriveBranchIndices(rows, continuation)[parent]).toBe(0);
    expect(deriveBranchIndices(rows, alternate)[parent]).toBe(1);
    expect(groupMessagesBySequence(rows).find((group) => group.sequenceId === first)).toMatchObject({
      primary: { id: first },
      continuations: [{ id: continuation }],
    });
    const logger = createEndpointLogger(false, defaultLocale);
    const history = await MessagesRepository.fetchMessageHistory(threadId, logger, alternate);
    expect(history.map((message) => message.id)).toEqual([parent, alternate]);
  });
});
