import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { EmitResult } from "next-vibe/realtime/core/structured-events";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";

import { chatMessages, chatThreads, type ToolCall } from "../../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../../chat/enum";
import { deletedThreadNamespaces } from "../../../../chat/storage/storage-purge/db";
import { ChatModelId, getChatModelById } from "../../../models";
import { scopedTranslation } from "../../../stream/i18n";
import { AbortReason, StreamAbortError } from "../../run-state/constants";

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
  await mock.module("next-vibe/database", () => ({ ...originalDatabase, db }));
  await pg.exec(`
    CREATE TABLE chat_threads (
      id uuid PRIMARY KEY, root_folder_id text, streaming_state text,
      streaming_run_id text,
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE cron_tasks (
      id text PRIMARY KEY, task_input jsonb NOT NULL, enabled boolean NOT NULL
    );
    CREATE TABLE deleted_thread_namespaces (
      thread_id uuid PRIMARY KEY, deleted_at timestamp DEFAULT now()
    );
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

it("fails interrupted inline tools and preserves committed or resumable calls", async () => {
  const { restorePendingToolMessage } = await import("./tools");
  const interruptionError = fail({
    message: scopedTranslation.scopedT("en-US").t("errors.userDeclinedTool"),
    errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
  });
  const calls: { stored?: ToolCall; fail: boolean }[] = [
    { fail: true },
    { stored: toolCall, fail: true },
    { stored: { ...toolCall, status: "pending" }, fail: true },
    { stored: { ...toolCall, result: { finished: true } }, fail: false },
    {
      stored: { ...toolCall, status: "failed", error: interruptionError },
      fail: false,
    },
    {
      stored: { ...toolCall, status: "pending", pendingCallId: "pending-task" },
      fail: false,
    },
    {
      stored: {
        ...toolCall,
        status: "pending",
        result: { taskId: "detached-task" },
      },
      fail: false,
    },
    { stored: { ...toolCall, waitingForConfirmation: true }, fail: false },
  ];

  for (const { stored, fail: shouldFail } of calls) {
    const messageId = crypto.randomUUID();
    if (stored) {
      await db.insert(chatMessages).values({
        id: messageId,
        threadId,
        role: ChatMessageRole.TOOL,
        metadata: { toolCall: stored },
      });
    }

    const settled = await restorePendingToolMessage({
      messageId,
      threadId,
      parentId: null,
      userId: undefined,
      sequenceId: null,
      model: ChatModelId.GLM_5_3_UNCENSORED,
      toolCall,
      logger,
      interruptionError,
    });
    const [persisted] = await db
      .select({ metadata: chatMessages.metadata })
      .from(chatMessages)
      .where(eq(chatMessages.id, messageId));
    if (shouldFail) {
      expect(settled).toMatchObject({
        status: "failed",
        error: interruptionError,
      });
      expect(persisted?.metadata?.toolCall).toMatchObject({
        status: "failed",
        error: { message: interruptionError.message },
        isPartial: false,
      });
    } else {
      expect(settled).toBeUndefined();
      expect(persisted?.metadata?.toolCall).toEqual(stored);
    }
  }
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
  await db.transaction(async (tx) => {
    await tx.delete(chatThreads).where(eq(chatThreads.id, deletedThreadId));
    await tx
      .insert(deletedThreadNamespaces)
      .values({ threadId: deletedThreadId });
  });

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

it.each([
  ["deleted by a person", true],
  ["gone without a delete", false],
])("a chat %s during a tool call is told apart and stops the run", async (...[, tombstone]) => {
  const { MessageDbWriter } = await import("../message-db-writer");
  const goneThreadId = crypto.randomUUID();
  const messageId = crypto.randomUUID();
  await pg.query("INSERT INTO chat_threads (id) VALUES ($1)", [goneThreadId]);
  const info = mock<EndpointLogger["info"]>(() => undefined);
  const warn = mock<EndpointLogger["warn"]>(() => undefined);
  error.mockClear();
  const context = rootlessToolExecutionContext();
  context.threadId = goneThreadId;
  const writer = new MessageDbWriter(
    false,
    { ...logger, info, warn },
    creditsScopedTranslation.scopedT("en-US").t,
    "en-US",
    (): EmitResult => ({ delivered: false, relayed: false, dropped: true }),
    () => undefined,
    context,
  );
  const stopped = mock(() => undefined);
  writer.onThreadGone = stopped;
  const call = {
    toolMessageId: messageId,
    threadId: goneThreadId,
    parentId: null,
    userId: undefined,
    model: ChatModelId.GLM_5_3_UNCENSORED,
    skill: "default",
    sequenceId: null,
    toolCall,
  };
  await writer.emitToolCall(call);
  await db.transaction(async (tx) => {
    await tx.delete(chatThreads).where(eq(chatThreads.id, goneThreadId));
    if (tombstone) {
      await tx
        .insert(deletedThreadNamespaces)
        .values({ threadId: goneThreadId });
    }
  });
  // A second write already in flight neither stops nor reports again.
  for (let write = 1; write <= 2; write++) {
    await writer.emitToolResult({
      ...call,
      toolName: toolCall.toolName,
      toolCall: { ...toolCall, status: "completed", result: { done: true } },
      result: { done: true },
      error: undefined,
    });
    expect(writer.threadGoneWrites).toBe(write);
  }

  expect(stopped).toHaveBeenCalledTimes(1);
  expect(error).not.toHaveBeenCalled();
  expect(warn).toHaveBeenCalledTimes(tombstone ? 0 : 1);
  expect(
    info.mock.calls.filter(
      ([message]) => message === OperationalOutcome.CHAT_DELETED_DURING_RUN_WRITE,
    ),
  ).toHaveLength(tombstone ? 1 : 0);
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

it.each([
  { taskId: "parked-task", inline: false, retainsAnchor: true },
  { taskId: "other-task", inline: false, retainsAnchor: false },
  { taskId: "parked-task", inline: true, retainsAnchor: false },
])("preserves only the matching parked tool result anchor: %j", async ({
  taskId,
  inline,
  retainsAnchor,
}) => {
  const { ToolExecutionContextImpl } = await import("../../run-state/stream");
  const messageId = crypto.randomUUID();
  const locale = "en-US";
  const pendingCallDeadlineAt = Date.now();
  const context = new ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: null,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: false,
    logger,
    creditsT: creditsScopedTranslation.scopedT(locale).t,
    locale,
    wsEmit: (): EmitResult => ({ delivered: false, relayed: false, dropped: true }),
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  await db.insert(chatMessages).values({
    id: messageId,
    threadId,
    role: ChatMessageRole.TOOL,
    metadata: {
      toolCall: {
        ...toolCall,
        status: "pending",
        pendingCallId: "parked-task",
        pendingCallInline: inline,
        pendingCallDeadlineAt,
      },
    },
  });
  const result = { taskId, hint: "Result pending" };
  await context.dbWriter.emitToolResult({
    toolMessageId: messageId,
    threadId,
    parentId: null,
    userId: undefined,
    model: ChatModelId.GLM_5_3_UNCENSORED,
    skill: "fixture",
    sequenceId: null,
    toolCall: { ...toolCall, callbackMode: "wait", status: "completed", result },
    toolName: toolCall.toolName,
    result,
    error: undefined,
  });
  const [saved] = await db
    .select({ metadata: chatMessages.metadata })
    .from(chatMessages)
    .where(eq(chatMessages.id, messageId));
  expect(saved?.metadata?.toolCall?.result).toEqual(result);
  expect(saved?.metadata?.toolCall?.pendingCallId).toBe(
    retainsAnchor ? "parked-task" : undefined,
  );
  expect(saved?.metadata?.toolCall?.pendingCallInline).toBe(
    retainsAnchor ? false : undefined,
  );
  expect(saved?.metadata?.toolCall?.pendingCallDeadlineAt).toBe(
    retainsAnchor ? pendingCallDeadlineAt : undefined,
  );
});

it("createErrorMessage resolves missing parents and skips deleted threads without FK errors", async () => {
  const { MessagesRepository } =
    await import("../../../../chat/threads/[threadId]/messages/repository");
  const errMsgId = crypto.randomUUID();
  const deletedThreadErrId = crypto.randomUUID();
  const errorThreadId = crypto.randomUUID();
  const fallbackParentId = crypto.randomUUID();
  const publicUser = {
    isPublic: true as const,
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.PUBLIC],
  };

  await pg.query("INSERT INTO chat_threads (id) VALUES ($1)", [errorThreadId]);
  await db.insert(chatMessages).values({
    id: fallbackParentId,
    threadId: errorThreadId,
    role: ChatMessageRole.USER,
  });

  const created = await MessagesRepository.createErrorMessage({
    messageId: errMsgId,
    threadId: errorThreadId,
    content: "Stream interrupted \ud83d",
    parentId: crypto.randomUUID(),
    user: publicUser,
    errorType: "STREAM_INTERRUPTED",
    logger,
  });
  expect(created).toBe(true);

  const [inserted] = await db
    .select({
      parentId: chatMessages.parentId,
      content: chatMessages.content,
    })
    .from(chatMessages)
    .where(eq(chatMessages.id, errMsgId));
  expect(inserted?.parentId).toBe(fallbackParentId);
  expect(inserted?.content?.isWellFormed()).toBe(true);

  await db.delete(chatThreads).where(eq(chatThreads.id, errorThreadId));
  const createdAfterDeletion = await MessagesRepository.createErrorMessage({
    messageId: deletedThreadErrId,
    threadId: errorThreadId,
    content: "Should be dropped",
    parentId: null,
    user: publicUser,
    errorType: "STREAM_INTERRUPTED",
    logger,
  });
  expect(createdAfterDeletion).toBe(false);
  expect(
    await db
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .where(eq(chatMessages.id, deletedThreadErrId)),
  ).toEqual([]);
});

it.each(["live", "deleted", "missing", "recreated"])(
  "a user cancel ends the turn without an interruption notice: %s",
  async (threadState) => {
    const { AbortErrorHandler } = await import("../../errors/errors");
    const stream = await import("../../run-state/stream");
    const locale = "en-US";
    const cancelledThreadId = crypto.randomUUID();
    if (threadState === "live" || threadState === "recreated") {
      await pg.query("INSERT INTO chat_threads (id) VALUES ($1)", [cancelledThreadId]);
    }
    if (threadState === "deleted" || threadState === "recreated") {
      await db
        .insert(deletedThreadNamespaces)
        .values({ threadId: cancelledThreadId });
    }
    const ctx = new stream.ToolExecutionContextImpl({
      sequenceId: crypto.randomUUID(),
      initialParentId: null,
      initialAssistantMessageId: crypto.randomUUID(),
      isIncognito: false,
      logger,
      creditsT: creditsScopedTranslation.scopedT(locale).t,
      locale,

      wsEmit: (): EmitResult => ({ delivered: false, relayed: false, dropped: true }),
      emitTitle: (): void => undefined,
      streamRunId: undefined,
      toolExecutionContext: rootlessToolExecutionContext(),
    });
    const notice = spyOn(ctx.dbWriter, "emitErrorMessage").mockResolvedValue(
      undefined,
    );
    const clear = spyOn(stream, "clearStreamingState").mockResolvedValue({
      state: ThreadStreamingState.IDLE,
      updatedAt: new Date(),
    });
    const model = ChatModelId.GLM_5_3_UNCENSORED;
    try {
      expect(await AbortErrorHandler.handleAbortError({
        error: new StreamAbortError(AbortReason.USER_CANCELLED),
        ctx,
        completedCharge: null,
        logger,
        threadId: cancelledThreadId,
        isIncognito: false,
        userId: undefined,
        model,
        modelConfig: getChatModelById(model),
        user: {
          isPublic: true,
          leadId: crypto.randomUUID(),
          roles: [UserPermissionRole.PUBLIC],
        },
        t: scopedTranslation.scopedT(locale).t,
      })).toEqual({ wasHandled: true });
      expect(notice).not.toHaveBeenCalled();
      expect(clear).toHaveBeenCalledTimes(1);
    } finally {
      clear.mockRestore();
      notice.mockRestore();
    }
  },
);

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

it("shows a tool result the database refused and remembers that it is not saved", async () => {
  const { ToolExecutionContextImpl } = await import("../../run-state/stream");
  const messageId = crypto.randomUUID();
  const locale = "en-US";
  const sent: string[] = [];
  const context = new ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: null,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: false,
    logger,
    creditsT: creditsScopedTranslation.scopedT(locale).t,
    locale,
    wsEmit: (event): EmitResult => {
      sent.push(event);
      return { delivered: true, relayed: false, dropped: false };
    },
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  await db.insert(chatMessages).values({
    id: messageId,
    threadId,
    role: ChatMessageRole.TOOL,
    metadata: { toolCall },
  });
  const save = async (): Promise<void> => {
    const result = { done: true };
    await context.dbWriter.emitToolResult({
      toolMessageId: messageId,
      threadId,
      parentId: null,
      userId: undefined,
      model: ChatModelId.GLM_5_3_UNCENSORED,
      skill: "fixture",
      sequenceId: null,
      toolCall: { ...toolCall, status: "completed", result },
      toolName: toolCall.toolName,
      result,
      error: undefined,
    });
  };
  await pg.exec(
    `ALTER TABLE chat_messages ADD CONSTRAINT test_reject_result CHECK (id <> '${messageId}'::uuid OR metadata->'toolCall'->'result' IS NULL)`,
  );
  try {
    await save();
  } finally {
    await pg.exec(
      "ALTER TABLE chat_messages DROP CONSTRAINT IF EXISTS test_reject_result",
    );
  }
  // Once: a result can be several MB, and the row already exists.
  expect(sent).toEqual(["tool-result"]);
  expect([...context.dbWriter.engine.unsaved]).toEqual([[messageId, "23514"]]);

  await save();
  expect(context.dbWriter.engine.unsaved.size).toBe(0);
});

it("sends a generated file's finished call once, with its new row", async () => {
  const { ToolExecutionContextImpl } = await import("../../run-state/stream");
  const messageId = crypto.randomUUID();
  const locale = "en-US";
  const sent: string[] = [];
  const context = new ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: null,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: false,
    logger,
    creditsT: creditsScopedTranslation.scopedT(locale).t,
    locale,
    wsEmit: (event, payload): EmitResult => {
      sent.push(`${event} ${JSON.stringify(payload)}`);
      return { delivered: true, relayed: false, dropped: false };
    },
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  await context.dbWriter.emitSyntheticToolMessage({
    messageId,
    threadId,
    parentId: null,
    userId: undefined,
    model: ChatModelId.GLM_5_3_UNCENSORED,
    skill: "fixture",
    sequenceId: null,
    toolCall: { ...toolCall, result: { file: "made-by-the-model" } },
  });
  expect(sent).toHaveLength(1);
  expect(sent[0]).toStartWith("message-created ");
  expect(sent[0]).toContain("made-by-the-model");
});

it("identifies a missing abort target without triggering a foreign-key error", async () => {
  const { restorePendingToolMessage } = await import("./tools");
  const missingThreadId = crypto.randomUUID();
  const messageId = crypto.randomUUID();
  error.mockClear();

  await restorePendingToolMessage({
    messageId,
    threadId: missingThreadId,
    parentId: null,
    userId: undefined,
    sequenceId: null,
    model: ChatModelId.GLM_5_3_UNCENSORED,
    toolCall,
    logger,
  });

  expect(error).toHaveBeenCalledWith(
    "[AI Stream] Failed to save pending tool message on abort",
    {
      threadId: missingThreadId,
      messageId,
      parentId: null,
      reason: "thread-missing-without-deletion",
    },
  );
});

it.each([
  {
    name: "a preflight 402 is an outcome",
    error: fail({
      message: scopedTranslation.scopedT("en-US").t("errors.toolExecutionError"),
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    }),
    marked: false,
    rows: 0,
  },
  {
    name: "a different handler refusal stays an error",
    error: fail({
      message: scopedTranslation.scopedT("en-US").t("errors.toolExecutionError"),
      errorType: ErrorResponseTypes.PURCHASED_MODEL_REQUIRED,
    }),
    marked: false,
    rows: 1,
  },
  {
    name: "a user stop is no failure",
    error: fail({
      message: scopedTranslation.scopedT("en-US").t("errors.userDeclinedTool"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    }),
    marked: false,
    rows: 0,
  },
  {
    name: "a call that already has its error row is not counted twice",
    error: fail({
      message: scopedTranslation.scopedT("en-US").t("errors.toolExecutionError"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    }),
    marked: true,
    rows: 0,
  },
])("logs failed tool calls: $name", async ({ error: failure, marked, rows }) => {
  const { ToolExecutionContextImpl } = await import("../../run-state/stream");
  const { markToolFailureLogged, TOOL_CALL_FAILED } = await import(
    "../../tools/tool-failure-log"
  );
  const failedCall: ToolCall = {
    ...toolCall,
    toolCallId: `failed-${crypto.randomUUID()}`,
    toolName: "execute-tool",
    args: { toolName: "describe_image", input: {} },
    status: "failed",
    error: failure,
  };
  if (marked) {
    markToolFailureLogged(failedCall.toolCallId);
  }
  error.mockClear();
  const locale = "en-US";
  const context = new ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: null,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: true,
    logger,
    creditsT: creditsScopedTranslation.scopedT(locale).t,
    locale,
    wsEmit: (): EmitResult => ({ delivered: false, relayed: false, dropped: true }),
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  await context.dbWriter.emitToolResult({
    toolMessageId: crypto.randomUUID(),
    threadId,
    parentId: null,
    userId: undefined,
    model: ChatModelId.GLM_5_3_UNCENSORED,
    skill: "fixture",
    sequenceId: null,
    toolCall: failedCall,
    toolName: failedCall.toolName,
    result: undefined,
    error: failure,
  });
  const failureRows = error.mock.calls.filter(
    ([message]) => message === TOOL_CALL_FAILED,
  );
  expect(failureRows).toHaveLength(rows);
  if (rows > 0) {
    expect(failureRows[0]?.[1]).toMatchObject({
      toolName: "execute-tool",
      targetToolName: "describe_image",
      errorKey: ErrorResponseTypes.PURCHASED_MODEL_REQUIRED.errorKey,
      failureClass: "credits",
    });
  }
});

it.each([
  { abortReason: undefined, rows: 1 },
  { abortReason: new StreamAbortError(AbortReason.BUDGET_EXCEEDED), rows: 1 },
  { abortReason: new StreamAbortError(AbortReason.USER_CANCELLED), rows: 0 },
  { abortReason: new StreamAbortError(AbortReason.CLIENT_DISCONNECTED), rows: 0 },
])("logs calls an ended turn left unanswered: $abortReason", async ({ abortReason, rows }) => {
  const { ToolExecutionContextImpl } = await import("../../run-state/stream");
  const { settleInterruptedToolMessages } = await import("./tools");
  const { TOOL_CALL_FAILED } = await import("../../tools/tool-failure-log");
  const locale = "en-US";
  const ctx = new ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: null,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: true,
    logger,
    creditsT: creditsScopedTranslation.scopedT(locale).t,
    locale,
    wsEmit: (): EmitResult => ({ delivered: false, relayed: false, dropped: true }),
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  const pendingCall: ToolCall = {
    ...toolCall,
    toolCallId: crypto.randomUUID(),
    toolName: "run_code",
  };
  ctx.pendingToolMessages.set(pendingCall.toolCallId, {
    messageId: crypto.randomUUID(),
    toolCallData: { toolCall: pendingCall, parentId: null },
  });
  error.mockClear();
  await settleInterruptedToolMessages({
    ctx,
    threadId,
    userId: undefined,
    model: ChatModelId.GLM_5_3_UNCENSORED,
    logger,
    isIncognito: true,
    abortReason,
    error: fail({
      message: scopedTranslation.scopedT(locale).t("errors.toolExecutionFailed"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    }),
  });
  const failureRows = error.mock.calls.filter(
    ([message]) => message === TOOL_CALL_FAILED,
  );
  expect(failureRows).toHaveLength(rows);
  if (rows > 0) {
    expect(failureRows[0]?.[1]).toMatchObject({
      toolName: "run_code",
      denialCode: "turn-ended-before-result",
    });
  }
});
