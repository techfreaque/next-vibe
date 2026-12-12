import { PGlite } from "@electric-sql/pglite";
import { afterAll, expect, mock, test } from "bun:test";
import { type Table, getTableColumns, getTableName } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import * as database from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";

import { ChatMessageRole, ThreadStreamingState } from "../../../enum";

const pg = new PGlite();
const db = drizzle(pg);
void mock.module("next-vibe/database", () => ({ ...database, db }));
const emit = mock<(event: string) => void>();
const emitFolder = mock<(event: string) => void>();
void mock.module("./emitter", () => ({ createMessagesEmitter: () => emit }));
void mock.module("../../../folder-contents/[rootFolderId]/emitter", () => ({
  createFolderContentsEmitter: () => emitFolder,
}));

async function createFixtureTable(
  table: Table,
  constraints: string,
): Promise<void> {
  const columns = Object.values(getTableColumns(table)).map(
    (column) =>
      `"${column.name}" ${column.name === "embedding" ? "text" : column.getSQLType()}`,
  );
  await pg.exec(
    `CREATE TABLE "${getTableName(table)}" (${columns.join(", ")}, ${constraints})`,
  );
}

afterAll(async () => {
  await pg.close();
});

test("mirror write failures log SQLSTATE and keep existing event delivery", async () => {
  const { chatMessages, chatThreads } = await import("../../../db");
  const rejectedParentId = crypto.randomUUID();
  await createFixtureTable(
    chatThreads,
    "PRIMARY KEY (id), CHECK (origin_instance_id <> 'rejected-origin'), CHECK (streaming_state NOT IN ('waiting', 'idle'))",
  );
  await createFixtureTable(
    chatMessages,
    `PRIMARY KEY (id), CHECK ((metadata->>'totalTokens')::int >= 0),
     CHECK (id <> '${rejectedParentId}'),
     FOREIGN KEY (parent_id) REFERENCES chat_messages(id)`,
  );
  await pg.exec(
    "ALTER TABLE chat_threads ALTER streaming_state SET DEFAULT 'streaming'",
  );
  const { MessagesRemoteRepository } = await import("./repository");
  const error = mock<EndpointLogger["error"]>();
  const warn = mock<EndpointLogger["warn"]>();
  const logger = { ...createEndpointLogger(false, defaultLocale), error, warn };
  const threadId = crypto.randomUUID();
  const messageId = crypto.randomUUID();
  const context: Omit<
    Parameters<typeof MessagesRemoteRepository.applyRemoteMessageCreated>[0],
    "responseData"
  > = {
    user: {
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      isPublic: false,
      roles: [],
    },
    requestData: {},
    payload: undefined,
    urlPathParams: { threadId },
    instanceId: "fixture-local",
    originInstanceId: "fixture-peer",
    locale: defaultLocale,
    logger,
    isServer: true,
  };
  const message = {
    id: messageId,
    threadId,
    role: ChatMessageRole.ASSISTANT,
    content: "private fixture message",
    parentId: null,
    sequenceId: null,
    authorId: null,
    authorName: null,
    isAI: true,
    model: null,
    skill: null,
    metadata: null,
    errorType: null,
    errorMessage: null,
    errorCode: null,
    upvotes: 0,
    downvotes: 0,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-01T00:00:00Z"),
  };
  const responseData = {
    messages: [message],
    streamingState: ThreadStreamingState.STREAMING,
  };
  await MessagesRemoteRepository.applyRemoteMessageCreated({
    ...context,
    responseData,
  });
  await MessagesRemoteRepository.applyRemoteMessageCreated({
    ...context,
    responseData,
  });
  expect(error).not.toHaveBeenCalled();
  expect(emitFolder.mock.calls.map(([event]) => event)).toEqual([
    "thread-created",
  ]);

  await MessagesRemoteRepository.applyRemoteMessageCreated({
    ...context,
    originInstanceId: "rejected-origin",
    responseData: {
      ...responseData,
      streamingState: ThreadStreamingState.WAITING,
    },
  });
  await MessagesRemoteRepository.applyRemoteStreamingStateChanged({
    ...context,
    responseData: { streamingState: ThreadStreamingState.WAITING },
  });
  await MessagesRemoteRepository.applyRemoteTokensUpdated({
    ...context,
    responseData: {
      messages: [{ id: messageId, metadata: { totalTokens: -1 } }],
    },
  });
  await MessagesRemoteRepository.applyRemoteMessageCreated({
    ...context,
    responseData: {
      ...responseData,
      messages: [{ ...message, parentId: rejectedParentId }],
    },
  });
  await MessagesRemoteRepository.applyRemoteStreamFinished({
    ...context,
    responseData: { streamingState: ThreadStreamingState.IDLE },
  });
  expect(error.mock.calls).toEqual(
    [
      "insert-thread-stub",
      "update-message-created-streaming-state",
      "update-streaming-state",
      "upsert-message-token-metadata",
      "insert-parent-stub",
    ].map((operation) => [
      "[MessagesRemote] Mirror database write failed",
      { operation, errorCode: "23514" },
    ]),
  );
  expect(warn.mock.calls).toEqual([
    [
      "[MessagesRemote] message-created upsert failed — mirror row incomplete",
      { operation: "upsert-message", errorCode: "23503" },
    ],
    [
      "[messages/repository] stream-finished: failed to mark thread idle",
      { operation: "mark-stream-finished", errorCode: "23514" },
    ],
  ]);
  expect(emit.mock.calls.map(([event]) => event)).toEqual([
    "message-created",
    "message-created",
    "message-created",
    "streaming-state-changed",
    "tokens-updated",
    "message-created",
    "stream-finished",
  ]);
});
