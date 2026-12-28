/**
 * Chat history import endpoint: creates private threads in one folder with
 * original timestamps and no model id, re-import skips existing threads,
 * guests are rejected.
 */

import { randomUUID } from "node:crypto";

import { afterAll, describe, expect, it } from "bun:test";
import { asc, eq, inArray } from "drizzle-orm";
import { zipSync } from "fflate";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { chatFolders, chatMessages, chatThreads } from "../../db";
import { ChatMessageRole } from "../../enum";
import { getStorageAdapter } from "../../storage";
import uploadDefinitions from "../../uploads/definition";
import { decodeUploadSessionToken } from "../../uploads/token";
import definitions from "./definition";
import { ChatImportSource } from "./enum";

const IMPORT_TEST_TIMEOUT_MS = 60_000;
const disposableUsers: string[] = [];
afterAll(async () => {
  for (const userId of disposableUsers) {
    await deleteTestUser(userId);
  }
});

const CLAUDE_FILE = JSON.stringify([
  {
    uuid: "claude-conv-1",
    name: "Lisbon plan",
    created_at: "2025-03-01T10:00:00.000Z",
    updated_at: "2025-03-01T10:01:00.000Z",
    chat_messages: [
      {
        sender: "human",
        text: "Plan three days in Lisbon.",
        created_at: "2025-03-01T10:00:00.000Z",
      },
      {
        sender: "assistant",
        content: [{ type: "text", text: "Day 1: Alfama and the castle." }],
        created_at: "2025-03-01T10:00:05.000Z",
      },
    ],
  },
  {
    uuid: "claude-conv-2",
    name: "Empty",
    created_at: "2025-03-02T10:00:00.000Z",
    chat_messages: [],
  },
]);

describe("chat-import endpoint", () => {
  it("imports a Claude export once and skips it the second time", async () => {
    const created = await createTestUser(
      `chat-import-${randomUUID()}@example.invalid`,
      "Import Tester",
    );
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    const user = created.data.user;
    disposableUsers.push(user.id);

    const zip = new File([zipSync({ "conversations.json": new TextEncoder().encode(CLAUDE_FILE) })], "export.zip", { type: "application/zip" });
    const started = await sendTestRequest({
      endpoint: uploadDefinitions.POST,
      toolExecutionContext: undefined,
      user,
      data: {
        threadId: randomUUID(),
        rootFolderId: DefaultFolderId.PRIVATE,
        filename: zip.name,
        mimeType: zip.type,
        size: zip.size,
        purpose: "chat-import",
      },
    });
    expect(started.success).toBe(true);
    if (!started.success) {
      return;
    }
    const uploadToken = started.data.uploadToken;
    const part = await sendTestRequest({
      endpoint: uploadDefinitions.PUT,
      toolExecutionContext: undefined,
      user,
      data: { uploadToken, partNumber: 1, chunk: zip },
    });
    expect(part.success).toBe(true);
    if (!part.success) {
      return;
    }
    const data = { uploadToken, parts: [{ partNumber: 1, etag: part.data.etag }] };
    const attachmentComplete = await sendTestRequest({
      endpoint: uploadDefinitions.PATCH,
      toolExecutionContext: undefined,
      user,
      data,
    });
    expect(attachmentComplete.success).toBe(false);
    const first = await sendTestRequest({
      endpoint: definitions.POST,
      toolExecutionContext: undefined,
      data,
      user,
    });
    expect(first.success).toBe(true);
    if (!first.success) {
      return;
    }
    expect(first.data.source).toBe(ChatImportSource.CLAUDE);
    expect(first.data.imported).toBe(1);
    expect(first.data.messages).toBe(2);
    expect(first.data.failed).toBe(1);
    expect(first.data.failedChatNames).toBe("Empty");
    const session = decodeUploadSessionToken(uploadToken);
    expect(session.ok).toBe(true);
    if (session.ok) {
      const adapter = getStorageAdapter();
      expect(await adapter.getFileMetadata(session.session.fileId, session.session.threadId)).toBeNull();
      expect(await adapter.getFileStat(session.session.threadId, session.session.storedFilename)).toBeNull();
    }
    expect(first.data.duplicates).toBe(0);
    expect(first.data.folderUrl).toContain(
      `/threads/${DefaultFolderId.PRIVATE}/${first.data.folderId}`,
    );

    const [folder] = await db
      .select()
      .from(chatFolders)
      .where(eq(chatFolders.id, first.data.folderId));
    expect(folder?.userId).toBe(user.id);
    expect(folder?.rootFolderId).toBe(DefaultFolderId.PRIVATE);
    expect(folder?.name).toBe("Imported from Claude");

    const threads = await db
      .select()
      .from(chatThreads)
      .where(eq(chatThreads.folderId, first.data.folderId));
    expect(threads).toHaveLength(1);
    const [thread] = threads;
    expect(thread?.title).toBe("Lisbon plan");
    expect(thread?.userId).toBe(user.id);
    expect(thread?.rootFolderId).toBe(DefaultFolderId.PRIVATE);
    expect(thread?.createdAt.toISOString()).toBe("2025-03-01T10:00:00.000Z");
    expect(thread?.updatedAt.toISOString()).toBe("2025-03-01T10:01:00.000Z");

    const messages = await db
      .select({
        id: chatMessages.id,
        role: chatMessages.role,
        content: chatMessages.content,
        parentId: chatMessages.parentId,
        model: chatMessages.model,
        isAI: chatMessages.isAI,
        createdAt: chatMessages.createdAt,
      })
      .from(chatMessages)
      .where(inArray(chatMessages.threadId, threads.map((t) => t.id)))
      .orderBy(asc(chatMessages.createdAt));
    expect(messages.map((m) => m.role)).toEqual([
      ChatMessageRole.USER,
      ChatMessageRole.ASSISTANT,
    ]);
    expect(messages[0]?.parentId).toBeNull();
    expect(messages[1]?.parentId).toBe(messages[0]?.id ?? "");
    expect(messages[1]?.model).toBeNull();
    expect(messages[1]?.isAI).toBe(true);
    expect(messages[1]?.content).toBe("Day 1: Alfama and the castle.");
    expect(messages[1]?.createdAt.toISOString()).toBe(
      "2025-03-01T10:00:05.000Z",
    );

    // CLI sends raw JSON: same conversations, nothing new.
    const second = await sendTestRequest({
      endpoint: definitions.POST,
      toolExecutionContext: undefined,
      data: { conversations: CLAUDE_FILE },
      user,
    });
    expect(second.success).toBe(true);
    if (!second.success) {
      return;
    }
    expect(second.data.imported).toBe(0);
    expect(second.data.duplicates).toBe(1);
    expect(second.data.folderId).toBe(first.data.folderId);
    const after = await db
      .select({ id: chatThreads.id })
      .from(chatThreads)
      .where(eq(chatThreads.folderId, first.data.folderId));
    expect(after).toHaveLength(1);
  }, IMPORT_TEST_TIMEOUT_MS);

  it("rejects guests", async () => {
    const guest: JWTPublicPayloadType = {
      isPublic: true,
      leadId: randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    };
    const result = await sendTestRequest({
      endpoint: definitions.POST,
      toolExecutionContext: undefined,
      data: definitions.POST.requestSchema.parse({ conversations: CLAUDE_FILE }),
      user: guest,
    });
    expect(result.success).toBe(false);
  });
});
