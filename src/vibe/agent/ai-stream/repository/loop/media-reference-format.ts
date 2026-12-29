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

import {
  isStorageUrl,
  mediaUrlSchema,
} from "../../../chat/storage/storage-url";
import { describeToolArgShape } from "../tools/execute-tool-args";

function isPlainRecord(
  v: WidgetData | undefined,
): v is { [key: string]: WidgetData } {
  return (
    typeof v === "object" &&
    v !== null &&
    !Array.isArray(v) &&
    !(v instanceof Date)
  );
}

export function mediaReferenceFormat(
  input: WidgetData,
  field: "fileUrl" | "inputMediaUrl" | "url",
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
    return "bare-filename";
  }
  return URL.canParse(trimmed) ? "absolute-url" : "other-text";
}
