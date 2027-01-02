import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  mock,
} from "bun:test";

import { DefaultFolderId } from "../../../core/execution-context";
import type { StoredItem } from "next-vibe/ui/lib/storage";
import type { EndpointLogger } from "../../../logger/types";
import type { ChatMessage } from "../db";
import { ChatMessageRole } from "../enum";

const stored = new Map<string, string>();
/** Keys whose writes are silently lost (a failed IndexedDB write). */
const failWrites = new Set<string>();
/** Keys with a value the browser cannot hand over. */
const unreadable = new Set<string>();
/** Not empty: the database does not open, only these keys are elsewhere. */
const outOfReach = new Set<string>();
mock.module("next-vibe/ui/lib/dom", () => ({
  getVisibilityState(): string {
    const doc = Reflect.get(globalThis, "document");
    if (!doc) {
      throw new Error("no document");
    }
    return Reflect.get(doc, "visibilityState");
  },
}));
mock.module("next-vibe/ui/lib/storage", () => ({
  largeStorage: {
    async readItem(key: string): Promise<StoredItem> {
      if (outOfReach.size > 0 && !outOfReach.has(key)) {
        return { readable: false, outOfReach: true };
      }
      return unreadable.has(key)
        ? { readable: false, outOfReach: false }
        : { readable: true, value: stored.get(key) ?? null };
    },
    async getItem(key: string): Promise<string | null> {
      return stored.get(key) ?? null;
    },
    async setItem(key: string, value: string): Promise<void> {
      if (failWrites.has(key)) {
        return;
      }
      stored.set(key, value);
    },
    async removeItem(key: string): Promise<void> {
      stored.delete(key);
    },
  },
}));

let storage: typeof import("./storage");
beforeAll(async () => {
  storage = await import("./storage");
});

const logger: EndpointLogger = {
  error: () => undefined,
  warn: () => undefined,
  info: () => undefined,
  debug: () => undefined,
  vibe: () => undefined,
  isDebugEnabled: false,
};
const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, "window");

beforeEach(() => {
  stored.clear();
  failWrites.clear();
  unreadable.clear();
  outOfReach.clear();
  Object.defineProperty(globalThis, "window", {
    value: {},
    configurable: true,
  });
});

afterEach(() => {
  if (windowDescriptor) {
    Object.defineProperty(globalThis, "window", windowDescriptor);
  } else {
    Reflect.deleteProperty(globalThis, "window");
  }
});

function message(id: string, parentId: string | null = null): ChatMessage {
  return {
    id,
    threadId: "thread",
    role: ChatMessageRole.USER,
    parentId,
    sequenceId: null,
    content: id,
    authorId: null,
    authorName: null,
    isAI: false,
    model: null,
    skill: null,
    errorType: null,
    errorMessage: null,
    errorCode: null,
    metadata: {},
    upvotes: 0,
    downvotes: 0,
    createdAt: new Date(0),
    updatedAt: new Date(0),
  };
}

it("keeps the files of a sent message when the server's bare echo replaces it", async () => {
  const { getMessagesForThread, saveMessage } = storage;
  const attachments = [
    {
      id: "a",
      url: "",
      filename: "beach.png",
      mimeType: "image/png",
      size: 3,
      data: "YWJj",
    },
  ];
  await saveMessage({ ...message("sent"), metadata: { attachments } }, logger);
  const stored = await saveMessage(message("sent"), logger);
  expect(stored.metadata?.attachments).toEqual(attachments);
  const [row] = await getMessagesForThread("thread", logger);
  expect(row?.metadata?.attachments).toEqual(attachments);
  // Taking the files off on purpose says so.
  await saveMessage(
    { ...message("sent"), metadata: { attachments: [] } },
    logger,
  );
  const [cleared] = await getMessagesForThread("thread", logger);
  expect(cleared?.metadata?.attachments).toEqual([]);
});

