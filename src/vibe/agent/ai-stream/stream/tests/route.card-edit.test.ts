/**
 * What a person changes on a confirmation card is exactly what runs: from the
 * POST the card sends, through the run, to the stored message that the chat
 * and the model read.
 */
import { afterAll, beforeAll, describe, expect, it, mock, spyOn } from "bun:test";
import { and, eq } from "drizzle-orm";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { type WidgetData, WidgetDataSchema } from "next-vibe/core/utils/json";
import { db } from "next-vibe/database";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import * as endpointRun from "next-vibe/execute-tool/repository/run-endpoint-by-name";
import type { ToolConfirmation } from "next-vibe/execute-tool/tool-confirmation";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { z } from "zod";

import { type ChatMessage, chatMessages, type ToolCall } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedMessage,
  seedThread,
} from "../../../chat/testing/e2e-seed";
import messages from "../../../chat/threads/[threadId]/messages/definition";
import { NO_SKILL_ID } from "../../../skills/constants";
import { DEFAULT_CHAT_MODEL_ID } from "../../constants";
import * as modelCreditPhase from "../../repository/setup/model-credit-phase";
import { ToolConfirmationProcessor } from "../../repository/setup/tool-confirmation-handler";
import { waitForThreadIdle } from "../../testing/headless-test-runner";
import stream from "../definition";
import { scopedTranslation } from "../i18n";

type Args = Record<string, WidgetData>;
const { t } = scopedTranslation.scopedT(defaultLocale);

let owner: E2EAccount;
let stranger: E2EAccount;
let followup: ReturnType<typeof spyOn>;
let run: ReturnType<typeof spyOn>;
let ran: { toolName: string; input: Args | undefined }[] = [];

beforeAll(async () => {
  const email = (): string =>
    `e2e-card-edit-${crypto.randomUUID()}@example.invalid`;
  owner = await createE2EUser(email());
  stranger = await createE2EUser(email());
  // Stop before the model answers: only the approved call itself runs.
  followup = spyOn(modelCreditPhase, "runModelCreditPhase").mockResolvedValue(
    fail({
      message: t("post.errors.serviceUnavailable.description"),
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    }),
  );
  // The requests of this test itself take the same way.
  const { runEndpointByName } = endpointRun;
  run = spyOn(endpointRun, "runEndpointByName").mockImplementation(
    async (params) => {
      if (!params.toolExecutionContext?.isConfirmedReExecution) {
        return runEndpointByName(params);
      }
      ran.push({ toolName: params.toolName, input: params.input ?? undefined });
      return success({ done: true });
    },
  );
});

afterAll(async () => {
  followup.mockRestore();
  run.mockRestore();
  await deleteE2EUser(owner);
  await deleteE2EUser(stranger);
});

async function askFor(
  calls: { toolName: string; args: Args; rawArgs?: Args }[],
): Promise<{
  threadId: string;
  ids: string[];
  decide: (
    approved: ToolConfirmation["updatedArgs"][],
    user?: E2EAccount["user"],
  ) => Promise<boolean>;
  stored: () => Promise<(ToolCall | undefined)[]>;
}> {
  ran = [];
  const threadId = await seedThread(owner, {
    rootFolderId: DefaultFolderId.PRIVATE,
    title: "Card edit",
  });
  const question = await seedMessage(owner, threadId, "Look it up.");
  const parentId = await seedMessage(owner, threadId, "", {
    parentId: question,
    role: ChatMessageRole.ASSISTANT,
  });
  const ids: string[] = [];
  for (const [index, call] of calls.entries()) {
    const id = crypto.randomUUID();
    await db.insert(chatMessages).values({
      id,
      threadId,
      role: ChatMessageRole.TOOL,
      parentId: ids.at(-1) ?? parentId,
      sequenceId: parentId,
      model: DEFAULT_CHAT_MODEL_ID,
      skill: NO_SKILL_ID,
      isAI: true,
      // After the question: a question that is newer counts as the next turn.
      createdAt: new Date(Date.now() + 1000 + index),
      metadata: {
        toolCall: {
          toolCallId: `call-${index}`,
          requiresConfirmation: true,
          waitingForConfirmation: true,
          ...call,
        },
      },
    });
    ids.push(id);
  }
  const toolExecutionContext = makeHeadlessContext(undefined, threadId, "UTC");
  return {
    threadId,
    ids,
    decide: async (approved, user = owner.user) => {
      const response = await sendTestRequest({
        endpoint: stream.POST,
        data: stream.POST.requestSchema.parse({
          ...stream.POST.examples.requests.default,
          rootFolderId: DefaultFolderId.PRIVATE,
          threadId,
          userMessageId: null,
          parentMessageId: parentId,
          leafMessageId: ids.at(-1) ?? null,
          content: "",
          model: DEFAULT_CHAT_MODEL_ID,
          skill: NO_SKILL_ID,
          toolConfirmations: ids.map((messageId, index) => ({
            messageId,
            confirmed: true,
            updatedArgs: approved[index],
          })),
        }),
        user,
        toolExecutionContext,
      });
      await waitForThreadIdle(threadId, owner.user, 10_000);
      return response.success;
    },
    stored: async () => {
      const list = await sendTestRequest({
        endpoint: messages.GET,
        data: { rootFolderId: DefaultFolderId.PRIVATE },
        urlPathParams: { threadId },
        user: owner.user,
        toolExecutionContext,
      });
      return ids.map((id) =>
        list.success
          ? list.data.messages.find((message) => message.id === id)?.metadata
              ?.toolCall
          : undefined,
      );
    },
  };
}

