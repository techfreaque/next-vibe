import type { FilePart, ModelMessage } from "ai";

/**
 * Inline media shorter than this stays as the caller built it. The AI SDK
 * turns a bare string into a URL candidate with `new URL(string)`, which
 * scans the whole string: measured 9 ms per MB on the request thread (40 MB
 * of base64 video: 553 ms user CPU in the SDK before the body was even
 * serialized, 85 ms after tagging). URLs are never this long.
 */
const TAGGED_INLINE_MIN_CHARS = 64 * 1024;

const BASE64_PREFIX = /^[A-Za-z0-9+/]{256}/;
const DATA_URL_HEADER = /^data:([a-z0-9.+-]+\/[a-z0-9.+-]+);base64,/i;

type FilePartData = FilePart["data"];

/**
 * Mark a large inline base64 string (or base64 data URL) as raw bytes for the
 * SDK so it never parses it as a URL. The SDK produces the same provider
 * prompt for both shapes.
 */
function taggedInline(
  data: string,
  mediaType: string | undefined,
): { data: FilePartData; mediaType: string | undefined } | null {
  if (data.length < TAGGED_INLINE_MIN_CHARS) {
    return null;
  }
  const header = DATA_URL_HEADER.exec(data.slice(0, 200));
  if (header) {
    const declared = mediaType?.includes("/") ? mediaType : undefined;
    return {
      data: { type: "data", data: data.slice(header[0].length) },
      mediaType: declared ?? header[1]?.toLowerCase() ?? mediaType,
    };
  }
  if (BASE64_PREFIX.test(data.slice(0, 256))) {
    return { data: { type: "data", data }, mediaType };
  }
  return null;
}

/**
 * Use the AI SDK's file part for image inputs, preserving media and cache
 * options, and hand large inline media over as tagged bytes (see
 * TAGGED_INLINE_MIN_CHARS).
 */
export function withSdkImageFileParts(
  messages: ModelMessage[],
): ModelMessage[] {
  return messages.map((message): ModelMessage => {
    if (message.role !== "user" || typeof message.content === "string") {
      return message;
    }
    if (
      !message.content.some(
        (part) =>
          part.type === "image" ||
          (part.type === "file" && typeof part.data === "string"),
      )
    ) {
      return message;
    }
    return {
      ...message,
      content: message.content.map((part) => {
        if (part.type === "image") {
          const inline =
            typeof part.image === "string"
              ? taggedInline(part.image, part.mediaType)
              : null;
          return {
            type: "file",
            data: inline?.data ?? part.image,
            mediaType: inline?.mediaType ?? part.mediaType ?? "image",
            providerOptions: part.providerOptions,
          };
        }
        if (part.type === "file" && typeof part.data === "string") {
          const inline = taggedInline(part.data, part.mediaType);
          return inline
            ? {
                ...part,
                data: inline.data,
                mediaType: inline.mediaType ?? part.mediaType,
              }
            : part;
        }
        return part;
      }),
    };
  });
}