const call = (isConfirmed: boolean): ChatMessage["metadata"] => ({
  toolCall: {
    toolCallId: "call",
    toolName: "generate_image",
    args: { model: "flux-3-klein" },
    isConfirmed,
  },
});
const answer = (id: string, parentId: string, at: number): ChatMessage => ({
  ...message(id, parentId),
  role: ChatMessageRole.ASSISTANT,
  isAI: true,
  sequenceId: "turn",
  skill: "thea",
  createdAt: new Date(at),
});
/** What the stored reply made of a row it did not know. */
const bare = (id: string, at: number): ChatMessage => ({
  ...message(id),
  role: ChatMessageRole.ASSISTANT,
  isAI: true,
  content: null,
  metadata: call(true),
  createdAt: new Date(at),
});

it("never lets a delivered change move a known row out of the chat", async () => {
  const { getMessagesForThread, saveMessage } = storage;
  await saveMessage(message("question"), logger);
  await saveMessage(answer("reply", "question", 1), logger);
  await saveMessage(
    {
      ...answer("tool", "reply", 2),
      role: ChatMessageRole.TOOL,
      content: null,
      metadata: call(false),
    },
    logger,
  );
  const stored = await saveMessage(bare("tool", 9), logger);
  expect(stored).toMatchObject({
    role: ChatMessageRole.TOOL,
    parentId: "reply",
    sequenceId: "turn",
    skill: "thea",
    metadata: { toolCall: { isConfirmed: true } },
  });
  const rows = await getMessagesForThread("thread", logger);
  expect(rows.map((row) => row.id)).toEqual(["question", "reply", "tool"]);
  // A summary moves a message under itself: a named parent still applies.
  await saveMessage(answer("reply", "summary", 1), logger);
  const [, moved] = await getMessagesForThread("thread", logger);
  expect(moved?.parentId).toBe("summary");
});

it("puts calls that lost their place back when the chat opens, once", async () => {
  const { getMessagesForThread, saveMessage } = storage;
  await saveMessage(message("question"), logger);
  await saveMessage(answer("reply", "question", 1), logger);
  await saveMessage(bare("tool", 5), logger);
  await saveMessage(answer("done", "tool", 6), logger);
  await saveMessage(
    { ...message("next", "done"), createdAt: new Date(7) },
    logger,
  );
  await saveMessage(answer("reply-2", "next", 8), logger);
  await saveMessage(bare("tool-2", 9), logger);
  await saveMessage(answer("done-2", "tool-2", 10), logger);

  const parents = async (): Promise<(string | null)[][]> =>
    (await getMessagesForThread("thread", logger)).map((row) => [
      row.id,
      row.parentId,
      row.role,
    ]);
  const whole = [
    ["question", null, ChatMessageRole.USER],
    ["reply", "question", ChatMessageRole.ASSISTANT],
    ["tool", "reply", ChatMessageRole.TOOL],
    ["done", "tool", ChatMessageRole.ASSISTANT],
    ["next", "done", ChatMessageRole.USER],
    ["reply-2", "next", ChatMessageRole.ASSISTANT],
    ["tool-2", "reply-2", ChatMessageRole.TOOL],
    ["done-2", "tool-2", ChatMessageRole.ASSISTANT],
  ];
  expect(await parents()).toEqual(whole);
  const repaired = JSON.stringify([...stored]);
  expect(await parents()).toEqual(whole);
  expect(JSON.stringify([...stored])).toBe(repaired);
});

it("serializes deletes with other writes and preserves child branches on reload", async () => {
  const {
    deleteMessage,
    deleteMessageWithLookupEvidence,
    getMessagesForThread,
    saveMessage,
    updateIncognitoMessage,
  } = storage;
  await saveMessage(message("root"), logger);
  await saveMessage(message("parent", "root"), logger);
  await saveMessage(message("child", "parent"), logger);

  const [deleted] = await Promise.all([
    deleteMessage("parent", logger, "thread"),
    saveMessage(message("new"), logger),
    updateIncognitoMessage("root", { content: "updated" }, logger),
  ]);
  expect(deleted?.id).toBe("parent");

  const rows = await getMessagesForThread("thread", logger);
  expect(rows.map((row) => [row.id, row.parentId, row.content])).toEqual([
    ["root", null, "updated"],
    ["child", "root", "child"],
    ["new", null, "new"],
  ]);
  expect(await deleteMessage("child", logger, "other-thread")).toBeNull();
  expect(await deleteMessage("parent", logger, "thread")).toBeNull();
  expect(await getMessagesForThread("thread", logger)).toEqual(rows);

  expect(
    await deleteMessageWithLookupEvidence("child", logger, "other-thread"),
  ).toEqual({
    message: null,
    lookup: "different-thread",
    storedMessageCount: 0,
    hasStoredChildren: false,
  });
  const [missing] = await Promise.all([
    deleteMessageWithLookupEvidence("parent", logger, "thread"),
    saveMessage(message("later"), logger),
  ]);
  expect(missing).toEqual({
    message: null,
    lookup: "not-in-snapshot",
    storedMessageCount: 3,
    hasStoredChildren: false,
  });
  expect(await getMessagesForThread("thread", logger)).toHaveLength(4);
});

