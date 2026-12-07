import { createHash } from "node:crypto";

import { MAX_ORIGINAL_BASE64_LENGTH, MAX_ORIGINAL_BYTES } from "./limits";

export function sha256(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function detectFormat(
  bytes: Buffer,
): { mimeType: string; extension: string } | null {
  if (bytes.subarray(0, 5).toString("latin1") === "%PDF-") {
    return { mimeType: "application/pdf", extension: "pdf" };
  }
  if (bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") {
    return { mimeType: "image/png", extension: "png" };
  }
  if (bytes.subarray(0, 3).toString("hex") === "ffd8ff") {
    return { mimeType: "image/jpeg", extension: "jpg" };
  }
  const xml = bytes.toString("utf8");
  if (
    Buffer.from(xml, "utf8").equals(bytes) &&
    /^\s*<(?:\?xml\s|[a-z_])/iu.test(xml) &&
    !/<!\s*(?:DOCTYPE|ENTITY)\b/iu.test(xml) &&
    !xml.includes("\u0000") &&
    !/<\s*(?:html|script|svg)\b/iu.test(xml)
  ) {
    return { mimeType: "application/xml", extension: "xml" };
  }
  return null;
}

interface OriginalUpload {
  bytes: Buffer;
  sha256: string;
  filename: string;
  mimeType: string;
  extension: string;
}

/** Decode the platform file field without modifying the source bytes. */
export function readOriginal(
  contents: string,
  name: string,
): OriginalUpload | null {
  if (!contents || contents.length > MAX_ORIGINAL_BASE64_LENGTH) {
    return null;
  }
  const bytes = Buffer.from(contents, "base64");
  if (
    !bytes.length ||
    bytes.length > MAX_ORIGINAL_BYTES ||
    bytes.toString("base64") !== contents
  ) {
    return null;
  }
  const format = detectFormat(bytes);
  const match = /^([^/\\\p{C}]{1,140})\.(pdf|xml|png|jpe?g)$/iu.exec(name);
  if (
    !format ||
    !match?.[2] ||
    match[2].toLowerCase().replace(/^jpeg$/u, "jpg") !== format.extension
  ) {
    return null;
  }
  return {
    bytes,
    sha256: sha256(bytes),
    filename: name,
    mimeType: format.mimeType,
    extension: format.extension,
  };
}
