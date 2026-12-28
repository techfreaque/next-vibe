import "server-only";

import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  spyOn,
} from "bun:test";
import { and, eq } from "drizzle-orm";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import * as drain from "next-vibe/platforms/web/drain";
import { TaskGuard } from "next-vibe/tasks/watchdog/guard";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import { AiStreamRepository } from "../../ai-stream/repository";
import type { AiStreamRunPostResponseOutput } from "../../ai-stream/run/definition";
import { scopedTranslation as aiStreamTranslation } from "../../ai-stream/stream/i18n";
import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { DREAM_DEFAULT_PROMPT } from "../../chat/settings/pulse/constants";
import { cortexNodeRevisions, cortexNodes } from "../db";
import * as autoEmbed from "../embeddings/auto-embed";
import { cortexDreamPieces } from "./db";
import * as proposals from "./proposal";
import { runDream } from "./run";

const logger = createEndpointLogger(false, defaultLocale);
const NOTE = "/documents/garden.md";
const taskId = `dream-run-${crypto.randomUUID()}`;
let account: TestUser;
let threadId = "";
/** What the model was asked, and what it answers next. */
const asked: string[] = [];
let answers: string[] = [];
let room = 1_000;

const answer = (changes: string[], summary = "Noted."): string =>
  [...changes, `<summary>\n${summary}\n</summary>`].join("\n");

const model = spyOn(AiStreamRepository, "runAndWait").mockImplementation(
  ({ data }) => {
    asked.push(data.prompt);
    return Promise.resolve(
      success({
        text: answers.shift() ?? answer([]),
        promptTokens: 10,
        completionTokens: 5,
        creditCost: 2,
        threadId: null,
        lastAiMessageId: null,
        threadTitle: null,
        threadCreatedAt: null,
        preCallResults: [],
      }),
    );
  },
);
const embed = spyOn(autoEmbed, "queueEmbedding").mockImplementation(() => {
  // The search entry is a paid call of its own.
});
const { t: creditsT } = creditsTranslation.scopedT(defaultLocale);
const left = spyOn(TaskGuard, "creditsLeft").mockImplementation(() =>
  Promise.resolve(room),
);

async function said(content: string): Promise<void> {
  await db
    .insert(chatMessages)
    .values({ threadId, role: ChatMessageRole.USER, content });
}

function run(): Promise<ResponseType<AiStreamRunPostResponseOutput>> {
  return runDream({
    data: {
      skill: "thea-dreamer",
      prompt: DREAM_DEFAULT_PROMPT,
      maxTurns: 10,
      rootFolderId: DefaultFolderId.BACKGROUND,
      favoriteId: undefined,
      appendThreadId: undefined,
      subFolderId: undefined,
      excludeMemories: false,
    },
    user: account.user,
    locale: defaultLocale,
    logger,
    t: aiStreamTranslation.scopedT(defaultLocale).t,
    toolExecutionContext: {
      ...makeHeadlessContext(new AbortController().signal, undefined, "UTC"),
      cronTaskId: taskId,
    },
    taskId,
  });
}

async function note(path = NOTE): Promise<string | null | undefined> {
  const [row] = await db
    .select({ text: cortexNodes.content })
    .from(cortexNodes)
    .where(
      and(eq(cortexNodes.userId, account.user.id), eq(cortexNodes.path, path)),
    );
  return row?.text;
}

const pieces = (): Promise<(typeof cortexDreamPieces.$inferSelect)[]> =>
  db
    .select()
    .from(cortexDreamPieces)
    .where(eq(cortexDreamPieces.userId, account.user.id))
    .orderBy(cortexDreamPieces.createdAt);

beforeAll(async () => {
  const created = await createTestUser(
    `dream-run-${crypto.randomUUID()}@example.com`,
  );
  if (!created.success) {
    expect.unreachable(created.message);
  }
  account = created.data;
  const paid = await CreditRepository.addUserCredits(
    account.user.id,
    1_000,
    "permanent",
    logger,
    creditsT,
  );
  expect(paid.success).toBe(true);
  const [chat] = await db
    .insert(chatThreads)
    .values({
      userId: account.user.id,
      title: "Garden",
      rootFolderId: DefaultFolderId.PRIVATE,
    })
    .returning({ id: chatThreads.id });
  threadId = chat?.id ?? "";
}, 90_000);