it("reads a stored message stuck on uploading as not uploading", async () => {
  const { getMessagesForThread, saveMessage } = storage;
  await saveMessage(
    {
      ...message("stuck"),
      metadata: { isUploadingAttachments: true, attachments: [] },
    },
    logger,
  );
  const [row] = await getMessagesForThread("thread", logger);
  expect(row?.metadata?.isUploadingAttachments).toBe(false);
  expect(row?.metadata?.attachments).toEqual([]);
});

it("restores finished incognito messages without an interrupted assistant leaf", async () => {
  const { getMessagesForThread, saveMessage } = storage;
  await saveMessage(message("prompt"), logger);
  await saveMessage(
    {
      ...message("completed", "prompt"),
      role: ChatMessageRole.ASSISTANT,
      isAI: true,
      metadata: { isStreaming: false },
    },
    logger,
  );
  await saveMessage(
    {
      ...message("interrupted", "completed"),
      role: ChatMessageRole.ASSISTANT,
      isAI: true,
      content: "partial reply",
      metadata: { isStreaming: true },
    },
    logger,
  );
  await saveMessage(
    {
      ...message("empty", "completed"),
      role: ChatMessageRole.ASSISTANT,
      isAI: true,
      content: "",
    },
    logger,
  );
  await saveMessage(
    {
      ...message("pending-tool", "completed"),
      role: ChatMessageRole.TOOL,
      metadata: {
        toolCall: {
          toolCallId: "tool-1",
          toolName: "tool",
          args: {},
          status: "pending",
        },
      },
    },
    logger,
  );
  await saveMessage(
    {
      ...message("approval", "completed"),
      role: ChatMessageRole.TOOL,
      metadata: {
        toolCall: {
          toolCallId: "tool-2",
          toolName: "tool",
          args: {},
          status: "pending",
          waitingForConfirmation: true,
        },
      },
    },
    logger,
  );
  expect(
    (await getMessagesForThread("thread", logger)).map((row) => row.id),
  ).toEqual(["prompt", "completed", "approval"]);
});

it("drops the inline bytes of the oldest attachments first when the blob outgrows the budget", async () => {
  const attachment = (id: string, size: number) => ({
    id,
    url: "",
    filename: `${id}.png`,
    mimeType: "image/png",
    size,
    data: "A".repeat(size),
  });
  const old = {
    ...message("old"),
    createdAt: new Date(1_000),
    metadata: { attachments: [attachment("a1", 2_000_000)] },
  };
  const recent = {
    ...message("recent"),
    createdAt: new Date(2_000),
    metadata: { attachments: [attachment("a2", 2_000_000)] },
  };
  const messages = { old, recent };
  const result = storage.trimOldestAttachmentData(messages, 3_000_000);
  expect(result.trimmedAttachments).toBe(1);
  expect(messages.old.metadata.attachments[0]?.data).toBeUndefined();
  expect(messages.old.metadata.attachments[0]?.filename).toBe("a1.png");
  expect(messages.recent.metadata.attachments[0]?.data?.length).toBe(2_000_000);
  expect(storage.trimOldestAttachmentData(messages, 3_000_000)).toEqual({
    trimmedAttachments: 0,
    freedChars: 0,
  });
});

