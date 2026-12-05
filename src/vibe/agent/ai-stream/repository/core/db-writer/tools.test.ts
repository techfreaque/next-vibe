import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatMessages, chatThreads, type ToolCall } from "../../../../chat/db";
import { ChatMessageRole } from "../../../../chat/enum";
import { ChatModelId } from "../../../models";

const pg = new PGlite();
const db = drizzle(pg);

const threadId = crypto.randomUUID();
const savedId = crypto.randomUUID();
const missingId = crypto.randomUUID();
const failedId = crypto.randomUUID();
const toolCall: ToolCall = {
  toolCallId: "tool-fixture",
  toolName: "example",
  args: { data: "fixture-argument" },
};
const error = mock<EndpointLogger["error"]>(() => undefined);
const logger: EndpointLogger = {
  isDebugEnabled: false,
  error,
  debug: () => undefined,
  info: () => undefined,
  warn: () => undefined,
  vibe: () => undefined,
};

beforeAll(async () => {
  const originalDatabase = { ...(await import("next-vibe/database")) };
  mock.module("next-vibe/database", () => ({ ...originalDatabase, db }));
  await pg.exec(`
    CREATE TABLE chat_threads (id uuid PRIMARY KEY);
    CREATE TABLE chat_messages (
      id uuid PRIMARY KEY,
      thread_id uuid NOT NULL REFERENCES chat_threads(id) ON DELETE CASCADE,
      role text NOT NULL,
      content text, parent_id uuid REFERENCES chat_messages(id), sequence_id uuid,
      author_id text, author_name text, is_ai boolean DEFAULT false NOT NULL,
      model text, tone text, error_type text, error_message text,
      error_code text, metadata jsonb, upvotes int, downvotes int,
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now(),
      search_vector text, embedding text, embedding_hash text
    );
  `);
  await pg.query("INSERT INTO chat_threads (id) VALUES ($1)", [threadId]);
});

afterAll(async () => {
  await pg.close();
});

it("keeps a committed result and restores a later pending tool during abort", async () => {
  const { restorePendingToolMessage } = await import("./tools");
  const completed = { ...toolCall, result: { saved: true } };
  await db.insert(chatMessages).values({
    id: savedId,
    threadId,
    role: ChatMessageRole.TOOL,
    metadata: { toolCall: completed },
  });
  const common = {
    threadId,
    userId: undefined,
    sequenceId: null,
    model: ChatModelId.GLM_5_3_UNCENSORED,
    toolCall,
    logger,
  };
  await restorePendingToolMessage({
    ...common,
    messageId: savedId,
    parentId: null,
  });
  await restorePendingToolMessage({
    ...common,
    messageId: missingId,
    parentId: savedId,
  });

  const [saved] = await db
    .select({ metadata: chatMessages.metadata })
    .from(chatMessages)
    .where(eq(chatMessages.id, savedId));
  const [restored] = await db
    .select({ parentId: chatMessages.parentId, metadata: chatMessages.metadata })
    .from(chatMessages)
    .where(eq(chatMessages.id, missingId));
  expect(saved?.metadata?.toolCall).toEqual(completed);
  expect(restored?.parentId).toBe(savedId);
  expect(restored?.metadata?.toolCall).toEqual(toolCall);
  expect(error).not.toHaveBeenCalled();
});

it("falls back to the thread's last committed message when parentId is missing on abort", async () => {
  const { restorePendingToolMessage } = await import("./tools");
  const fallbackId = crypto.randomUUID();
  error.mockClear();

  await restorePendingToolMessage({
    messageId: fallbackId,
    threadId,
    parentId: crypto.randomUUID(),
    userId: undefined,
    sequenceId: null,
    model: ChatModelId.GLM_5_3_UNCENSORED,
    toolCall,
    logger,
  });

  const [restored] = await db
    .select({ parentId: chatMessages.parentId })
    .from(chatMessages)
    .where(eq(chatMessages.id, fallbackId));
  expect(restored?.parentId).not.toBeNull();
  expect(error).not.toHaveBeenCalled();
});

