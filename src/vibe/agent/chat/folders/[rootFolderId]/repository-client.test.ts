/**
 * Incognito folder client repositories: create, rename, move and delete run
 * against browser storage only (mocked here), mirroring the server repositories.
 */

import { afterEach, beforeAll, beforeEach, expect, it, mock } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import * as realStorage from "next-vibe/ui/lib/storage";

import type { StoredItem } from "next-vibe/ui/lib/storage";
import type { EndpointLogger } from "../../../../logger/types";

const stored = new Map<string, string>();
// The repositories pull in the API store, which needs the other storage
// exports; only the IndexedDB-backed incognito store is replaced.
mock.module("next-vibe/ui/lib/storage", () => ({
  ...realStorage,
  largeStorage: {
    async readItem(key: string): Promise<StoredItem> {
      return { readable: true, value: stored.get(key) ?? null };
    },
    async getItem(key: string): Promise<string | null> {
      return stored.get(key) ?? null;
    },
    async setItem(key: string, value: string): Promise<void> {
      stored.set(key, value);
    },
  },
}));

let storage: typeof import("../../incognito/storage");
let foldersClient: typeof import("./repository-client").ChatFoldersRepositoryClient;
let folderClient: typeof import("../subfolders/[subFolderId]/repository-client").FolderRepositoryClient;
let isIncognitoFolderId: typeof import("../subfolders/[subFolderId]/repository-client").isIncognitoFolderId;
beforeAll(async () => {
  storage = await import("../../incognito/storage");
  foldersClient = (await import("./repository-client"))
    .ChatFoldersRepositoryClient;
  const sub = await import("../subfolders/[subFolderId]/repository-client");
  folderClient = sub.FolderRepositoryClient;
  isIncognitoFolderId = sub.isIncognitoFolderId;
});

const logger: EndpointLogger = {
  error: () => undefined,
  warn: () => undefined,
  info: () => undefined,
  debug: () => undefined,
  vibe: () => undefined,
  isDebugEnabled: false,
};
const locale = defaultLocale;
const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, "window");

beforeEach(() => {
  stored.clear();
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

async function create(
  name: string,
  parentId: string | null = null,
): Promise<string> {
  const res = await foldersClient.createFolder(
    { name, parentId: parentId ?? undefined },
    DefaultFolderId.INCOGNITO,
    logger,
    locale,
  );
  expect(res.success, JSON.stringify(res)).toBe(true);
  if (!res.success) {
    return "";
  }
  return res.data.folderId;
}

it("creates nested incognito folders in browser storage and lists them", async () => {
  const parentId = await create("Work");
  const childId = await create("Drafts", parentId);

  expect(await isIncognitoFolderId(parentId, logger)).toBe(true);
  const child = await storage.getIncognitoFolder(childId, logger);
  expect(child?.parentId).toBe(parentId);
  expect(child?.rootFolderId).toBe(DefaultFolderId.INCOGNITO);

  const list = await foldersClient.getFolders(
    { rootFolderId: DefaultFolderId.INCOGNITO },
    logger,
    locale,
  );
  expect(list.success).toBe(true);
  if (!list.success) {
    return;
  }
  expect(list.data.rootFolderPermissions.canCreateFolder).toBe(true);
  expect(list.data.folders.map((f) => f.name).toSorted()).toEqual([
    "Drafts",
    "Work",
  ]);
});

it("refuses roots other than Incognito and unknown parents", async () => {
  const privateRoot = await foldersClient.createFolder(
    { name: "Leak" },
    DefaultFolderId.PRIVATE,
    logger,
    locale,
  );
  expect(privateRoot.success).toBe(false);
  if (!privateRoot.success) {
    expect(privateRoot.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
  }

  const orphan = await foldersClient.createFolder(
    { name: "Orphan", parentId: crypto.randomUUID() },
    DefaultFolderId.INCOGNITO,
    logger,
    locale,
  );
  expect(orphan.success).toBe(false);
  expect(stored.get("incognito_folders") ?? "{}").toBe("{}");
});

it("renames and moves a folder, never into its own subtree", async () => {
  const a = await create("A");
  const b = await create("B", a);
  const c = await create("C");

  const renamed = await folderClient.updateFolder(
    { id: a, name: "Alpha", icon: "star" },
    logger,
    locale,
  );
  expect(renamed.success).toBe(true);
  const alpha = await storage.getIncognitoFolder(a, logger);
  expect(alpha?.name).toBe("Alpha");
  expect(alpha?.icon).toBe("star");

  const moved = await folderClient.updateFolder(
    { id: c, parentId: b },
    logger,
    locale,
  );
  expect(moved.success).toBe(true);
  expect((await storage.getIncognitoFolder(c, logger))?.parentId).toBe(b);

  const cycle = await folderClient.updateFolder(
    { id: a, parentId: c },
    logger,
    locale,
  );
  expect(cycle.success).toBe(false);
  expect((await storage.getIncognitoFolder(a, logger))?.parentId).toBeNull();

  const missing = await folderClient.updateFolder(
    { id: crypto.randomUUID(), name: "Ghost" },
    logger,
    locale,
  );
  expect(missing.success).toBe(false);
  if (!missing.success) {
    expect(missing.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
  }
});

it("deletes a folder with its subfolders and their threads, keeping the rest", async () => {
  const parent = await create("Parent");
  const child = await create("Child", parent);
  const keep = await create("Keep");

  await storage.createIncognitoThread(
    "in parent",
    DefaultFolderId.INCOGNITO,
    parent,
    "11111111-1111-4111-8111-111111111111",
    logger,
  );
  await storage.createIncognitoThread(
    "in child",
    DefaultFolderId.INCOGNITO,
    child,
    "22222222-2222-4222-8222-222222222222",
    logger,
  );
  await storage.createIncognitoThread(
    "in keep",
    DefaultFolderId.INCOGNITO,
    keep,
    "33333333-3333-4333-8333-333333333333",
    logger,
  );

  const res = await folderClient.deleteFolder({ id: parent }, logger, locale);
  expect(res.success).toBe(true);
  if (res.success) {
    expect(res.data.name).toBe("Parent");
  }

  expect(await isIncognitoFolderId(parent, logger)).toBe(false);
  expect(await isIncognitoFolderId(child, logger)).toBe(false);
  expect(await isIncognitoFolderId(keep, logger)).toBe(true);
  const threads = await storage.getThreadsForRoot(
    DefaultFolderId.INCOGNITO,
    logger,
  );
  expect(threads.map((th) => th.title)).toEqual(["in keep"]);

  const again = await folderClient.deleteFolder({ id: parent }, logger, locale);
  expect(again.success).toBe(false);
});