describe("an edited card runs what it showed", () => {
  const video = { prompt: "A boat", model: "grok-imagine-video-1.5-lite" };
  const cases: [string, string, Args, Args, Args][] = [
    ["text", "cortex-search", { query: "model", path: "/", maxResults: 3 }, { query: "person", path: "/", maxResults: 3 }, { query: "person", path: "/", maxResults: 3 }],
    ["number", "cortex-search", { query: "a", maxResults: 3 }, { query: "a", path: "/", maxResults: 7 }, { query: "a", path: "/", maxResults: 7 }],
    ["emptied field with a default", "cortex-search", { query: "a", maxResults: 3 }, { query: "a", path: "/" }, { query: "a", path: "/", maxResults: 20 }],
    ["shorter list", "cortex-exists", { paths: ["/documents/a.md", "/documents/b.md"] }, { paths: ["/documents/a.md"] }, { paths: ["/documents/a.md"] }],
    ["yes/no switched off", "cortex-delete", { path: "/documents/a", recursive: true }, { path: "/documents/a", recursive: false }, { path: "/documents/a", recursive: false }],
    ["emptied optional field", "cortex-read", { path: "/documents/a.md", maxLines: 5 }, { path: "/documents/a.md" }, { path: "/documents/a.md" }],
    ["list of objects", "generate_video", { ...video, frameReferences: [{ url: "https://example.test/a.png", role: "first" }] }, { ...video, frameReferences: [{ url: "https://example.test/b.png", role: "last" }] }, { ...video, frameReferences: [{ url: "https://example.test/b.png", role: "last" }] }],
  ];
  it.each(cases)("%s", async (_name, toolName, asked, shown, expected) => {
    for (const isWrapped of [false, true]) {
      const wrap = (input: Args): Args =>
        isWrapped ? { toolName, input } : input;
      const card = await askFor([
        {
          toolName: isWrapped ? EXECUTE_TOOL_ALIAS : toolName,
          args: wrap(asked),
          // What the model wrote, as the media tools keep it.
          rawArgs: wrap(asked),
        },
      ]);
      expect(await card.decide([{ request: wrap(shown) }])).toBe(true);
      expect(ran).toHaveLength(1);
      expect(ran[0]?.toolName).toBe(toolName);
      expect(ran[0]?.input).toMatchObject(expected);
      const [call] = await card.stored();
      expect(call?.args).toEqual(wrap(ran[0]?.input ?? {}));
      // The model reads its own words first: they are gone after an edit.
      expect(call?.rawArgs).toBeUndefined();
      expect(call?.result, JSON.stringify(call)).toBeDefined();
      expect(JSON.stringify(call?.result)).toContain("The user changed");
      if (!("maxLines" in expected)) {
        expect(ran[0]?.input).not.toHaveProperty("maxLines");
      }
    }
  }, 60_000);

  it("keeps the model's own words when nothing was changed", async () => {
    const card = await askFor([
      { toolName: "cortex-search", args: { query: "a" } },
    ]);
    expect(
      await card.decide([{ request: { query: "a", path: "/", maxResults: 20 } }]),
    ).toBe(true);
    expect(ran[0]?.input).toEqual({ query: "a", path: "/", maxResults: 20 });
    const [call] = await card.stored();
    expect(call?.rawArgs).toEqual({ query: "a" });
    expect(JSON.stringify(call?.result)).not.toContain("The user changed");
  }, 30_000);

  it("tells the same in the card and in the result of a later turn", async () => {
    const card = await askFor([
      {
        toolName: "cortex-exists",
        args: { paths: ["/documents/a.md", "/documents/b.md"] },
      },
    ]);
    await db.insert(chatMessages).values({
      id: crypto.randomUUID(),
      threadId: card.threadId,
      role: ChatMessageRole.USER,
      content: "Something else first.",
      parentId: card.ids[0],
      isAI: false,
      createdAt: new Date(Date.now() + 5000),
    });
    const shown = { paths: ["/documents/b.md"] };
    expect(await card.decide([{ request: shown }])).toBe(true);
    const calls = (
      await db
        .select({ metadata: chatMessages.metadata })
        .from(chatMessages)
        .where(
          and(
            eq(chatMessages.threadId, card.threadId),
            eq(chatMessages.role, ChatMessageRole.TOOL),
          ),
        )
    ).map(({ metadata }) => metadata?.toolCall);
    expect(calls.map((call) => call?.args)).toEqual([shown, shown]);
    expect(calls.filter((call) => call?.isDeferred)).toHaveLength(1);
  }, 30_000);

  it("runs several cards with the values of each", async () => {
    const card = await askFor([
      { toolName: "cortex-exists", args: { paths: ["/documents/a.md"] } },
      { toolName: "cortex-search", args: { query: "a" } },
    ]);
    expect(
      await card.decide([
        { request: { paths: ["/documents/b.md"] } },
        { request: { query: "b", path: "/", maxResults: 2 } },
      ]),
    ).toBe(true);
    expect(ran.map(({ input }) => input)).toEqual([
      { paths: ["/documents/b.md"] },
      { query: "b", path: "/", maxResults: 2 },
    ]);
  }, 30_000);
});

