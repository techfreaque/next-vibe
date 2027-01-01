/**
 * Client-side body size guard for the stream POST.
 *
 * Bodies above MAX_REQUEST_BODY_BYTES are truncated by the Next.js proxy, so
 * the server parses nothing and reports every field as missing (prod
 * 2026-11-18: 47 MB and 138 MB attachments surfaced as "rootFolderId: Invalid
 * option"). Checked before the request goes out.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { scopedTranslation as sharedScopedTranslation } from "next-vibe/core/i18n/shared";
import {
  bytesToMegabytes,
  getOversizedUploadBytes,
  MAX_UPLOAD_BYTES,
  MAX_UPLOAD_MEGABYTES,
} from "next-vibe/core/route/body-limit";

import type { ChatMessage } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import {
  selectLiveHistory,
  walkBranch,
} from "../../../chat/threads/[threadId]/messages/live-history";
import {
  CHAT_LARGE_UPLOAD_MAX_BYTES,
  CHAT_LARGE_UPLOAD_MAX_FILES,
  usesLargeUpload,
} from "../../../chat/uploads/constants";

interface UploadSizeInput {
  attachments?: ReadonlyArray<{ size: number }> | null;
  storedAttachments?: ReadonlyArray<{ url: string }> | null;
  audioInput?: { file?: { size: number } | null } | null;
  messageHistory?: readonly ChatMessage[] | null;
  content?: string | null;
}

function isIncludedInIncognitoHistory(msg: ChatMessage): boolean {
  return (
    msg.role !== ChatMessageRole.ERROR &&
    msg.metadata?.isLocalOnly !== true &&
    msg.metadata?.isOptimistic !== true
  );
}

/**
 * Walk the active incognito branch (oldest first), drop client-only error or
 * optimistic bubbles, and trim to the last successful compacting message so
 * the client wire payload matches the server's own context window.
 *
 * Pending tool confirmations hang as TOOL children of the assistant message
 * passed as `parentMessageId`: include any waiting-for-confirmation TOOL
 * descendants under `parentMessageId` so `ToolConfirmationHandler` finds them
 * in `messageHistory` (prod 2026-12-14 00:22, `856XuK8XNDOucsoK`).
 */
export function selectIncognitoBranchHistory(
  threadMessages: readonly ChatMessage[],
  parentMessageId: string | null,
): ChatMessage[] {
  if (!parentMessageId || threadMessages.length === 0) {
    return [];
  }
  const selected = selectLiveHistory(
    walkBranch(threadMessages, parentMessageId).filter(
      isIncludedInIncognitoHistory,
    ),
  );

  const messageMap = new Map(threadMessages.map((msg) => [msg.id, msg]));
  const selectedIds = new Set(selected.map((msg) => msg.id));
  const pendingTools: ChatMessage[] = [];
  for (const msg of threadMessages) {
    if (
      selectedIds.has(msg.id) ||
      msg.role !== ChatMessageRole.TOOL ||
      msg.metadata?.toolCall?.waitingForConfirmation !== true ||
      !isIncludedInIncognitoHistory(msg)
    ) {
      continue;
    }
    // Walk up through TOOL ancestors to confirm this pending call belongs to
    // the active `parentMessageId` turn (never pull in another branch).
    const chain: ChatMessage[] = [];
    const seen = new Set<string>();
    let cursor: ChatMessage | undefined = msg;
    let attachesToParent = false;
    while (cursor && !seen.has(cursor.id)) {
      seen.add(cursor.id);
      chain.push(cursor);
      if (cursor.parentId === parentMessageId) {
        attachesToParent = true;
        break;
      }
      const next: ChatMessage | undefined = cursor.parentId
        ? messageMap.get(cursor.parentId)
        : undefined;
      if (!next || next.role !== ChatMessageRole.TOOL) {
        break;
      }
      cursor = next;
    }
    if (!attachesToParent) {
      continue;
    }
    chain.reverse();
    for (const node of chain) {
      if (!selectedIds.has(node.id) && isIncludedInIncognitoHistory(node)) {
        selectedIds.add(node.id);
        pendingTools.push(node);
      }
    }
  }

  // Calls of the batch that ran without a confirmation hang below the pending
  // one. The reply, and a summary before it, go below the last of them.
  const batch = [...pendingTools];
  for (let index = 0; index < batch.length; index++) {
    for (const msg of threadMessages) {
      if (
        msg.parentId === batch[index]?.id &&
        msg.role === ChatMessageRole.TOOL &&
        !selectedIds.has(msg.id) &&
        isIncludedInIncognitoHistory(msg)
      ) {
        selectedIds.add(msg.id);
        batch.push(msg);
      }
    }
  }

  return batch.length > 0 ? [...selected, ...batch] : selected;
}

