/**
 * The user bubble's "uploading" state: set by the MESSAGE_CREATED echo only
 * while the attachments are still being stored, ended by FILES_UPLOADED on
 * success and on failure (2026-12-09: a 15-photo message stayed on
 * "uploading" forever).
 */
import { expect, it, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";

import { ChatModelId } from "../../models";
import { ToolExecutionContextImpl } from "../core/stream";
import type { AttachmentUploadOutcome } from "../intake/attachment-upload";
import { FileUploadEventHandler } from "./attachments";
import { InitialEventsHandler } from "./initial-events-handler";

const locale = "en-US";

function writer(): {
  ctx: ToolExecutionContextImpl;
  logger: ReturnType<typeof createEndpointLogger>;
} {
  const logger = createEndpointLogger(false, locale);
  const ctx = new ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: null,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: true,
    logger,
    creditsT: creditsScopedTranslation.scopedT(locale).t,
    locale,
    wsEmit: (): ReturnType<ToolExecutionContextImpl["wsEmit"]> => ({
      delivered: false,
      relayed: false,
      dropped: true,
    }),
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  return { ctx, logger };
}

const photos = Array.from({ length: 15 }, (_, index) => ({
  id: "",
  url: "",
  filename: `photo-${index}.jpg`,
  mimeType: "image/jpeg",
  size: 1_000_000,
}));

function echo(
  ctx: ToolExecutionContextImpl,
  logger: ReturnType<typeof createEndpointLogger>,
  userMessageId: string,
  threadId: string,
): void {
  InitialEventsHandler.emitUserMessage({
    userMessageId,
    threadId,
    operation: "send",
    effectiveParentMessageId: null,
    effectiveContent: "Describe these photos.",
    model: ChatModelId.GLM_5_3_UNCENSORED,
    skill: null,
    user: {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    dbWriter: ctx.dbWriter,
    logger,
    userMessageMetadata: { attachments: photos },
  });
}

it("never marks an incognito message (no upload) as uploading", () => {
  const { ctx, logger } = writer();
  const created = spyOn(ctx.dbWriter, "emitUserMessageCreated");
  echo(ctx, logger, crypto.randomUUID(), crypto.randomUUID());
  expect(created.mock.calls[0]?.[0].metadata).toBeUndefined();
});

it("marks the echo uploading while the upload runs and ends it when the upload fails", async () => {
  const { ctx, logger } = writer();
  const created = spyOn(ctx.dbWriter, "emitUserMessageCreated");
  const uploaded = spyOn(ctx.dbWriter, "emitFilesUploaded");
  const userMessageId = crypto.randomUUID();
  const threadId = crypto.randomUUID();
  const { promise, resolve } = Promise.withResolvers<AttachmentUploadOutcome>();
  FileUploadEventHandler.attachFileUploadListener({
    fileUploadPromise: promise,
    userMessageId,
    userId: undefined,
    threadId,
    dbWriter: ctx.dbWriter,
    logger,
  });
  echo(ctx, logger, userMessageId, threadId);
  expect(created.mock.calls[0]?.[0].metadata).toEqual({
    isUploadingAttachments: true,
  });

  resolve({ success: false, userMessageId, placeholders: photos });
  await promise;
  await Promise.resolve();
  expect(uploaded).toHaveBeenCalledWith({
    threadId,
    messageId: userMessageId,
    attachments: photos,
  });
  expect(ctx.dbWriter.attachmentUploadPending).toBe(false);
});

it("does not re-mark a message whose upload settled before its echo", async () => {
  const { ctx, logger } = writer();
  const created = spyOn(ctx.dbWriter, "emitUserMessageCreated");
  const uploaded = spyOn(ctx.dbWriter, "emitFilesUploaded");
  const userMessageId = crypto.randomUUID();
  const threadId = crypto.randomUUID();
  const stored = photos.map((photo, index) => ({
    ...photo,
    id: `file-${index}`,
    url: `https://cdn.example.com/${index}.jpg`,
  }));
  const done = Promise.resolve<AttachmentUploadOutcome>({
    success: true,
    userMessageId,
    attachments: stored,
  });
  FileUploadEventHandler.attachFileUploadListener({
    fileUploadPromise: done,
    userMessageId,
    userId: undefined,
    threadId,
    dbWriter: ctx.dbWriter,
    logger,
  });
  await done;
  await Promise.resolve();
  expect(uploaded).toHaveBeenCalledTimes(1);
  echo(ctx, logger, userMessageId, threadId);
  expect(created.mock.calls[0]?.[0].metadata).toBeUndefined();
});
