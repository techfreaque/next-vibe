/**
 * Decode and check an uploaded attachment: size, extension, declared mime
 * type and the magic bytes of the formats that have one. The stored bytes are
 * exactly the uploaded bytes.
 */

import { createHash } from "node:crypto";

import {
  ATTACHMENT_TYPES,
  type AttachmentExtension,
  MAX_ATTACHMENT_BASE64_LENGTH,
  MAX_ATTACHMENT_BYTES,
  MAX_FILENAME_LENGTH,
} from "./limits";

export function sha256(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function isExtension(value: string): value is AttachmentExtension {
  return Object.hasOwn(ATTACHMENT_TYPES, value);
}

const ZIP_MAGIC = "504b0304";

/** True when the bytes look like the format the extension claims. */
function matchesFormat(bytes: Buffer, extension: AttachmentExtension): boolean {
  switch (extension) {
    case "pdf":
      return bytes.subarray(0, 5).toString("latin1") === "%PDF-";
    case "png":
      return bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a";
    case "jpg":
    case "jpeg":
      return bytes.subarray(0, 3).toString("hex") === "ffd8ff";
    case "webp":
      return (
        bytes.subarray(0, 4).toString("latin1") === "RIFF" &&
        bytes.subarray(8, 12).toString("latin1") === "WEBP"
      );
    case "docx":
    case "xlsx":
    case "odt":
    case "ods":
      return bytes.subarray(0, 4).toString("hex") === ZIP_MAGIC;
    case "txt":
    case "csv":
    case "xml":
      return (
        !bytes.includes(0) &&
        Buffer.from(bytes.toString("utf8"), "utf8").equals(bytes)
      );
  }
}

export type AttachmentReadError = "tooLarge" | "badType" | "invalid";

export interface AttachmentUpload {
  bytes: Buffer;
  sha256: string;
  mimeType: string;
}

/** Decode the base64 upload and check it; returns the error kind on failure. */
export function readAttachment(
  contentBase64: string,
  filename: string,
  mimeType: string,
): AttachmentUpload | AttachmentReadError {
  if (contentBase64.length > MAX_ATTACHMENT_BASE64_LENGTH) {
    return "tooLarge";
  }
  const bytes = Buffer.from(contentBase64, "base64");
  if (!bytes.length || bytes.toString("base64") !== contentBase64) {
    return "invalid";
  }
  if (bytes.length > MAX_ATTACHMENT_BYTES) {
    return "tooLarge";
  }
  const match = /^[^/\\\p{C}]+\.([a-z0-9]{1,5})$/iu.exec(filename);
  const extension = match?.[1]?.toLowerCase();
  if (
    !extension ||
    filename.length > MAX_FILENAME_LENGTH ||
    !isExtension(extension)
  ) {
    return "badType";
  }
  const declared = mimeType.trim().toLowerCase();
  const allowed: readonly string[] = ATTACHMENT_TYPES[extension];
  if (!allowed.includes(declared) || !matchesFormat(bytes, extension)) {
    return "badType";
  }
  return { bytes, sha256: sha256(bytes), mimeType: declared };
}
