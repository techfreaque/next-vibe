/**
 * Incognito chats made while signed in are hidden after sign-out and come
 * back with the same account; a guest's chats stay. Nothing is deleted.
 */
import { afterAll, beforeAll, beforeEach, expect, it, mock } from "bun:test";

import { DefaultFolderId } from "../../../core/execution-context";
import type { StoredItem } from "next-vibe/ui/lib/storage";
import type { JwtPayloadType } from "../../../identity/auth/types";
import { UserPermissionRole } from "../../../identity/roles/enum";
import type { EndpointLogger } from "../../../logger/types";
import { ChatMessageRole } from "../enum";

const stored = new Map<string, string>();
/** Keys with a value the browser cannot hand over. */
const unreadable = new Set<string>();
mock.module("next-vibe/ui/lib/storage", () => ({
  largeStorage: {
    async readItem(key: string): Promise<StoredItem> {
      return unreadable.has(key)
        ? { readable: false, outOfReach: false }
        : { readable: true, value: stored.get(key) ?? null };
    },
    async getItem(key: string): Promise<string | null> {
      return stored.get(key) ?? null;
    },
    async setItem(key: string, value: string): Promise<void> {
      stored.set(key, value);
    },
    async removeItem(key: string): Promise<void> {
      stored.delete(key);
    },
  },
}));

const logger: EndpointLogger = {
  error: () => undefined,
  warn: () => undefined,
  info: () => undefined,
  debug: () => undefined,
  vibe: () => undefined,
  isDebugEnabled: false,
};
const root = DefaultFolderId.INCOGNITO;
const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, "window");

const guest: JwtPayloadType = {
  isPublic: true,
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.PUBLIC],
};
const account = (): JwtPayloadType => ({
  isPublic: false,
  id: crypto.randomUUID(),
  leadId: guest.leadId ?? "",
  roles: [UserPermissionRole.CUSTOMER],
});
const anna = account();
const ben = account();

let storage: typeof import("./storage");
let identity: typeof import("./account");
beforeAll(async () => {
  Object.defineProperty(globalThis, "window", {
    value: {},
    configurable: true,
  });
  storage = await import("./storage");
  identity = await import("./account");
});
afterAll(() => {
  if (windowDescriptor) {
    Object.defineProperty(globalThis, "window", windowDescriptor);
  } else {
    Reflect.deleteProperty(globalThis, "window");
  }
});
beforeEach(() => {
  stored.clear();
  unreadable.clear();
});

async function chat(title: string, folderId: string | null): Promise<string> {
  const id = crypto.randomUUID();
  await storage.createIncognitoThread(title, root, folderId, id, logger);
  await storage.createIncognitoMessage(
    id,
    ChatMessageRole.USER,
    `text of ${title}`,
    null,
    null,
    null,
    {},
    crypto.randomUUID(),
    logger,
  );
  return id;
}

async function folder(name: string, parentId: string | null): Promise<string> {
  const id = crypto.randomUUID();
  await storage.createIncognitoFolder(
    { id, name, rootFolderId: root, parentId, icon: null, color: null },
    logger,
  );
  return id;
}

/** Everything a screen can read, as titles and names. */
async function visible(ids: readonly string[]): Promise<string[]> {
  const listed = [
    ...(await storage.getThreadsForRoot(root, logger)).map((t) => t.title),
    ...(await storage.getFoldersForRoot(root, logger)).map((f) => f.name),
  ].toSorted();
  // Every other way in gives the same answer.
  const state = await storage.loadIncognitoState(logger);
  expect(
    [
      ...Object.values(state.threads).map((t) => t.title),
      ...Object.values(state.folders).map((f) => f.name),
    ].toSorted(),
  ).toEqual(listed);
  for (const id of ids) {
    const thread = await storage.getIncognitoThread(id, logger);
    const messages = await storage.getMessagesForThread(id, logger);
    expect(messages.length > 0).toBe(thread !== null);
    expect(
      Object.values(state.messages).some((message) => message.threadId === id),
    ).toBe(thread !== null);
  }
  return listed;
}

it("hides an account's chats after sign-out and brings them back", async () => {
  identity.setIncognitoAccount(guest);
  const guestChat = await chat("guest chat", null);
  identity.setIncognitoAccount(anna);
  const annaFolder = await folder("anna folder", null);
  const annaChat = await chat("anna chat", annaFolder);
  const all = [guestChat, annaChat];
  const everything = ["anna chat", "anna folder", "guest chat"];
  expect(await visible(all)).toEqual(everything);

  identity.setIncognitoAccount(guest);
  expect(await visible(all)).toEqual(["guest chat"]);
  expect(await storage.getIncognitoFolder(annaFolder, logger)).toBeNull();
  // A chat made now is a guest's again; another account sees only those.
  const later = await chat("later guest chat", null);
  identity.setIncognitoAccount(ben);
  expect(await visible([...all, later])).toEqual([
    "guest chat",
    "later guest chat",
  ]);

  identity.setIncognitoAccount(anna);
  expect(await visible([...all, later])).toEqual([
    ...everything,
    "later guest chat",
  ]);
});