const published = z.object({
  responseData: z.object({
    messages: z.array(
      z.object({
        metadata: z.object({ toolCall: z.object({ args: WidgetDataSchema }) }),
      }),
    ),
  }),
});

describe("the card of a guest in an incognito chat", () => {
  it("runs, shows and keeps for the model what it showed", async () => {
    ran = [];
    const now = new Date();
    const message: ChatMessage = {
      id: crypto.randomUUID(),
      threadId: crypto.randomUUID(),
      role: ChatMessageRole.TOOL,
      content: null,
      parentId: null,
      sequenceId: null,
      authorId: null,
      authorName: null,
      isAI: true,
      model: null,
      skill: null,
      errorType: null,
      errorMessage: null,
      errorCode: null,
      metadata: {
        toolCall: {
          toolCallId: "call",
          toolName: "cortex-exists",
          args: { paths: ["/documents/a.md", "/documents/b.md"] },
          rawArgs: { paths: ["/documents/a.md", "/documents/b.md"] },
          waitingForConfirmation: true,
        },
      },
      upvotes: 0,
      downvotes: 0,
      createdAt: now,
      updatedAt: now,
    };
    const messageHistory = [message];
    const emit = mock();
    const request = { paths: ["/documents/b.md"] };
    const response = await ToolConfirmationProcessor.processAll({
      toolConfirmations: [
        { messageId: message.id, confirmed: true, updatedArgs: { request } },
      ],
      messageHistory,
      isIncognito: true,
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      user: {
        isPublic: true,
        leadId: owner.user.leadId,
        roles: [UserPermissionRole.PUBLIC],
      },
      t,
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
      incognitoEmit: emit,
    });
    expect(response.success).toBe(true);
    expect(ran.map(({ input }) => input)).toEqual([request]);
    const shownOnPage = emit.mock.calls.flatMap(([, data]) =>
      published
        .parse(data)
        .responseData.messages.map(({ metadata }) => metadata.toolCall.args),
    );
    expect(shownOnPage).toEqual([request, request]);
    expect(messageHistory[0]?.metadata?.toolCall).toMatchObject({
      args: request,
      status: "completed",
    });
    expect(messageHistory[0]?.metadata?.toolCall?.rawArgs).toBeUndefined();
  });
});

