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

interface UploadSizeInput {
  attachments?: ReadonlyArray<{ size: number }> | null;
  audioInput?: { file?: { size: number } | null } | null;
  messageHistory?: readonly ChatMessage[] | null;
  content?: string | null;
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
  const files = [
    ...(data.attachments ?? []),
    data.audioInput?.file,
  ];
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
  const uploadBytes = files.reduce((total, file) => total + (file?.size ?? 0), 0);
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

function jsonBytes(value: ChatMessage | string): number {
  const serialized = JSON.stringify(value);
  if (!/[^\u0020-\u007e]/.test(serialized)) {
    return serialized.length;
  }
  return new TextEncoder().encode(serialized).length;
}