it("trims on write so the stored blob stays under the budget", async () => {
  const big = {
    ...message("big"),
    createdAt: new Date(1_000),
    metadata: {
      attachments: [
        {
          id: "a",
          url: "",
          filename: "a.png",
          mimeType: "image/png",
          size: 4_000_000,
          data: "A".repeat(4_000_000),
        },
      ],
    },
  };
  await storage.saveMessage(big, logger);
  await storage.saveMessage(
    { ...message("next"), createdAt: new Date(2_000) },
    logger,
  );
  const raw = stored.get("incognito_messages:thread") ?? "";
  expect(raw.length).toBeLessThan(storage.INCOGNITO_MESSAGES_BUDGET_CHARS);
  expect(raw).toContain("a.png");
});

function inThread(id: string, threadId: string): ChatMessage {
  return { ...message(id), threadId };
}

const legacyBlob = (messages: ChatMessage[]): string =>
  JSON.stringify(Object.fromEntries(messages.map((row) => [row.id, row])));

it("moves the old single blob to one key per thread without losing a message", async () => {
  stored.set(
    "incognito_messages",
    legacyBlob([
      inThread("a1", "t1"),
      inThread("a2", "t1"),
      inThread("b1", "t2"),
    ]),
  );
  expect(
    (await storage.getMessagesForThread("t1", logger)).map((row) => row.id),
  ).toEqual(["a1", "a2"]);
  expect(
    (await storage.getMessagesForThread("t2", logger)).map((row) => row.id),
  ).toEqual(["b1"]);
  expect(stored.has("incognito_messages")).toBe(false);
  expect(
    Object.keys(JSON.parse(stored.get("incognito_messages:t1") ?? "{}")),
  ).toEqual(["a1", "a2"]);
  expect(
    JSON.parse(stored.get("incognito_message_threads") ?? "{}"),
  ).toHaveProperty("t2");
});

it("keeps the old blob when a per-thread write is lost, then migrates on the next load", async () => {
  const blob = legacyBlob([inThread("a1", "t1"), inThread("b1", "t2")]);
  stored.set("incognito_messages", blob);
  failWrites.add("incognito_messages:t2");
  expect(
    (await storage.getMessagesForThread("t2", logger)).map((row) => row.id),
  ).toEqual(["b1"]);
  expect(stored.get("incognito_messages")).toBe(blob);
  // A write while the blob is still the source of truth lands in the blob.
  await storage.saveMessage(inThread("b2", "t2"), logger);
  expect(JSON.parse(stored.get("incognito_messages") ?? "{}")).toHaveProperty(
    "b2",
  );
  failWrites.clear();
  expect(
    (await storage.getMessagesForThread("t2", logger)).map((row) => row.id),
  ).toEqual(["b1", "b2"]);
  expect(stored.has("incognito_messages")).toBe(false);
  expect(
    JSON.parse(stored.get("incognito_messages:t2") ?? "{}"),
  ).toHaveProperty("b2");
});

it("does not touch the old blob while the page is hidden", async () => {
  const blob = legacyBlob([inThread("a1", "t1")]);
  stored.set("incognito_messages", blob);
  Object.defineProperty(globalThis, "document", {
    value: { visibilityState: "hidden" },
    configurable: true,
  });
  try {
    expect(
      (await storage.getMessagesForThread("t1", logger)).map((row) => row.id),
    ).toEqual(["a1"]);
    expect(stored.get("incognito_messages")).toBe(blob);
    expect(stored.has("incognito_messages:t1")).toBe(false);
  } finally {
    Reflect.deleteProperty(globalThis, "document");
  }
});

