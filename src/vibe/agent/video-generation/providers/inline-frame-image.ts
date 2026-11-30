import "server-only";

import { MAX_UPLOAD_BYTES } from "next-vibe/core/route/body-limit";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { parseBase64DataUri } from "../../shared/media-generation";

// Private generated images reach providers as inline WebP. Normalize them for
// upload endpoints that expect PNG or JPEG, preserving dimensions and alpha.
export async function prepareInlineFrameImage(
  url: string,
  logger: EndpointLogger,
  conversionFailureMessage: string,
): Promise<string> {
  if (!url.startsWith("data:image/webp;")) {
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
    });
  }
  return url;
}
