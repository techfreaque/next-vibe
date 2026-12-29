import { describe, expect, spyOn, test } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import {
  hasReportedHttpRefusal,
  httpFailureSource,
  setHttpSecurityContext,
} from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { NextRequest } from "next-vibe/ui/lib/request";

import { ChatMessageRole } from "../../../chat/enum";
import { pendingUploadSettled } from "../../../chat/storage/pending-uploads";
import { buildStorageFilePath } from "../../../chat/storage/storage-url";
import { messageMetadataSchema } from "../../../chat/message-schema";
import { AudioAttachmentMode } from "../../stream/audio-attachment-mode";
import { scopedTranslation } from "../../stream/i18n";
import {
  type AttachmentUploadResult,
  chainAttachmentPersist,
  type StoredAttachment,
  toStoredAttachments,
} from "./attachment-upload";
import { createUserMessageWithAttachments } from "./messages";

test.each([DefaultFolderId.PRIVATE, DefaultFolderId.INCOGNITO])(
  "rejects an unsupported attachment before reading bytes in %s",
  async (rootFolderId) => {
    const logger = createEndpointLogger(false, defaultLocale);
    const httpRequest = new NextRequest(
      "https://example.test/api/en-US/vibe/agent/ai-stream/stream",
      { method: "POST" },
    );
    setHttpSecurityContext(logger, httpRequest.headers, undefined, httpRequest);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const valid = new File(["int total = 1;"], "fixture.c", {
      type: "text/x-c",
    });
    const invalid = new File(["<p>saved sample</p>"], "fixture.html", {
      type: "text/html",
    });
    const validRead = spyOn(valid, "arrayBuffer");
    const invalidRead = spyOn(invalid, "arrayBuffer");
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const result = await createUserMessageWithAttachments({
      userMessageId: "message-fixture",
      operation: "send",
      hasToolConfirmations: false,
      isIncognito: rootFolderId === DefaultFolderId.INCOGNITO,
      threadId: "thread-fixture",
      rootFolderId,
      effectiveRole: ChatMessageRole.USER,
      effectiveContent: "",
      effectiveParentMessageId: null,
      userId: undefined,
      user: {
        isPublic: true,
        leadId: "lead-fixture",
        roles: [UserPermissionRole.PUBLIC],
      },
      attachments: [valid, invalid],
      logger,
      t,
    });
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
      message: t("route.errors.fileTypeNotAllowed", { fileType: invalid.type }),
    });
    if (!result.success) {
      expect(hasReportedHttpRefusal(result)).toBe(true);
      expect(httpFailureSource(result)).toMatchObject({
        stage: "handler-result",
        denialCode: "unsupported-attachment-mime-type",
        evidence: { mimeType: invalid.type, fileExtension: "html" },
      });
    }
    expect(validRead).not.toHaveBeenCalled();
    expect(invalidRead).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledWith(
      "[File Processing] File type not allowed",
      {
        mimeType: invalid.type,
        fileCount: 2,
        isIncognito: rootFolderId === DefaultFolderId.INCOGNITO,
        refusalDetail: {
          stage: "message-intake",
          operation: "send",
          attachmentIndex: 1,
          sizeBytes: invalid.size,
          declaredTypePresent: true,
          fileExtension: "html",
        },
      },
    );
  },
);

test("infers allowlisted MIME type from extension on server intake and reports extension for unknown typeless files", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);

  const accepted = await createUserMessageWithAttachments({
    userMessageId: "message-typeless-ok",
    operation: "send",
    hasToolConfirmations: false,
    isIncognito: true,
    threadId: "thread-fixture",
    rootFolderId: DefaultFolderId.INCOGNITO,
    effectiveRole: ChatMessageRole.USER,
    effectiveContent: "",
    effectiveParentMessageId: null,
    userId: undefined,
    user: {
      isPublic: true,
      leadId: "lead-fixture",
      roles: [UserPermissionRole.PUBLIC],
    },
    attachments: [
      new File(["# notes"], "notes.md", { type: "" }),
      new File(["a,b"], "table.csv", { type: "application/octet-stream" }),
      new File(["color=auto"], "settings.rc"),
    ],
    logger,
    t,
  });
  expect(accepted.success).toBe(true);
  if (accepted.success) {
    expect(
      accepted.data.attachmentMetadata?.map((a) => a.mimeType.split(";")[0]),
    ).toEqual(["text/markdown", "text/csv", "text/plain"]);
  }

  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const rejected = await createUserMessageWithAttachments({
    userMessageId: "message-typeless-bad",
    operation: "send",
    hasToolConfirmations: false,
    isIncognito: true,
    threadId: "thread-fixture",
    rootFolderId: DefaultFolderId.INCOGNITO,
    effectiveRole: ChatMessageRole.USER,
    effectiveContent: "",
    effectiveParentMessageId: null,
    userId: undefined,
    user: {
      isPublic: true,
      leadId: "lead-fixture",
      roles: [UserPermissionRole.PUBLIC],
    },
    attachments: [new File(["raw"], "blob.bin", { type: "" })],
    logger,
    t,
  });
  expect(rejected).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
    message: t("route.errors.fileTypeNotAllowed", { fileType: ".bin" }),
  });
  expect(error).toHaveBeenCalledWith(
    "[File Processing] File type not allowed",
    {
      mimeType: "",
      fileCount: 1,
      isIncognito: true,
      refusalDetail: {
        stage: "message-intake",
        operation: "send",
        attachmentIndex: 0,
        sizeBytes: 3,
        declaredTypePresent: false,
        fileExtension: "bin",
      },
    },
  );
});