it("writes only the touched thread and deletes a thread's key with it", async () => {
  await storage.saveMessage(inThread("a1", "t1"), logger);
  await storage.saveMessage(inThread("b1", "t2"), logger);
  const t1Before = stored.get("incognito_messages:t1");
  await storage.saveMessage(inThread("b2", "t2"), logger);
  expect(stored.get("incognito_messages:t1")).toBe(t1Before);
  expect((await storage.loadIncognitoState(logger)).messages).toHaveProperty(
    "b2",
  );
  await storage.updateIncognitoMessage("b2", { content: "edited" }, logger);
  expect(
    (await storage.getMessagesForThread("t2", logger)).at(-1)?.content,
  ).toBe("edited");
  await storage.deleteMessage("b1", logger);
  expect(
    (await storage.getMessagesForThread("t2", logger)).map((row) => row.id),
  ).toEqual(["b2"]);
  const heard: string[] = [];
  const stopListening = storage.onIncognitoThreadDeleted((id) => heard.push(id));
  await storage.deleteThread("t2", logger);
  stopListening();
  // The page stops a running answer of it (incognito-departure).
  expect(heard).toEqual(["t2"]);
  // A page that still shows the chat leaves it instead of reading it again.
  const { useChatStore } = await import("../hooks/store");
  expect([...useChatStore.getState().deletedThreadIds]).toEqual(["t2"]);
  expect(stored.has("incognito_messages:t2")).toBe(false);
  expect(
    JSON.parse(stored.get("incognito_message_threads") ?? "{}"),
  ).not.toHaveProperty("t2");
  expect(
    (await storage.getMessagesForThread("t1", logger)).map((row) => row.id),
  ).toEqual(["a1"]);
});

it("merges an old blob an older tab writes after the move, dropping nothing", async () => {
  stored.set("incognito_messages", legacyBlob([inThread("a1", "t1")]));
  await storage.getMessagesForThread("t1", logger);
  expect(stored.has("incognito_messages")).toBe(false);
  // The new build keeps writing; an older tab then rewrites the old key with
  // its own view: it knows a1 and a message the new build never saw.
  await storage.saveMessage(inThread("a2", "t1"), logger);
  stored.set(
    "incognito_messages",
    legacyBlob([
      inThread("a1", "t1"),
      inThread("old-only", "t1"),
      inThread("c1", "t3"),
    ]),
  );
  const ids = (await storage.getMessagesForThread("t1", logger))
    .map((row) => row.id)
    .toSorted();
  expect(ids).toEqual(["a1", "a2", "old-only"]);
  expect(
    (await storage.getMessagesForThread("t3", logger)).map((row) => row.id),
  ).toEqual(["c1"]);
  expect(stored.has("incognito_messages")).toBe(false);
});

it("two tabs moving the same blob converge on one copy of every message", async () => {
  const blob = legacyBlob([inThread("a1", "t1"), inThread("b1", "t2")]);
  stored.set("incognito_messages", blob);
  // Both tabs read the old blob before either removes it.
  const [first, second] = await Promise.all([
    storage.getMessagesForThread("t1", logger),
    storage.getMessagesForThread("t2", logger),
  ]);
  expect(first.map((row) => row.id)).toEqual(["a1"]);
  expect(second.map((row) => row.id)).toEqual(["b1"]);
  stored.set("incognito_messages", blob);
  expect(
    (await storage.getMessagesForThread("t1", logger)).map((row) => row.id),
  ).toEqual(["a1"]);
  const state = await storage.loadIncognitoState(logger);
  expect(Object.keys(state.messages).toSorted()).toEqual(["a1", "b1"]);
});

it("keeps the newer copy of a message both stores hold", async () => {
  const stale = {
    ...inThread("m", "t1"),
    content: "stale",
    updatedAt: new Date(1_000),
  };
  const fresh = {
    ...inThread("m", "t1"),
    content: "fresh",
    updatedAt: new Date(2_000),
  };
  stored.set("incognito_messages", legacyBlob([stale]));
  await storage.getMessagesForThread("t1", logger);
  await storage.saveMessage(fresh, logger);
  stored.set("incognito_messages", legacyBlob([stale]));
  expect(
    (await storage.getMessagesForThread("t1", logger)).map(
      (row) => row.content,
    ),
  ).toEqual(["fresh"]);
});

const PASS_A = "a".repeat(64);
const PASS_B = "b".repeat(64);

async function newChat(): Promise<string> {
  const chat = await storage.createIncognitoThread(
    "chat",
    DefaultFolderId.INCOGNITO,
    null,
    crypto.randomUUID(),
    logger,
  );
  return chat.id;
}

