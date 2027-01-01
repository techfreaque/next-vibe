/**
 * The format of a media reference a model passed (never its text): lets a
 * tool failure row show whether the model sent a markdown link, a bare file
 * name, a Cortex path or a storage URL.
 */
import type { WidgetData } from "next-vibe/core/utils/json";
import {
  isChatMediaPlaceholder,
  normalizeChatMediaLink,
} from "next-vibe/platforms/ai/chat-arguments";

import { isChatMediaName } from "../../../chat/storage/chat-media-names";
import {
  isStorageUrl,
  mediaUrlSchema,
} from "../../../chat/storage/storage-url";
import { describeToolArgShape } from "./execute-tool-args";
import { isPlainRecord } from "./plain-record";

const mediaInputFields = [
  "fileUrl",
  "inputMediaUrl",
  "inputVideoUrl",
  "inputAudioUrl",
  "videoUrl",
  "audioUrl",
] as const;

export function mediaInputReferenceFormat(
  input: WidgetData,
  rejectedField?: string,
): string | undefined {
  const field = mediaInputFields.find((name) => name === rejectedField);
  if (field) {
    return mediaReferenceFormat(input, field);
  }
  for (const name of mediaInputFields) {
    const format = mediaReferenceFormat(input, name);
    if (format !== undefined) {
      return format;
    }
  }
  return undefined;
}

export function mediaReferenceFormat(
  input: WidgetData,
  field: (typeof mediaInputFields)[number] | "url",
): string | undefined {
  if (!isPlainRecord(input) || !Object.hasOwn(input, field)) {
    return undefined;
  }
  const value = input[field];
  if (typeof value !== "string") {
    return describeToolArgShape(value);
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return "empty";
  }
  if (/^!?\[[^\]\n]*\]\(/.test(trimmed)) {
    return "markdown-link";
  }
  if (
    isChatMediaPlaceholder(trimmed) &&
    normalizeChatMediaLink(value) === value
  ) {
    return "bracketed-placeholder";
  }
  if (/^[`"'(<]/.test(trimmed)) {
    return normalizeChatMediaLink(value) === value
      ? "wrapped-text"
      : "wrapped-media-reference";
  }
  if (isStorageUrl(value)) {
    return "storage-file";
  }
  if (isStorageUrl(trimmed)) {
    return "storage-file-with-surrounding-whitespace";
  }
  if (trimmed.startsWith("/uploads/")) {
    if (!mediaUrlSchema.safeParse(trimmed).success) {
      return "unrecognized-upload-path";
    }
    return value === trimmed
      ? "cortex-upload-path"
      : "cortex-upload-path-with-surrounding-whitespace";
  }
  if (trimmed.startsWith("data:")) {
    return "inline-data-url";
  }
  if (trimmed.startsWith("/")) {
    return "relative-path";
  }
  if (/^[^/\\\s]+\.[a-z0-9]{2,5}$/i.test(trimmed)) {
    // A short name of ours that no file here has, or a name from elsewhere.
    return isChatMediaName(trimmed) ? "chat-media-name" : "bare-filename";
  }
  return URL.canParse(trimmed) ? "absolute-url" : "other-text";
}
