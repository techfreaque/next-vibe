import { base64MediaHeader } from "next-vibe/core/utils/base64-media-header";
import type { WidgetData } from "next-vibe/core/utils/json";

/** The type of a string that is a picture, clip or sound itself. */
export function inlineMediaType(value: string): string | undefined {
  const mimeType = base64MediaHeader(value)?.mimeType;
  return mimeType && /^(?:image|video|audio)\//.test(mimeType)
    ? mimeType
    : undefined;
}

const INLINE_FILE_START =
  /data:([a-z0-9.+-]+\/[a-z0-9.+-]+)(?:;[a-z0-9.+=_-]+)*;base64,/gi;
const INLINE_FILE_BYTES = /[A-Za-z0-9+/_-]+={0,2}/y;

/** A small icon inside a stylesheet is text the model may have to edit. */
const SMALLEST_FILE = 2_000;

/**
 * Text with every file that stands in it as bytes replaced, wherever it is: a
 * finished answer shows an incognito picture as a Markdown link that holds the
 * whole picture, and a tool can return a page with one inside.
 */
export function replaceInlineFiles(
  text: string,
  replacement: (uri: string, mimeType: string) => string,
): string {
  let result = "";
  let copied = 0;
  for (const start of text.matchAll(INLINE_FILE_START)) {
    const payload = start.index + start[0].length;
    if (start.index < copied) {
      continue;
    }
    INLINE_FILE_BYTES.lastIndex = payload;
    if (!INLINE_FILE_BYTES.test(text)) {
      continue;
    }
    const end = INLINE_FILE_BYTES.lastIndex;
    if (end - payload < SMALLEST_FILE) {
      continue;
    }
    result +=
      text.slice(copied, start.index) +
      replacement(text.slice(start.index, end), (start[1] ?? "").toLowerCase());
    copied = end;
  }
  return copied === 0 ? text : result + text.slice(copied);
}

/** What stands in a text for a file no tool can take by name. */
export function inlineFilePlaceholder(mimeType: string): string {
  return `[${mimeType} from this chat]`;
}

/** The same text for a reader that knows no file names. */
export function withoutInlineFiles(text: string): string {
  return replaceInlineFiles(text, (...[, type]) => inlineFilePlaceholder(type));
}

/**
 * A stored call without the bytes of its files. An incognito picture has no
 * link, so a call that used one holds the whole picture as an argument: as
 * text that is hundreds of thousands of tokens.
 */
export function withoutInlineMedia(value: WidgetData): WidgetData {
  if (typeof value === "string") {
    const mimeType = inlineMediaType(value);
    return mimeType
      ? inlineFilePlaceholder(mimeType)
      : withoutInlineFiles(value);
  }
  if (Array.isArray(value)) {
    return value.map(withoutInlineMedia);
  }
  if (value && typeof value === "object" && !(value instanceof Date)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [
        key,
        withoutInlineMedia(entry),
      ]),
    );
  }
  return value;
}