/** Open the chat; returns the passes each request to the server carried. */
async function openChat(
  threadId: string,
  leadId: string,
  issued: string[] | null,
): Promise<string[][]> {
  const sent: string[][] = [];
  await storage.openStoredChat(threadId, leadId, logger, async (passes) => {
    sent.push(passes);
    return issued;
  });
  // A first pass is fetched behind the chat.
  await Bun.sleep(5);
  return sent;
}

it("asks for a chat's pass once and presents it to each new guest id", async () => {
  const chat = await newChat();
  const first = crypto.randomUUID();
  const second = crypto.randomUUID();
  expect(await openChat(chat, first, [PASS_A])).toEqual([[]]);
  expect(await openChat(chat, first, [PASS_A])).toEqual([]);

  // A failed request is sent again on the next opening.
  expect(await openChat(chat, second, null)).toEqual([[PASS_A]]);
  expect(await openChat(chat, second, [PASS_A, PASS_B])).toEqual([[PASS_A]]);
  expect(await openChat(chat, second, null)).toEqual([]);
  expect(await openChat(chat, crypto.randomUUID(), null)).toEqual([
    [PASS_A, PASS_B],
  ]);

  // A guest id signs its holder in: never written next to the chat.
  const saved = stored.get("incognito_chat_passes") ?? "";
  expect(saved).toContain(PASS_B);
  expect(saved).not.toContain(first);
  expect(saved).not.toContain(second);
});

it("shows a chat at once and waits only for another guest id's media", async () => {
  const chat = await newChat();
  let answer = (_passes: string[] | null): void => undefined;
  const request = (): Promise<string[] | null> =>
    new Promise((resolve) => {
      answer = resolve;
    });
  await storage.openStoredChat(chat, crypto.randomUUID(), logger, request);
  answer([PASS_A]);
  await Bun.sleep(5);

  let shown = false;
  const opening = storage
    .openStoredChat(chat, crypto.randomUUID(), logger, request)
    .then(() => {
      shown = true;
      return undefined;
    });
  await Bun.sleep(5);
  expect(shown).toBe(false);
  answer([PASS_A, PASS_B]);
  await opening;
  expect(shown).toBe(true);
});

it("keeps no pass for a chat this browser does not hold", async () => {
  expect(
    await openChat(crypto.randomUUID(), crypto.randomUUID(), [PASS_A]),
  ).toEqual([]);
  const chat = await newChat();
  await openChat(chat, crypto.randomUUID(), [PASS_A]);
  await storage.deleteThread(chat, logger);
  expect(stored.get("incognito_chat_passes")).toBe("{}");
});

it("collects the passes of all chats in batches and goes on after an interruption", async () => {
  const chats: string[] = [];
  for (let i = 0; i < 120; i++) {
    chats.push(await newChat());
  }
  const first = crypto.randomUUID();
  const sizes: number[] = [];
  const asked: string[] = [];
  const collect = (
    leadId: string,
    answers: number,
    passes: (threadId: string) => string[],
  ): Promise<void> =>
    storage.collectChatPasses(
      leadId,
      logger,
      async (batch) => {
        if (answers-- <= 0) {
          return null;
        }
        sizes.push(batch.length);
        asked.push(...batch.map(({ threadId }) => threadId));
        return batch.map(({ threadId }) => ({
          threadId,
          passes: passes(threadId),
        }));
      },
      async () => true,
    );
  // The connection drops after the first batch; the next load does the rest.
  await collect(first, 1, () => [PASS_A]);
  await collect(first, 99, () => [PASS_A]);
  expect(sizes).toEqual([50, 50, 20]);
  expect(asked.toSorted()).toEqual(chats.toSorted());
  // Once per chat and guest id.
  await collect(first, 99, () => [PASS_A]);
  expect(sizes).toHaveLength(3);
  // A new guest id presents them all again without opening a chat.
  await collect(crypto.randomUUID(), 99, () => [PASS_B]);
  expect(sizes).toEqual([50, 50, 20, 50, 50, 20]);
  expect(await openChat(chats[7] ?? "", crypto.randomUUID(), null)).toEqual([
    [PASS_A, PASS_B],
  ]);
});