test("the turn names each file by its stored path before the upload ends", async () => {
  const { MessagesRepository } =
    await import("../../../chat/threads/[threadId]/messages/repository");
  const { FileAttachmentHandler } = await import("../attachments/attachments");
  const storage = (await import("../../../chat/storage")).getStorageAdapter();
  const insert = spyOn(
    MessagesRepository,
    "createUserMessage",
  ).mockResolvedValue({
    resolvedParentId: null,
    landed: true,
    embedPromise: Promise.resolve(),
  });
  const persist = spyOn(
    FileAttachmentHandler,
    "updateMessageWithAttachments",
  ).mockResolvedValue(1);
  let finishUpload = (): void => undefined;
  const held = new Promise<void>((resolve) => {
    finishUpload = resolve;
  });
  const upload = spyOn(storage, "uploadFile").mockImplementation(
    async (_file, metadata) => {
      await held;
      return {
        url: buildStorageFilePath(metadata.threadId, `${metadata.fileId}.png`),
        fileId: metadata.fileId ?? "new-id",
        metadata: {
          id: metadata.fileId ?? "new-id",
          filename: metadata.filename,
          originalFilename: metadata.filename,
          mimeType: metadata.mimeType,
          size: 1,
          uploadedAt: new Date(),
          threadId: metadata.threadId,
        },
      };
    },
  );
  try {
    const result = await createUserMessageWithAttachments({
      userMessageId: "message-fixture",
      operation: "send",
      hasToolConfirmations: false,
      isIncognito: false,
      threadId: "thread-fixture",
      rootFolderId: DefaultFolderId.PRIVATE,
      effectiveRole: ChatMessageRole.USER,
      effectiveContent: "",
      effectiveParentMessageId: null,
      userId: undefined,
      user: {
        isPublic: true,
        leadId: "lead-fixture",
        roles: [UserPermissionRole.PUBLIC],
      },
      attachments: [
        new File(["a"], "a.png", { type: "image/png" }),
        new File(["b"], "b.png", { type: "image/png" }),
      ],
      logger: createEndpointLogger(false, defaultLocale),
      t: scopedTranslation.scopedT(defaultLocale).t,
    });
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    const ids = result.data.attachmentMetadata?.map(({ id }) => id) ?? [];
    expect(new Set(ids).size).toBe(2);
    expect(ids).not.toContain("");
    // Prod 2026-12-26: the model read "this image has no link" for a picture
    // sent with that very message, and made a link up.
    const urls = result.data.attachmentMetadata?.map(({ url }) => url) ?? [];
    expect(urls).toEqual(
      ids.map((id) => buildStorageFilePath("thread-fixture", `${id}.png`)),
    );
    // The row itself keeps the placeholder until the file is stored.
    expect(
      insert.mock.calls[0]?.[0].attachments?.map(({ url }) => url),
    ).toEqual(["", ""]);
    let readable = false;
    const read = pendingUploadSettled(`${ids[0]}.png`).then(() => {
      readable = true;
      return undefined;
    });
    await Bun.sleep(5);
    expect(readable).toBe(false);
    finishUpload();
    await read;
    const stored = await result.data.fileUploadPromise;
    expect(stored?.attachments?.map(({ id }) => id)).toEqual(ids);
    expect(stored?.attachments?.map(({ url }) => url)).toEqual(urls);
  } finally {
    insert.mockRestore();
    persist.mockRestore();
    upload.mockRestore();
  }
});

