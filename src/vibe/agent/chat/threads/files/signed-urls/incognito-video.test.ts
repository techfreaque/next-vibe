import { drainBackgroundWork } from "next-vibe/core/utils/background-work";
import { expect, mock, spyOn, test } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { attachmentTargetTag } from "next-vibe/logger/attachment-target";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";
import { NextRequest } from "next-vibe/ui/lib/request";

import { type FileMetadata, getStorageAdapter } from "../../../storage";
import { buildStorageFilePath } from "../../../storage/storage-url";
import * as references from "../../../storage/thread-orphan-sweep/references";
import { ChatFileRepository } from "../[threadId]/[filename]/repository";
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

test("non-UUID threadId paths are refused before storage lookup", async () => {
  const lookup = spyOn(ChatFileRepository, "getFileSourceWithReason");
  const baseLogger = createEndpointLogger(false, defaultLocale);
  const error = mock<EndpointLogger["error"]>();
  const logger: EndpointLogger = { ...baseLogger, error };
  try {
    const result = await SignedChatFileUrlsRepository.sign(
      {
        paths: [
          "/api/en-GLOBAL/vibe/agent/chat/threads/files/not-a-uuid/audio.mp3",
        ],
      },
      {
        isPublic: false,
        id: crypto.randomUUID(),
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.CUSTOMER],
      },
      logger,
      defaultLocale,
      new NextRequest(
        "https://unbottled.ai/api/en-GLOBAL/vibe/agent/chat/threads/files/signed-urls",
        { method: "POST" },
      ),
    );
    expect(result).toMatchObject({
      success: true,
      data: {
        urls: [],
        missingReasons: { "not-available": 1 },
      },
    });
    expect(lookup).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  } finally {
    lookup.mockRestore();
  }
});

test("missing UUID file via signed-urls still records attachmentTargetTag and refererThreadMatchesAttachment", async () => {
  const threadId = crypto.randomUUID();
  const filename = `${crypto.randomUUID()}.mp3`;
  const storage = getStorageAdapter();
  const getMeta = spyOn(storage, "getFileMetadata").mockResolvedValue(null);
  const listFiles = spyOn(storage, "listFilesByThread").mockResolvedValue([]);
  const baseLogger = createEndpointLogger(false, defaultLocale);
  const error = mock<EndpointLogger["error"]>();
  const logger: EndpointLogger = { ...baseLogger, error };
  try {
    const request = new NextRequest(
      "https://unbottled.ai/api/en-GLOBAL/vibe/agent/chat/threads/files/signed-urls",
      {
        method: "POST",
        headers: {
          referer: `https://unbottled.ai/en-GLOBAL/threads/private/${threadId}`,
          "sec-fetch-site": "same-origin",
          "sec-fetch-dest": "empty",
        },
      },
    );
    await SignedChatFileUrlsRepository.sign(
      { paths: [buildStorageFilePath(threadId, filename)] },
      {
        isPublic: false,
        id: crypto.randomUUID(),
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.CUSTOMER],
      },
      logger,
      defaultLocale,
      request,
    );
    const expectedUrl = `https://in-process.invalid${buildStorageFilePath(threadId, filename)}`;
    const expectedTag = await attachmentTargetTag(expectedUrl, expectedUrl);
    // The row is written after the answer.
    await drainBackgroundWork(5_000);
    expect(error).toHaveBeenCalledWith(
      "Chat file not found: no thread row and no file metadata",
      expect.objectContaining({
        refusalDetail: expect.objectContaining({
          attachmentTargetTag: expectedTag,
          refererThreadMatchesAttachment: true,
        }),
      }),
    );
  } finally {
    getMeta.mockRestore();
    listFiles.mockRestore();
  }
});

test("an unsigned result records the internal denial without including storage paths", async () => {
  const threadId = crypto.randomUUID();
  const path = buildStorageFilePath(threadId, "fixture.mp3");
  const lookup = spyOn(ChatFileRepository, "getFileSourceWithReason").mockResolvedValue({
    source: null,
    denialCode: "attachment-thread-has-no-matching-file",
  });
  const mention = spyOn(references, "findChatFileMention").mockResolvedValue("answer-text");
  const warn = mock<EndpointLogger["warn"]>();
  const logger = { ...createEndpointLogger(false, defaultLocale), warn };
  try {
    const result = await SignedChatFileUrlsRepository.sign(
      { paths: [path, path] },
      { isPublic: true, leadId: crypto.randomUUID(), roles: [UserPermissionRole.PUBLIC] },
      logger,
      defaultLocale,
      undefined,
    );
    expect(result).toMatchObject({
      success: true,
      data: {
        urls: [],
        missingReasons: { "missing-in-thread": 1 },
        refusedPaths: [path],
      },
    });
    // The row is written after the answer.
    await drainBackgroundWork(5_000);
    expect(warn.mock.calls).toEqual([
      [
        "Chat file signing returned unsigned paths",
        {
          refusalDetail: {
            requested: 1,
            missing: 1,
            missingReasons: { "missing-in-thread": 1 },
            denialCodes: { "attachment-thread-has-no-matching-file": 1 },
            missingFilesNamedBy: { "answer-text": 1 },
          },
          missingInChats: [{ threadId, extension: ".mp3" }],
        },
      ],
    ]);
  } finally {
    mention.mockRestore();
    lookup.mockRestore();
  }
});
