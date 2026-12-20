import { expect, spyOn, test } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { type FileMetadata, getStorageAdapter } from "../../../storage";
import { buildStorageFilePath } from "../../../storage/storage-url";
import { SignedChatFileUrlsRepository } from "./repository";

test("recovery verifies the exact settled video and its browser owner without opening the media", async () => {
  const threadId = crypto.randomUUID();
  const messageId = crypto.randomUUID();
  const leadId = crypto.randomUUID();
  const fileId = crypto.randomUUID();
  const base: FileMetadata = {
    id: fileId,
    filename: `${fileId}.mp4`,
    originalFilename: "fixture.mp4",
    mimeType: "video/mp4",
    size: 20,
    uploadedAt: new Date(),
    leadId,
    threadId,
  };
  const storage = getStorageAdapter();
  const files = spyOn(storage, "listFilesByThread").mockResolvedValue([
    { ...base, filename: "unsettled.mp4" },
    { ...base, filename: "foreign.mp4", leadId: "other-lead", messageId },
    { ...base, messageId },
  ]);
  const stat = spyOn(storage, "getFileStat").mockResolvedValue({
    size: 20,
    etag: "fixture",
    lastModified: new Date(),
  });
  const logger = createEndpointLogger(false, defaultLocale);
  try {
    const request = {
      paths: [],
      incognitoVideoResults: { threadId, messageIds: [messageId] },
    };
    const owner = await SignedChatFileUrlsRepository.sign(
      request,
      { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] },
      logger,
      defaultLocale,
      undefined,
    );
    expect(owner).toMatchObject({
      success: true,
      data: {
        recoveredVideos: [
          {
            messageId,
            videoUrl: buildStorageFilePath(threadId, base.filename),
          },
        ],
      },
    });
    expect(files).toHaveBeenCalledWith(threadId, {
      fileIdPrefix: messageId.slice(0, 14),
    });
    expect(stat).toHaveBeenCalledTimes(1);
    const stranger = await SignedChatFileUrlsRepository.sign(
      request,
      {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      logger,
      defaultLocale,
      undefined,
    );
    expect(stranger).toMatchObject({
      success: true,
      data: { recoveredVideos: [] },
    });
    expect(stat).toHaveBeenCalledTimes(1);
  } finally {
    files.mockRestore();
    stat.mockRestore();
  }
});
