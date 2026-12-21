import { afterEach, beforeAll, beforeEach, expect, it, mock } from "bun:test";

import type { EndpointLogger } from "../../../logger/types";
import type { ChatMessage } from "../db";
import { ChatMessageRole } from "../enum";
import { AttachmentRemovalReason } from "../threads/[threadId]/messages/attachment-moderation";

const stored = new Map<string, string>();
/** Keys whose writes are silently lost (a failed IndexedDB write). */
const failWrites = new Set<string>();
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
  await storage.saveMessage({ ...message("next"), createdAt: new Date(2_000) }, logger);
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
    legacyBlob([inThread("a1", "t1"), inThread("a2", "t1"), inThread("b1", "t2")]),
  );
  expect((await storage.getMessagesForThread("t1", logger)).map((row) => row.id)).toEqual(["a1", "a2"]);
  expect((await storage.getMessagesForThread("t2", logger)).map((row) => row.id)).toEqual(["b1"]);
  expect(stored.has("incognito_messages")).toBe(false);
  expect(Object.keys(JSON.parse(stored.get("incognito_messages:t1") ?? "{}"))).toEqual(["a1", "a2"]);
  expect(JSON.parse(stored.get("incognito_message_threads") ?? "{}")).toHaveProperty("t2");
});

it("keeps the old blob when a per-thread write is lost, then migrates on the next load", async () => {
  const blob = legacyBlob([inThread("a1", "t1"), inThread("b1", "t2")]);
  stored.set("incognito_messages", blob);
  failWrites.add("incognito_messages:t2");
  expect((await storage.getMessagesForThread("t2", logger)).map((row) => row.id)).toEqual(["b1"]);
  expect(stored.get("incognito_messages")).toBe(blob);
  // A write while the blob is still the source of truth lands in the blob.
  await storage.saveMessage(inThread("b2", "t2"), logger);
  expect(JSON.parse(stored.get("incognito_messages") ?? "{}")).toHaveProperty("b2");
  failWrites.clear();
  expect((await storage.getMessagesForThread("t2", logger)).map((row) => row.id)).toEqual(["b1", "b2"]);
  expect(stored.has("incognito_messages")).toBe(false);
  expect(JSON.parse(stored.get("incognito_messages:t2") ?? "{}")).toHaveProperty("b2");
});

it("does not touch the old blob while the page is hidden", async () => {
  const blob = legacyBlob([inThread("a1", "t1")]);
  stored.set("incognito_messages", blob);
  Object.defineProperty(globalThis, "document", {
    value: { visibilityState: "hidden" },
    configurable: true,
  });
  try {
    expect((await storage.getMessagesForThread("t1", logger)).map((row) => row.id)).toEqual(["a1"]);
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
  expect((await storage.loadIncognitoState(logger)).messages).toHaveProperty("b2");
  await storage.updateIncognitoMessage("b2", { content: "edited" }, logger);
  expect((await storage.getMessagesForThread("t2", logger)).at(-1)?.content).toBe("edited");
  await storage.deleteMessage("b1", logger);
  expect((await storage.getMessagesForThread("t2", logger)).map((row) => row.id)).toEqual(["b2"]);
  await storage.deleteThread("t2", logger);
  expect(stored.has("incognito_messages:t2")).toBe(false);
  expect(JSON.parse(stored.get("incognito_message_threads") ?? "{}")).not.toHaveProperty("t2");
  expect((await storage.getMessagesForThread("t1", logger)).map((row) => row.id)).toEqual(["a1"]);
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
    legacyBlob([inThread("a1", "t1"), inThread("old-only", "t1"), inThread("c1", "t3")]),
  );
  const ids = (await storage.getMessagesForThread("t1", logger)).map((row) => row.id).toSorted();
  expect(ids).toEqual(["a1", "a2", "old-only"]);
  expect((await storage.getMessagesForThread("t3", logger)).map((row) => row.id)).toEqual(["c1"]);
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
  expect((await storage.getMessagesForThread("t1", logger)).map((row) => row.id)).toEqual(["a1"]);
  const state = await storage.loadIncognitoState(logger);
  expect(Object.keys(state.messages).toSorted()).toEqual(["a1", "b1"]);
});

