import "server-only";

import { MAX_UPLOAD_BYTES } from "next-vibe/core/route/body-limit";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { parseBase64DataUri } from "../../shared/media-generation";

/** Inline image types upload endpoints (ModelsLab base64_to_url) take as is. */
const PASSTHROUGH_INLINE_PREFIXES = [
  "data:image/png;",
  "data:image/jpeg;",
  "data:image/jpg;",
] as const;

// Private generated images reach providers as inline WebP, user uploads can be
// GIF, AVIF, TIFF and so on. Normalize every inline image that is not PNG or
// JPEG for upload endpoints that expect those, preserving dimensions and
// alpha (an animated GIF keeps its first frame). ModelsLab answered a 4.8 MB
// GIF reference with "base64 string format not supported" (prod 2026-12-15).
export async function prepareInlineFrameImage(
  url: string,
  logger: EndpointLogger,
  conversionFailureMessage: string,
): Promise<string> {
  if (
    !url.startsWith("data:image/") ||
    PASSTHROUGH_INLINE_PREFIXES.some((prefix) => url.startsWith(prefix))
  ) {
    return url;
  }
  const inline = parseBase64DataUri(url);
  if (!inline || inline.base64.length > Math.ceil(MAX_UPLOAD_BYTES / 3) * 4) {
    return url;
  }
  try {
    const { default: sharp } = await import("sharp");
    const png = await sharp(Buffer.from(inline.base64, "base64"), {
      limitInputPixels: 16_777_216,
    })
      .autoOrient()
      .png()
      .toBuffer();
    if (png.length <= MAX_UPLOAD_BYTES) {
      return `data:image/png;base64,${png.toString("base64")}`;
    }
  } catch (error) {
    logger.warn(conversionFailureMessage, {
      reason: parseError(error).message,
      mimeType: url.slice(5, url.indexOf(";")),
      base64Chars: inline.base64.length,
    });
  }
  return url;
}
