/**
 * Incognito Storage Adapter
 * Handles storage operations for incognito mode
 * Message text and tool arguments stay in the browser.
 */

"use client";

import type { DefaultFolderId } from "next-vibe/core/execution-context";
import { getVisibilityState } from "next-vibe/ui/lib/dom";
import { largeStorage } from "next-vibe/ui/lib/storage";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";
import { z } from "zod";

import { EXECUTE_TOOL_ALIAS } from "../../../execute-tool/constants";
import { reportStorageFailure } from "../../../logger/storage-failure";
import type { EndpointLogger } from "../../../logger/types";
import { VIDEO_GEN_ALIAS } from "../../media/video-generation/constants";
import type { ChatFolder, ChatMessage, ChatThread } from "../db";
import {
  ChatMessageRole,
  ThreadModerationStatus,
  ThreadStatus,
  ThreadStreamingState,
} from "../enum";
import { readStoredToolCall } from "../message-schema";
import {
  MAX_CHAT_PASSES,
  MAX_CHATS_PER_REQUEST,
} from "../storage/chat-pass/constants";
import { incognitoAccount } from "./account";

const threadsMapSchema = z.record(
  z.string(),
  z.custom<ChatThread>((v) => typeof v === "object" && v !== null),
);
const messagesMapSchema = z.record(
  z.string(),
  z.custom<ChatMessage>((v) => typeof v === "object" && v !== null),
);
const foldersMapSchema = z.record(
  z.string(),
  z.custom<ChatFolder>((v) => typeof v === "object" && v !== null),
);
const chatPassesSchema = z.record(
  z.string(),
  z.object({
    passes: z.array(z.string()),
    /** Tag of the guest id the chat was last opened for. */
    openedAs: z.string().nullable(),
  }),
);
type ChatPasses = z.infer<typeof chatPassesSchema>;
const ownersSchema = z.record(z.string(), z.string());
interface Owners {
  byId: z.infer<typeof ownersSchema>;
  /** False while a part of the list cannot be read: a missing id says nothing. */
  isWhole: boolean;
}
/** Written only while the list cannot be read, otherwise a guest's id is absent. */
const GUEST_OWNER = "";
const messageThreadSizesSchema = z.record(z.string(), z.number());
const nullableStringSchema = z.string().nullable();
const stringSchema = z.string();

/**
 * Storage keys
 */
const STORAGE_KEYS = {
  THREADS: "incognito_threads",
  /** Legacy single blob of every thread's messages; migrated to per-thread keys. */
  MESSAGES: "incognito_messages",
  /** Per-thread message maps live at `incognito_messages:<threadId>`. */
  MESSAGE_THREADS: "incognito_message_threads",
  /** Per-thread proof that this browser holds the chat (storage/chat-pass). */
  CHAT_PASSES: "incognito_chat_passes",
  /** Chat and folder ids made while signed in -> account id (./account). */
  OWNERS: "incognito_owners",
  FOLDERS: "incognito_folders",
  ACTIVE_THREAD: "incognito_active_thread",
  CURRENT_ROOT_FOLDER: "incognito_current_root_folder",
  CURRENT_SUB_FOLDER: "incognito_current_sub_folder",
} as const;

/**
 * Incognito storage state
 */
export interface IncognitoState {
  threads: Record<string, ChatThread>;
  messages: Record<string, ChatMessage>;
  folders: Record<string, ChatFolder>;
  activeThreadId: string | null;
  currentRootFolderId: string;
  currentSubFolderId: string | null;
}

type ParsedItem<T> =
  | { state: "read"; stored: boolean; value: T }
  | { state: "broken" }
  | { state: "out-of-reach" };

async function readParsed<T>(
  key: string,
  schema: z.ZodType<T>,
  absent: T,
  logger: EndpointLogger,
): Promise<ParsedItem<T>> {
  // largeStorage (IndexedDB, migrating old localStorage values) reports its
  // own read failures. The message store inlines incognito attachments as
  // data URIs, so it outgrows the ~5 MB localStorage quota fast.
  const item = await largeStorage.readItem(key, logger);
  if (!item.readable) {
    return { state: item.outOfReach ? "out-of-reach" : "broken" };
  }
  if (!item.value) {
    return { state: "read", stored: false, value: absent };
  }
  let failure: Error | string;
  try {
    const parsed = schema.safeParse(JSON.parse(item.value));
    if (parsed.success) {
      return { state: "read", stored: true, value: parsed.data };
    }
    failure = parsed.error;
  } catch (error) {
    failure = error instanceof Error ? error : String(error);
  }
  reportStorageFailure(logger, {
    platform: "web",
    area: "indexedDB",
    operation: "parse",
    key: `incognito:${key}`,
    // The schema's own message can quote what was stored.
    error: failure instanceof z.ZodError ? "unexpected shape" : failure,
    valueLength: item.value.length,
  });
  return { state: "broken" };
}

async function getItem<T>(
  key: string,
  schema: z.ZodType<T>,
  defaultValue: T,
  logger: EndpointLogger,
): Promise<T> {
  if (typeof window === "undefined") {
    return defaultValue;
  }
  const read = await readParsed(key, schema, defaultValue, logger);
  return read.state === "read" ? read.value : defaultValue;
}

/**
 * A map the browser cannot read is not an empty map: written back with one new
 * entry it replaced every older one (prod LXnCraGxt3TYmBf8: Chromium reads
 * large values as blobs, and that tablet could read no blob at all). It stays as it is, and new entries go to the next free
 * part (`<key>:part-2` ...). While no key can be read nobody knows which part is
 * free, so they go to `<key>:apart`. Once all parts can be read, the next write
 * joins them in the first.
 */
const partKey = (key: string, index: number): string =>
  index === 0 ? key : `${key}:part-${index + 1}`;

const apartKey = (key: string): string => `${key}:apart`;

interface MapParts {
  /** The first part that can be read, or a free one. */
  target: string;
  /** Other parts that were read. The next write to `target` holds them too. */
  joined: string[];
  unreadable: boolean;
}

/** What the last read of each map on this page found. */
const mapParts = new Map<string, MapParts>();

async function getMap<V>(
  key: string,
  schema: z.ZodType<Record<string, V>>,
  logger: EndpointLogger,
): Promise<Record<string, V>> {
  return (await readMap(key, schema, logger)).entries;
}

