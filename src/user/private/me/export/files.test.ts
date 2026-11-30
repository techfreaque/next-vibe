/**
 * Data export files: ownership scoping, caps and storage failure handling
 * (fake storage adapter, no DB).
 */

import "server-only";

import { randomUUID } from "node:crypto";

import { describe, expect, it } from "bun:test";
import type { FileMetadata } from "next-vibe/agent/chat/storage";
import { buildStorageFilePath } from "next-vibe/agent/chat/storage/storage-url";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { collectExportFiles } from "./files";

const logger = createEndpointLogger(false, defaultLocale);
const userId = randomUUID();
const otherUserId = randomUUID();
const leadId = randomUUID();
const otherLeadId = randomUUID();

function file(
  threadId: string,
  owner: { uploadedBy?: string; leadId?: string },
  uploadedAt = new Date("2026-01-01T00:00:00Z"),
): FileMetadata {
  const id = randomUUID();
  return {
    id,
    filename: `${id}.png`,
    originalFilename: "picture.png",
    mimeType: "image/png",
    size: 2048,
    uploadedAt,
    threadId,
    ...owner,
  };
}

function fakeAdapter(
  byThread: Map<string, FileMetadata[]>,
  failingThreads: Set<string> = new Set(),
): Parameters<typeof collectExportFiles>[0]["adapter"] {
  return {
    listFilesByThread: async (threadId) =>
      failingThreads.has(threadId)
        ? Promise.reject(new Error("fixture storage down"))
        : (byThread.get(threadId) ?? []),
    getFileMetadata: async (fileId, threadId) =>
      (threadId ? byThread.get(threadId) : undefined)?.find(
        (meta) => meta.id === fileId,
      ) ?? null,
  };
}

describe("collectExportFiles", () => {
  it("exports own-thread files and only provably owned standalone files", async () => {
    const ownThread = randomUUID();
    const studioNs = randomUUID();
    const leadNs = randomUUID();
    const foreignNs = randomUUID();
    const inThread = file(ownThread, { uploadedBy: userId });
    const studioOwn = file(studioNs, { uploadedBy: userId });
    const studioLead = file(leadNs, { leadId });
    const foreignUser = file(foreignNs, { uploadedBy: otherUserId });
    const foreignLead = file(foreignNs, { leadId: otherLeadId });
    const byThread = new Map([
      [ownThread, [inThread]],
      [studioNs, [studioOwn]],
      [leadNs, [studioLead]],
      [foreignNs, [foreignUser, foreignLead]],
    ]);

    const result = await collectExportFiles({
      userId,
      ownThreadIds: [ownThread],
      namespacesTruncated: false,
      leadIds: [leadId],
      studioUrls: [
        buildStorageFilePath(studioNs, studioOwn.filename),
        `https://example.com${buildStorageFilePath(leadNs, studioLead.filename)}`,
        // A row pointing at someone else's file must never leak it.
        buildStorageFilePath(foreignNs, foreignUser.filename),
        buildStorageFilePath(foreignNs, foreignLead.filename),
        // Duplicate of an own-thread file and a non-storage URL.
        buildStorageFilePath(ownThread, inThread.filename),
        "https://cdn.example.com/x.png",
      ],
      adapter: fakeAdapter(byThread),
      logger,
    });

    expect(result.complete).toBe(true);
    expect(result.truncated).toBe(false);
    expect(result.files.map((f) => f.id).toSorted()).toEqual(
      [inThread.id, studioOwn.id, studioLead.id].toSorted(),
    );
    const exported = result.files.find((f) => f.id === inThread.id);
    expect(exported?.source).toBe("thread");
    expect(exported?.uploadedAt).toBe("2026-01-01T00:00:00.000Z");
    expect(exported?.downloadUrl).toMatch(
      new RegExp(`^https?://.+${buildStorageFilePath(ownThread, inThread.filename)}$`),
    );
  });

  it("caps the file count and reports truncation", async () => {
    const threads = Array.from({ length: 5 }, () => randomUUID());
    const byThread = new Map(
      threads.map((id) => [
        id,
        Array.from({ length: 4 }, () => file(id, { uploadedBy: userId })),
      ]),
    );
    const result = await collectExportFiles({
      userId,
      ownThreadIds: threads,
      namespacesTruncated: false,
      leadIds: [],
      studioUrls: [],
      adapter: fakeAdapter(byThread),
      logger,
      maxFiles: 7,
    });
    expect(result.files).toHaveLength(7);
    expect(result.truncated).toBe(true);
  });

  it("keeps going when storage fails and marks the list incomplete", async () => {
    const good = randomUUID();
    const bad = randomUUID();
    const kept = file(good, { uploadedBy: userId });
    const result = await collectExportFiles({
      userId,
      ownThreadIds: [bad, good],
      namespacesTruncated: true,
      leadIds: [],
      studioUrls: [],
      adapter: fakeAdapter(new Map([[good, [kept]]]), new Set([bad])),
      logger,
    });
    expect(result.complete).toBe(false);
    expect(result.truncated).toBe(true);
    expect(result.files.map((f) => f.id)).toEqual([kept.id]);
  });
});
