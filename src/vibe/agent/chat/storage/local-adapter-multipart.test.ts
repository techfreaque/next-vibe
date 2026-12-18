import fs from "node:fs/promises";

import { afterAll, beforeAll, expect, mock, test } from "bun:test";

const fixtureEnv = { CHAT_STORAGE_TYPE: "filesystem", CHAT_STORAGE_PATH: "" };
void mock.module("../../env", () => ({ agentEnv: fixtureEnv }));

const threadId = "0b6f2f4e-2f53-4c39-9b1d-6f0f6c1f0a01";

beforeAll(async () => {
  fixtureEnv.CHAT_STORAGE_PATH = await fs.mkdtemp(".tmp/local-multipart-");
});

afterAll(async () => {
  await fs.rm(fixtureEnv.CHAT_STORAGE_PATH, { recursive: true, force: true });
});

test("joins staged parts in order and never lists the staging dir", async () => {
  const { LocalStorageAdapter } = await import("./local-adapter");
  const storage = new LocalStorageAdapter();
  const meta = {
    threadId,
    filename: "clip.mp4",
    mimeType: "video/mp4",
    userId: "7c1d9a52-8e7b-4f0e-a4c2-3d5b9e2f7b02",
  };
  const target = await storage.startMultipartUpload(meta);
  const second = await storage.uploadMultipartPart(
    target,
    2,
    new TextEncoder().encode("world"),
  );
  const first = await storage.uploadMultipartPart(
    target,
    1,
    new TextEncoder().encode("hello "),
  );
  expect(await storage.listThreadIds()).toEqual([]);

  const stored = await storage.completeMultipartUpload(
    target,
    [
      { partNumber: 2, etag: second.etag },
      { partNumber: 1, etag: first.etag },
    ],
    meta,
  );
  expect(stored.metadata.size).toBe(11);
  expect(stored.metadata.uploadedBy).toBe(meta.userId);
  const content = await storage.readFileBytes(stored.fileId, threadId);
  expect(content?.bytes.toString("utf8")).toBe("hello world");
  expect(await storage.listThreadIds()).toEqual([threadId]);
});

test("refuses a part whose checksum changed and aborts stale uploads", async () => {
  const { LocalStorageAdapter } = await import("./local-adapter");
  const storage = new LocalStorageAdapter();
  const meta = { threadId, filename: "a.mp3", mimeType: "audio/mpeg" };
  const target = await storage.startMultipartUpload(meta);
  await storage.uploadMultipartPart(target, 1, new Uint8Array([1, 2, 3]));
  await expect(
    storage.completeMultipartUpload(
      target,
      [{ partNumber: 1, etag: "0".repeat(32) }],
      meta,
    ),
  ).rejects.toThrow();

  expect(await storage.abortStaleMultipartUploads(new Date(0))).toBe(0);
  expect(
    await storage.abortStaleMultipartUploads(new Date(Date.now() + 1000)),
  ).toBe(1);
  await expect(
    storage.uploadMultipartPart(target, 1, new Uint8Array([1])),
  ).rejects.toThrow();
});