it("ends the run when a chat gets no answer", async () => {
  await newChat();
  let requests = 0;
  await storage.collectChatPasses(
    crypto.randomUUID(),
    logger,
    async () => {
      requests++;
      return [];
    },
    async () => true,
  );
  expect(requests).toBe(1);
});

describe("a stored value the browser cannot read (prod LXnCraGxt3TYmBf8)", () => {
  // The module remembers per key what it read, so every test has its own chat.
  const inChat = (threadId: string, id: string): ChatMessage => ({
    ...message(id),
    threadId,
  });
  const idsOf = async (threadId: string): Promise<string[]> =>
    (await storage.getMessagesForThread(threadId, logger))
      .map(({ id }) => id)
      .toSorted();

  it("is never written over, and comes back with what was added meanwhile", async () => {
    const key = "incognito_messages:broken";
    await storage.saveMessage(inChat("broken", "old"), logger);
    const before = stored.get(key);
    unreadable.add(key);

    expect(await idsOf("broken")).toEqual([]);
    expect(await storage.isStoredChatUnreadable("broken", logger)).toBe(true);
    await storage.saveMessage(inChat("broken", "new"), logger);
    await storage.saveMessage(inChat("broken", "newer"), logger);
    expect(stored.get(key)).toBe(before);
    expect(await idsOf("broken")).toEqual(["new", "newer"]);

    unreadable.clear();
    expect(await idsOf("broken")).toEqual(["new", "newer", "old"]);
    expect(await storage.isStoredChatUnreadable("broken", logger)).toBe(false);
    await storage.deleteMessage("new", logger, "broken");
    expect(await idsOf("broken")).toEqual(["newer", "old"]);
    expect([...stored.keys()].filter((name) => name.includes(":part-"))).toEqual(
      [],
    );
  });

  it("keeps the list of chats when it cannot be read while a chat is added", async () => {
    await storage.createIncognitoThread("A", DefaultFolderId.INCOGNITO, null, "a", logger);
    unreadable.add("incognito_threads");
    await storage.createIncognitoThread("B", DefaultFolderId.INCOGNITO, null, "b", logger);
    unreadable.clear();
    const threads = await storage.getThreadsForRoot(DefaultFolderId.INCOGNITO, logger);
    expect(threads.map(({ id }) => id).toSorted()).toEqual(["a", "b"]);
  });

  it("is passed over when its new part cannot be read either", async () => {
    unreadable.add("incognito_messages:twice");
    await storage.saveMessage(inChat("twice", "one"), logger);
    unreadable.add("incognito_messages:twice:part-2");
    await storage.saveMessage(inChat("twice", "two"), logger);
    unreadable.clear();
    expect(await idsOf("twice")).toEqual(["one", "two"]);
  });

  it("is kept when the whole database does not open for a while", async () => {
    await storage.saveMessage(inChat("closed", "old"), logger);
    outOfReach.add("incognito_messages:closed:apart");
    await storage.saveMessage(inChat("closed", "new"), logger);
    expect(await storage.isStoredChatUnreadable("closed", logger)).toBe(true);
    outOfReach.clear();
    expect(await idsOf("closed")).toEqual(["new", "old"]);
    await storage.saveMessage(inChat("closed", "newer"), logger);
    expect(stored.has("incognito_messages:closed:apart")).toBe(false);
    expect(await idsOf("closed")).toEqual(["new", "newer", "old"]);
  });

  it("goes with its chat", async () => {
    await storage.saveMessage(inChat("gone", "old"), logger);
    unreadable.add("incognito_messages:gone");
    await storage.saveMessage(inChat("gone", "new"), logger);
    await storage.deleteThread("gone", logger);
    expect([...stored.keys()].filter((name) => name.includes("gone"))).toEqual([]);
  });

  it("is not taken for empty when it is damaged", async () => {
    stored.set("incognito_messages:damaged", '{"old":');
    await storage.saveMessage(inChat("damaged", "new"), logger);
    expect(stored.get("incognito_messages:damaged")).toBe('{"old":');
    expect(await idsOf("damaged")).toEqual(["new"]);
  });
});
