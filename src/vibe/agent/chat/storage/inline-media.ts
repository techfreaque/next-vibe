import { base64MediaHeader } from "next-vibe/core/utils/base64-media-header";
import type { WidgetData } from "next-vibe/core/utils/json";

/** The type of a string that is a picture, clip or sound itself. */
export function inlineMediaType(value: string): string | undefined {
  const mimeType = base64MediaHeader(value)?.mimeType;
  return mimeType && /^(?:image|video|audio)\//.test(mimeType)
    ? mimeType
    : undefined;
}

/**
 * A stored call without the bytes of its files. An incognito picture has no
 * link, so a call that used one holds the whole picture as an argument: as
 * text that is hundreds of thousands of tokens.
 */
export function withoutInlineMedia(value: WidgetData): WidgetData {
  if (typeof value === "string") {
    const mimeType = inlineMediaType(value);
    return mimeType ? `[${mimeType} from this chat]` : value;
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
