/**
 * A posted message may only attach storage files the caller owns or files of
 * the thread it is posted into (2026-12-11 hardening). An own file of another
 * chat is copied, so the message's viewers see it and the other chat stays
 * closed.
 */
import { afterAll, describe, expect, it, spyOn } from "bun:test";
import { buildStorageFilePath } from "next-vibe/agent/chat/storage/storage-url";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { withOwnedPostedAttachments } from "./posted-attachment-access";
import { getStorageAdapter } from "./storage/index";
import { parseStorageUrl } from "./storage/url-utils";

const user: JwtPayloadType = {
  isPublic: true,
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.PUBLIC],
};
const admin: JwtPayloadType = {
  isPublic: false,
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.ADMIN],
};
const thread = crypto.randomUUID();
const otherThread = crypto.randomUUID();
const storage = getStorageAdapter();
const files: Array<{ fileId: string; threadId: string }> = [];

async function store(
  leadId: string | undefined,
): Promise<{ url: string; fileId: string }> {
  const { url, fileId } = await storage.uploadFile(Buffer.from("own bytes"), {
    filename: "photo.png",
    mimeType: "image/png",
    threadId: otherThread,
    leadId,
  });
  files.push({ fileId, threadId: otherThread });
  return { url, fileId };
}

afterAll(async () => {
  for (const { fileId, threadId } of files) {
    await storage.deleteFile(fileId, threadId);
  }
});

const attachment = (
  id: string,
  url: string,
): {
  id: string;
  url: string;
  filename: string;
  mimeType: string;
  size: number;
} => ({ id, url, filename: "x.png", mimeType: "image/png", size: 1 });

describe("withOwnedPostedAttachments", () => {
  it("copies an own file of another chat and drops a foreign one", async () => {
    const own = await store(user.leadId);
    const foreign = await store(crypto.randomUUID());
    const sameThread = buildStorageFilePath(
      thread,
      `${crypto.randomUUID()}.png`,
    );
    const result = await withOwnedPostedAttachments(
      {
        attachments: [
          attachment("own", own.url),
          attachment("foreign", foreign.url),
          attachment("same-thread", sameThread),
          attachment("external", "https://example.com/a.png"),
        ],
      },
      thread,
      user,
    );
    expect(result.attachments?.map(({ id }) => id)).toEqual([
      "own",
      "same-thread",
      "external",
    ]);
    const copy = parseStorageUrl(result.attachments?.[0]?.url ?? "");
    expect(copy?.threadId).toBe(thread);
    if (!copy) {
      return;
    }
    files.push(copy);
    expect(copy.fileId).not.toBe(own.fileId);
    const bytes = await storage.readFileBytes(copy.fileId, thread);
    expect(bytes?.bytes.toString()).toBe("own bytes");
    expect(result.attachments?.[1]?.url).toBe(sameThread);
    // The original stays where it was.
    expect(
      await storage.getFileMetadata(own.fileId, otherThread),
    ).not.toBeNull();
  });

  it("checks the owner before it copies, and the copy outlives the original", async () => {
    const copyFile = spyOn(storage, "copyFile");
    try {
      const foreign = await store(crypto.randomUUID());
      await withOwnedPostedAttachments(
        { attachments: [attachment("foreign", foreign.url)] },
        thread,
        user,
      );
      expect(copyFile).not.toHaveBeenCalled();

      const own = await store(user.leadId);
      const result = await withOwnedPostedAttachments(
        { attachments: [attachment("own", own.url)] },
        thread,
        user,
      );
      expect(copyFile).toHaveBeenCalledTimes(1);
      const copy = parseStorageUrl(result.attachments?.[0]?.url ?? "");
      if (!copy) {
        expect.unreachable("the own file was not copied");
        return;
      }
      files.push(copy);
      await storage.deleteFile(own.fileId, otherThread);
      expect(await storage.getFileMetadata(own.fileId, otherThread)).toBeNull();
      const kept = await storage.readFileBytes(copy.fileId, thread);
      expect(kept?.bytes.toString()).toBe("own bytes");
      expect(kept?.metadata).toMatchObject({
        threadId: thread,
        leadId: user.leadId,
        size: "own bytes".length,
        mimeType: "image/png",
      });
    } finally {
      copyFile.mockRestore();
    }
  });

  it("never publishes another person's file for an admin", async () => {
    const foreign = await store(user.leadId);
    const result = await withOwnedPostedAttachments(
      { attachments: [attachment("foreign", foreign.url)] },
      thread,
      admin,
    );
    expect(result.attachments).toEqual([]);
  });

  it("leaves metadata without attachments untouched", async () => {
    expect(await withOwnedPostedAttachments({}, thread, user)).toEqual({});
  });
});