test("preserves each audio choice in inline history and the stored row", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const bytes = await Bun.file(
    "src/generated/ai-fixtures/media/test-voice.wav",
  ).arrayBuffer();
  const attachments = [
    new File([bytes], "first.wav", { type: "audio/wav" }),
    new File(["Notes"], "notes.txt", { type: "text/plain" }),
    new File([bytes], "second.wav", { type: "audio/wav" }),
  ];
  const result = await createUserMessageWithAttachments({
    userMessageId: "message-fixture",
    operation: "send",
    hasToolConfirmations: false,
    isIncognito: true,
    threadId: "thread-fixture",
    rootFolderId: DefaultFolderId.INCOGNITO,
    effectiveRole: ChatMessageRole.USER,
    effectiveContent: "",
    effectiveParentMessageId: null,
    userId: undefined,
    user: {
      isPublic: true,
      leadId: "lead-fixture",
      roles: [UserPermissionRole.PUBLIC],
    },
    attachments,
    attachmentAudioModes: [
      AudioAttachmentMode.WORDS,
      AudioAttachmentMode.WORDS,
      AudioAttachmentMode.EVERYTHING,
    ],
    logger,
    t: scopedTranslation.scopedT(defaultLocale).t,
  });
  const expectedModes = [
    AudioAttachmentMode.WORDS,
    undefined,
    AudioAttachmentMode.EVERYTHING,
  ];
  const inline = result.success ? (result.data.attachmentMetadata ?? []) : [];
  const parsed = messageMetadataSchema.parse({ attachments: inline });
  expect(parsed.attachments?.map((attachment) => attachment.audioMode)).toEqual(
    expectedModes,
  );

  const uploaded = toStoredAttachments(inline).map((attachment, index) => ({
    ...attachment,
    id: String(index),
    audioMode: undefined,
  }));
  const outcome = await chainAttachmentPersist({
    uploadPromise: Promise.resolve({ success: true, data: uploaded }),
    rowWritten: Promise.resolve(),
    persist: (stored) => {
      expect(stored.map((attachment) => attachment.audioMode)).toEqual(
        expectedModes,
      );
      expect(stored.every((attachment) => !("data" in attachment))).toBe(true);
      return Promise.resolve(1);
    },
    userMessageId: "message-fixture",
    threadId: "thread-fixture",
    files: inline,
    logger,
  });
  expect(outcome.success).toBe(true);
});

const stored: StoredAttachment[] = [
  {
    id: "file-1",
    url: "/api/storage/thread-1/file-1.png",
    filename: "shot.png",
    mimeType: "image/png",
    size: 6,
  },
];

const files = [{ mimeType: "image/png", size: 6 }];

describe("toStoredAttachments", () => {
  test("drops the inline base64 and every key outside the contract", () => {
    const result = toStoredAttachments([
      {
        id: "",
        url: "",
        filename: "shot.png",
        mimeType: "image/png",
        size: 6,
        data: "aGVsbG8h",
      },
    ]);
    expect(result).toEqual([
      { id: "", url: "", filename: "shot.png", mimeType: "image/png", size: 6 },
    ]);
    expect(JSON.stringify(result)).not.toContain("aGVsbG8h");
  });
});

describe("chainAttachmentPersist", () => {
  test("waits for the row insert even when the upload finished first", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const row = Promise.withResolvers<void>();
    const order: string[] = [];
    const outcome = chainAttachmentPersist({
      uploadPromise: Promise.resolve({ success: true, data: stored }),
      rowWritten: row.promise.then(() => {
        order.push("insert");
        return undefined;
      }),
      persist: async (attachments) => {
        order.push("persist");
        expect(attachments).toEqual(stored);
        return 1;
      },
      userMessageId: "msg-1",
      threadId: "thread-1",
      files,
      logger,
    });

    await Bun.sleep(5);
    expect(order).toEqual([]);
    row.resolve();
    expect(await outcome).toEqual({
      success: true,
      userMessageId: "msg-1",
      attachments: stored,
    });
    expect(order).toEqual(["insert", "persist"]);
  });

  test("a row update that matched nothing is an error, not a success", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const errorSpy = spyOn(logger, "error").mockImplementation(() => undefined);
    const outcome = await chainAttachmentPersist({
      uploadPromise: Promise.resolve({ success: true, data: stored }),
      rowWritten: Promise.resolve(),
      persist: async () => 0,
      userMessageId: "msg-2",
      threadId: "thread-2",
      files,
      logger,
    });
    expect(outcome).toEqual({ success: false, userMessageId: "msg-2" });
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(errorSpy.mock.calls[0]?.[1]).toMatchObject({
      messageId: "msg-2",
      threadId: "thread-2",
      mimeTypes: ["image/png"],
      sizes: [6],
      storedFileIds: ["file-1"],
    });
  });

  test("an upload failure is logged with context and never persists", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const errorSpy = spyOn(logger, "error").mockImplementation(() => undefined);
    let persisted = false;
    const failed: AttachmentUploadResult = {
      success: false,
      message: "File type not allowed",
    };
    const outcome = await chainAttachmentPersist({
      uploadPromise: Promise.resolve(failed),
      rowWritten: Promise.resolve(),
      persist: async () => {
        persisted = true;
        return 1;
      },
      userMessageId: "msg-3",
      threadId: "thread-3",
      files,
      logger,
    });
    expect(outcome.success).toBe(false);
    expect(persisted).toBe(false);
    expect(errorSpy.mock.calls[0]?.[1]).toMatchObject({
      messageId: "msg-3",
      threadId: "thread-3",
      errorMessage: "File type not allowed",
    });
  });

  test("a storage throw resolves to a logged failure instead of rejecting", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const errorSpy = spyOn(logger, "error").mockImplementation(() => undefined);
    const outcome = await chainAttachmentPersist({
      uploadPromise: Promise.reject(new Error("S3 PutObject timed out")),
      rowWritten: Promise.resolve(),
      persist: async () => 1,
      userMessageId: "msg-4",
      threadId: "thread-4",
      files,
      logger,
    });
    expect(outcome).toEqual({ success: false, userMessageId: "msg-4" });
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(errorSpy.mock.calls[0]?.[1]).toMatchObject({
      messageId: "msg-4",
      threadId: "thread-4",
    });
  });
});
