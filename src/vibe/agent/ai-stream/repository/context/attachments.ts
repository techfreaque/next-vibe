/**
 * Message context pipeline — filter stage (attachment strip / variant
 * injection, native-support).
 */

import "server-only";

import type { ModelMessage } from "ai";

import type { ChatMessage } from "../../../chat/db";
import { ApiProvider } from "../../../models/models";
import type { ChatModelOption } from "../../models";

/**
 * Most video parts a route accepts in one request. NanoGPT answers a third
 * video with 400 `video_attachment_limit_exceeded` ("Requests support up to
 * 2 video attachments", prod 2026-12-14 Gemini 4 Argon): the user's turn
 * failed on every retry while the thread held 3 videos. Venice documents
 * "at most 3 videos per request" for video_url parts (docs.venice.ai chat
 * completions reference, read 2026-12-27); no prod rejection yet, so the cap
 * keeps the 4th and older videos as descriptions before the first one.
 */
const NATIVE_VIDEO_PARTS_PER_REQUEST: Readonly<
  Partial<Record<string, number>>
> = { [ApiProvider.NANO_GPT]: 2, [ApiProvider.VENICE_AI]: 3 };

// Venice Qwen 3.6 Plus and Kimi K3.1 Pro Obliteratus reject requests with
// more than 10 native image parts (prod 2026-12-15 and 2026-12-16). The
// NanoGPT route of the same Kimi answers 400 image_input_limit_exceeded
// ("A maximum of 10 image inputs is allowed per request", prod 2026-12-18:
// three turns of one thread with 15-18 images failed).
const NATIVE_IMAGE_PARTS_PER_REQUEST: Readonly<
  Partial<Record<string, number>>
> = {
  [`${ApiProvider.VENICE_AI}:qwen-3-6-plus`]: 10,
  [`${ApiProvider.VENICE_AI}:obliteratus-kimi-k3-1-pro`]: 10,
  [`${ApiProvider.NANO_GPT}:obliteratus/kimi-k3.1-pro-obliterated`]: 10,
};

/**
 * Image caps a route announced in its own rejection, keyed
 * `${apiProvider}:${providerModel}`. A route missing from the table above
 * fails the first over-cap request with 400 `image_input_limit_exceeded`
 * ("A maximum of 10 image inputs is allowed per request", NanoGPT 2026-12-18);
 * every later request of this process keeps the newest images within the
 * announced cap and bridges older ones as text, so a Continue succeeds instead
 * of repeating the same rejected request. The rejection itself stays an error
 * so the route gets its table entry.
 */
const announcedImageCaps = new Map<string, number>();

const ANNOUNCED_IMAGE_CAP_PATTERN =
  /\bmaximum of (\d+) image inputs?\b|\bup to (\d+) image inputs?\b|\bat most (\d+) image inputs?\b/i;

/**
 * Remember the image cap a provider named when it rejected a request for
 * carrying too many images. Returns the cap, or null when the text names none.
 */
export function rememberAnnouncedImageCap(
  model: Pick<ChatModelOption, "apiProvider" | "providerModel">,
  providerErrorText: string,
): number | null {
  const match = ANNOUNCED_IMAGE_CAP_PATTERN.exec(providerErrorText);
  const cap = Number(match?.[1] ?? match?.[2] ?? match?.[3]);
  if (!Number.isInteger(cap) || cap < 1) {
    return null;
  }
  const route = `${model.apiProvider}:${model.providerModel}`;
  const known = announcedImageCaps.get(route);
  announcedImageCaps.set(
    route,
    known === undefined ? cap : Math.min(known, cap),
  );
  return cap;
}

function nativeImageCap(route: string): number | undefined {
  const configured = NATIVE_IMAGE_PARTS_PER_REQUEST[route];
  const announced = announcedImageCaps.get(route);
  if (configured === undefined) {
    return announced;
  }
  return announced === undefined ? configured : Math.min(configured, announced);
}

/**
 * Most image parts a route accepts in a request that also carries a native
 * video, keyed `${apiProvider}:${providerModel}`. NanoGPT's Gemini 4 Argon
 * answers 400 "Invalid request parameters" once such a request holds more
 * than 10 images (probe 2026-12-14: 10 images + 1 video 200, 11 + 1 400,
 * 39 images without a video 200; Gemini 4 Hydrogen takes 11 + 1). Prod
 * 2026-12-14: a thread with 39 images and 1 video failed 3 turns in a row.
 */