/**
 * Fit an incognito wire `messageHistory` inside `maxBytes` without mutating
 * cached/IndexedDB messages.
 *
 * Incognito turns store base64 `attachment.data` locally so thumbnails keep
 * rendering, but a single ~24 MB upload becomes ~32 MB of base64 in history
 * and permanently blocks every later text message (`UQNC6zvA6T06_p_R`,
 * `LIFC96tdo7ABI82u`, `IHp7UoI4FR--o9d5`). Strip `attachment.data` from the
 * wire copy only — first where a cached text variant already exists, then
 * oldest-first — leaving metadata and local IndexedDB intact.
 */
export function fitIncognitoMessageHistoryToBodyLimit(
  data: UploadSizeInput,
  maxBytes: number = MAX_UPLOAD_BYTES,
): {
  messageHistory: ChatMessage[];
  trimmedInlineAttachments: number;
  trimmedBytes: number;
} {
  const history = data.messageHistory ?? [];
  if (history.length === 0) {
    return {
      messageHistory: [],
      trimmedInlineAttachments: 0,
      trimmedBytes: 0,
    };
  }
  const files = requestFiles(data);
  if (getOversizedUploadBytes(files) !== null) {
    return {
      messageHistory: [...history],
      trimmedInlineAttachments: 0,
      trimmedBytes: 0,
    };
  }

  const uploadBytes = files.reduce(
    (total, file) => total + (file?.size ?? 0),
    0,
  );
  const contentBytes = data.content ? jsonBytes(data.content) : 0;
  const messageSizes = history.map((message) => jsonBytes(message));
  let historyBytes = history.length + 1;
  for (const size of messageSizes) {
    historyBytes += size;
  }

  if (uploadBytes + contentBytes + historyBytes <= maxBytes) {
    return {
      messageHistory: [...history],
      trimmedInlineAttachments: 0,
      trimmedBytes: 0,
    };
  }

  const nextHistory: ChatMessage[] = [...history];
  let trimmedInlineAttachments = 0;
  let trimmedBytes = 0;

  const stripMessageInlineAttachments = (
    index: number,
    onlyWithCachedTextVariant: boolean,
  ): void => {
    const message = nextHistory[index];
    const attachments = message?.metadata?.attachments;
    if (!message || !attachments || attachments.length === 0) {
      return;
    }
    if (onlyWithCachedTextVariant) {
      const hasCachedText = message.metadata?.variants?.some(
        (variant) => variant.modality === "text" && Boolean(variant.content),
      );
      if (!hasCachedText) {
        return;
      }
    }
    let strippedCount = 0;
    const nextAttachments = attachments.map((attachment) => {
      if (!attachment.data) {
        return attachment;
      }
      strippedCount++;
      return {
        id: attachment.id,
        url: attachment.url,
        filename: attachment.filename,
        mimeType: attachment.mimeType,
        size: attachment.size,
      };
    });
    if (strippedCount === 0) {
      return;
    }
    const updatedMessage: ChatMessage = {
      ...message,
      metadata: {
        ...message.metadata,
        attachments: nextAttachments,
      },
    };
    const nextBytes = jsonBytes(updatedMessage);
    const savedBytes = Math.max(
      0,
      (messageSizes[index] ?? nextBytes) - nextBytes,
    );
    nextHistory[index] = updatedMessage;
    messageSizes[index] = nextBytes;
    historyBytes -= savedBytes;
    trimmedBytes += savedBytes;
    trimmedInlineAttachments += strippedCount;
  };

  for (let i = 0; i < nextHistory.length; i++) {
    if (uploadBytes + contentBytes + historyBytes <= maxBytes) {
      break;
    }
    stripMessageInlineAttachments(i, true);
  }
  for (let i = 0; i < nextHistory.length; i++) {
    if (uploadBytes + contentBytes + historyBytes <= maxBytes) {
      break;
    }
    stripMessageInlineAttachments(i, false);
  }

  return {
    messageHistory: nextHistory,
    trimmedInlineAttachments,
    trimmedBytes,
  };
}