it("keeps the newer copy of a message both stores hold", async () => {
  const stale = { ...inThread("m", "t1"), content: "stale", updatedAt: new Date(1_000) };
  const fresh = { ...inThread("m", "t1"), content: "fresh", updatedAt: new Date(2_000) };
  stored.set("incognito_messages", legacyBlob([stale]));
  await storage.getMessagesForThread("t1", logger);
  await storage.saveMessage(fresh, logger);
  stored.set("incognito_messages", legacyBlob([stale]));
  expect((await storage.getMessagesForThread("t1", logger)).map((row) => row.content)).toEqual(["fresh"]);
});

it("reads bounded original bytes from the persisted incognito branch", async () => {
  const { deleteMessage, readIncognitoArtifact, saveMessage, updateIncognitoMessage } = storage;
  const scope = { threadId: "thread", parentMessageId: "answer" };
  const source = "```ts\r\n  const value = 'ä';\r\n```";
  const file = {
    id: "file",
    filename: "proof.bin",
    mimeType: "application/octet-stream",
    url: "",
    size: 6,
    data: "AP8NDgpB",
  };
  await saveMessage({ ...message("root"), content: source, metadata: { attachments: [file] } }, logger);
  await saveMessage({ ...message("summary", "root"), role: ChatMessageRole.ASSISTANT, metadata: { isCompacting: true } }, logger);
  await saveMessage({ ...message("answer", "summary"), role: ChatMessageRole.ASSISTANT }, logger);
  await saveMessage(message("sibling", "root"), logger);
  await saveMessage({ ...message("outside"), threadId: "elsewhere" }, logger);

  const text = new TextEncoder().encode(source);
  const request = { messageId: "root", offset: 2, length: text.length - 2 };
  expect(await readIncognitoArtifact(scope, request, logger)).toEqual({
    bytes: text.slice(2),
    totalBytes: text.length,
  });
  const attachmentRequest = { messageId: "root", attachmentId: file.id, offset: 1, length: 4 };
  expect(await readIncognitoArtifact(scope, attachmentRequest, logger)).toEqual({
    bytes: Uint8Array.of(255, 13, 14, 10),
    totalBytes: 6,
  });
  for (const messageId of ["sibling", "outside"]) {
    expect(await readIncognitoArtifact(scope, { ...request, messageId }, logger)).toBeNull();
  }
  expect(await readIncognitoArtifact({ ...scope, threadId: "elsewhere" }, request, logger)).toBeNull();
  expect(await readIncognitoArtifact(scope, { ...request, offset: -1 }, logger)).toBeNull();
  expect(await readIncognitoArtifact(scope, { ...request, length: 1_000_000 }, logger)).toBeNull();
  expect(await readIncognitoArtifact(scope, { ...request, offset: text.length }, logger)).toBeNull();

  await updateIncognitoMessage("root", {
    metadata: {
      attachments: [file],
      removedAttachments: [{
        id: file.id,
        kind: "attachment",
        removedAt: new Date(0).toISOString(),
        removedBy: "moderator",
        reason: AttachmentRemovalReason.OTHER,
      }],
    },
  }, logger);
  expect(await readIncognitoArtifact(scope, attachmentRequest, logger)).toBeNull();
  await updateIncognitoMessage("root", { metadata: { attachments: [] } }, logger);
  expect(await readIncognitoArtifact(scope, attachmentRequest, logger)).toBeNull();
  expect(await readIncognitoArtifact(scope, request, logger)).toEqual({
    bytes: text.slice(2),
    totalBytes: text.length,
  });
  await deleteMessage("root", logger, "thread");
  expect(await readIncognitoArtifact(scope, request, logger)).toBeNull();
});
