/**
 * 2026-12-11 hardening: a posted message may only attach storage files the
 * caller owns or files of the thread it is posted into.
 */
import { describe, expect, it } from "bun:test";
import { buildStorageFilePath } from "next-vibe/agent/chat/storage/storage-url";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { withOwnedPostedAttachments } from "./posted-attachment-access";

const user: JwtPayloadType = {
  isPublic: true,
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.PUBLIC],
};
const thread = crypto.randomUUID();
const otherThread = crypto.randomUUID();
const ownFile = crypto.randomUUID();
const foreignFile = crypto.randomUUID();
const canRead = (ref: { threadId: string; fileId: string }): Promise<boolean> =>
  Promise.resolve(ref.fileId === ownFile);

const attachment = (id: string, url: string) => ({
  id,
  url,
  filename: "x.png",
  mimeType: "image/png",
  size: 1,
});

describe("withOwnedPostedAttachments", () => {
  it("drops another thread's file the caller does not own", async () => {
    const result = await withOwnedPostedAttachments(
      {
        attachments: [
          attachment(
            "own",
            buildStorageFilePath(otherThread, `${ownFile}.png`),
          ),
          attachment(
            "foreign",
            buildStorageFilePath(otherThread, `${foreignFile}.png`),
          ),
          attachment(
            "same-thread",
            buildStorageFilePath(thread, `${foreignFile}.png`),
          ),
          attachment("external", "https://example.com/a.png"),
        ],
      },
      thread,
      user,
      canRead,
    );
    expect(result.attachments?.map((a) => a.id)).toEqual([
      "own",
      "same-thread",
      "external",
    ]);
  });

  it("leaves metadata without attachments untouched", async () => {
    expect(await withOwnedPostedAttachments({}, thread, user, canRead)).toEqual(
      {},
    );
  });
});