describe("a page from before the whole request", () => {
  const unedited: [string, string, Args, ToolConfirmation["updatedArgs"]][] = [
    ["text", "cortex-edit", { path: "/a.md", find: "a", replace: "b" }, { path: "/a.md", find: "a", replace: "b" }],
    ["fields nobody filled", "cortex-delete", { path: "/a.md" }, { path: "/a.md", recursive: false, changeId: "" }],
    ["a tool with an empty list", "generate_video", { prompt: "A boat", duration: 5 }, { prompt: "A boat", duration: 5 }],
  ];
  const unclear: [string, string, Args, ToolConfirmation["updatedArgs"]][] = [
    ["changed text", "cortex-edit", { path: "/a.md", find: "a", replace: "b" }, { path: "/a.md", find: "a", replace: "c" }],
    ["emptied text", "cortex-write", { path: "/a.md", content: "a" }, { path: "/a.md", content: "" }],
    ["emptied number", "generate_video", { prompt: "A boat", duration: 5 }, { prompt: "A boat", duration: null }],
    ["yes/no switched on", "cortex-delete", { path: "/a.md" }, { path: "/a.md", recursive: true }],
    ["filled field", "cortex-delete", { path: "/a.md" }, { path: "/a.md", changeId: crypto.randomUUID() }],
    ["a list, whose edit it left out", "cortex-exists", { paths: ["/a.md"] }, {}],
    ["a tool that reads, whose edit it left out", "cortex-search", { query: "a" }, { query: "a" }],
  ];
  const wrap = (toolName: string, args: Args, isWrapped: boolean) =>
    isWrapped
      ? { toolName: EXECUTE_TOOL_ALIAS, args: { toolName, input: args } }
      : { toolName, args };

  it.each(unedited)("runs an unedited card: %s", async (_name, tool, args, sent) => {
    for (const isWrapped of [false, true]) {
      const card = await askFor([wrap(tool, args, isWrapped)]);
      expect(await card.decide([sent])).toBe(true);
      expect(ran).toHaveLength(1);
      expect(ran[0]?.input).toMatchObject(args);
      expect(JSON.stringify((await card.stored())[0]?.result)).not.toContain(
        "The user changed",
      );
    }
  }, 60_000);

  it.each(unclear)("runs nothing and keeps the card open: %s", async (_name, tool, args, sent) => {
    for (const isWrapped of [false, true]) {
      const card = await askFor([wrap(tool, args, isWrapped)]);
      expect(await card.decide([sent])).toBe(false);
      expect(ran).toEqual([]);
      const [call] = await card.stored();
      expect(call?.waitingForConfirmation).toBe(true);
      // Nothing stands beside the card, where it would hide it.
      const rows = await db
        .select({ role: chatMessages.role })
        .from(chatMessages)
        .where(eq(chatMessages.threadId, card.threadId));
      expect(rows.map(({ role }) => role)).not.toContain(ChatMessageRole.ERROR);
      // The same card, confirmed after the reload.
      expect(await card.decide([undefined])).toBe(true);
      expect(ran).toHaveLength(1);
    }
  }, 60_000);
});

describe("a card nobody edited", () => {
  it("runs as it was asked, with what the tool fills in", async () => {
    const card = await askFor([
      { toolName: "cortex-search", args: { query: "a" } },
    ]);
    expect(await card.decide([undefined])).toBe(true);
    expect(ran[0]?.input).toEqual({ query: "a", path: "/", maxResults: 20 });
    expect((await card.stored())[0]?.args).toEqual(ran[0]?.input);
  }, 30_000);
});

describe("an edit the server refuses", () => {
  it("runs nothing of a turn in which one card names another tool", async () => {
    const card = await askFor([
      { toolName: "cortex-exists", args: { paths: ["/documents/a.md"] } },
      {
        toolName: EXECUTE_TOOL_ALIAS,
        args: { toolName: "cortex-read", input: { path: "/documents/a.md" } },
      },
    ]);
    for (const request of [
      { toolName: "cortex-delete", input: { path: "/documents/a.md" } },
      {
        toolName: "cortex-read",
        instanceId: "other",
        input: { path: "/documents/a.md" },
      },
    ]) {
      await card.decide([
        { request: { paths: ["/documents/a.md"] } },
        { request },
      ]);
      expect(ran).toEqual([]);
    }
    expect(
      (await card.stored()).map((call) => call?.waitingForConfirmation),
    ).toEqual([true, true]);
  }, 30_000);

  it("runs a decided call neither again nor with other values", async () => {
    const card = await askFor([
      { toolName: "cortex-exists", args: { paths: ["/documents/a.md"] } },
    ]);
    const shown = { request: { paths: ["/documents/b.md"] } };
    await card.decide([shown]);
    await card.decide([shown]);
    await card.decide([{ request: { paths: ["/documents/c.md"] } }]);
    expect(ran).toHaveLength(1);
    expect((await card.stored())[0]?.args).toEqual(shown.request);
  }, 30_000);

  it("keeps the card of somebody else closed", async () => {
    const card = await askFor([
      { toolName: "cortex-exists", args: { paths: ["/documents/a.md"] } },
    ]);
    await card.decide(
      [{ request: { paths: ["/documents/b.md"] } }],
      stranger.user,
    );
    expect(ran).toEqual([]);
    expect((await card.stored())[0]?.waitingForConfirmation).toBe(true);
  }, 30_000);
});
