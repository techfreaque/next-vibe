/**
 * Message context pipeline — filter stage (attachment strip / variant
 * injection, native-support).
 */

import "server-only";

import type { ChatMessage } from "../../../chat/db";
import { VISION_IMAGE_COMPACT_THRESHOLD_BYTES } from "../../../media/shared/compact-vision-image";
import type { ChatModelOption } from "../../models";
import { inlineMediaOf } from "./inline-media";
import { mediaLimitsOf, picturesToLeaveOut } from "./media-limits";

/** Our converter shrinks a still picture above this before it is sent. */
const LARGEST_SENT_PICTURE_BYTES = VISION_IMAGE_COMPACT_THRESHOLD_BYTES;

/**
 * Base64 characters an uploaded picture takes in the request. An estimate from
 * the stored size: the final request is measured again (limitPromptPictures).
 */
function pictureChars(attachment: {
  mimeType: string;
  size: number;
  data?: string;
}): number {
  const bytes =
    inlineMediaOf(attachment)?.byteLength ?? Math.max(0, attachment.size);
  const sent = /^image\/(?:gif|svg)/i.test(attachment.mimeType)
    ? bytes
    : Math.min(bytes, LARGEST_SENT_PICTURE_BYTES);
  return Math.ceil(sent / 3) * 4;
}

/**
 * Attachment ids the request to this route cannot carry (catalog
 * `mediaLimits`). The newest attachments go along; the converter names the
 * older pictures to the model, and older videos reach it as a description.
 */
export function attachmentsOverNativeCap(
  messages: readonly ChatMessage[],
  model: ChatModelOption | undefined,
): ReadonlySet<string> {
  if (model === undefined) {
    return new Set();
  }
  const limits = mediaLimitsOf(model);
  const videoIds: string[] = [];
  const pictureIds: string[] = [];
  const pictures: number[][] = [];
  for (const message of messages) {
    const sizes: number[] = [];
    for (const attachment of message.metadata?.attachments ?? []) {
      if (!supportsAttachmentNatively(attachment, model)) {
        continue;
      }
      const mimeType = attachment.mimeType.toLowerCase();
      if (mimeType.startsWith("video/")) {
        videoIds.push(attachment.id);
      } else if (mimeType.startsWith("image/")) {
        pictureIds.push(attachment.id);
        sizes.push(pictureChars(attachment));
      }
    }
    pictures.push(sizes);
  }
  const overVideos = videoIds.slice(
    0,
    Math.max(0, videoIds.length - (limits.videos ?? videoIds.length)),
  );
  const leftOut = picturesToLeaveOut(pictures, {
    count:
      videoIds.length > overVideos.length
        ? (limits.imagesWithVideo ?? limits.images)
        : limits.images,
    chars: limits.inlineChars,
  });
  return new Set([...overVideos, ...pictureIds.slice(0, leftOut)]);
}

// ─── Stage: filter (attachment strip / variant injection, native-support) ───

/**
 * Check if model natively supports an attachment's modality.
 * Uses inputs[] array if available, falls back to legacy feature flags.
 */
export function supportsAttachmentNatively(
  attachment: { mimeType: string },
  model: ChatModelOption,
): boolean {
  const mimeType = attachment.mimeType.toLowerCase();

  // Use new inputs[] array if available
  if (model.inputs && model.inputs.length > 0) {
    if (mimeType.startsWith("image/")) {
      return model.inputs.includes("image");
    }
    if (mimeType.startsWith("video/")) {
      return model.inputs.includes("video");
    }
    if (mimeType.startsWith("audio/")) {
      return model.inputs.includes("audio");
    }
    if (mimeType.startsWith("application/pdf")) {
      return model.inputs.includes("text");
    }
    if (mimeType.startsWith("text/")) {
      return model.inputs.includes("text");
    }
    return false;
  }

  // Fallback: use inputs[] array
  if (mimeType.startsWith("image/")) {
    return model.inputs?.includes("image") ?? false;
  }
  if (mimeType.startsWith("application/pdf")) {
    return model.inputs?.includes("text") ?? false;
  }
  return false;
}

/**
 * Strip attachments from messages for non-vision models
 * Operates on ChatMessage objects BEFORE conversion to AI SDK format
 */
export function stripAttachmentsFromMessages(
  messages: ChatMessage[],
  modelName: string,
  model?: ChatModelOption,
): {
  totalRemoved: number;
  formats: string[];
  warningMessage: string;
} {
  let totalRemoved = 0;
  const formatSet = new Set<string>();

  for (const message of messages) {
    if (!message.metadata?.attachments) {
      continue;
    }

    // Filter out image and file attachments that model cannot handle natively.
    // Exception: if a cached text variant exists for this message, inject it as
    // text content instead of dropping. If no variant exists, keep the attachment
    // so GapFillExecutor can bridge it after conversion.
    const cachedTextVariant = message.metadata.variants?.find(
      (v) => v.modality === "text" && v.content,
    );

    message.metadata.attachments = message.metadata.attachments.filter(
      (attachment) => {
        const mimeType = attachment.mimeType?.toLowerCase() || "";

        const nativelySupported = model
          ? supportsAttachmentNatively({ mimeType }, model)
          : false;

        if (nativelySupported) {
          return true;
        }

        const isFile =
          mimeType.startsWith("application/") || mimeType.startsWith("text/");

        // Image/audio/video stay: the converter swaps in their cached
        // per-attachment bridge description, or gap-fill bridges them once
        // (see bridged-attachment.ts).
        if (!isFile) {
          return true;
        }

        // Has cached text variant → inject into content, then drop the attachment
        if (cachedTextVariant) {
          const description = cachedTextVariant.content;
          message.content = message.content
            ? `${message.content}\n\n[Attachment description: ${description}]`
            : `[Attachment description: ${description}]`;
          totalRemoved++;
          formatSet.add("file");
          return false;
        }

        // No cached variant → keep attachment so GapFillExecutor can bridge it
        return true;
      },
    );

    // If all attachments were removed, remove the attachments array
    if (message.metadata.attachments.length === 0) {
      delete message.metadata.attachments;
    }
  }

  const formats = [...formatSet];
  const formatList = formats.join(", ");
  const warningMessage = `[IMPORTANT] ${totalRemoved} attachment(s) (${formatList}) were removed from the conversation history because the current model (${modelName}) does not support vision/file analysis. If the user references these attachments or asks questions about them, politely inform them that you cannot analyze ${formatList}s with this model. IMPORTANT: Suggest they switch to a vision-capable model (like Claude Sonnet 4.5, GPT-5, or Gemini) to analyze the attachments, then switch back to continue the conversation if needed.`;

  return {
    totalRemoved,
    formats,
    warningMessage,
  };
}
