import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatMessages, type ToolCall } from "../../../../chat/db";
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
    CREATE TABLE chat_messages (
      id uuid PRIMARY KEY, thread_id uuid NOT NULL, role text NOT NULL,
      content text, parent_id uuid REFERENCES chat_messages(id), sequence_id uuid,
      author_id text, author_name text, is_ai boolean DEFAULT false NOT NULL,
      model text, tone text, error_type text, error_message text,
      error_code text, metadata jsonb, upvotes int, downvotes int,
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now(),
      search_vector text, embedding text, embedding_hash text
    );
  `);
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

it("logs a real foreign-key failure without query parameters", async () => {
  const { restorePendingToolMessage } = await import("./tools");
  await restorePendingToolMessage({
    messageId: failedId,
    threadId,
    parentId: crypto.randomUUID(),
    userId: undefined,
    sequenceId: null,
    model: ChatModelId.GLM_5_3_UNCENSORED,
    toolCall,
    logger,
  });
  expect(error).toHaveBeenCalledWith(
    "[AI Stream] Failed to save pending tool message on abort",
    expect.objectContaining({ databaseCode: "23503", messageId: failedId }),
  );
  expect(JSON.stringify(error.mock.calls)).not.toContain("fixture-argument");
});
