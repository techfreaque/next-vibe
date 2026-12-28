/**
 * Message attachments are partly client-written data: the POST messages
 * endpoint stores the metadata a caller sends, and legacy rows still carry
 * inline base64. Viewers of shared and public threads render other people's
 * attachments, so neither the stored bytes nor their declared type are
 * trusted.
 */

import { parseUrl } from "../../core/utils/parse-url";
import type { MessageMetadata } from "./db";
import { messageMetadataSchema } from "./message-schema";

type StoredAttachment = NonNullable<MessageMetadata["attachments"]>[number];

/**
 * Types a browser shows from a same-origin blob: URL without running script.
 * An `image/svg+xml` or `text/html` blob opened in a tab executes as our own
 * origin, so every other type is downgraded to a plain download.
 */
const INLINE_RENDERABLE_TYPE =
  /^(?:image\/(?:png|jpe?g|gif|webp|avif|bmp)|audio\/[a-z0-9.+-]+|video\/[a-z0-9.+-]+)$/;

/** The type to give a blob built from an attachment's inline bytes. */
export function inlineAttachmentMimeType(mimeType: string): string {
  const mediaType = mimeType.split(";", 1)[0]?.trim().toLowerCase() ?? "";
  return INLINE_RENDERABLE_TYPE.test(mediaType)
    ? mediaType
    : "application/octet-stream";
}

/**
 * Filter attachment URLs to safe navigable schemes. Persisted attachments may
 * only use root-relative paths (`/api/...`) or `http(s):` URLs; client-side
 * optimistic previews may also use `blob:`. Rejects `javascript:`, `data:`,
 * `vbscript:`, `file:`, and protocol-relative `//` URLs.
 */
export function safeAttachmentUrl(
  url: string | undefined,
  options?: { allowBlob?: boolean },
): string | null {
  if (!url) {
    return null;
  }
  const trimmed = url.trim();
  if (!trimmed) {
    return null;
  }
  if (trimmed.startsWith("/")) {
    return trimmed.startsWith("//") || trimmed.startsWith("/\\")
      ? null
      : trimmed;
  }
  const parsed = parseUrl(trimmed);
  if (!parsed) {
    return null;
  }
  if (parsed.protocol === "https:" || parsed.protocol === "http:") {
    return trimmed;
  }
  if (options?.allowBlob && parsed.protocol === "blob:") {
    return trimmed;
  }
  return null;
}

/**
 * Metadata as persisted: attachments keep their stored fields only. Bytes
 * live in storage behind the access-checked file route, never in the row, and
 * unsafe URL schemes are cleared so posted metadata cannot inject links.
 */
export function withoutAttachmentBytes(
  metadata: MessageMetadata | undefined,
): MessageMetadata {
  if (!metadata) {
    return {};
  }
  if (!Array.isArray(metadata.attachments)) {
    return metadata;
  }
  return {
    ...metadata,
    attachments: metadata.attachments.flatMap(
      (attachment: StoredAttachment | null): StoredAttachment[] =>
        attachment && typeof attachment === "object"
          ? [
              {
                id: attachment.id,
                url: safeAttachmentUrl(attachment.url) ?? "",
                filename: attachment.filename,
                mimeType: attachment.mimeType,
                size: attachment.size,
              },
            ]
          : [],
    ),
  };
}

/**
 * Metadata another instance sends for a message. Rows never hold file bytes
 * (the database refuses them), but an older instance can still have some and
 * send them along. Such a file stays with its owner: the entry keeps its name
 * and says that the file is not here. What this instance already has of the
 * same attachment wins, so an own message that comes back loses no file.
 */
export function receivedMetadata(
  received: MessageMetadata | null | undefined,
  local?: MessageMetadata | null,
): MessageMetadata {
  if (!received || !Array.isArray(received.attachments)) {
    return received ?? {};
  }
  return {
    ...received,
    attachments: received.attachments.flatMap(
      (attachment: StoredAttachment | null): StoredAttachment[] => {
        if (!attachment || typeof attachment !== "object") {
          return [];
        }
        const { data, ...rest } = attachment;
        const inline = /^data:/i.test(rest.url ?? "");
        if (!data && !inline) {
          return [attachment];
        }
        const own = local?.attachments?.find(({ id }) => id === rest.id);
        if (own) {
          return [own];
        }
        const stored = inline ? "" : (rest.url ?? "");
        return [
          { ...rest, url: stored, ...(stored ? {} : { unavailable: true }) },
        ];
      },
    ),
  };
}

/**
 * Metadata a client may set when it posts a message: attachments only, each
 * validated by the tolerant metadata schema and stripped of bytes. Every other
 * key (toolCall, generatedMedia, creditCost, streamError, votes, queue state,
 * variants, ...) is written by the server and never taken from a request.
 */
export function clientPostedMetadata(
  metadata: MessageMetadata | undefined,
): MessageMetadata {
  const parsed = messageMetadataSchema.safeParse(metadata ?? {});
  if (!parsed.success || !parsed.data.attachments) {
    return {};
  }
  return withoutAttachmentBytes({ attachments: parsed.data.attachments });
}
