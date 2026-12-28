import { createHash } from "node:crypto";

import { MAX_UPLOAD_BYTES } from "next-vibe/core/route/body-limit";

import { sniffImageMediaType } from "../../../ai-stream/repository/context/image-media-type";
import { fileTypeFromStart } from "../inline-media";

const MAX_ENCODED_FILE_BYTES = 4 * Math.ceil(MAX_UPLOAD_BYTES / 3);
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;
const MEDIA_TYPE =
  /^[a-z0-9][a-z0-9!#$&^_.+-]*\/[a-z0-9][a-z0-9!#$&^_.+-]*$/;

/** The names under which a file whose start is recognized can be stored. */
const NAMES: readonly (readonly [string, RegExp])[] = [
  ["image/png", /^image\/(?:x-)?png$/],
  ["image/jpeg", /^image\/(?:p?jpeg|jpg)$/],
  ["image/gif", /^image\/gif$/],
  ["image/webp", /^image\/webp$/],
  ["audio/wav", /^audio\/(?:x-|vnd\.)?wave?$/],
  ["audio/mpeg", /^audio\/(?:x-)?(?:mpeg|mp3)$/],
  ["audio/ogg", /^(?:(?:audio|video|application)\/ogg|audio\/opus)$/],
  ["audio/flac", /^audio\/(?:x-)?flac$/],
  ["video/webm", /^(?:(?:audio|video)\/webm|video\/x-matroska)$/],
  [
    "video/mp4",
    /^(?:(?:audio|video)\/(?:mp4|3gpp2?|x-m4[av]|m4a)|video\/quicktime|image\/(?:heic|heif|avif))$/,
  ],
  ["application/pdf", /^application\/(?:x-)?pdf$/],
  [
    "application/zip",
    /^application\/(?:.*zip.*|java-archive|vnd\.(?:openxmlformats-officedocument|oasis\.opendocument)\..+)$/,
  ],
];

/** Whether the bytes can be a file of the type the message gives them. */
function fitsType(data: string, declared: string): boolean {
  if (declared === "application/octet-stream") {
    return true;
  }
  const found = sniffImageMediaType(data) ?? fileTypeFromStart(data);
  return found
    ? NAMES.some(([type, names]) => type === found && names.test(declared))
    : // Text, old Office files and the like have no start to compare with. A
      // type that always has one, does not have it here.
      !NAMES.some(([, names]) => names.test(declared));
}

export type InlineFile =
  | { kind: "file"; bytes: Buffer; sha256: string; mimeType: string }
  | { kind: "undecodable" | "wrongType" };

export function sha256(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

/** The file inside a message row, or why it has to stay there. */
export function checkInlineFile(
  data: string,
  declared: string | undefined,
): InlineFile {
  if (
    data.length > MAX_ENCODED_FILE_BYTES ||
    data.length % 4 === 1 ||
    !BASE64.test(data)
  ) {
    return { kind: "undecodable" };
  }
  const bytes = Buffer.from(data, "base64");
  // Decoding drops what it cannot read, so the way back has to give the same.
  if (
    bytes.length === 0 ||
    bytes.length > MAX_UPLOAD_BYTES ||
    bytes.toString("base64").replace(/=+$/, "") !== data.replace(/=+$/, "")
  ) {
    return { kind: "undecodable" };
  }
  const mimeType = declared?.split(";", 1)[0]?.trim().toLowerCase() ?? "";
  return declared && MEDIA_TYPE.test(mimeType) && fitsType(data, mimeType)
    ? { kind: "file", bytes, sha256: sha256(bytes), mimeType: declared }
    : { kind: "wrongType" };
}
