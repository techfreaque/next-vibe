/**
 * Large chat uploads on the real runtime: start, parts, complete, the
 * ownership rules, and the stream intake check of stored attachments.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { createUserMessageWithAttachments } from "../../ai-stream/repository/intake/messages";
import { resolveStoredAttachments } from "../../ai-stream/repository/intake/stored-attachments";
import { AudioAttachmentMode } from "../../ai-stream/stream/audio-attachment-mode";
import { scopedTranslation as streamTranslation } from "../../ai-stream/stream/i18n";
import { chatThreads } from "../db";
import { ChatMessageRole } from "../enum";
import { UNKNOWN_FILE_TYPE } from "../incognito/file-utils";
import { getStorageAdapter } from "../storage/index";
import { parseStorageFileRef } from "../storage/storage-url";
import { CHAT_LARGE_UPLOAD_PART_BYTES } from "./constants";
import definitions from "./definition";
import { decodeUploadSessionToken, uploadSessionTarget } from "./token";

const TIMEOUT = 60_000;
const logger = createEndpointLogger(false, "en-GLOBAL");
const { t: streamT } = streamTranslation.scopedT("en-GLOBAL");

function bytesOf(size: number, fill: number): Uint8Array<ArrayBuffer> {
  return new Uint8Array(new ArrayBuffer(size)).fill(fill);
}

async function uploadWhole(params: {
  user: JwtPrivatePayloadType;
  threadId: string;
  rootFolderId: DefaultFolderId;
  size: number;
  file?: { filename: string; mimeType: string };
}): Promise<{ fileUrl: string; fileId: string; size: number }> {
  const started = await sendTestRequest({
    endpoint: definitions.POST,
    user: params.user,
    toolExecutionContext: undefined,
    data: {
      threadId: params.threadId,
      rootFolderId: params.rootFolderId,
      ...(params.file ?? { filename: "clip.mp4", mimeType: "video/mp4" }),
      size: params.size,
    },
  });
  expect(started.success).toBe(true);
  if (!started.success) {
    return { fileUrl: "", fileId: "", size: 0 };
  }
  const parts: Array<{ partNumber: number; etag: string }> = [];
  for (let partNumber = 1; partNumber <= started.data.partCount; partNumber++) {
    const offset = (partNumber - 1) * started.data.partSize;
    const length = Math.min(started.data.partSize, params.size - offset);
    const stored = await sendTestRequest({
      endpoint: definitions.PUT,
      user: params.user,
      toolExecutionContext: undefined,
      data: {
        uploadToken: started.data.uploadToken,
        partNumber,
        chunk: new File([bytesOf(length, partNumber)], `part-${partNumber}`),
      },
    });
    expect(stored.success).toBe(true);
    if (stored.success) {
      parts.push({ partNumber, etag: stored.data.etag });
    }
  }
  const completed = await sendTestRequest({
    endpoint: definitions.PATCH,
    user: params.user,
    toolExecutionContext: undefined,
    data: { uploadToken: started.data.uploadToken, parts },
  });
  expect(completed.success).toBe(true);
  return completed.success
    ? completed.data
    : { fileUrl: "", fileId: "", size: 0 };
}

describe("large chat uploads", () => {
  let owner: JwtPrivatePayloadType;
  let other: JwtPrivatePayloadType;
  const cleanups: Array<() => Promise<void>> = [];

  beforeAll(async () => {
    const tag = crypto.randomUUID().slice(0, 8);
    const ownerResult = await createTestUser(`large-upload-${tag}@example.com`);
    const otherResult = await createTestUser(`large-upload-o-${tag}@example.com`);
    if (!ownerResult.success || !otherResult.success) {
      return;
    }
    owner = ownerResult.data.user;
    other = otherResult.data.user;
    cleanups.push(
      () => deleteTestUser(owner.id),
      () => deleteTestUser(other.id),
    );
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups.toReversed()) {
      await cleanup().catch(() => undefined);
    }
  }, TIMEOUT);

  it(
    "stores a two-part video for its owner and the stream intake accepts it",
    async () => {
      const threadId = crypto.randomUUID();
      const size = CHAT_LARGE_UPLOAD_PART_BYTES + 1000;
      const uploaded = await uploadWhole({
        user: owner,
        threadId,
        rootFolderId: DefaultFolderId.PRIVATE,
        size,
      });
      cleanups.push(() =>
        getStorageAdapter().deleteFile(uploaded.fileId, threadId),
      );
      expect(uploaded.size).toBe(size);
      const ref = parseStorageFileRef(uploaded.fileUrl);
      expect(ref?.threadId).toBe(threadId);
      const metadata = await getStorageAdapter().getFileMetadata(
        uploaded.fileId,
        threadId,
      );
      expect(metadata?.uploadedBy).toBe(owner.id);
      expect(metadata?.leadId).toBeUndefined();
      expect(metadata?.size).toBe(size);

      const accepted = await resolveStoredAttachments({
        storedAttachments: [{ url: uploaded.fileUrl }],
        threadId,
        user: owner,
        logger,
        t: streamT,
      });
      expect(accepted.success).toBe(true);
      if (accepted.success) {
        expect(accepted.data[0]).toMatchObject({
          id: uploaded.fileId,
          filename: "clip.mp4",
          mimeType: "video/mp4",
          size,
        });
      }

      // Every file was stored before the send. The sender's bubble still
      // waits for the stored files to end its "uploading" note.
      await db.insert(chatThreads).values({
        id: threadId,
        userId: owner.id,
        rootFolderId: DefaultFolderId.PRIVATE,
        title: "Stored before the send",
      });
      const userMessageId = crypto.randomUUID();
      const sent = await createUserMessageWithAttachments({
        userMessageId,
        operation: "send",
        hasToolConfirmations: false,
        isIncognito: false,
        threadId,
        rootFolderId: DefaultFolderId.PRIVATE,
        effectiveRole: ChatMessageRole.USER,
        effectiveContent: "What is in the clip?",
        effectiveParentMessageId: null,
        userId: owner.id,
        user: owner,
        storedAttachments: [{ url: uploaded.fileUrl }],
        logger,
        t: streamT,
      });
      expect(sent.success && (await sent.data.fileUploadPromise)).toMatchObject({
        success: true,
        userMessageId,
        attachments: [{ id: uploaded.fileId, filename: "clip.mp4" }],
      });

      const foreign = await resolveStoredAttachments({
        storedAttachments: [{ url: uploaded.fileUrl }],
        threadId,
        user: other,
        logger,
        t: streamT,
      });
      expect(foreign.success).toBe(false);

      const otherThread = await resolveStoredAttachments({
        storedAttachments: [{ url: uploaded.fileUrl }],
        threadId: crypto.randomUUID(),
        user: owner,
        logger,
        t: streamT,
      });
      expect(otherThread.success).toBe(false);
    },
    TIMEOUT,
  );

  it(
    "a large recording keeps how the sender wants it heard",
    async () => {
      const threadId = crypto.randomUUID();
      const upload = {
        user: owner,
        threadId,
        rootFolderId: DefaultFolderId.PRIVATE,
        size: 1000,
      };
      const recording = await uploadWhole({
        ...upload,
        file: { filename: "lecture.mp3", mimeType: "audio/mpeg" },
      });
      const video = await uploadWhole(upload);
      for (const { fileId } of [recording, video]) {
        cleanups.push(() => getStorageAdapter().deleteFile(fileId, threadId));
      }
      const accepted = await resolveStoredAttachments({
        storedAttachments: [
          { url: recording.fileUrl, audioMode: AudioAttachmentMode.WORDS },
          { url: recording.fileUrl },
          { url: video.fileUrl, audioMode: AudioAttachmentMode.WORDS },
        ],
        threadId,
        user: owner,
        logger,
        t: streamT,
      });
      expect(
        accepted.success && accepted.data.map((file) => file.audioMode),
      ).toEqual([AudioAttachmentMode.WORDS, undefined, undefined]);
    },
    TIMEOUT,
  );

  it(
    "stores incognito uploads under the lead",
    async () => {
      const threadId = crypto.randomUUID();
      const uploaded = await uploadWhole({
        user: owner,
        threadId,
        rootFolderId: DefaultFolderId.INCOGNITO,
        size: 4096,
      });
      cleanups.push(() =>
        getStorageAdapter().deleteFile(uploaded.fileId, threadId),
      );
      const metadata = await getStorageAdapter().getFileMetadata(
        uploaded.fileId,
        threadId,
      );
      expect(metadata?.leadId).toBe(owner.leadId);
      expect(metadata?.uploadedBy).toBeUndefined();
    },
    TIMEOUT,
  );

  it(
    "refuses foreign callers, wrong part sizes, missing parts and forged tokens",
    async () => {
      const threadId = crypto.randomUUID();
      const started = await sendTestRequest({
        endpoint: definitions.POST,
        user: owner,
        toolExecutionContext: undefined,
        data: {
          threadId,
          rootFolderId: DefaultFolderId.PRIVATE,
          filename: "song.mp3",
          mimeType: "audio/mpeg",
          size: CHAT_LARGE_UPLOAD_PART_BYTES + 10,
        },
      });
      expect(started.success).toBe(true);
      if (!started.success) {
        return;
      }
      const { uploadToken } = started.data;

      const foreign = await sendTestRequest({
        endpoint: definitions.PUT,
        user: other,
        toolExecutionContext: undefined,
        data: {
          uploadToken,
          partNumber: 2,
          chunk: new File([bytesOf(10, 1)], "part-2"),
        },
      });
      expect(foreign.success).toBe(false);
      if (!foreign.success) {
        expect(foreign.errorType).toEqual(ErrorResponseTypes.FORBIDDEN);
      }

      const wrongSize = await sendTestRequest({
        endpoint: definitions.PUT,
        user: owner,
        toolExecutionContext: undefined,
        data: {
          uploadToken,
          partNumber: 2,
          chunk: new File([bytesOf(11, 1)], "part-2"),
        },
      });
      expect(wrongSize.success).toBe(false);

      const forged = await sendTestRequest({
        endpoint: definitions.PUT,
        user: owner,
        toolExecutionContext: undefined,
        data: {
          uploadToken: `${uploadToken.slice(0, -4)}0000`,
          partNumber: 2,
          chunk: new File([bytesOf(10, 1)], "part-2"),
        },
      });
      expect(forged.success).toBe(false);

      const lastPart = await sendTestRequest({
        endpoint: definitions.PUT,
        user: owner,
        toolExecutionContext: undefined,
        data: {
          uploadToken,
          partNumber: 2,
          chunk: new File([bytesOf(10, 1)], "part-2"),
        },
      });
      expect(lastPart.success).toBe(true);
      if (!lastPart.success) {
        return;
      }
      const incomplete = await sendTestRequest({
        endpoint: definitions.PATCH,
        user: owner,
        toolExecutionContext: undefined,
        data: {
          uploadToken,
          parts: [{ partNumber: 2, etag: lastPart.data.etag }],
        },
      });
      expect(incomplete.success).toBe(false);
      const decoded = decodeUploadSessionToken(uploadToken);
      expect(decoded.ok).toBe(true);
      if (decoded.ok) {
        await getStorageAdapter().abortMultipartUpload(
          uploadSessionTarget(decoded.session),
        );
      }

      // A part sent after the multipart upload was aborted/expired in storage
      // returns VALIDATION_ERROR (sessionExpired), not 500 INTERNAL_ERROR.
      const afterAbort = await sendTestRequest({
        endpoint: definitions.PUT,
        user: owner,
        toolExecutionContext: undefined,
        data: {
          uploadToken,
          partNumber: 2,
          chunk: new File([bytesOf(10, 1)], "part-2"),
        },
      });
      expect(afterAbort.success).toBe(false);
      if (!afterAbort.success) {
        expect(afterAbort.errorType).toEqual(
          ErrorResponseTypes.VALIDATION_ERROR,
        );
      }
    },
    TIMEOUT,
  );

  it(
    "accepts a PDF within MAX_UPLOAD_BYTES and refuses oversized PDFs and disallowed types",
    async () => {
      const threadId = crypto.randomUUID();
      const pdfSize = 1024;
      const started = await sendTestRequest({
        endpoint: definitions.POST,
        user: owner,
        toolExecutionContext: undefined,
        data: {
          threadId,
          rootFolderId: DefaultFolderId.PRIVATE,
          filename: "wiring.pdf",
          mimeType: "application/pdf",
          size: pdfSize,
        },
      });
      expect(started.success).toBe(true);
      if (started.success) {
        const part = await sendTestRequest({
          endpoint: definitions.PUT,
          user: owner,
          toolExecutionContext: undefined,
          data: {
            uploadToken: started.data.uploadToken,
            partNumber: 1,
            chunk: new File([bytesOf(pdfSize, 7)], "part-1"),
          },
        });
        expect(part.success).toBe(true);
        if (part.success) {
          const completed = await sendTestRequest({
            endpoint: definitions.PATCH,
            user: owner,
            toolExecutionContext: undefined,
            data: {
              uploadToken: started.data.uploadToken,
              parts: [{ partNumber: 1, etag: part.data.etag }],
            },
          });
          expect(completed.success).toBe(true);
          if (completed.success) {
            cleanups.push(() =>
              getStorageAdapter().deleteFile(completed.data.fileId, threadId),
            );
            const accepted = await resolveStoredAttachments({
              storedAttachments: [{ url: completed.data.fileUrl }],
              threadId,
              user: owner,
              logger,
              t: streamT,
            });
            expect(accepted.success).toBe(true);
            if (accepted.success) {
              expect(accepted.data[0]).toMatchObject({
                filename: "wiring.pdf",
                mimeType: "application/pdf",
                size: pdfSize,
              });
            }
          }
        }
      }

      // Announced as a picture, but the stored bytes are none.
      const named = await uploadWhole({
        user: owner,
        threadId,
        rootFolderId: DefaultFolderId.PRIVATE,
        size: 2000,
        file: { filename: "photo.jpg", mimeType: "image/jpeg" },
      });
      cleanups.push(() =>
        getStorageAdapter().deleteFile(named.fileId, threadId),
      );
      const typed = await resolveStoredAttachments({
        storedAttachments: [{ url: named.fileUrl }],
        threadId,
        user: owner,
        logger,
        t: streamT,
      });
      expect(typed.success && typed.data[0]?.mimeType).toBe(UNKNOWN_FILE_TYPE);

      const oversizedPdf = await sendTestRequest({
        endpoint: definitions.POST,
        user: owner,
        toolExecutionContext: undefined,
        data: {
          threadId: crypto.randomUUID(),
          rootFolderId: DefaultFolderId.PRIVATE,
          filename: "notes.pdf",
          mimeType: "application/pdf",
          size: 40 * 1024 * 1024,
        },
      });
      expect(oversizedPdf.success).toBe(false);

      const disallowed = await sendTestRequest({
        endpoint: definitions.POST,
        user: owner,
        toolExecutionContext: undefined,
        data: {
          threadId: crypto.randomUUID(),
          rootFolderId: DefaultFolderId.PRIVATE,
          filename: "payload.exe",
          mimeType: "application/x-msdownload",
          size: 1024,
        },
      });
      expect(disallowed.success).toBe(false);
    },
    TIMEOUT,
  );
});
