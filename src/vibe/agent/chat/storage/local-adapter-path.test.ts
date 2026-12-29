import fs from "node:fs/promises";
import path from "node:path";

import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import type { EndpointLogger } from "next-vibe/logger/types";

const fixtureEnv = { CHAT_STORAGE_TYPE: "filesystem", CHAT_STORAGE_PATH: "" };
void mock.module("../../env", () => ({ agentEnv: fixtureEnv }));
const logError = mock<EndpointLogger["error"]>();
void mock.module("next-vibe/logger/server", () => ({
  createEndpointLogger: () => ({ error: logError }),
}));

const ownThread = "0b6f2f4e-2f53-4c39-9b1d-6f0f6c1f0a01";
const otherThread = "7c1d9a52-8e7b-4f0e-a4c2-3d5b9e2f7b02";

let otherFilename: string;
let otherFileId: string;

beforeAll(async () => {
  fixtureEnv.CHAT_STORAGE_PATH = await fs.mkdtemp(".tmp/local-adapter-path-");
  const { LocalStorageAdapter } = await import("./local-adapter");
  const storage = new LocalStorageAdapter();
  await storage.uploadFile(Buffer.from("mine"), {
    threadId: ownThread,
    filename: "mine.png",
    mimeType: "image/png",
  });
  const other = await storage.uploadFile(Buffer.from("secret"), {
    threadId: otherThread,
    filename: "secret.png",
    mimeType: "image/png",
  });
  otherFilename = other.metadata.filename;
  otherFileId = other.fileId;
});

afterAll(async () => {
  await fs.rm(fixtureEnv.CHAT_STORAGE_PATH, { recursive: true, force: true });
});

test("reads a file of the addressed thread", async () => {
  const { LocalStorageAdapter } = await import("./local-adapter");
  const storage = new LocalStorageAdapter();
  expect(await storage.getFileSize(otherThread, otherFilename)).toBe(6);
  const file = await storage.readFileContent(otherThread, otherFilename);
  expect(file?.length).toBe(6);
  // Closes the file; left open, Bun reports it in a later test.
  await file?.body.cancel();
});

test("object reads log filesystem failure codes and leave missing files quiet", async () => {
  const { LocalStorageAdapter } = await import("./local-adapter");
  const storage = new LocalStorageAdapter();
  logError.mockClear();
  expect(await storage.getFileSize(ownThread, "missing.png")).toBeNull();
  expect(await storage.readFileContent(ownThread, "missing.png")).toBeNull();
  expect(logError).not.toHaveBeenCalled();

  const filename = "loop.png";
  await fs.symlink(
    filename,
    path.join(fixtureEnv.CHAT_STORAGE_PATH, ownThread, filename),
  );
  expect(await storage.getFileSize(ownThread, filename)).toBeNull();
  expect(await storage.readFileContent(ownThread, filename)).toBeNull();
  expect(logError.mock.calls).toEqual([
    [
      "Chat storage read failed",
      { operation: "local-stat-file", errorCode: "ELOOP" },
    ],
    [
      "Chat storage read failed",
      { operation: "local-open-file", errorCode: "ELOOP" },
    ],
  ]);
});

test("a filename never reaches into another thread's folder", async () => {
  const { LocalStorageAdapter } = await import("./local-adapter");
  const storage = new LocalStorageAdapter();
  for (const filename of [
    `../${otherThread}/${otherFilename}`,
    `..\\${otherThread}\\${otherFilename}`,
    `sub/../../${otherThread}/${otherFilename}`,
    "..",
    ".",
  ]) {
    expect(await storage.getFileSize(ownThread, filename)).toBeNull();
    expect(await storage.readFileContent(ownThread, filename)).toBeNull();
  }
  expect(
    await storage.getFileSize(`${ownThread}/..`, `${otherThread}`),
  ).toBeNull();
});

test("a dot folder in the storage root is never read as a chat", async () => {
  const { LocalStorageAdapter } = await import("./local-adapter");
  const folder = path.join(fixtureEnv.CHAT_STORAGE_PATH, ".secrets");
  await fs.mkdir(folder);
  await fs.writeFile(path.join(folder, "KEY"), "secret");
  const storage = new LocalStorageAdapter();
  expect(await storage.getFileSize(".secrets", "KEY")).toBeNull();
  expect(await storage.readFileContent(".secrets", "KEY")).toBeNull();
});

test("isSinglePathSegment accepts plain names only", async () => {
  const { isSinglePathSegment } = await import("./local-adapter");
  expect(isSinglePathSegment("a1b2.png")).toBe(true);
  expect(isSinglePathSegment("remote-x (1).png")).toBe(true);
  expect(isSinglePathSegment("a/b")).toBe(false);
  expect(isSinglePathSegment("a\\b")).toBe(false);
  expect(isSinglePathSegment("a\0b")).toBe(false);
  expect(isSinglePathSegment("..")).toBe(false);
  expect(isSinglePathSegment("")).toBe(false);
});

test("metadata, byte reads, listings, and parseStorageUrl refuse traversal segments", async () => {
  const { LocalStorageAdapter } = await import("./local-adapter");
  const { parseStorageUrl } = await import("./url-utils");
  const storage = new LocalStorageAdapter();

  expect(
    await storage.getFileMetadata(
      `../../${otherThread}/.metadata/${otherFileId}`,
      ownThread,
    ),
  ).toBeNull();
  expect(
    await storage.readFileBytes(
      `../../${otherThread}/.metadata/${otherFileId}`,
      ownThread,
    ),
  ).toBeNull();
  expect(
    await storage.readFileBytes(otherFileId, `../${otherThread}`),
  ).toBeNull();
  expect(await storage.listFilesByThread(`../${otherThread}`)).toEqual([]);
  expect(
    parseStorageUrl("/api/en-US/vibe/agent/chat/threads/files/../secret.txt"),
  ).toBeNull();
  expect(
    parseStorageUrl(
      `/api/en-US/vibe/agent/chat/threads/files/${otherThread}/${otherFileId}.png`,
    ),
  ).toEqual({ threadId: otherThread, fileId: otherFileId });
});
