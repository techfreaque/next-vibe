"use client";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  applyAttachmentRemovals,
  type RemovedAttachment,
} from "../attachment-moderation";
import {
  getCachedMessages,
  writeMessagesMetadataPatch,
} from "./update-messages";

export function updateCachedAttachmentRemovals(
  threadId: string,
  messageId: string,
  removed: RemovedAttachment[],
  logger: EndpointLogger,
): void {
  const rootFolderId = DefaultFolderId.PUBLIC;
  const message = getCachedMessages(threadId, rootFolderId, logger).find(
    (item) => item.id === messageId,
  );
  if (!message) {
    return;
  }
  const metadata = applyAttachmentRemovals(message.metadata, removed);
  writeMessagesMetadataPatch(threadId, rootFolderId, logger, messageId, {
    ...metadata,
    generatedMedia: metadata.generatedMedia,
  });
}
