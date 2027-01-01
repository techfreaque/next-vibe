import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import {
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { EmitResult } from "next-vibe/realtime/core/structured-events";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";

import { chatMessages, type ToolCall } from "../../../../chat/db";
import { ChatMessageRole } from "../../../../chat/enum";
import { ChatModelId } from "../../../models";

const pg = new PGlite();
const db = drizzle(pg);

const info = mock<EndpointLogger["info"]>(() => undefined);
const warn = mock<EndpointLogger["warn"]>(() => undefined);
const error = mock<EndpointLogger["error"]>(() => undefined);
const logger: EndpointLogger = {
  isDebugEnabled: false,
  error,
  debug: () => undefined,
  info,
  warn,
  vibe: () => undefined,
};
const locale = "en-US";
const model = ChatModelId.GLM_5_3_UNCENSORED;
const toolCall: ToolCall = {
  toolCallId: "parent-miss-fixture",
  toolName: "example",
  args: { data: "fixture-argument" },
};

beforeAll(async () => {
  const originalDatabase = { ...(await import("next-vibe/database")) };
  mock.module("next-vibe/database", () => ({ ...originalDatabase, db }));
  await pg.exec(`
    CREATE TABLE chat_threads (
      id uuid PRIMARY KEY, root_folder_id text DEFAULT 'private',
      streaming_state text DEFAULT 'streaming', streaming_run_id text,
      folder_id uuid,
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE chat_messages (
      id uuid PRIMARY KEY,
      thread_id uuid NOT NULL REFERENCES chat_threads(id) ON DELETE CASCADE,
      role text NOT NULL,
      content text,
      parent_id uuid CONSTRAINT chat_messages_parent_id_chat_messages_id_fk
        REFERENCES chat_messages(id) ON DELETE CASCADE,
      sequence_id uuid, author_id text, author_name text,
      is_ai boolean DEFAULT false NOT NULL, model text, tone text,
      error_type text, error_message text, error_code text, metadata jsonb,
      upvotes int, downvotes int,
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now(),
      search_vector text, embedding text, embedding_hash text
    );
  `);
});

afterAll(async () => {
  await pg.close();
});

/** Delete a row right before the next write transaction opens. */
function deleteBeforeNextWrite(messageId: string): void {
  const realTransaction = db.transaction.bind(db);
  spyOn(db, "transaction").mockImplementationOnce(async (run, config) => {
    await pg.query("DELETE FROM chat_messages WHERE id = $1", [messageId]);
    return realTransaction(run, config);
  });
}

async function newRun(initialParentLanded?: true): Promise<{
  threadId: string;
  userMessageId: string;
  ctx: import("../../run-state/stream").ToolExecutionContextImpl;
}> {
  const stream = await import("../../run-state/stream");
  const threadId = crypto.randomUUID();
  const userMessageId = crypto.randomUUID();
  await pg.query("INSERT INTO chat_threads (id) VALUES ($1)", [threadId]);
  await pg.query(
    "INSERT INTO chat_messages (id, thread_id, role) VALUES ($1, $2, 'user')",
    [userMessageId, threadId],
  );
  const ctx = new stream.ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: userMessageId,
    initialParentLanded,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: false,
    logger,
    creditsT: creditsScopedTranslation.scopedT(locale).t,
    locale,
    wsEmit: (): EmitResult => ({
      delivered: false,
      relayed: false,
      dropped: true,
    }),
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  return { threadId, userMessageId, ctx };
}

it("re-attaches to the run's nearest surviving message after a mid-run delete", async () => {
  info.mockClear();
  warn.mockClear();
  const { threadId, userMessageId, ctx } = await newRun();
  const writer = ctx.dbWriter;
  const assistantId = crypto.randomUUID();
  const firstToolId = crypto.randomUUID();
  const placeholderId = crypto.randomUUID();
  const secondToolId = crypto.randomUUID();
  const common = { threadId, userId: undefined, model, skill: "default" };

  await writer.emitMessageCreated({
    ...common,
    messageId: assistantId,
    content: "answer",
    parentId: userMessageId,
    sequenceId: ctx.sequenceId,
  });
  await writer.emitToolCall({
    ...common,
    toolMessageId: firstToolId,
    parentId: assistantId,
    sequenceId: ctx.sequenceId,
    toolCall,
  });
  writer.stepIndex = 1;
  writer.stepAttempt = 2;
  await writer.emitPlaceholderAssistantMessage({
    ...common,
    messageId: placeholderId,
    parentId: firstToolId,
    sequenceId: ctx.sequenceId,
  });
  // The user deletes the empty bubble while the run keeps going.
  await db.delete(chatMessages).where(eq(chatMessages.id, placeholderId));

  await writer.emitToolCall({
    ...common,
    toolMessageId: secondToolId,
    parentId: placeholderId,
    sequenceId: ctx.sequenceId,
    toolCall: { ...toolCall, toolCallId: "parent-miss-second" },
  });

  const [row] = await db
    .select({ parentId: chatMessages.parentId })
    .from(chatMessages)
    .where(eq(chatMessages.id, secondToolId));
  expect(row?.parentId).toBe(firstToolId);
  expect(warn).not.toHaveBeenCalled();
  const outcome = info.mock.calls.find(
    ([message]) => message === OperationalOutcome.CHAT_RUN_PARENT_DELETED,
  );
  expect(outcome?.[1]).toMatchObject({
    requestedParentId: placeholderId,
    resolvedParentId: firstToolId,
    fallback: "run-ancestor",
    parentEvidence: {
      parentWrittenThisRun: "placeholder",
      parentLandedThisRun: true,
      runAncestorIds: [firstToolId, assistantId, userMessageId],
      stepIndex: 1,
      providerAttempt: 2,
    },
  });
});

it("keeps the answer on its branch when a mid-stream summary is deleted", async () => {
  info.mockClear();
  warn.mockClear();
  const { threadId, userMessageId, ctx } = await newRun();
  const summaryId = crypto.randomUUID();
  const otherBranchId = crypto.randomUUID();
  const answerId = crypto.randomUUID();
  const common = { threadId, userId: undefined, model, skill: "default" };
  await ctx.dbWriter.emitCompactingMessageCreated({
    ...common,
    messageId: summaryId,
    parentId: userMessageId,
    sequenceId: crypto.randomUUID(),
    messagesToCompact: [],
    createdAt: new Date(),
    containsMediaReferences: false,
  });
  await pg.query(
    "INSERT INTO chat_messages (id, thread_id, role, created_at) VALUES ($1, $2, 'user', now() + interval '1 minute')",
    [otherBranchId, threadId],
  );
  await db.delete(chatMessages).where(eq(chatMessages.id, summaryId));

  await ctx.dbWriter.emitMessageCreated({
    ...common,
    messageId: answerId,
    parentId: summaryId,
    content: "answer",
    sequenceId: ctx.sequenceId,
  });

  const [row] = await db
    .select({ parentId: chatMessages.parentId })
    .from(chatMessages)
    .where(eq(chatMessages.id, answerId));
  expect(row?.parentId).toBe(userMessageId);
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.CHAT_RUN_PARENT_DELETED,
    expect.objectContaining({
      requestedParentId: summaryId,
      resolvedParentId: userMessageId,
      fallback: "run-ancestor",
      parentEvidence: expect.objectContaining({
        parentWrittenThisRun: "compaction",
        parentLandedThisRun: true,
      }),
    }),
  );
});

