/**
 * Bridged attachments: an image/audio/video attachment the active model
 * cannot take natively reaches it as a text description made by a bridge
 * model (vision / audio / video-to-text). The description is cached on the
 * message as a variant tagged with the attachment's id, so later turns reuse
 * it instead of bridging the same file again: no repeated bridge cost, and
 * the model reads the same description every turn (a fresh description per
 * turn could contradict what it said about the file before).
 *
 * Shared by the history converter (cache hit) and the gap-fill executor
 * (first bridge), so both produce the identical text part.
 */

import { createHash } from "node:crypto";

import type { ProviderOptions } from "@ai-sdk/provider-utils";

import {
  type AudioAttachmentMode,
  audioAttachmentModeSchema,
} from "../../stream/audio-attachment-mode";
import type { MessageVariant } from "../model-choice/modality-resolver";

/** providerOptions namespace carrying our own per-part data (ignored by providers). */
const PART_META_NAMESPACE = "vibe";

/** How a bridged attachment of this mime type is labelled for the model. */
export function bridgeLabelsFor(mimeType: string): {
  label: "image" | "video" | "audio";
  descriptor: "vision" | "audio";
} | null {
  const mime = mimeType.toLowerCase();
  if (mime.startsWith("image/")) {
    return { label: "image", descriptor: "vision" };
  }
  if (mime.startsWith("video/")) {
    return { label: "video", descriptor: "vision" };
  }
  if (mime.startsWith("audio/")) {
    return { label: "audio", descriptor: "audio" };
  }
  return null;
}

/** The text part the model reads in place of a bridged attachment. */
export function formatBridgedAttachmentText(
  label: string,
  descriptor: string,
  description: string,
): string {
  return `[${label} attachment - system-injected ${descriptor} description (you cannot see the raw file)]:\n${description}`;
}

/**
 * Id of an incognito upload while its first turn runs. The browser keeps the
 * files under ids of its own and does not send them, so the description is
 * tagged with what both sides know: the file's place in the message and its
 * name (hashed, ids are logged).
 */
export function incognitoAttachmentId(index: number, filename: string): string {
  const name = createHash("sha256").update(filename).digest("hex").slice(0, 16);
  return `incognito-${index}-${name}`;
}

/**
 * The cached description for one attachment, or null. A variant tagged with
 * the attachment id (or with the id its incognito first turn gave it) wins.
 * Untagged (older) text variants were written per
 * message, so they only identify the file when the message has a single
 * bridgeable attachment.
 */
export function cachedAttachmentDescription(
  variants: readonly MessageVariant[] | undefined,
  attachmentId: string,
  bridgeableAttachmentCount: number,
  firstTurnId?: string,
): string | null {
  const textVariants = (variants ?? []).filter(
    (v) => v.modality === "text" && v.content.trim() !== "",
  );
  const tagged = textVariants.findLast(
    (v) =>
      v.attachmentId !== undefined &&
      (v.attachmentId === attachmentId || v.attachmentId === firstTurnId),
  );
  if (tagged) {
    return tagged.content;
  }
  if (bridgeableAttachmentCount === 1) {
    const untagged = textVariants.findLast((v) => v.attachmentId === undefined);
    if (untagged) {
      return untagged.content;
    }
  }
  return null;
}

/**
 * providerOptions tagging an image/file part with its attachment id.
 * `overNativeCap`: the model takes this modality, but the request already
 * carries as many parts of it as the route accepts, so gap-fill bridges this
 * one to text like an unsupported attachment.
 */
export function attachmentPartOptions(
  attachmentId: string,
  overNativeCap = false,
  audioMode?: AudioAttachmentMode,
  filename?: string,
): ProviderOptions {
  return {
    [PART_META_NAMESPACE]: {
      attachmentId,
      ...(overNativeCap && { overNativeCap }),
      ...(audioMode && { audioMode }),
      ...(filename && { filename }),
    },
  };
}

export function attachmentFilenameOfPart(part: {
  providerOptions?: ProviderOptions;
}): string | undefined {
  const filename = part.providerOptions?.[PART_META_NAMESPACE]?.["filename"];
  return typeof filename === "string" ? filename : undefined;
}

export function audioModeOfPart(part: {
  providerOptions?: ProviderOptions;
}): AudioAttachmentMode | undefined {
  return audioAttachmentModeSchema.safeParse(
    part.providerOptions?.[PART_META_NAMESPACE]?.["audioMode"],
  ).data;
}

/** True for a part the converter marked as over its route's native cap. */
export function isOverNativeCapPart(part: {
  providerOptions?: ProviderOptions;
}): boolean {
  return (
    part.providerOptions?.[PART_META_NAMESPACE]?.["overNativeCap"] === true
  );
}

/**
 * True when gap-fill must replace this user-message part with a bridged text
 * description: the active model cannot take its modality, or the converter
 * marked it as over the route's native cap. Images honour the cap like video
 * and audio: before, only file parts did, so the over-cap images still went
 * native and NanoGPT's Kimi K3.1 Pro Obliteratus answered 400
 * image_input_limit_exceeded for a 15-image message (prod 2026-12-19
 * cxvuMESMEw7e-1xM; the cap table already named the route).
 */
export function attachmentPartNeedsBridge(
  part: {
    type: string;
    mediaType?: string;
    providerOptions?: ProviderOptions;
  },
  inputs: readonly string[],
): boolean {
  if (part.type === "image") {
    return !inputs.includes("image") || isOverNativeCapPart(part);
  }
  if (part.type !== "file") {
    return false;
  }
  const modality = (part.mediaType ?? "").startsWith("video/")
    ? "video"
    : "audio";
  return !inputs.includes(modality) || isOverNativeCapPart(part);
}

/** The attachment id a part was tagged with by the converter, if any. */
export function attachmentIdOfPart(part: {
  providerOptions?: ProviderOptions;
}): string | undefined {
  const value = part.providerOptions?.[PART_META_NAMESPACE]?.["attachmentId"];
  return typeof value === "string" ? value : undefined;
}