export function getUploadTooLargeMessage(
  uploadBytes: number,
  locale: CountryLanguage,
): string {
  const { t } = sharedScopedTranslation.scopedT(locale);
  const formatMegabytes = new Intl.NumberFormat(toIntlLocale(locale), {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  // Round the refused total up so a file just above the cap cannot appear
  // to have the same size as the cap.
  const bytesPerMegabyte = 1024 * 1024;
  const roundedUploadMegabytes =
    Math.ceil((uploadBytes * 10) / bytesPerMegabyte) / 10;
  return t("errors.uploadTooLargeDetail", {
    size: formatMegabytes.format(roundedUploadMegabytes),
    limit: formatMegabytes.format(MAX_UPLOAD_BYTES / bytesPerMegabyte),
  });
}

/** Why a composer selection was refused, and the limit it broke. */
export interface ChatAttachmentRefusal {
  /**
   * "media": one video/audio file over the large-upload cap.
   * "count": more large video/audio files than one message can carry.
   */
  kind: "inline" | "media" | "count";
  uploadBytes: number;
  limitBytes: number;
  fileCount?: number;
  limitFiles?: number;
}

/**
 * Check a composer selection. Large video and audio files go to storage in
 * parts before the send (chat/uploads), so each only has to fit the
 * large-upload cap and the message cap (CHAT_LARGE_UPLOAD_MAX_FILES); every
 * other file travels inside the message request and counts against
 * MAX_UPLOAD_BYTES together.
 */
export function getChatAttachmentRefusal(
  files: ReadonlyArray<{ size: number; type: string }>,
): ChatAttachmentRefusal | null {
  const largeUploads = files.filter((file) => usesLargeUpload(file));
  if (largeUploads.length > CHAT_LARGE_UPLOAD_MAX_FILES) {
    return {
      kind: "count",
      uploadBytes: largeUploads.reduce((total, file) => total + file.size, 0),
      limitBytes: CHAT_LARGE_UPLOAD_MAX_BYTES,
      fileCount: largeUploads.length,
      limitFiles: CHAT_LARGE_UPLOAD_MAX_FILES,
    };
  }
  const tooLargeMedia = largeUploads.find(
    (file) => file.size > CHAT_LARGE_UPLOAD_MAX_BYTES,
  );
  if (tooLargeMedia) {
    return {
      kind: "media",
      uploadBytes: tooLargeMedia.size,
      limitBytes: CHAT_LARGE_UPLOAD_MAX_BYTES,
    };
  }
  const inlineBytes = getOversizedUploadBytes(
    files.filter((file) => !usesLargeUpload(file)),
  );
  return inlineBytes === null
    ? null
    : {
        kind: "inline",
        uploadBytes: inlineBytes,
        limitBytes: MAX_UPLOAD_BYTES,
      };
}

/** The message shown under the composer for a refused selection. */
export function getChatAttachmentRefusalMessage(
  refusal: ChatAttachmentRefusal,
  locale: CountryLanguage,
): string {
  if (refusal.kind === "inline") {
    return getUploadTooLargeMessage(refusal.uploadBytes, locale);
  }
  const { t } = sharedScopedTranslation.scopedT(locale);
  if (refusal.kind === "count") {
    return t("errors.mediaUploadCountLimitDetail", {
      count: refusal.fileCount ?? CHAT_LARGE_UPLOAD_MAX_FILES + 1,
      limit: refusal.limitFiles ?? CHAT_LARGE_UPLOAD_MAX_FILES,
    });
  }
  const bytesPerMegabyte = 1024 * 1024;
  const formatMegabytes = new Intl.NumberFormat(toIntlLocale(locale), {
    maximumFractionDigits: 1,
  });
  return t("errors.mediaUploadTooLargeDetail", {
    size: formatMegabytes.format(
      Math.ceil((refusal.uploadBytes * 10) / bytesPerMegabyte) / 10,
    ),
    limit: formatMegabytes.format(refusal.limitBytes / bytesPerMegabyte),
  });
}

/** Report oversized new files or serialized incognito history before sending. */
export function getStreamBodyLimitFailure(
  data: UploadSizeInput,
  locale: CountryLanguage,
): {
  message: string;
  uploadBytes: number;
  historyBytes: number;
  contentBytes: number;
  historySizeDetail?: {
    largestMessageBytes: number;
    largestMessageRole: ChatMessage["role"] | undefined;
    inlineAttachmentBytes: number;
    inlineAttachmentCount: number;
  };
} | null {
  if (
    data.storedAttachments &&
    data.storedAttachments.length > CHAT_LARGE_UPLOAD_MAX_FILES
  ) {
    const { t } = sharedScopedTranslation.scopedT(locale);
    return {
      message: t("errors.mediaUploadCountLimitDetail", {
        count: data.storedAttachments.length,
        limit: CHAT_LARGE_UPLOAD_MAX_FILES,
      }),
      uploadBytes: 0,
      historyBytes: 0,
      contentBytes: 0,
    };
  }
  const files = requestFiles(data);
  const oversizedUpload = getOversizedUploadBytes(files);
  if (oversizedUpload !== null) {
    return {
      message: getUploadTooLargeMessage(oversizedUpload, locale),
      uploadBytes: oversizedUpload,
      historyBytes: 0,
      contentBytes: 0,
    };
  }
  // The wire's JSON includes old inline attachments as well as today's
  // separate multipart File objects. Size one entry at a time to avoid
  // materializing a second copy of the complete request in the browser.
  const uploadBytes = files.reduce(
    (total, file) => total + (file?.size ?? 0),
    0,
  );
  const contentBytes = data.content ? jsonBytes(data.content) : 0;
  const history = data.messageHistory ?? [];
  let historyBytes = history.length > 0 ? history.length + 1 : 0;
  let largestMessageBytes = 0;
  let largestMessageRole: ChatMessage["role"] | undefined;
  for (const message of history) {
    const bytes = jsonBytes(message);
    historyBytes += bytes;
    if (bytes > largestMessageBytes) {
      largestMessageBytes = bytes;
      largestMessageRole = message.role;
    }
  }
  const totalBytes = uploadBytes + contentBytes + historyBytes;
  if (totalBytes > MAX_UPLOAD_BYTES) {
    const { t } = sharedScopedTranslation.scopedT(locale);
    let inlineAttachmentBytes = 0;
    let inlineAttachmentCount = 0;
    for (const message of history) {
      for (const attachment of message.metadata?.attachments ?? []) {
        if (attachment.data) {
          inlineAttachmentBytes += attachment.data.length;
          inlineAttachmentCount++;
        }
      }
    }
    return {
      message: t("errors.streamBodyTooLargeDetail", {
        size: bytesToMegabytes(totalBytes),
        limit: MAX_UPLOAD_MEGABYTES,
      }),
      uploadBytes,
      historyBytes,
      contentBytes,
      historySizeDetail: {
        largestMessageBytes,
        largestMessageRole,
        inlineAttachmentBytes,
        inlineAttachmentCount,
      },
    };
  }
  return null;
}

function requestFiles(
  data: UploadSizeInput,
): ({ size: number } | null | undefined)[] {
  return [...(data.attachments ?? []), data.audioInput?.file];
}

/** Everything this message puts on the line: files, text and saved history. */
export function streamBodyBytes(data: UploadSizeInput): number {
  return [
    ...requestFiles(data).map((file) => file?.size ?? 0),
    ...(data.messageHistory ?? []).map(jsonBytes),
    data.content ? jsonBytes(data.content) : 0,
  ].reduce((total, bytes) => total + bytes, 0);
}

function jsonBytes(value: ChatMessage | string): number {
  const serialized = JSON.stringify(value);
  if (!/[^\u0020-\u007e]/.test(serialized)) {
    return serialized.length;
  }
  return new TextEncoder().encode(serialized).length;
}