it("keeps the warning for a parent id the run never wrote", async () => {
  info.mockClear();
  warn.mockClear();
  const { threadId, userMessageId, ctx } = await newRun();
  const unknownId = crypto.randomUUID();
  const toolId = crypto.randomUUID();

  await ctx.dbWriter.emitToolCall({
    threadId,
    userId: undefined,
    model,
    skill: "default",
    toolMessageId: toolId,
    parentId: unknownId,
    sequenceId: ctx.sequenceId,
    toolCall,
  });

  const [row] = await db
    .select({ parentId: chatMessages.parentId })
    .from(chatMessages)
    .where(eq(chatMessages.id, toolId));
  expect(row?.parentId).toBe(userMessageId);
  expect(warn.mock.calls[0]?.[0]).toBe(
    "createToolMessage: parent not found, using last committed message",
  );
  expect(warn.mock.calls[0]?.[1]).toMatchObject({
    requestedParentId: unknownId,
    fallback: "last-committed",
    parentEvidence: {
      parentWrittenThisRun: null,
      parentLandedThisRun: null,
      runAncestorIds: [],
      stepIndex: 0,
      providerAttempt: 1,
    },
  });
});

it("a turn parent deleted before the first answer write is a mid-run delete, not a missing write", async () => {
  info.mockClear();
  warn.mockClear();
  // Setup awaited this request's user-message insert (landed), then the user
  // deleted that message while the model was still thinking.
  const { threadId, userMessageId, ctx } = await newRun(true);
  await db.delete(chatMessages).where(eq(chatMessages.id, userMessageId));
  const assistantId = crypto.randomUUID();

  await ctx.dbWriter.emitMessageCreated({
    threadId,
    userId: undefined,
    model,
    skill: "default",
    messageId: assistantId,
    content: "answer",
    parentId: userMessageId,
    sequenceId: ctx.sequenceId,
  });

  const [row] = await db
    .select({ parentId: chatMessages.parentId })
    .from(chatMessages)
    .where(eq(chatMessages.id, assistantId));
  expect(row).toBeDefined();
  expect(row?.parentId).toBeNull();
  expect(warn).not.toHaveBeenCalled();
  const outcome = info.mock.calls.find(
    ([message]) => message === OperationalOutcome.CHAT_RUN_PARENT_DELETED,
  );
  expect(outcome?.[1]).toMatchObject({
    requestedParentId: userMessageId,
    parentLookup: "missing",
    parentEvidence: {
      parentWrittenThisRun: "turn-parent",
      parentLandedThisRun: true,
    },
  });
});