const NATIVE_IMAGE_PARTS_WITH_VIDEO: Readonly<Partial<Record<string, number>>> =
  { [`${ApiProvider.NANO_GPT}:google/gemini-4-argon`]: 10 };

// NanoGPT fell back to AI/ML API with a 27 MB request carrying 48 inline
// images, and AI/ML API returned HTTP 413. Both routes use the same prepared
// prompt during failover. Leave room under Gemini's 20 MB inline guidance
// for the prompt, tool schemas, media headers, and JSON.
const NATIVE_IMAGE_WIRE_BUDGET: Readonly<Partial<Record<string, number>>> = {
  [`${ApiProvider.AIMLAPI}:google/gemini-4-neon`]: 16_000_000,
  [`${ApiProvider.NANO_GPT}:google/gemini-4-neon`]: 16_000_000,
};

/**
 * Attachment ids that must reach the model as bridged text because the
 * request would exceed its route's native media caps. The newest attachments
 * stay native; older ones (in message order) are bridged.
 */
export function attachmentsOverNativeCap(
  messages: readonly ChatMessage[],
  model: ChatModelOption | undefined,
): ReadonlySet<string> {
  if (model === undefined) {
    return new Set();
  }
  const route = `${model.apiProvider}:${model.providerModel}`;
  const videoLimit = NATIVE_VIDEO_PARTS_PER_REQUEST[model.apiProvider];
  const imageLimit = nativeImageCap(route);
  const mixedImageLimit = NATIVE_IMAGE_PARTS_WITH_VIDEO[route];
  const imageWireBudget = NATIVE_IMAGE_WIRE_BUDGET[route];
  if (
    videoLimit === undefined &&
    imageLimit === undefined &&
    mixedImageLimit === undefined &&
    imageWireBudget === undefined
  ) {
    return new Set();
  }
  const videoIds: string[] = [];
  const images: Array<{ id: string; wireBytes: number }> = [];
  for (const message of messages) {
    for (const attachment of message.metadata?.attachments ?? []) {
      if (!supportsAttachmentNatively(attachment, model)) {
        continue;
      }
      const mimeType = attachment.mimeType.toLowerCase();
      if (mimeType.startsWith("video/")) {
        videoIds.push(attachment.id);
      } else if (mimeType.startsWith("image/")) {
        images.push({
          id: attachment.id,
          wireBytes:
            attachment.data?.length ??
            Math.ceil(Math.max(0, attachment.size) / 3) * 4,
        });
      }
    }
  }
  const overVideos =
    videoLimit === undefined
      ? []
      : videoIds.slice(0, Math.max(0, videoIds.length - videoLimit));
  const nativeVideos = videoIds.length - overVideos.length;
  const effectiveImageLimit =
    nativeVideos === 0 ? imageLimit : (mixedImageLimit ?? imageLimit);
  const imageCountToBridge =
    effectiveImageLimit === undefined
      ? 0
      : Math.max(0, images.length - effectiveImageLimit);
  let firstNativeImage = images.length;
  let availableImageBytes = imageWireBudget ?? Number.POSITIVE_INFINITY;
  for (let i = images.length - 1; i >= imageCountToBridge; i--) {
    const { wireBytes } = images[i];
    if (wireBytes > availableImageBytes) {
      break;
    }
    availableImageBytes -= wireBytes;
    firstNativeImage = i;
  }
  return new Set([
    ...overVideos,
    ...images.slice(0, firstNativeImage).map(({ id }) => id),
  ]);
}

const OMITTED_IMAGE_NOTE =
  "[Earlier image omitted to stay within this route's image limit]";

function isImageMediaType(mediaType: string | undefined): boolean {
  if (!mediaType) {
    return false;
  }
  const lower = mediaType.toLowerCase();
  return lower === "image" || lower.startsWith("image/");
}

function isVideoMediaType(mediaType: string | undefined): boolean {
  if (!mediaType) {
    return false;
  }
  const lower = mediaType.toLowerCase();
  return lower === "video" || lower.startsWith("video/");
}

