/**
 * What a mid-stream summary does not cover stays in the history, word for word
 * and exactly once. Each case runs the real compaction on a stored turn, then
 * compares the running prompt with the request every later path rebuilds.
 * Only the summarizer call and the database are replaced.
 */
import { PGlite } from "@electric-sql/pglite";
import type { ModelMessage } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { afterAll, afterEach, beforeAll, expect, it, mock, spyOn } from "bun:test";
import { type SQL, sql, type SQLWrapper } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";

import type { ChatMessage } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { ChatModelId, getChatModelById } from "../../models";
import { scopedTranslation as aiStreamScopedTranslation } from "../../stream/i18n";

const pg = new PGlite();
const testDb = drizzle(pg);
void mock.module("next-vibe/database", () => ({
  db: testDb,
  jsonbBool: (column: SQLWrapper, key: string): SQL =>
    sql`(${column}->>${key})::boolean`,
}));

const locale = "en-US";
const timezone = "UTC";
const TRIGGER = 6_000;
const logger = createEndpointLogger(false, locale);
const modelConfig = getChatModelById(ChatModelId.GLM_5_3);

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE chat_messages (
      id uuid PRIMARY KEY, thread_id uuid NOT NULL, parent_id uuid,
      sequence_id uuid, role text NOT NULL, content text, metadata jsonb,
      model text, tone text, upvotes integer NOT NULL DEFAULT 0,
      downvotes integer NOT NULL DEFAULT 0, author_id text, author_name text,
      is_ai boolean NOT NULL DEFAULT false, error_type text,
      error_message text, error_code text, search_vector tsvector,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
  `);
});
afterAll(() => pg.close());
afterEach(() => mock.restore());

let clock = Date.parse("2026-12-20T10:00:00Z");

/** One thread, kept in the database and in memory (incognito). */
class Thread {
  readonly id = crypto.randomUUID();
  rows: ChatMessage[] = [];
  tip: string | null = null;

  async add(
    role: ChatMessageRole,
    content: string | null,
    metadata: ChatMessage["metadata"] = null,
    id: string = crypto.randomUUID(),
  ): Promise<string> {
    clock += 1_000;
    const createdAt = new Date(clock);
    const row: ChatMessage = {
      id,
      threadId: this.id,
      role,
      content,
      parentId: this.tip,
      sequenceId: null,
      authorId: null,
      authorName: null,
      isAI: role !== ChatMessageRole.USER,
      model: null,
      skill: null,
      errorType: null,
      errorMessage: null,
      errorCode: null,
      metadata,
      upvotes: 0,
      downvotes: 0,
      createdAt,
      updatedAt: createdAt,
    };
    this.rows.push(row);
    await pg.query(
      `INSERT INTO chat_messages (id, thread_id, parent_id, role, content, metadata, is_ai, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$8)`,
      [
        id,
        this.id,
        row.parentId,
        role,
        content,
        metadata ? JSON.stringify(metadata) : null,
        row.isAI,
        createdAt.toISOString(),
      ],
    );
    this.tip = id;
    return id;
  }

  /** A step: answer text, then a batch of tool calls with their results. */
  async step(name: string, calls = 1, callId = name): Promise<string[]> {
    await this.add(ChatMessageRole.ASSISTANT, `text ${name}`);
    const ids: string[] = [];
    for (let call = 0; call < calls; call++) {
      ids.push(
        await this.add(ChatMessageRole.TOOL, null, {
          toolCall: {
            toolCallId: `${callId}-${call}`,
            toolName: "execute-tool",
            args: { step: name, call },
            result: { text: `result ${name}-${call} `.repeat(120) },
          },
        }),
      );
    }
    return ids;
  }

  async remove(id: string): Promise<void> {
    this.rows = this.rows.filter((row) => row.id !== id);
    await pg.query("DELETE FROM chat_messages WHERE id = $1", [id]);
  }

  async failSummary(id: string): Promise<void> {
    const row = this.rows.find((candidate) => candidate.id === id);
    if (row) {
      row.content = null;
      row.metadata = { ...row.metadata, compactingFailed: true };
      await pg.query(
        "UPDATE chat_messages SET content = NULL, metadata = $2::jsonb WHERE id = $1",
        [id, JSON.stringify(row.metadata)],
      );
    }
  }

  async setResult(id: string, text: string): Promise<void> {
    const row = this.rows.find((candidate) => candidate.id === id);
    const toolCall = row?.metadata?.toolCall;
    expect(toolCall).toBeDefined();
    if (row && toolCall) {
      row.metadata = { ...row.metadata, toolCall: { ...toolCall, result: { text } } };
      await pg.query("UPDATE chat_messages SET metadata = $2::jsonb WHERE id = $1", [
        id,
        JSON.stringify(row.metadata),
      ]);
    }
  }
}

async function toPrompt(rows: ChatMessage[]): Promise<ModelMessage[]> {
  const { toAiSdkMessages } = await import("../context/convert");
  return await toAiSdkMessages(
    rows,
    logger,
    timezone,
    DefaultFolderId.PRIVATE,
    modelConfig,
    undefined,
    rootlessToolExecutionContext(),
    locale,
  );
}

/** Every path that rebuilds the history of a later request. */
const READERS = {
  // Next turn, resumed, queued, relayed to a synced peer, taken over at a deploy.
  server: async (thread: Thread): Promise<ChatMessage[]> => {
    const { MessagesRepository } = await import(
      "../../../chat/threads/[threadId]/messages/repository"
    );
    return await MessagesRepository.fetchMessageHistory(
      thread.id,
      logger,
      thread.tip,
    );
  },
  // The pre-stream compaction decision.
  decision: async (thread: Thread): Promise<ChatMessage[]> => {
    const { fetchBranchMessages } = await import("../context/history");
    return await fetchBranchMessages({
      threadId: thread.id,
      parentMessageId: thread.tip,
      isIncognito: false,
      logger,
    });
  },
  // An incognito send: the browser selects, the server cuts again.
  incognito: async (thread: Thread): Promise<ChatMessage[]> => {
    const { selectIncognitoBranchHistory } = await import(
      "../../stream/hooks/upload-limit"
    );
    const { selectLiveHistory } = await import("../../../chat/threads/[threadId]/messages/live-history");
    return selectLiveHistory(
      selectIncognitoBranchHistory(thread.rows, thread.tip),
    );
  },
  // The same send, as the server's compaction decision reads it.
  incognitoDecision: async (thread: Thread): Promise<ChatMessage[]> => {
    const { fetchBranchMessages } = await import("../context/history");
    const { sentParentId } = await import("../../../chat/threads/[threadId]/messages/live-history");
    const messageHistory = await READERS.incognito(thread);
    return await fetchBranchMessages({
      threadId: thread.id,
      parentMessageId: sentParentId(messageHistory, thread.tip),
      isIncognito: true,
      messageHistory,
      logger,
    });
  },
  // An inference relay sends the thread's rows by time.
  relay: async (thread: Thread): Promise<ChatMessage[]> => {
    const { selectLiveHistory } = await import("../../../chat/threads/[threadId]/messages/live-history");
    return selectLiveHistory(thread.rows);
  },
};

/** What the model reads, without the [Context:] lines and the summary's note. */
const callArgs = z.object({ step: z.string(), call: z.number() });

function facts(messages: readonly ModelMessage[]): string[] {
  return messages.flatMap((message): string[] => {
    if (message.role === "system") {
      return typeof message.content === "string" &&
        message.content.startsWith("Previous conversation summary:")
        ? [`summary ${/summary-\d+/.exec(message.content)?.[0]}`]
        : [];
    }
    if (typeof message.content === "string") {
      return [`${message.role}: ${message.content}`];
    }
    return message.content.map((part) => {
      if (part.type === "text") {
        return `${message.role}: ${part.text}`;
      }
      if (part.type === "tool-call") {
        // jsonb does not keep the key order of the stored arguments.
        const { step, call } = callArgs.parse(part.input);
        return `call ${step}-${call}`;
      }
      return part.type === "tool-result"
        ? `result ${JSON.stringify(part.output)}`
        : part.type;
    });
  });
}

let summaries = 0;

/** Compact the running prompt the way the step loop does. */
async function compact(
  thread: Thread,
  prompt: ModelMessage[],
  fails = false,
): Promise<ModelMessage[]> {
  const core = await import("./core");
  const { MidStreamCompactingHandler } = await import("./mid-stream");
  const { ToolExecutionContextImpl } = await import("../run-state/stream");
  const { estimateModelMessageTokens } = await import("../billing/token-estimator");
  const ctx = new ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: thread.tip,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: false,
    logger,
    creditsT: creditsScopedTranslation.scopedT(locale).t,
    locale,
    wsEmit: (): ReturnType<InstanceType<typeof ToolExecutionContextImpl>["wsEmit"]> => ({
      delivered: false,
      relayed: false,
      dropped: true,
    }),
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  ctx.currentParentId = thread.tip;
  const text = `summary-${++summaries}`;
  spyOn(ctx.dbWriter, "emitCompactingMessageCreated").mockImplementation(
    async (row) => {
      expect(row.parentId).toBe(thread.tip);
      // The bubble names what was summarized (T-247 showed 0 for every run).
      expect(row.compactedMessageCount).toBeGreaterThan(0);
      await thread.add(
        ChatMessageRole.ASSISTANT,
        text,
        {
          isCompacting: true,
          compactedMessageCount: 0,
          ...(row.keptMessageIds && { keptMessageIds: row.keptMessageIds }),
        },
        row.messageId,
      );
    },
  );
  const failed = spyOn(ctx.dbWriter, "emitCompactingFailed").mockImplementation(
    async ({ messageId }) => {
      await thread.failSummary(messageId);
    },
  );
  const run = spyOn(core, "runCompactingLLM").mockResolvedValue(
    fails
      ? { status: "exception", error: new Error("The connection was reset") }
      : { status: "done", compactedSummary: text },
  );
  const error = spyOn(logger, "error");
  const user = {
    isPublic: true as const,
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.PUBLIC] as [typeof UserPermissionRole.PUBLIC],
  };
  const result = await MidStreamCompactingHandler.compact({
    stepMessages: prompt,
    ctx,
    model: modelConfig.id,
    modelConfig,
    skill: "default",
    threadId: thread.id,
    isIncognito: false,
    userId: undefined,
    user,
    providerModel: new MockLanguageModelV4(),
    remainingCredits: 1_000,
    promptTokens: estimateModelMessageTokens(prompt),
    threshold: TRIGGER,
    hardCapTokens: 200_000,
    abortSignal: new AbortController().signal,
    streamAbortController: new AbortController(),
    toolExecutionContext: rootlessToolExecutionContext(),
    logger,
    t: aiStreamScopedTranslation.scopedT(locale).t,
  });
  expect(error).not.toHaveBeenCalled();
  expect(run).toHaveBeenCalledTimes(1);
  error.mockRestore();
  run.mockRestore();
  // The next row hangs off the summary row, also off a failed one.
  expect(ctx.currentParentId).toBe(thread.tip);
  if (fails) {
    expect(failed).toHaveBeenCalledTimes(1);
    expect(result).toBeNull();
    return prompt;
  }
  if (!result) {
    expect.unreachable("the compaction did not run");
  }
  return result.messages;
}

async function longTurn(steps = 10): Promise<Thread> {
  const thread = new Thread();
  await thread.add(ChatMessageRole.USER, "the first question");
  await thread.add(ChatMessageRole.ASSISTANT, "the first answer");
  await thread.add(ChatMessageRole.USER, "the current request");
  for (let step = 0; step < steps; step++) {
    await thread.step(`s${step}`, 1 + (step % 3));
  }
  return thread;
}

async function expectSameEverywhere(
  thread: Thread,
  prompt: readonly ModelMessage[],
): Promise<void> {
  const running = facts(prompt);
  expect(new Set(running).size).toBe(running.length);
  for (const [path, read] of Object.entries(READERS)) {
    expect({ path, facts: facts(await toPrompt(await read(thread))) }).toEqual({
      path,
      facts: running,
    });
  }
}

it("rebuilds the running prompt on every path", async () => {
  const thread = await longTurn();
  const before = facts(await toPrompt(thread.rows));
  const prompt = await compact(thread, await toPrompt(thread.rows));
  const after = facts(prompt);
  // Kept is a real part of the turn, not all and not nothing.
  const kept = after.filter((fact) => !fact.startsWith("summary"));
  expect(kept.length).toBeGreaterThan(2);
  expect(kept.length).toBeLessThan(before.length);
  expect(before).toEqual(expect.arrayContaining(kept));
  await expectSameEverywhere(thread, prompt);
});

it("keeps later messages once, after the kept ones", async () => {
  const thread = await longTurn();
  const prompt = await compact(thread, await toPrompt(thread.rows));
  const from = thread.rows.length;
  await thread.step("later", 2);
  await thread.add(ChatMessageRole.ASSISTANT, "the answer");
  await thread.add(ChatMessageRole.USER, "the next question");
  await expectSameEverywhere(thread, [
    ...prompt,
    ...(await toPrompt(thread.rows.slice(from))),
  ]);
});

it("survives two compactions in one turn and one more after a reload", async () => {
  const thread = await longTurn();
  let prompt = await compact(thread, await toPrompt(thread.rows));
  for (const reload of [false, true]) {
    const from = thread.rows.length;
    for (let step = 0; step < 8; step++) {
      await thread.step(`${String(reload)}-${step}`, 2);
    }
    prompt = reload
      ? await toPrompt(await READERS.server(thread))
      : [...prompt, ...(await toPrompt(thread.rows.slice(from)))];
    prompt = await compact(thread, prompt);
    // The older summary is folded into the new one.
    expect(facts(prompt).filter((fact) => fact.startsWith("summary"))).toHaveLength(1);
    await expectSameEverywhere(thread, prompt);
  }
});

it("a failed summary stays in the chain, adds nothing and loses nothing", async () => {
  const thread = await longTurn();
  const before = await toPrompt(thread.rows);
  const prompt = await compact(thread, before, true);
  const failedId = thread.tip;
  await expectSameEverywhere(thread, before);

  const { shouldTriggerCompacting } = await import("../context/token-budget");
  const retried = async (): Promise<string | undefined> =>
    (
      await shouldTriggerCompacting({
        threadId: thread.id,
        currentUserMessageId: null,
        parentMessageId: thread.tip,
        isIncognito: false,
        systemPrompt: "",
        tools: undefined,
        modelConfig,
        timezone,
        rootFolderId: DefaultFolderId.PRIVATE,
        locale,
        logger,
        toolExecutionContext: rootlessToolExecutionContext(),
      })
    ).failedCompactingMessage?.id;
  // Nothing follows it: a new summary takes its place.
  expect(await retried()).toBe(failedId ?? undefined);

  // The turn went on below it: a new summary beside it would hide that part.
  const from = thread.rows.length;
  await thread.step("after", 2);
  await thread.add(ChatMessageRole.ASSISTANT, "the answer");
  await expectSameEverywhere(thread, [
    ...prompt,
    ...(await toPrompt(thread.rows.slice(from))),
  ]);
  expect(await retried()).toBeUndefined();

  // The next compaction covers both parts.
  await expectSameEverywhere(
    thread,
    await compact(thread, await toPrompt(await READERS.server(thread))),
  );
});

it("finds the kept steps when the provider reuses call ids", async () => {
  const thread = new Thread();
  await thread.add(ChatMessageRole.USER, "the current request");
  for (let step = 0; step < 10; step++) {
    await thread.step(`r${step}`, 2, "call");
  }
  await expectSameEverywhere(
    thread,
    await compact(thread, await toPrompt(thread.rows)),
  );
});

it("skips a kept message that was deleted", async () => {
  const thread = await longTurn();
  const prompt = await compact(thread, await toPrompt(thread.rows));
  const kept = thread.rows.at(-1)?.metadata?.keptMessageIds ?? [];
  const deleted = thread.rows.find(
    (row) => kept.includes(row.id) && row.content === "text s9",
  );
  expect(deleted).toBeDefined();
  await thread.remove(deleted?.id ?? "");
  await expectSameEverywhereExceptChain(thread, prompt, "assistant: text s9");
});

/**
 * Without its text row a step's calls join the step before it, ahead of that
 * step's results. So this compares what is there, not the order.
 */
async function expectSameEverywhereExceptChain(
  thread: Thread,
  prompt: readonly ModelMessage[],
  gone: string,
): Promise<void> {
  const expected = facts(prompt)
    .filter((fact) => fact !== gone)
    .toSorted();
  for (const path of ["server", "decision", "relay"] as const) {
    const read = facts(await toPrompt(await READERS[path](thread)));
    expect(read.toSorted()).toEqual(expected);
  }
}

it("reads a kept step's result when it arrives after the summary", async () => {
  const thread = await longTurn();
  const lastTool = thread.tip ?? "";
  await compact(thread, await toPrompt(thread.rows));
  await thread.setResult(lastTool, "the late result");
  for (const read of Object.values(READERS)) {
    const text = JSON.stringify(await toPrompt(await read(thread)));
    expect(text.split("the late result")).toHaveLength(2);
  }
});

it("a branch from before the summary reads its own full history", async () => {
  const thread = await longTurn();
  const branchPoint = thread.rows.at(-4)?.id ?? null;
  const upTo = thread.rows.slice(0, -3);
  await compact(thread, await toPrompt(thread.rows));
  thread.tip = branchPoint;
  await thread.add(ChatMessageRole.USER, "the edited message");
  const edited = thread.rows.at(-1);
  const expected = facts(await toPrompt([...upTo, ...(edited ? [edited] : [])]));
  for (const path of ["server", "decision", "incognito"] as const) {
    expect(facts(await toPrompt(await READERS[path](thread)))).toEqual(expected);
  }
});

it("leaves room below the trigger after rebuilding", async () => {
  const { estimateModelMessageTokens } = await import("../billing/token-estimator");
  const thread = await longTurn(14);
  const full = await toPrompt(thread.rows);
  expect(estimateModelMessageTokens(full)).toBeGreaterThan(TRIGGER);
  await compact(thread, full);
  const rebuilt = await toPrompt(await READERS.server(thread));
  expect(estimateModelMessageTokens(rebuilt)).toBeLessThan(TRIGGER * 0.75);
});

it("a node without the field reads the summary row as before", async () => {
  const { messageMetadataSchema } = await import("../../../chat/message-schema");
  const parsed = messageMetadataSchema.parse({
    isCompacting: true,
    fieldOfANewerNode: ["id"],
  });
  expect(parsed).toMatchObject({ isCompacting: true });
});

it("a native agent gets a stored summary once, in the conversation", async () => {
  const { nativePromptTurns } = await import(
    "../../providers/native-agent/seed-transcript"
  );
  const { nativeSystemPrompt } = await import(
    "../../providers/native-agent/structured-history"
  );
  const prompt: Parameters<typeof nativeSystemPrompt>[0] = [
    { role: "system", content: "Instructions." },
    { role: "system", content: "Previous conversation summary:\n\nsummary-0" },
    { role: "user", content: [{ type: "text", text: "Go on." }] },
  ];
  expect(nativeSystemPrompt(prompt)).not.toContain("summary-0");
  const { system, blocks } = nativePromptTurns(prompt, () => "file");
  expect(system).not.toContain("summary-0");
  expect(blocks.map((block) => block.role)).toEqual(["assistant", "user"]);
  expect(blocks[0]?.text).toContain("summary-0");
});

/** What the pre-stream decision of the next attempt sees. */
async function nextAttempt(
  thread: Thread,
  incognito: boolean,
): Promise<{ summaryId: string | undefined; paysAgain: boolean }> {
  const { shouldTriggerCompacting } = await import("../context/token-budget");
  const { sentParentId } = await import("../../../chat/threads/[threadId]/messages/live-history");
  const history = incognito ? await READERS.incognito(thread) : undefined;
  const check = await shouldTriggerCompacting({
    threadId: thread.id,
    currentUserMessageId: crypto.randomUUID(),
    currentUserContent: "try again",
    parentMessageId: history ? sentParentId(history, thread.tip) : thread.tip,
    isIncognito: incognito,
    messageHistory: history,
    systemPrompt: "",
    tools: undefined,
    modelConfig,
    timezone,
    rootFolderId: DefaultFolderId.PRIVATE,
    locale,
    logger,
    compactTrigger: TRIGGER,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  return {
    summaryId: check.lastCompactingMessage?.id,
    paysAgain: check.shouldCompact,
  };
}

it("the attempt after a failed answer uses the paid summary of a confirmation", async () => {
  const { walkToLeafMessage } = await import("../context/tree-walk");
  const { walkToLeaf } = await import("../../../chat/threads/[threadId]/messages/live-history");
  const thread = await longTurn();
  // The first call waited for the user, the rest of its batch had already run.
  const [confirmed] = await thread.step("confirmed", 3);
  const lastOfBatch = thread.tip;
  if (!confirmed) {
    expect.unreachable("the batch has no first call");
  }
  // Both modes continue below the whole batch, not beside it.
  expect(await walkToLeafMessage(thread.id, confirmed, confirmed)).toBe(
    lastOfBatch ?? "",
  );
  expect(walkToLeaf(thread.rows, confirmed)).toBe(lastOfBatch ?? "");
  expect((await nextAttempt(thread, false)).paysAgain).toBe(true);

  await compact(thread, await toPrompt(thread.rows));
  const summaryId = thread.tip ?? undefined;
  await thread.add(ChatMessageRole.ERROR, "the answer failed");
  for (const incognito of [false, true]) {
    expect(await nextAttempt(thread, incognito)).toEqual({
      summaryId,
      paysAgain: false,
    });
  }
});

it("retry and edit of a failed turn start below the summary made for it", async () => {
  const thread = await longTurn();
  // Pre-stream: history, summary, the user's message, the failed answer.
  const summaryId = await thread.add(ChatMessageRole.ASSISTANT, "summary-0", {
    isCompacting: true,
  });
  await thread.add(ChatMessageRole.USER, "the next question");
  const request = thread.rows.at(-1);
  await thread.add(ChatMessageRole.ERROR, "the answer failed");
  // Both send a new message under the parent of the failed one.
  thread.tip = request?.parentId ?? null;
  for (const incognito of [false, true]) {
    expect(await nextAttempt(thread, incognito)).toEqual({
      summaryId,
      paysAgain: false,
    });
  }
});