it("skips pending-message restoration once thread deletion has committed", async () => {
  const { restorePendingToolMessage } = await import("./tools");
  const deletedThreadId = crypto.randomUUID();
  const pendingId = crypto.randomUUID();
  error.mockClear();

  await pg.query("INSERT INTO chat_threads (id) VALUES ($1)", [deletedThreadId]);
  await db.delete(chatThreads).where(eq(chatThreads.id, deletedThreadId));

  await restorePendingToolMessage({
    messageId: pendingId,
    threadId: deletedThreadId,
    parentId: null,
    userId: undefined,
    sequenceId: null,
    model: ChatModelId.GLM_5_3_UNCENSORED,
    toolCall,
    logger,
  });

  expect(
    await db
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .where(eq(chatMessages.id, pendingId)),
  ).toEqual([]);
  expect(error).not.toHaveBeenCalled();
});

it("sanitizes lone UTF-16 surrogates in tool metadata before JSONB writes", async () => {
  const { restorePendingToolMessage } = await import("./tools");
  const surrogateId = crypto.randomUUID();
  error.mockClear();

  await restorePendingToolMessage({
    messageId: surrogateId,
    threadId,
    parentId: savedId,
    userId: undefined,
    sequenceId: null,
    model: ChatModelId.GLM_5_3_UNCENSORED,
    toolCall: {
      ...toolCall,
      result: { preview: "React with \ud83d" },
    },
    logger,
  });

  const [saved] = await db
    .select({ metadata: chatMessages.metadata })
    .from(chatMessages)
    .where(eq(chatMessages.id, surrogateId));
  const result = saved?.metadata?.toolCall?.result;
  expect(
    typeof result === "object" &&
      result !== null &&
      !Array.isArray(result) &&
      !(result instanceof Date) &&
      typeof result["preview"] === "string" &&
      result["preview"].isWellFormed(),
  ).toBe(true);
  expect(error).not.toHaveBeenCalled();
});

it("createErrorMessage resolves missing parents and skips deleted threads without FK errors", async () => {
  const { MessagesRepository } = await import(
    "../../../../chat/threads/[threadId]/messages/repository"
  );
  const errMsgId = crypto.randomUUID();
  const deletedThreadErrId = crypto.randomUUID();
  const publicUser = {
    isPublic: true as const,
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.PUBLIC],
  };

  await MessagesRepository.createErrorMessage({
    messageId: errMsgId,
    threadId,
    content: "Stream interrupted \ud83d",
    parentId: crypto.randomUUID(),
    user: publicUser,
    errorType: "STREAM_INTERRUPTED",
    logger,
  });

  const [inserted] = await db
    .select({
      parentId: chatMessages.parentId,
      content: chatMessages.content,
    })
    .from(chatMessages)
    .where(eq(chatMessages.id, errMsgId));
  expect(inserted?.parentId).not.toBeNull();
  expect(inserted?.content?.isWellFormed()).toBe(true);

  await MessagesRepository.createErrorMessage({
    messageId: deletedThreadErrId,
    threadId: crypto.randomUUID(),
    content: "Should be dropped",
    parentId: null,
    user: publicUser,
    errorType: "STREAM_INTERRUPTED",
    logger,
  });
  expect(
    await db
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .where(eq(chatMessages.id, deletedThreadErrId)),
  ).toEqual([]);
});

it("logs a real database failure without query parameters", async () => {
  const { restorePendingToolMessage } = await import("./tools");
  error.mockClear();
  await pg.exec(
    `ALTER TABLE chat_messages ADD CONSTRAINT test_reject_failed_id CHECK (id <> '${failedId}'::uuid)`,
  );
  try {
    await restorePendingToolMessage({
      messageId: failedId,
      threadId,
      parentId: savedId,
      userId: undefined,
      sequenceId: null,
      model: ChatModelId.GLM_5_3_UNCENSORED,
      toolCall,
      logger,
    });
    expect(error).toHaveBeenCalledWith(
      "[AI Stream] Failed to save pending tool message on abort",
      expect.objectContaining({ databaseCode: "23514", messageId: failedId }),
    );
    expect(JSON.stringify(error.mock.calls)).not.toContain("fixture-argument");
  } finally {
    await pg.exec(
      "ALTER TABLE chat_messages DROP CONSTRAINT IF EXISTS test_reject_failed_id",
    );
  }
});