it("asks the server for no media of a hidden chat", async () => {
  identity.setIncognitoAccount(anna);
  const annaChat = await chat("anna chat", null);
  identity.setIncognitoAccount(guest);
  let requests = 0;
  await storage.openStoredChat(annaChat, guest.leadId, logger, async () => {
    requests++;
    return null;
  });
  expect(requests).toBe(0);
});

it("claims guest chats at signup without handing them to an existing account", async () => {
  if (anna.isPublic) {
    expect.unreachable("Expected an account");
  }
  identity.setIncognitoAccount(guest);
  const guestFolder = await folder("guest folder", null);
  const guestChat = await chat("guest chat", guestFolder);
  identity.setIncognitoAccount(ben);
  const existing = await chat("existing account chat", null);
  expect(await visible([guestChat, existing])).toEqual([
    "existing account chat",
    "guest chat",
    "guest folder",
  ]);
  identity.setIncognitoAccount(guest);
  await storage.keepIncognitoChatsForNewAccount(anna.id, logger);
  await storage.keepIncognitoChatsForNewAccount(anna.id, logger);
  expect(await visible([guestChat, existing])).toEqual([]);
  expect(await storage.getIncognitoFolder(guestFolder, logger)).toBeNull();
  identity.setIncognitoAccount(ben);
  expect(await visible([guestChat, existing])).toEqual([
    "existing account chat",
  ]);
  let requests = 0;
  await storage.openStoredChat(guestChat, ben.leadId, logger, async () => {
    requests++;
    return null;
  });
  expect(requests).toBe(0);
  identity.setIncognitoAccount(anna);
  expect(await visible([guestChat, existing])).toEqual([
    "guest chat",
    "guest folder",
  ]);
  expect((await storage.getIncognitoThread(guestChat, logger))?.folderId).toBe(
    guestFolder,
  );
});

it("keeps a guest's chat in reach and an account's chat alive across folders", async () => {
  identity.setIncognitoAccount(guest);
  const guestFolder = await folder("guest folder", null);
  const guestChat = await chat("guest chat", null);
  identity.setIncognitoAccount(anna);
  const annaFolder = await folder("anna folder", guestFolder);
  const annaChat = await chat("anna chat", guestFolder);
  await storage.updateIncognitoThread(
    guestChat,
    { folderId: annaFolder },
    logger,
  );

  // Moved into a folder that is now hidden: listed at the root.
  identity.setIncognitoAccount(guest);
  const atRoot = await storage.getThreadsForFolder(root, null, logger);
  expect(atRoot.map((thread) => thread.id)).toEqual([guestChat]);

  // A guest deleting their folder does not delete what they cannot see.
  expect(await storage.deleteFolder(guestFolder, logger)).toEqual([
    guestFolder,
  ]);
  identity.setIncognitoAccount(anna);
  expect(await visible([annaChat, guestChat])).toEqual([
    "anna chat",
    "anna folder",
    "guest chat",
  ]);
});

it("does not let a late request restore a signed-out account", async () => {
  identity.setIncognitoAccount(anna);
  const annaChat = await chat("anna chat", null);
  identity.setIncognitoAccount(guest);
  identity.initIncognitoAccount(anna);
  expect(await visible([annaChat])).toEqual([]);
});

it("shows no chat of unknown owner while the list of owners cannot be read", async () => {
  if (ben.isPublic) {
    expect.unreachable("Expected an account");
  }
  identity.setIncognitoAccount(guest);
  const guestChat = await chat("guest chat", null);
  identity.setIncognitoAccount(anna);
  const annaFolder = await folder("anna folder", null);
  const annaChat = await chat("anna chat", annaFolder);
  unreadable.add("incognito_owners");

  for (const user of [guest, ben]) {
    identity.setIncognitoAccount(user);
    expect(await visible([guestChat, annaChat])).toEqual([]);
    expect(await storage.getIncognitoFolder(annaFolder, logger)).toBeNull();
    expect(await storage.isStoredChatUnreadable(annaChat, logger)).toBe(true);
  }

  // What is made meanwhile has a known owner, a guest's chat too.
  identity.setIncognitoAccount(anna);
  const annaLater = await chat("later anna chat", null);
  identity.setIncognitoAccount(guest);
  const guestLater = await chat("later guest chat", null);
  const all = [guestChat, annaChat, annaLater, guestLater];
  expect(await visible(all)).toEqual(["later guest chat"]);
  expect(await storage.isStoredChatUnreadable(guestLater, logger)).toBe(false);

  // A signup claims only what is known to be the guest's.
  await storage.keepIncognitoChatsForNewAccount(ben.id, logger);
  unreadable.clear();
  expect(await visible(all)).toEqual(["guest chat"]);
  identity.setIncognitoAccount(ben);
  expect(await visible(all)).toEqual(["guest chat", "later guest chat"]);
  identity.setIncognitoAccount(anna);
  expect(await visible(all)).toEqual([
    "anna chat",
    "anna folder",
    "guest chat",
    "later anna chat",
  ]);
});