/** `isWhole` is false when entries are stored that the browser cannot read. */
async function readMap<V>(
  key: string,
  schema: z.ZodType<Record<string, V>>,
  logger: EndpointLogger,
): Promise<{ entries: Record<string, V>; isWhole: boolean }> {
  if (typeof window === "undefined") {
    return { entries: {}, isWhole: true };
  }
  const known = mapParts.get(key);
  const isWhole = known && !known.unreadable && known.joined.length === 0;
  const merged: Record<string, V> = {};
  const readKeys: string[] = [];
  let free = apartKey(key);
  let unreadable = false;
  for (let index = 0; ; index++) {
    const part = partKey(key, index);
    const read = await readParsed(part, schema, {}, logger);
    if (read.state === "broken") {
      unreadable = true;
      continue;
    }
    if (read.state === "out-of-reach") {
      unreadable = true;
      break;
    }
    if (!read.stored && index > 0) {
      free = part;
      break;
    }
    Object.assign(merged, read.value);
    readKeys.push(part);
    if (isWhole && !unreadable) {
      mapParts.set(key, known);
      return { entries: merged, isWhole: true };
    }
  }
  const apart = await readParsed(apartKey(key), schema, {}, logger);
  if (apart.state === "read" && apart.stored) {
    Object.assign(merged, apart.value);
    readKeys.push(apartKey(key));
  }
  const [target = free, ...joined] = readKeys;
  mapParts.set(key, { target, joined, unreadable });
  return { entries: merged, isWhole: !unreadable };
}

/**
 * Part of this chat, or whose chat it is, is stored here and the browser cannot
 * read it. Call it after the chat's messages were read.
 */
export async function isStoredChatUnreadable(
  threadId: string,
  logger: EndpointLogger,
): Promise<boolean> {
  return (
    (mapParts.get(messageThreadKey(threadId))?.unreadable ?? false) ||
    ownerOf(threadId, await readOwners(logger)) === "unknown"
  );
}

/** Write a map read before with `getMap`. Never touches an unreadable part. */
async function writeMapText(
  key: string,
  serialized: string,
  logger: EndpointLogger,
): Promise<void> {
  const parts = mapParts.get(key);
  await largeStorage.setItem(parts?.target ?? key, serialized, logger);
  for (const part of parts?.joined ?? []) {
    await largeStorage.removeItem(part, logger);
  }
  if (parts) {
    mapParts.set(key, { ...parts, joined: [] });
  }
}

function readMapText(
  key: string,
  logger: EndpointLogger,
): Promise<string | null> {
  return largeStorage.getItem(mapParts.get(key)?.target ?? key, logger);
}

/** Remove a map with all its parts, also those that cannot be read. */
async function removeMap(key: string, logger: EndpointLogger): Promise<void> {
  await largeStorage.removeItem(key, logger);
  for (let index = 1; ; index++) {
    const part = partKey(key, index);
    const item = await largeStorage.readItem(part, logger);
    if (item.readable ? item.value === null : item.outOfReach) {
      break;
    }
    await largeStorage.removeItem(part, logger);
  }
  await largeStorage.removeItem(apartKey(key), logger);
  mapParts.delete(key);
}

/**
 * The message blob inlines attachments as base64. Browsers without a usable
 * IndexedDB keep it in localStorage (~5M chars per origin) and a full origin
 * made every later write fail (prod `JZ8j0-rtXjqNRUGr`: iOS Chrome, blob at
 * 4.69M chars, 3.1M-char attachment draft refused). Stay below this size by
 * dropping the inline bytes of the OLDEST attachments first; message text,
 * filename and type stay, so the thread still reads and the AI history is
 * untouched.
 */
export const INCOGNITO_MESSAGES_BUDGET_CHARS = 3_500_000;