afterAll(async () => {
  model.mockRestore();
  left.mockRestore();
  embed.mockRestore();
  if (account) {
    await deleteTestUser(account.user.id);
  }
}, 90_000);

beforeEach(() => {
  asked.length = 0;
  answers = [];
  room = 1_000;
});

describe("a nightly memory run", () => {
  it("asks nobody when nothing is new", async () => {
    const result = await run();
    expect(result.success && result.data.memoryRun).toEqual({
      changeId: null,
      messages: 0,
      files: 0,
      changed: [],
      more: false,
    });
    expect(asked).toEqual([]);
  }, 60_000);

  it("stores changes, log and receipt, and reads nothing twice", async () => {
    await said("I planted three roses.");
    answers = [
      answer([`<write path="${NOTE}">\nThree roses.\n</write>`], "Roses."),
    ];
    const result = await run();
    if (!result.success) {
      expect.unreachable(result.message);
    }
    expect(asked).toHaveLength(1);
    expect(asked[0]).toContain("I planted three roses.");
    expect(await note()).toBe("Three roses.");
    const [piece] = await pieces();
    expect(piece).toMatchObject({ messages: 1, credits: 2, summary: "Roses." });
    const log = `/documents/dream-log/${new Date().toISOString().slice(0, 10)}.md`;
    expect(await note(log)).toContain("Roses.");
    expect(result.data.memoryRun).toEqual({
      changeId: piece?.runId ?? "",
      messages: 1,
      files: 0,
      changed: [NOTE, log],
      more: false,
    });
    // One request, so one undo takes the whole night back.
    const versions = await db
      .selectDistinct({ request: cortexNodeRevisions.requestId })
      .from(cortexNodeRevisions)
      .where(eq(cortexNodeRevisions.userId, account.user.id));
    expect(versions).toEqual([{ request: piece?.runId ?? "" }]);

    await run();
    expect(asked).toHaveLength(1);
  }, 60_000);

  it("asks once more when the answer cannot be used, then gives up", async () => {
    await said("One rose died.");
    const edit = `<edit path="${NOTE}">\n<find>Three</find>\n<replace>Two</replace>\n</edit>`;
    answers = ["I would rather not.", answer([edit])];
    expect((await run()).success).toBe(true);
    expect(asked).toHaveLength(2);
    // The second try starts like the first: the provider's cache pays for it.
    expect(asked[1]?.startsWith(asked[0] ?? "-")).toBe(true);
    expect(await note()).toBe("Two roses.");

    await said("Another one died.");
    const before = (await pieces()).length;
    answers = [answer([edit]), answer([edit])];
    expect((await run()).success).toBe(false);
    expect(await note()).toBe("Two roses.");
    expect(await pieces()).toHaveLength(before);
    // Nothing is lost: the next run reads it again.
    answers = [answer([])];
    expect((await run()).success).toBe(true);
    expect(asked.at(-1)).toContain("Another one died.");
  }, 60_000);

  it("sends nothing it cannot pay, and leaves the rest for the next night", async () => {
    await said("Bought tulips.");
    room = 0;
    const refused = await run();
    expect(!refused.success && refused.errorType).toBe(
      ErrorResponseTypes.PAYMENT_REQUIRED,
    );
    expect(asked).toEqual([]);

    room = 1_000;
    await said(`${"tulip ".repeat(900)}end`);
    for (let count = 0; count < 45; count++) {
      await said(`${count} ${"tulip ".repeat(950)}end`);
    }
    // After the first part the money is gone.
    left.mockImplementationOnce(() => Promise.resolve(1_000));
    room = 0;
    const partly = await run();
    if (!partly.success) {
      expect.unreachable(partly.message);
    }
    expect(asked).toHaveLength(1);
    expect(partly.data.memoryRun?.more).toBe(true);
    const read = partly.data.memoryRun?.messages ?? 0;
    room = 1_000;
    const rest = await run();
    expect(rest.success && rest.data.memoryRun).toMatchObject({
      messages: 47 - read,
      more: false,
    });
  }, 60_000);

  /** Two pieces' worth. */
  async function saidALot(): Promise<void> {
    for (let count = 0; count < 30; count++) {
      await said(`${count} ${"clover ".repeat(950)}end`);
    }
  }
  const put = (name: string, text: string): string =>
    `<write path="/documents/${name}.md">\n${text}\n</write>`;
  const log = `/documents/dream-log/${new Date().toISOString().slice(0, 10)}.md`;

  it("tells one night as one text, whatever number of pieces it took", async () => {
    await saidALot();
    const before = (await note(log))?.trimEnd() ?? "";
    answers = [
      answer([put("clover", "Clover.")], "Clover noted."),
      answer([put("lawn", "Lawn.")], "Clover and lawn noted."),
    ];
    const both = await run();
    expect(asked).toHaveLength(2);
    expect(asked[0]).not.toContain("# Already changed tonight");
    // Our own lines stand behind the material, which ends where only we can end it.
    const mark = /^The mark is (\S+)\.$/m.exec(asked[1] ?? "")?.[1] ?? "none";
    const [, material, ours] = (asked[1] ?? "").split(`=== ${mark} ===`);
    expect(material).toContain("clover clover");
    expect(material).not.toContain("# Already changed tonight");
    expect(ours).toContain("# Already changed tonight\nClover noted.");
    expect(asked[0]).toContain(`=== ${mark} ===`);
    expect(both.success && both.data.text).toBe("Clover and lawn noted.");
    // The log keeps what other runs of the day wrote, and one text for this.
    expect(await note(log)).toBe(`${before}\n\nClover and lawn noted.\n`);

    await saidALot();
    answers = [
      answer([put("clover", "More clover.")], "More clover."),
      answer([], "Nothing new worth keeping."),
    ];
    const first = await run();
    expect(first.success && first.data.text).toBe("More clover.");
    expect(first.success && first.data.memoryRun?.more).toBe(false);
    expect(await note(log)).not.toContain("Nothing new");
    expect((await pieces()).at(-1)).toMatchObject({ summary: "", paths: [] });

    await said("Good night.");
    answers = [answer([], "Nothing new worth keeping.")];
    const quiet = await run();
    expect(quiet.success && quiet.data.text).toBeNull();
  }, 60_000);

  it("finishes the piece at hand when a release waits, and goes on there", async () => {
    await saidALot();
    const release = spyOn(drain, "isDrainRequested").mockReturnValue(true);
    answers = [answer([put("clover", "Third.")], "Third.")];
    const stopped = await run();
    release.mockRestore();
    expect(asked).toHaveLength(1);
    expect(stopped.success && stopped.data.text).toBe("Third.");
    expect(stopped.success && stopped.data.memoryRun?.more).toBe(true);
    const read = (stopped.success && stopped.data.memoryRun?.messages) || 0;
    const rest = await run();
    expect(rest.success && rest.data.memoryRun).toMatchObject({
      messages: 30 - read,
      more: false,
    });
  }, 60_000);

  it("takes the answer a killed run had paid for, and asks for the rest only", async () => {
    await said("The oak was cut down.");
    // The charge is in the ledger and the answer in the chat; storing it failed.
    const killed = spyOn(proposals, "commitPiece").mockResolvedValue(
      fail({
        message: creditsT("errors.deductCreditsFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      }),
    );
    answers = [answer([put("oak", "Cut down.")], "Oak."), answer([])];
    await run();
    killed.mockRestore();
    const [chat] = await db
      .insert(chatThreads)
      .values({
        userId: account.user.id,
        title: "Memory run",
        rootFolderId: DefaultFolderId.BACKGROUND,
      })
      .returning({ id: chatThreads.id });
    const [request] = await db
      .insert(chatMessages)
      .values({
        threadId: chat.id,
        role: ChatMessageRole.USER,
        content: asked[0],
      })
      .returning({ id: chatMessages.id });
    await db.insert(chatMessages).values({
      threadId: chat.id,
      parentId: request.id,
      role: ChatMessageRole.ASSISTANT,
      content: `<think>Hm.</think>${answer([put("oak", "Cut down.")], "Oak.")}`,
      metadata: { creditCost: 3 },
    });
    // What came in later is read by a request of its own.
    await said("I bought a rake.");
    asked.length = 0;
    answers = [answer([])];
    const next = await run();
    expect(asked).toHaveLength(1);
    expect(asked[0]).toContain("I bought a rake.");
    expect(asked[0]).not.toContain("The oak was cut down.");
    expect(await note("/documents/oak.md")).toBe("Cut down.");
    // The person sees both: what was paid then and what this run cost.
    expect(next.success && next.data.creditCost).toBe(5);

    // Stored now, so it is not taken again.
    await said("The rake broke.");
    await run();
    expect(asked).toHaveLength(2);
  }, 60_000);
});