function isToolResultImageEntry(
  entry: Extract<
    Extract<
      Extract<ModelMessage, { role: "tool" }>["content"][number],
      { type: "tool-result" }
    >["output"],
    { type: "content" }
  >["value"][number],
): boolean {
  if (
    entry.type === "image-data" ||
    entry.type === "image-url" ||
    entry.type === "image-file-id"
  ) {
    return true;
  }
  return "mediaType" in entry && isImageMediaType(entry.mediaType);
}

/**
 * Cap total image parts across prepared `ModelMessage[]` (user attachments AND
 * tool-result images) to the route's native image limit. `attachmentsOverNativeCap`
 * only sees user-message attachments before conversion; a multi-step tool loop
 * can still accumulate image-bearing tool results past the provider's cap
 * (prod 2026-12-21 cxvuMESM: 12 images across 18 tool messages sent to
 * NanoGPT `obliteratus/kimi-k3.1-pro-obliterated`, cap 10).
 * Keeps the newest images and replaces older ones with a concise text note.
 */
export function capModelMessageImages(
  messages: ModelMessage[],
  model: Pick<ChatModelOption, "apiProvider" | "providerModel"> | undefined,
): ModelMessage[] {
  if (model === undefined) {
    return messages;
  }
  const route = `${model.apiProvider}:${model.providerModel}`;
  const imageLimit = nativeImageCap(route);
  const mixedImageLimit = NATIVE_IMAGE_PARTS_WITH_VIDEO[route];
  if (imageLimit === undefined && mixedImageLimit === undefined) {
    return messages;
  }

  let totalImages = 0;
  let hasVideo = false;
  for (const message of messages) {
    if (message.role === "user" && Array.isArray(message.content)) {
      for (const part of message.content) {
        if (
          part.type === "image" ||
          (part.type === "file" && isImageMediaType(part.mediaType))
        ) {
          totalImages++;
        } else if (part.type === "file" && isVideoMediaType(part.mediaType)) {
          hasVideo = true;
        }
      }
    } else if (message.role === "tool" && Array.isArray(message.content)) {
      for (const part of message.content) {
        if (part.type === "tool-result" && part.output.type === "content") {
          for (const entry of part.output.value) {
            if (isToolResultImageEntry(entry)) {
              totalImages++;
            } else if (
              "mediaType" in entry &&
              isVideoMediaType(entry.mediaType)
            ) {
              hasVideo = true;
            }
          }
        }
      }
    }
  }

  const effectiveLimit = hasVideo
    ? (mixedImageLimit ?? imageLimit)
    : imageLimit;
  if (effectiveLimit === undefined || totalImages <= effectiveLimit) {
    return messages;
  }

  let toDrop = totalImages - effectiveLimit;
  return messages.map((message): ModelMessage => {
    if (toDrop <= 0) {
      return message;
    }
    if (message.role === "user" && Array.isArray(message.content)) {
      let changed = false;
      const nextContent = message.content.map((part) => {
        if (
          toDrop > 0 &&
          (part.type === "image" ||
            (part.type === "file" && isImageMediaType(part.mediaType)))
        ) {
          toDrop--;
          changed = true;
          return { type: "text" as const, text: OMITTED_IMAGE_NOTE };
        }
        return part;
      });
      return changed ? { ...message, content: nextContent } : message;
    }
    if (message.role === "tool" && Array.isArray(message.content)) {
      let changed = false;
      const nextContent = message.content.map((part) => {
        if (
          toDrop > 0 &&
          part.type === "tool-result" &&
          part.output.type === "content"
        ) {
          let partChanged = false;
          const nextValue = part.output.value.map((entry) => {
            if (toDrop > 0 && isToolResultImageEntry(entry)) {
              toDrop--;
              partChanged = true;
              return { type: "text" as const, text: OMITTED_IMAGE_NOTE };
            }
            return entry;
          });
          if (partChanged) {
            changed = true;
            return {
              ...part,
              output: { ...part.output, value: nextValue },
            };
          }
        }
        return part;
      });
      return changed ? { ...message, content: nextContent } : message;
    }
    return message;
  });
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