it("files the error of a turn whose question was deleted without a warning", async () => {
  info.mockClear();
  warn.mockClear();
  const { threadId, userMessageId, ctx } = await newRun(true);
  const earlierId = crypto.randomUUID();
  await pg.query(
    "INSERT INTO chat_messages (id, thread_id, role) VALUES ($1, $2, 'error')",
    [earlierId, threadId],
  );
  await db.delete(chatMessages).where(eq(chatMessages.id, userMessageId));
  const errorId = crypto.randomUUID();
  const { scopedTranslation } = await import("../../../stream/i18n");
  const message = scopedTranslation
    .scopedT(locale)
    .t("errors.modelUnavailable");

  await ctx.dbWriter.emitErrorMessage({
    threadId,
    messageId: errorId,
    errorType: "STREAM_ERROR",
    error: fail({
      message,
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    }),
    content: message,
    parentId: userMessageId,
    sequenceId: ctx.sequenceId,
    user: {
      isPublic: true,
      leadId: "00000000-0000-4000-8000-000000000001",
      roles: [UserPermissionRole.PUBLIC],
    },
  });

  const [row] = await db
    .select({ parentId: chatMessages.parentId })
    .from(chatMessages)
    .where(eq(chatMessages.id, errorId));
  expect(row?.parentId).toBe(earlierId);
  expect(warn).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.CHAT_RUN_PARENT_DELETED,
    expect.objectContaining({ requestedParentId: userMessageId }),
  );
});

it("keeps the warning for a missing turn parent the setup never saw land", async () => {
  info.mockClear();
  warn.mockClear();
  const { threadId, userMessageId, ctx } = await newRun();
  await db.delete(chatMessages).where(eq(chatMessages.id, userMessageId));

  await ctx.dbWriter.emitMessageCreated({
    threadId,
    userId: undefined,
    model,
    skill: "default",
    messageId: crypto.randomUUID(),
    content: "answer",
    parentId: userMessageId,
    sequenceId: ctx.sequenceId,
  });

  expect(warn.mock.calls[0]?.[0]).toBe(
    "createTextMessage: parent not found, using last committed message",
  );
  expect(warn.mock.calls[0]?.[1]).toMatchObject({
    parentEvidence: {
      parentWrittenThisRun: "turn-parent",
      parentLandedThisRun: null,
    },
  });
});

it("re-resolves the parent when it is deleted between the check and the insert", async () => {
  info.mockClear();
  warn.mockClear();
  error.mockClear();
  const { threadId, userMessageId, ctx } = await newRun();
  const writer = ctx.dbWriter;
  const assistantId = crypto.randomUUID();
  const toolId = crypto.randomUUID();
  const common = { threadId, userId: undefined, model, skill: "default" };

  await writer.emitMessageCreated({
    ...common,
    messageId: assistantId,
    content: "answer",
    parentId: userMessageId,
    sequenceId: ctx.sequenceId,
  });
  // The user deletes the assistant message after the writer's parent check
  // and before its insert transaction holds the parent.
  deleteBeforeNextWrite(assistantId);

  await writer.emitToolCall({
    ...common,
    toolMessageId: toolId,
    parentId: assistantId,
    sequenceId: ctx.sequenceId,
    toolCall: { ...toolCall, toolCallId: "parent-miss-race" },
  });

  const [row] = await db
    .select({ parentId: chatMessages.parentId })
    .from(chatMessages)
    .where(eq(chatMessages.id, toolId));
  expect(row?.parentId).toBe(userMessageId);
  expect(error).not.toHaveBeenCalled();
  expect(warn).not.toHaveBeenCalled();
  const outcome = info.mock.calls.find(
    ([message]) => message === OperationalOutcome.CHAT_RUN_PARENT_DELETED,
  );
  expect(outcome?.[1]).toMatchObject({
    requestedParentId: assistantId,
    resolvedParentId: userMessageId,
    fallback: "run-ancestor",
  });
});

it("re-resolves a user message's parent deleted between the check and the insert", async () => {
  warn.mockClear();
  const { MessagesRepository } =
    await import("../../../../chat/threads/[threadId]/messages/repository");
  const { threadId, userMessageId } = await newRun();
  const assistantId = crypto.randomUUID();
  const nextUserId = crypto.randomUUID();
  await pg.query(
    "INSERT INTO chat_messages (id, thread_id, role, parent_id) VALUES ($1, $2, 'assistant', $3)",
    [assistantId, threadId, userMessageId],
  );
  // The user deletes the answer they are replying to while the send writes.
  deleteBeforeNextWrite(assistantId);

  const result = await MessagesRepository.createUserMessage({
    messageId: nextUserId,
    threadId,
    rootFolderId: DefaultFolderId.PRIVATE,
    role: ChatMessageRole.USER,
    content: "next question",
    parentId: assistantId,
    userId: undefined,
    user: {
      isPublic: true,
      leadId: "00000000-0000-4000-8000-000000000001",
      roles: [UserPermissionRole.PUBLIC],
    },
    authorName: null,
    logger,
    toolExecutionContext: undefined,
  });

  expect(result.landed).toBe(true);
  expect(result.resolvedParentId).toBe(userMessageId);
  const [row] = await db
    .select({ parentId: chatMessages.parentId })
    .from(chatMessages)
    .where(eq(chatMessages.id, nextUserId));
  expect(row?.parentId).toBe(userMessageId);
});
