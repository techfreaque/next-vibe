/**
 * Media type of base64 image bytes, from their magic bytes.
 *
 * Providers reject an image whose declared media type does not match its
 * bytes (Anthropic: "The image was specified using the image/png media type,
 * but the image appears to be a image/jpeg image"). Generated images carry no
 * media type in the tool result and used to default to image/png, so every
 * follow-up turn after a JPEG generation failed with a 400 (prod 2026-11-14).
 */

/** Recognized type from the leading bytes (raw or base64), or null. */
export function sniffImageMediaType(data: string | Uint8Array): string | null {
  let head: string;
  try {
    // 16 base64 chars = the first 12 bytes, enough for every signature below
    head =
      typeof data === "string"
        ? atob(data.slice(0, 16))
        : String.fromCharCode(...data.subarray(0, 12));
  } catch {
    return null;
  }
  const byte = (i: number): number => head.codePointAt(i) ?? -1;
  if (byte(0) === 0x89 && head.slice(1, 4) === "PNG") {
    return "image/png";
  }
  if (byte(0) === 0xff && byte(1) === 0xd8 && byte(2) === 0xff) {
    return "image/jpeg";
  }
  if (head.startsWith("GIF8")) {
    return "image/gif";
  }
  if (head.startsWith("RIFF") && head.slice(8, 12) === "WEBP") {
    return "image/webp";
  }
  return null;
}

/**
 * The bytes decide; the declared type is only a fallback for formats the
 * sniffer does not know.
 */
export function resolveImageMediaType(
  data: string | Uint8Array,
  declared: string | null | undefined,
): string {
  return sniffImageMediaType(data) ?? declared ?? "image/png";
}

/** Storage or an HTTP server may label a PDF as generic binary data. */
export function isPdfMedia(
  declared: string | undefined,
  bytes: Uint8Array | string,
): boolean {
  if (declared?.split(";", 1)[0]?.trim().toLowerCase() === "application/pdf") {
    return true;
  }
  if (typeof bytes === "string") {
    try {
      return atob(bytes.slice(0, 8)).startsWith("%PDF-");
    } catch {
      return false;
    }
  }
  return (
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  );
}