export function trimOldestAttachmentData(
  messages: Record<string, ChatMessage>,
  budgetChars: number,
): { trimmedAttachments: number; freedChars: number } {
  let total = JSON.stringify(messages).length;
  let trimmedAttachments = 0;
  let freedChars = 0;
  if (total <= budgetChars) {
    return { trimmedAttachments, freedChars };
  }
  const oldestFirst = Object.values(messages).toSorted(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
  for (const message of oldestFirst) {
    for (const attachment of message.metadata?.attachments ?? []) {
      if (total <= budgetChars) {
        return { trimmedAttachments, freedChars };
      }
      if (attachment.data) {
        const bytes = attachment.data.length;
        delete attachment.data;
        total -= bytes;
        freedChars += bytes;
        trimmedAttachments++;
      }
    }
  }
  return { trimmedAttachments, freedChars };
}

/**
 * Set item in storage with error handling
 */
async function setItem(
  key: string,
  value:
    | Record<string, ChatThread>
    | Record<string, ChatMessage>
    | Record<string, ChatFolder>
    | ChatPasses
    | Owners["byId"],
  logger: EndpointLogger,
): Promise<void> {
  if (typeof window === "undefined") {
    return;
  }

  let serialized: string;
  try {
    serialized = JSON.stringify(value);
  } catch (error) {
    // Circular/BigInt value - the incognito write is lost
    reportStorageFailure(logger, {
      platform: "web",
      area: "indexedDB",
      operation: "set",
      key: `incognito:${key}`,
      error: error instanceof Error ? error : String(error),
    });
    return;
  }
  // largeStorage.setItem reports quota/security failures with the key + size
  await writeMapText(key, serialized, logger);
}

async function readOwners(logger: EndpointLogger): Promise<Owners> {
  const { entries, isWhole } = await readMap(
    STORAGE_KEYS.OWNERS,
    ownersSchema,
    logger,
  );
  return { byId: entries, isWhole };
}

function updateOwners(
  logger: EndpointLogger,
  update: (owners: Owners) => boolean,
): Promise<void> {
  return inMessageQueue(logger, async () => {
    const owners = await readOwners(logger);
    if (update(owners)) {
      await setItem(STORAGE_KEYS.OWNERS, owners.byId, logger);
    }
  });
}

/** Bind the browser's unclaimed chats and folders to the account created by
 * signup. Text, messages and passes stay in browser storage. */
export async function keepIncognitoChatsForNewAccount(
  accountId: string,
  logger: EndpointLogger,
): Promise<void> {
  await inMessageQueue(logger, async () => {
    const [owners, threads, folders] = await Promise.all([
      readOwners(logger),
      getMap(STORAGE_KEYS.THREADS, threadsMapSchema, logger),
      getMap(STORAGE_KEYS.FOLDERS, foldersMapSchema, logger),
    ]);
    const unclaimed = [...Object.keys(threads), ...Object.keys(folders)].filter(
      (id) => ownerOf(id, owners) === "guest",
    );
    if (unclaimed.length > 0) {
      for (const id of unclaimed) {
        owners.byId[id] = accountId;
      }
      await setItem(STORAGE_KEYS.OWNERS, owners.byId, logger);
    }
  });
}

/** A new chat or folder belongs to the account that is signed in, if any. */
async function recordOwner(id: string, logger: EndpointLogger): Promise<void> {
  const account = incognitoAccount();
  await updateOwners(logger, (owners) => {
    if (!account && owners.isWhole) {
      return false;
    }
    owners.byId[id] = account ?? GUEST_OWNER;
    return true;
  });
}

function forgetOwners(
  ids: readonly string[],
  logger: EndpointLogger,
): Promise<void> {
  return updateOwners(logger, (owners) => {
    const known = ids.filter((id) => Object.hasOwn(owners.byId, id));
    for (const id of known) {
      delete owners.byId[id];
    }
    return known.length > 0;
  });
}

type ChatOwner = "guest" | "unknown" | { account: string };

function ownerOf(id: string, owners: Owners): ChatOwner {
  if (!Object.hasOwn(owners.byId, id)) {
    return owners.isWhole ? "guest" : "unknown";
  }
  const account = owners.byId[id];
  return account ? { account } : "guest";
}

/**
 * Made by an account that is not signed in now. A chat of unknown owner is
 * hidden from everyone: it may belong to an account that signed out here.
 */
function isHidden(id: string, owners: Owners): boolean {
  const owner = ownerOf(id, owners);
  return (
    owner === "unknown" ||
    (owner !== "guest" && owner.account !== incognitoAccount())
  );
}

/** The chats this page may show. Writes read the whole map instead. */
async function readVisibleThreads(
  logger: EndpointLogger,
): Promise<Record<string, ChatThread>> {
  const [threads, owners] = await Promise.all([
    getMap(STORAGE_KEYS.THREADS, threadsMapSchema, logger),
    readOwners(logger),
  ]);
  return Object.fromEntries(
    Object.entries(threads)
      .filter(([id]) => !isHidden(id, owners))
      // A guest's chat inside a hidden folder moves up to the root.
      .map(([id, thread]) => [
        id,
        thread.folderId && isHidden(thread.folderId, owners)
          ? { ...thread, folderId: null }
          : thread,
      ]),
  );
}

/** The folders this page may show. Writes read the whole map instead. */
async function readVisibleFolders(
  logger: EndpointLogger,
): Promise<Record<string, ChatFolder>> {
  const [folders, owners] = await Promise.all([
    getMap(STORAGE_KEYS.FOLDERS, foldersMapSchema, logger),
    readOwners(logger),
  ]);
  return Object.fromEntries(
    Object.entries(folders)
      .filter(([id]) => !isHidden(id, owners))
      .map(([id, folder]) => [
        id,
        folder.parentId && isHidden(folder.parentId, owners)
          ? { ...folder, parentId: null }
          : folder,
      ]),
  );
}

/**
 * Load all incognito state from storage
 */
export async function loadIncognitoState(
  logger: EndpointLogger,
): Promise<IncognitoState> {
  const messages = await inMessageQueue(logger, () => readAllMessages(logger));
  const owners = await readOwners(logger);
  return {
    threads: await readVisibleThreads(logger),
    messages: Object.fromEntries(
      Object.entries(messages).filter(
        ([, message]) => !isHidden(message.threadId, owners),
      ),
    ),
    folders: await readVisibleFolders(logger),
    activeThreadId: await getItem(
      STORAGE_KEYS.ACTIVE_THREAD,
      nullableStringSchema,
      null,
      logger,
    ),
    currentRootFolderId: await getItem(
      STORAGE_KEYS.CURRENT_ROOT_FOLDER,
      stringSchema,
      "incognito",
      logger,
    ),
    currentSubFolderId: await getItem(
      STORAGE_KEYS.CURRENT_SUB_FOLDER,
      nullableStringSchema,
      null,
      logger,
    ),
  };
}

/**
 * Save thread to storage
 */
export async function saveThread(
  thread: ChatThread,
  logger: EndpointLogger,
): Promise<void> {
  const threads = await getMap(STORAGE_KEYS.THREADS, threadsMapSchema, logger);
  if (!(thread.id in threads)) {
    // First, so an interrupted write never leaves the chat without its owner.
    await recordOwner(thread.id, logger);
  }
  threads[thread.id] = thread;
  await setItem(STORAGE_KEYS.THREADS, threads, logger);
}

/**
 * Messages live in one key per thread (`incognito_messages:<threadId>`), so a
 * write while the page is hidden is one thread's messages, not every thread's
 * attachments (prod `M0R6EE2tiQE0zur0`: WebKit aborted a 2.9 MB write of the
 * old single blob when the page went hidden). `incognito_message_threads`
 * maps each thread id to its stored size.
 *
 * The old single blob is moved once, while the page is visible: every
 * per-thread key is written and read back, and only then is the old key
 * removed. While the old key exists it stays the only source of truth, so a
 * write that cannot migrate yet (hidden page, failed write) loses nothing.
 */
const messageThreadKey = (threadId: string): string =>
  `${STORAGE_KEYS.MESSAGES}:${threadId}`;

function pageIsHidden(): boolean {
  try {
    return getVisibilityState() === "hidden";
  } catch {
    // No document (tests, server): nothing hides.
    return false;
  }
}

type MessageMap = Record<string, ChatMessage>;
type MessageStore =
  | { mode: "legacy"; messages: MessageMap }
  | { mode: "threads" };

async function readThreadSizes(
  logger: EndpointLogger,
): Promise<Record<string, number>> {
  return getMap(STORAGE_KEYS.MESSAGE_THREADS, messageThreadSizesSchema, logger);
}

async function writeThreadMessages(
  threadId: string,
  messages: MessageMap,
  logger: EndpointLogger,
): Promise<number> {
  const serialized = JSON.stringify(messages);
  await writeMapText(messageThreadKey(threadId), serialized, logger);
  return serialized.length;
}

function stamp(message: ChatMessage): number {
  const time = new Date(message.updatedAt).getTime();
  return Number.isFinite(time) ? time : 0;
}

/**
 * Union of two message maps. A message in both keeps the newer copy (the
 * first map on a tie). Never drops a message either side holds: a tab still
 * running the previous build can write the old blob at any time.
 */
export function mergeMessageMaps(
  preferred: MessageMap,
  other: MessageMap,
): MessageMap {
  const merged: MessageMap = { ...preferred };
  for (const [id, message] of Object.entries(other)) {
    const held = merged[id];
    if (!held || stamp(message) > stamp(held)) {
      merged[id] = message;
    }
  }
  return merged;
}

/**
 * Merge the old single blob into the per-thread keys, then remove it once
 * every changed key reads back identical. Safe to run again whenever the old
 * key reappears (an older tab wrote it) and from two tabs at once: both
 * compute the same union.
 */
async function migrateLegacyMessages(
  legacy: MessageMap,
  logger: EndpointLogger,
): Promise<boolean> {
  const byThread: Record<string, MessageMap> = {};
  for (const message of Object.values(legacy)) {
    (byThread[message.threadId] ??= {})[message.id] = message;
  }
  const sizes = await readThreadSizes(logger);
  const written = new Map<string, string>();
  for (const [threadId, group] of Object.entries(byThread)) {
    const existing = await getMap(
      messageThreadKey(threadId),
      messagesMapSchema,
      logger,
    );
    const serialized = JSON.stringify(mergeMessageMaps(existing, group));
    if (threadId in sizes && serialized === JSON.stringify(existing)) {
      continue;
    }
    await writeMapText(messageThreadKey(threadId), serialized, logger);
    written.set(threadId, serialized);
    sizes[threadId] = serialized.length;
  }
  const serializedSizes = JSON.stringify(sizes);
  await writeMapText(STORAGE_KEYS.MESSAGE_THREADS, serializedSizes, logger);
  if (
    pageIsHidden() ||
    (await readMapText(STORAGE_KEYS.MESSAGE_THREADS, logger)) !==
      serializedSizes
  ) {
    return false;
  }
  for (const [threadId, serialized] of written) {
    if (
      (await readMapText(messageThreadKey(threadId), logger)) !== serialized
    ) {
      return false;
    }
  }
  await removeMap(STORAGE_KEYS.MESSAGES, logger);
  logger.info("[incognito] moved messages to per-thread storage", {
    threads: written.size,
  });
  return true;
}

async function prepareMessageStore(
  logger: EndpointLogger,
): Promise<MessageStore> {
  if (typeof window === "undefined") {
    return { mode: "threads" };
  }
  if ((await largeStorage.getItem(STORAGE_KEYS.MESSAGES, logger)) === null) {
    return { mode: "threads" };
  }
  const legacy = await getMap(STORAGE_KEYS.MESSAGES, messagesMapSchema, logger);
  if (pageIsHidden()) {
    return { mode: "legacy", messages: legacy };
  }
  // A blob that does not parse stays in place untouched.
  if (mapParts.get(STORAGE_KEYS.MESSAGES)?.unreadable) {
    return { mode: "legacy", messages: legacy };
  }
  return (await migrateLegacyMessages(legacy, logger))
    ? { mode: "threads" }
    : { mode: "legacy", messages: legacy };
}

/** Every stored message, from whichever store is the source of truth. */
async function readAllMessages(logger: EndpointLogger): Promise<MessageMap> {
  const store = await prepareMessageStore(logger);
  const all: MessageMap = {};
  for (const threadId of Object.keys(await readThreadSizes(logger))) {
    Object.assign(
      all,
      await getMap(messageThreadKey(threadId), messagesMapSchema, logger),
    );
  }
  return store.mode === "legacy" ? mergeMessageMaps(all, store.messages) : all;
}

async function findThreadOfMessage(
  messageId: string,
  logger: EndpointLogger,
): Promise<string | undefined> {
  for (const threadId of Object.keys(await readThreadSizes(logger))) {
    const messages = await getMap(
      messageThreadKey(threadId),
      messagesMapSchema,
      logger,
    );
    if (messages[messageId]) {
      return threadId;
    }
  }
  return undefined;
}

/**
 * Keep the stored messages under the shared budget (browsers without a usable
 * IndexedDB keep them in localStorage): this thread first, then the largest
 * others, dropping the inline bytes of the oldest attachments.
 */
async function trimThreadsToBudget(
  threadId: string,
  messages: MessageMap,
  sizes: Record<string, number>,
  logger: EndpointLogger,
): Promise<void> {
  const others = Object.entries(sizes).filter(([id]) => id !== threadId);
  const othersTotal = others.reduce((sum, [, size]) => sum + size, 0);
  const trimmed = trimOldestAttachmentData(
    messages,
    Math.max(0, INCOGNITO_MESSAGES_BUDGET_CHARS - othersTotal),
  );
  if (trimmed.trimmedAttachments > 0) {
    logger.info("[incognito] dropped inline bytes of oldest attachments", {
      ...trimmed,
      budgetChars: INCOGNITO_MESSAGES_BUDGET_CHARS,
    });
  }
  let total = JSON.stringify(messages).length + othersTotal;
  for (const [otherId] of others.toSorted((a, b) => b[1] - a[1])) {
    if (total <= INCOGNITO_MESSAGES_BUDGET_CHARS) {
      break;
    }
    const otherMessages = await getMap(
      messageThreadKey(otherId),
      messagesMapSchema,
      logger,
    );
    const before = JSON.stringify(otherMessages).length;
    const result = trimOldestAttachmentData(
      otherMessages,
      Math.max(0, before - (total - INCOGNITO_MESSAGES_BUDGET_CHARS)),
    );
    if (result.trimmedAttachments > 0) {
      const after = await writeThreadMessages(otherId, otherMessages, logger);
      sizes[otherId] = after;
      total -= before - after;
    }
  }
}

/**
 * Serialize message writes inside this tab (the stores are read, changed and
 * written back).
 */
let messageWriteQueue: Promise<void> = Promise.resolve();

function inMessageQueue<T>(
  logger: EndpointLogger,
  run: () => Promise<T>,
): Promise<T> {
  const write = messageWriteQueue.then(run);
  messageWriteQueue = write.then(
    () => undefined,
    (error: Error) => {
      logger.warn("[incognito] queued message write failed", {
        errorName: error instanceof Error ? error.name : "UnknownError",
        errorMessage: error instanceof Error ? error.message : String(error),
      });
    },
  );
  return write;
}

/**
 * Change one thread's messages (found through `messageId` when the caller
 * does not know the thread). `update` gets that thread's message map; while
 * the old single blob is still the source of truth it gets the whole blob.
 */
function writeMessages<T>(
  logger: EndpointLogger,
  target: { threadId?: string; messageId?: string },
  update: (messages: MessageMap) => {
    result: T;
    changed: boolean;
  },
): Promise<T> {
  return inMessageQueue(logger, async () => {
    const store = await prepareMessageStore(logger);
    if (store.mode === "legacy") {
      const { result, changed } = update(store.messages);
      if (changed) {
        const trimmed = trimOldestAttachmentData(
          store.messages,
          INCOGNITO_MESSAGES_BUDGET_CHARS,
        );
        if (trimmed.trimmedAttachments > 0) {
          logger.info(
            "[incognito] dropped inline bytes of oldest attachments",
            {
              ...trimmed,
              budgetChars: INCOGNITO_MESSAGES_BUDGET_CHARS,
            },
          );
        }
        await setItem(STORAGE_KEYS.MESSAGES, store.messages, logger);
      }
      return result;
    }
    const threadId =
      target.threadId ??
      (target.messageId
        ? await findThreadOfMessage(target.messageId, logger)
        : undefined);
    if (threadId === undefined) {
      return update({}).result;
    }
    const messages = await getMap(
      messageThreadKey(threadId),
      messagesMapSchema,
      logger,
    );
    // A message asked for under the wrong thread stays visible to `update`
    // (it reports "different-thread"); only the named thread is ever written.
    const strayThreadId =
      target.threadId && target.messageId && !(target.messageId in messages)
        ? await findThreadOfMessage(target.messageId, logger)
        : undefined;
    const stray = strayThreadId
      ? (
          await getMap(
            messageThreadKey(strayThreadId),
            messagesMapSchema,
            logger,
          )
        )[target.messageId ?? ""]
      : undefined;
    const { result, changed } = update(
      stray && target.messageId
        ? { ...messages, [target.messageId]: stray }
        : messages,
    );
    if (changed && !stray) {
      const sizes = await readThreadSizes(logger);
      sizes[threadId] = JSON.stringify(messages).length;
      await trimThreadsToBudget(threadId, messages, sizes, logger);
      sizes[threadId] = await writeThreadMessages(threadId, messages, logger);
      await writeMapText(
        STORAGE_KEYS.MESSAGE_THREADS,
        JSON.stringify(sizes),
        logger,
      );
    }
    return result;
  });
}

/** Remove every stored message of one thread. */
function removeThreadMessages(
  threadId: string,
  logger: EndpointLogger,
): Promise<void> {
  return inMessageQueue(logger, async () => {
    const store = await prepareMessageStore(logger);
    if (store.mode === "legacy") {
      const removed = Object.entries(store.messages).filter(
        ([, msg]) => msg.threadId === threadId,
      );
      for (const [messageId] of removed) {
        delete store.messages[messageId];
      }
      if (removed.length > 0) {
        await setItem(STORAGE_KEYS.MESSAGES, store.messages, logger);
      }
      return;
    }
    const sizes = await readThreadSizes(logger);
    if (!(threadId in sizes)) {
      return;
    }
    delete sizes[threadId];
    await writeMapText(
      STORAGE_KEYS.MESSAGE_THREADS,
      JSON.stringify(sizes),
      logger,
    );
    await removeMap(messageThreadKey(threadId), logger);
  });
}

/**
 * A row stored from an event that named only what changed: no text, no
 * parent, and the answer's role on a tool call. Until 2026-12-28 the stored
 * reply of a turn carried every confirmed or updated call like this, and the
 * browser saved it over the real row.
 */
function lostItsPlace(message: ChatMessage): boolean {
  return (
    message.role === ChatMessageRole.ASSISTANT &&
    message.parentId === null &&
    message.content === null &&
    (message.metadata?.toolCall !== undefined ||
      message.metadata?.generatedMedia !== undefined)
  );
}

/** Stored rows carry their dates as text. */
function createdMs(row: ChatMessage): number {
  return new Date(row.createdAt).getTime();
}

/**
 * Put such rows back where they were. Everything below the row still hangs on
 * it, so what does not descend from it is the chat before it, and a call or a
 * generated file directly follows the last AI row there.
 */
function restoreLostPlaces(messages: MessageMap): boolean {
  const rows = Object.values(messages);
  let changed = false;
  const lost = rows
    .filter(lostItsPlace)
    .toSorted((left, right) => createdMs(left) - createdMs(right));
  for (const row of lost) {
    const below = (candidate: ChatMessage): boolean => {
      const seen = new Set<string>();
      let current: ChatMessage | undefined = candidate;
      while (current && !seen.has(current.id)) {
        if (current.id === row.id) {
          return true;
        }
        seen.add(current.id);
        current = current.parentId ? messages[current.parentId] : undefined;
      }
      return false;
    };
    const parent = rows
      .map(({ id }) => messages[id])
      .filter(
        (candidate): candidate is ChatMessage =>
          candidate !== undefined &&
          candidate.threadId === row.threadId &&
          candidate.role !== ChatMessageRole.USER &&
          !lostItsPlace(candidate) &&
          createdMs(candidate) <= createdMs(row) &&
          !below(candidate),
      )
      .toSorted((left, right) => createdMs(right) - createdMs(left))[0];
    if (!parent) {
      continue;
    }
    messages[row.id] = {
      ...row,
      role: row.metadata?.toolCall ? ChatMessageRole.TOOL : row.role,
      parentId: parent.id,
      sequenceId: parent.sequenceId,
      model: row.model ?? parent.model,
      skill: row.skill ?? parent.skill,
    };
    changed = true;
  }
  return changed;
}

/** A known row can change or move under another row, never lose its place. */
function keepPlace(
  known: ChatMessage | undefined,
  message: ChatMessage,
): ChatMessage {
  if (!known || lostItsPlace(known)) {
    return message;
  }
  return lostItsPlace(message)
    ? {
        ...known,
        metadata: { ...known.metadata, ...message.metadata },
        updatedAt: message.updatedAt,
      }
    : {
        ...message,
        role: known.role,
        parentId: message.parentId ?? known.parentId,
      };
}

/**
 * Save message to storage
 * Uses a queue to prevent concurrent writes from causing race conditions
 * @returns the message as stored, with the files only this browser holds
 */
export async function saveMessage(
  message: ChatMessage,
  logger: EndpointLogger,
): Promise<ChatMessage> {
  // Never persist optimistic placeholders - they are ephemeral UI state and
  // would show as orphaned branches on reload.
  if (message.metadata?.isOptimistic) {
    return message;
  }

  return writeMessages(logger, { threadId: message.threadId }, (messages) => {
    const savedTool = messages[message.id]?.metadata?.toolCall;
    if (
      savedTool?.status === "completed" &&
      savedTool.toolCallId === message.metadata?.toolCall?.toolCallId &&
      hasPendingVideo(message)
    ) {
      return { changed: false, result: message };
    }
    // The server's echo of a sent message never carries its files. When the
    // page had not cached the message yet (a new chat), the bare echo replaced
    // the saved row and the pictures were gone for every later turn.
    const files = messages[message.id]?.metadata?.attachments;
    const placed = keepPlace(messages[message.id], message);
    const stored: ChatMessage =
      files && placed.metadata?.attachments === undefined
        ? { ...placed, metadata: { ...placed.metadata, attachments: files } }
        : placed;
    messages[message.id] = stored;
    return { changed: true, result: stored };
  });
}

/**
 * Create a folder in incognito mode (browser storage only, never the server)
 */
export async function createIncognitoFolder(
  input: {
    id: string;
    name: string;
    rootFolderId: DefaultFolderId;
    parentId: string | null;
    icon: IconKey | null;
    color: string | null;
  },
  logger: EndpointLogger,
): Promise<ChatFolder> {
  const folders = await getMap(STORAGE_KEYS.FOLDERS, foldersMapSchema, logger);
  const now = new Date();
  const folder: ChatFolder = {
    id: input.id,
    userId: null,
    leadId: null,
    rootFolderId: input.rootFolderId,
    name: input.name,
    icon: input.icon,
    color: input.color,
    instructions: null,
    parentId: input.parentId,
    expanded: true,
    sortOrder: 0,
    pinned: false,
    rolesView: null,
    rolesManage: null,
    rolesCreateThread: null,
    rolesPost: null,
    rolesModerate: null,
    rolesAdmin: null,
    createdAt: now,
    updatedAt: now,
  };
  await recordOwner(folder.id, logger);
  folders[folder.id] = folder;
  await setItem(STORAGE_KEYS.FOLDERS, folders, logger);
  return folder;
}

/**
 * Get one incognito folder, or null when it is not in browser storage
 */
export async function getIncognitoFolder(
  folderId: string,
  logger: EndpointLogger,
): Promise<ChatFolder | null> {
  return (await readVisibleFolders(logger))[folderId] ?? null;
}

/**
 * Update folder in incognito mode
 * @returns the updated folder, or null when it does not exist locally
 */
export async function updateIncognitoFolder(
  folderId: string,
  updates: Partial<ChatFolder>,
  logger: EndpointLogger,
): Promise<ChatFolder | null> {
  const folders = await getMap(STORAGE_KEYS.FOLDERS, foldersMapSchema, logger);
  const folder = folders[folderId];
  if (!folder) {
    return null;
  }
  const updated: ChatFolder = {
    ...folder,
    ...updates,
    id: folder.id,
    rootFolderId: folder.rootFolderId,
    updatedAt: new Date(),
  };
  folders[folderId] = updated;
  await setItem(STORAGE_KEYS.FOLDERS, folders, logger);
  return updated;
}

const deletionListeners = new Set<(threadId: string) => void>();

/** Hears of every incognito chat a person deletes, before it is gone. */
export function onIncognitoThreadDeleted(
  listener: (threadId: string) => void,
): () => void {
  deletionListeners.add(listener);
  return (): void => {
    deletionListeners.delete(listener);
  };
}

/**
 * Delete thread from storage. The open page hears of it here, before the chat
 * is gone, whoever deletes it: a page that still showed the chat read it again
 * and got "not found" (prod eQflTHe4BVsqLUQ9, TekMwa0uzlESe6Ur).
 */
export async function deleteThread(
  threadId: string,
  logger: EndpointLogger,
): Promise<void> {
  const { useChatStore } = await import("../hooks/store");
  useChatStore.getState().markThreadDeleted(threadId);
  for (const listener of deletionListeners) {
    listener(threadId);
  }
  const threads = await getMap(STORAGE_KEYS.THREADS, threadsMapSchema, logger);
  delete threads[threadId];
  await setItem(STORAGE_KEYS.THREADS, threads, logger);

  // Also delete all messages in this thread
  await removeThreadMessages(threadId, logger);
  await forgetOwners([threadId], logger);
  await updateChatPasses(logger, (stored) => {
    if (!(threadId in stored)) {
      return false;
    }
    delete stored[threadId];
    return true;
  });
}

function updateChatPasses(
  logger: EndpointLogger,
  update: (stored: ChatPasses) => boolean,
): Promise<void> {
  return inMessageQueue(logger, async () => {
    const stored = await getMap(
      STORAGE_KEYS.CHAT_PASSES,
      chatPassesSchema,
      logger,
    );
    if (update(stored)) {
      await setItem(STORAGE_KEYS.CHAT_PASSES, stored, logger);
    }
  });
}

/**
 * One-way tag of the caller's guest id. The id itself signs a guest in, so it
 * is never written next to the chat. Null where the page has no Web Crypto.
 */
async function identityTag(leadId: string | undefined): Promise<string | null> {
  if (!leadId || !globalThis.crypto?.subtle) {
    return null;
  }
  const digest = new Uint8Array(
    await globalThis.crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(leadId),
    ),
  );
  return [...digest.slice(0, 16)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Keep what the server issued for these chats. A chat it did not answer for
 * stays unopened and is asked for again.
 */
function keepChatPasses(
  opened: ReadonlyArray<{ threadId: string; passes: readonly string[] }>,
  tag: string | null,
  logger: EndpointLogger,
): Promise<void> {
  return updateChatPasses(logger, (stored) => {
    for (const { threadId, passes } of opened) {
      stored[threadId] = {
        passes: [
          ...new Set([...(stored[threadId]?.passes ?? []), ...passes]),
        ].slice(-MAX_CHAT_PASSES),
        openedAs: tag,
      };
    }
    return opened.length > 0;
  });
}

/**
 * Collect the passes of every chat this browser keeps, not only of those that
 * get opened, so the media outlives the guest id. Each chat is asked for once
 * per guest id. Progress is kept after every batch: an interrupted run goes on
 * with the next page load. `request` returns null when it failed, which ends
 * this run.
 */
export async function collectChatPasses(
  leadId: string | undefined,
  logger: EndpointLogger,
  request: (
    chats: Array<{ threadId: string; passes: string[] }>,
  ) => Promise<Array<{ threadId: string; passes: string[] }> | null>,
  pause: () => Promise<boolean>,
): Promise<void> {
  const tag = await identityTag(leadId);
  // Every answer ends a chat's turn in this run, so the loop always ends.
  const asked = new Set<string>();
  for (;;) {
    // Read again per batch: another tab or an opened chat may have been first.
    const [threads, records] = await Promise.all([
      readVisibleThreads(logger),
      getMap(STORAGE_KEYS.CHAT_PASSES, chatPassesSchema, logger),
    ]);
    const batch = Object.keys(threads)
      .filter((threadId) => {
        const held = records[threadId];
        return (
          !asked.has(threadId) &&
          z.uuid().safeParse(threadId).success &&
          (held === undefined || held.openedAs !== tag)
        );
      })
      .slice(0, MAX_CHATS_PER_REQUEST);
    if (batch.length === 0) {
      return;
    }
    const opened = await request(
      batch.map((threadId) => ({
        threadId,
        passes: records[threadId]?.passes ?? [],
      })),
    );
    if (!opened) {
      return;
    }
    await keepChatPasses(opened, tag, logger);
    for (const threadId of batch) {
      asked.add(threadId);
    }
    if (!(await pause())) {
      return;
    }
  }
}

const openingChats = new Map<string, Promise<void>>();

/**
 * Open a chat's stored media for this browser's current guest id, once per
 * chat and identity. `request` sends the passes kept with the chat and returns
 * the ones to keep, or null when it failed (the next opening tries again).
 *
 * Waits only when the chat has passes from another guest id: its media stays
 * closed until they are presented. A chat's first pass is fetched behind it.
 */
export async function openStoredChat(
  threadId: string,
  leadId: string | undefined,
  logger: EndpointLogger,
  request: (passes: string[]) => Promise<string[] | null>,
): Promise<void> {
  const [thread, records, tag] = await Promise.all([
    getIncognitoThread(threadId, logger),
    getMap(STORAGE_KEYS.CHAT_PASSES, chatPassesSchema, logger),
    identityTag(leadId),
  ]);
  const held = records[threadId];
  if (!thread || (tag !== null && held?.openedAs === tag)) {
    return;
  }
  const key = `${tag}|${threadId}`;
  let opening = openingChats.get(key);
  if (!opening) {
    opening = request(held?.passes ?? [])
      .then(async (issued) => {
        if (issued) {
          await keepChatPasses([{ threadId, passes: issued }], tag, logger);
        }
        return undefined;
      })
      .catch((error: Error) => {
        logger.warn("Incognito chat media could not be opened", {
          errorName: error.name,
          errorMessage: error.message,
        });
      })
      .finally(() => {
        openingChats.delete(key);
      });
    openingChats.set(key, opening);
  }
  if (held) {
    await opening;
  }
}

/**
 * Delete message from storage
 */
export async function deleteMessage(
  messageId: string,
  logger: EndpointLogger,
  threadId?: string,
): Promise<ChatMessage | null> {
  const { message } = await deleteMessageWithLookupEvidence(
    messageId,
    logger,
    threadId,
  );
  return message;
}

type IncognitoMessageDeletion =
  | { message: ChatMessage }
  | {
      message: null;
      lookup: "not-in-snapshot" | "different-thread";
      storedMessageCount: number;
      hasStoredChildren: boolean;
    };

/** Capture the missing message evidence from the same queued storage read. */
export async function deleteMessageWithLookupEvidence(
  messageId: string,
  logger: EndpointLogger,
  threadId?: string,
): Promise<IncognitoMessageDeletion> {
  return await writeMessages<IncognitoMessageDeletion>(
    logger,
    { threadId, messageId },
    (messages) => {
      const message = messages[messageId];
      if (!message || (threadId && message.threadId !== threadId)) {
        const threadMessages = Object.values(messages).filter(
          (row) => row.threadId === threadId,
        );
        return {
          changed: false,
          result: {
            message: null,
            lookup: message ? "different-thread" : "not-in-snapshot",
            storedMessageCount: threadMessages.length,
            hasStoredChildren: threadMessages.some(
              (row) => row.parentId === messageId,
            ),
          },
        };
      }
      delete messages[messageId];
      // Match removeMessage in the UI cache so reload preserves the branch.
      for (const child of Object.values(messages)) {
        if (
          child.threadId === message.threadId &&
          child.parentId === messageId
        ) {
          child.parentId = message.parentId;
        }
      }
      return { changed: true, result: { message: parseMessage(message) } };
    },
  );
}

/**
 * Delete folder from storage
 * Mirrors the server: the folder, every nested subfolder and all threads
 * (with their messages) inside any of them are deleted.
 * @returns the deleted folder ids (the folder itself first), empty when it
 * does not exist locally
 */
export async function deleteFolder(
  folderId: string,
  logger: EndpointLogger,
): Promise<string[]> {
  const folders = await getMap(STORAGE_KEYS.FOLDERS, foldersMapSchema, logger);
  if (!folders[folderId]) {
    return [];
  }

  // What another account keeps inside is not the caller's to delete, nor
  // visible to them: it moves up to the root.
  const owners = await readOwners(logger);
  const deletedFolderIds = [folderId];
  for (let i = 0; i < deletedFolderIds.length; i++) {
    const parentId = deletedFolderIds[i];
    for (const folder of Object.values(folders)) {
      if (folder.parentId !== parentId) {
        continue;
      }
      if (isHidden(folder.id, owners)) {
        folders[folder.id] = { ...folder, parentId: null };
      } else if (!deletedFolderIds.includes(folder.id)) {
        deletedFolderIds.push(folder.id);
      }
    }
  }
  for (const id of deletedFolderIds) {
    delete folders[id];
  }
  await setItem(STORAGE_KEYS.FOLDERS, folders, logger);

  // Delete all threads in these folders
  const threads = await getMap(STORAGE_KEYS.THREADS, threadsMapSchema, logger);
  const inside = Object.values(threads).filter(
    (thread) =>
      thread.folderId !== null && deletedFolderIds.includes(thread.folderId),
  );
  const kept = inside.filter((thread) => isHidden(thread.id, owners));
  if (kept.length > 0) {
    for (const thread of kept) {
      threads[thread.id] = { ...thread, folderId: null };
    }
    await setItem(STORAGE_KEYS.THREADS, threads, logger);
  }
  const threadsToDelete = inside
    .filter((thread) => !isHidden(thread.id, owners))
    .map((thread) => thread.id);

  // Delete each thread (which will also delete its messages)
  for (const threadId of threadsToDelete) {
    await deleteThread(threadId, logger);
  }
  await forgetOwners(deletedFolderIds, logger);
  return deletedFolderIds;
}

/**
 * Get threads for a specific folder
 */
export async function getThreadsForFolder(
  rootFolderId: DefaultFolderId,
  subFolderId: string | null,
  logger: EndpointLogger,
): Promise<ChatThread[]> {
  const threads = await getThreadsForRoot(rootFolderId, logger);
  return threads.filter((thread) => (thread.folderId ?? null) === subFolderId);
}

export async function getThreadsForRoot(
  rootFolderId: DefaultFolderId,
  logger: EndpointLogger,
): Promise<ChatThread[]> {
  const threads = await readVisibleThreads(logger);
  return Object.values(threads).filter(
    (thread) => thread.rootFolderId === rootFolderId,
  );
}

/**
 * Get all folders for a specific root folder
 */
export async function getFoldersForRoot(
  rootFolderId: DefaultFolderId,
  logger: EndpointLogger,
): Promise<ChatFolder[]> {
  const folders = await readVisibleFolders(logger);
  return Object.values(folders).filter(
    (folder) => folder.rootFolderId === rootFolderId,
  );
}

/**
 * Parse message from storage - convert string dates to Date objects and
 * sanitize any stale object-typed fields from old storage formats.
 */
function isInterruptedTool(message: ChatMessage): boolean {
  const tool = message.metadata?.toolCall;
  return Boolean(
    tool &&
    !tool.waitingForConfirmation &&
    (tool.isInputStreaming ||
      (tool.status === "pending" && tool.result === undefined)),
  );
}

function hasPendingVideo(message: ChatMessage): boolean {
  const tool = message.metadata?.toolCall;
  if (!tool || !isInterruptedTool(message)) {
    return false;
  }
  const args = tool.args;
  return (
    tool.toolName === VIDEO_GEN_ALIAS ||
    (tool.toolName === EXECUTE_TOOL_ALIAS &&
      args !== null &&
      typeof args === "object" &&
      !Array.isArray(args) &&
      !(args instanceof Date) &&
      args["toolName"] === VIDEO_GEN_ALIAS)
  );
}

function parseMessage(message: ChatMessage): ChatMessage {
  const now = new Date();
  const rawCreatedAt = message.createdAt as Date | string | number | null;
  const rawUpdatedAt = message.updatedAt as Date | string | number | null;
  const createdAt =
    rawCreatedAt instanceof Date
      ? rawCreatedAt
      : typeof rawCreatedAt === "string" && rawCreatedAt.length > 0
        ? new Date(rawCreatedAt)
        : typeof rawCreatedAt === "number"
          ? new Date(rawCreatedAt)
          : now;
  const updatedAt =
    rawUpdatedAt instanceof Date
      ? rawUpdatedAt
      : typeof rawUpdatedAt === "string" && rawUpdatedAt.length > 0
        ? new Date(rawUpdatedAt)
        : typeof rawUpdatedAt === "number"
          ? new Date(rawUpdatedAt)
          : now;
  const rawContent = message.content as string | Record<string, string> | null;
  const rawErrorMessage = message.errorMessage as
    | string
    | Record<string, string>
    | null;
  // Incognito never uploads, so a stored "uploading" flag is always stale:
  // before 2215f6c264 the server echo set it and nothing ever cleared it.
  const metadata = message.metadata
    ? { ...message.metadata }
    : message.metadata;
  if (metadata?.isUploadingAttachments) {
    metadata.isUploadingAttachments = false;
  }
  if (metadata?.isStreaming) {
    metadata.isStreaming = false;
  }
  if (metadata?.toolCall && isInterruptedTool(message)) {
    metadata.toolCall = {
      ...metadata.toolCall,
      isInputStreaming: false,
      isPartial: false,
      status: "failed",
    };
  }
  if (metadata?.toolCall) {
    metadata.toolCall = readStoredToolCall(metadata.toolCall);
  }
  if (metadata?.generatedMedia?.status === "pending") {
    metadata.generatedMedia = { ...metadata.generatedMedia, status: "failed" };
  }
  return {
    ...message,
    metadata,
    createdAt,
    updatedAt,
    content:
      rawContent === null || typeof rawContent === "string"
        ? rawContent
        : JSON.stringify(rawContent),
    errorMessage:
      rawErrorMessage === null || typeof rawErrorMessage === "string"
        ? rawErrorMessage
        : JSON.stringify(rawErrorMessage),
  };
}

/**
 * Get a single incognito thread by ID
 */
export async function getIncognitoThread(
  threadId: string,
  logger: EndpointLogger,
): Promise<ChatThread | null> {
  return (await readVisibleThreads(logger))[threadId] ?? null;
}

/**
 * Get messages for a specific thread
 */
export async function getMessagesForThread(
  threadId: string,
  logger: EndpointLogger,
  recoverVideos?: (
    messageIds: string[],
  ) => Promise<ReadonlyArray<{ messageId: string; videoUrl: string }>>,
): Promise<ChatMessage[]> {
  if (isHidden(threadId, await readOwners(logger))) {
    return [];
  }
  const readMessages = async (): Promise<Record<string, ChatMessage>> =>
    inMessageQueue(logger, async () => {
      const store = await prepareMessageStore(logger);
      const stored = await getMap(
        messageThreadKey(threadId),
        messagesMapSchema,
        logger,
      );
      return store.mode === "legacy"
        ? mergeMessageMaps(stored, store.messages)
        : stored;
    });
  let messages = await readMessages();
  if (Object.values(messages).some(lostItsPlace)) {
    await writeMessages(logger, { threadId }, (stored) => ({
      changed: restoreLostPlaces(stored),
      result: undefined,
    }));
    messages = await readMessages();
  }
  if (recoverVideos) {
    const pending = Object.values(messages)
      .filter(
        (message) => message.threadId === threadId && hasPendingVideo(message),
      )
      .map((message) => message.id);
    const recovered = pending.length > 0 ? await recoverVideos(pending) : [];
    if (recovered.length > 0) {
      await writeMessages(logger, { threadId }, (stored) => {
        let changed = false;
        for (const { messageId, videoUrl } of recovered) {
          const message = stored[messageId];
          const tool = message?.metadata?.toolCall;
          if (!message || !tool || !hasPendingVideo(message)) {
            continue;
          }
          stored[messageId] = {
            ...message,
            metadata: {
              ...message.metadata,
              toolCall: {
                ...tool,
                status: "completed",
                isInputStreaming: false,
                isPartial: false,
                result: { videoUrl },
              },
            },
          };
          changed = true;
        }
        return { changed, result: undefined };
      });
      messages = await readMessages();
    }
  }

  const threadMessages = Object.values(messages).filter(
    (msg) => msg.threadId === threadId,
  );
  const byId = new Map(threadMessages.map((msg) => [msg.id, msg]));
  const retained = new Set<string>();
  for (const msg of threadMessages) {
    // The local snapshot can contain the message-created event without its
    // final content. Keep completed turns and any ancestors they still need.
    if (
      isInterruptedTool(msg) ||
      msg.metadata?.generatedMedia?.status === "pending" ||
      (msg.role === ChatMessageRole.ASSISTANT &&
        (msg.metadata?.isStreaming ||
          (!msg.content &&
            !msg.metadata?.generatedMedia &&
            !msg.metadata?.attachments?.length)))
    ) {
      continue;
    }
    let current: ChatMessage | undefined = msg;
    while (current && !retained.has(current.id)) {
      retained.add(current.id);
      current = current.parentId ? byId.get(current.parentId) : undefined;
    }
  }
  return threadMessages
    .filter((msg) => retained.has(msg.id))
    .map(parseMessage) // Parse dates
    .toSorted((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
}

/**
 * Create new thread in incognito mode
 */
export async function createIncognitoThread(
  title: string,
  rootFolderId: DefaultFolderId,
  subFolderId: string | null,
  threadId: string,
  logger: EndpointLogger,
): Promise<ChatThread> {
  const thread: ChatThread = {
    id: threadId,
    userId: "incognito",
    leadId: null,
    title,
    titleSetByUser: false,
    originInstanceId: null,
    loopInstanceId: null,
    // Incognito never syncs — no server rows, viewer-local only.
    syncEligible: false,
    // Client-created incognito threads are top-level (no sub-stream lineage).
    parentThreadId: null,
    rootFolderId: rootFolderId,
    folderId: subFolderId,
    status: ThreadStatus.ACTIVE,
    defaultModel: null,
    defaultSkill: null,
    defaultFavoriteId: null,
    nativeOptions: null,
    systemPrompt: null,
    pinned: false,
    archived: false,
    tags: [],
    description: null,
    rolesView: null,
    rolesEdit: null,
    rolesPost: null,
    rolesModerate: null,
    rolesAdmin: null,
    published: false,
    moderationStatus: ThreadModerationStatus.VISIBLE,
    reportCount: 0,
    streamingState: ThreadStreamingState.IDLE,
    // Incognito threads never claim a streaming run (viewer-local, no revival).
    streamingRunId: null,
    streamingHeartbeatAt: null,
    sortOrder: 0,
    canPost: true,
    canEdit: true,
    canModerate: true,
    canDelete: true,
    canManagePermissions: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    searchVector: null,
  };

  await saveThread(thread, logger);
  return thread;
}

/**
 * Create new message in incognito mode
 */
export async function createIncognitoMessage(
  threadId: string,
  role: ChatMessage["role"],
  content: string,
  parentId: string | null = null,
  model: ChatMessage["model"] = null,
  character: string | null = null,
  metadata: ChatMessage["metadata"] = {},
  userMessageId: string,
  logger: EndpointLogger,
): Promise<ChatMessage> {
  const message: ChatMessage = {
    id: userMessageId,
    threadId,
    role,
    content,
    parentId,
    sequenceId: null,
    authorId: "incognito",
    authorName: null,
    isAI: role === ChatMessageRole.ASSISTANT,
    model,
    skill: character,
    errorType: null,
    errorMessage: null,
    errorCode: null,
    metadata,
    upvotes: 0,
    downvotes: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  await saveMessage(message, logger);
  return message;
}

/**
 * Update thread in incognito mode
 */
export async function updateIncognitoThread(
  threadId: string,
  updates: Partial<ChatThread>,
  logger: EndpointLogger,
): Promise<void> {
  const threads = await getMap(STORAGE_KEYS.THREADS, threadsMapSchema, logger);
  const thread = threads[threadId];

  if (thread) {
    threads[threadId] = {
      ...thread,
      ...updates,
      updatedAt: new Date(),
    };
    await setItem(STORAGE_KEYS.THREADS, threads, logger);
  }
}

/**
 * Update message in incognito mode
 */
export async function updateIncognitoMessage(
  messageId: string,
  updates: Partial<ChatMessage>,
  logger: EndpointLogger,
): Promise<void> {
  await writeMessages(logger, { messageId }, (messages) => {
    const message = messages[messageId];
    if (!message) {
      return { changed: false, result: undefined };
    }
    messages[messageId] = { ...message, ...updates, updatedAt: new Date() };
    return { changed: true, result: undefined };
  });
}
