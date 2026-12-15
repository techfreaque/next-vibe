/**
 * Phone photos ride to the server inside the send request (form-data). A
 * 17.6 MB upload over a cellular uplink died at 98% and again on the resend
 * (prod 2026-12-15, ai-stream POST, tab hidden during the request): the
 * longer the upload, the likelier the connection or the tab goes away first.
 * Providers scale image inputs down to about 2048 px anyway, so a large photo
 * is replaced by a 2048 px copy as soon as it is attached. Small images, other
 * formats and anything the browser cannot re-encode stay as picked.
 */

import { downscaleIncognitoImage } from "../../../chat/incognito/downscale-image";

/** Images below this size upload fast enough; keep their original bytes. */
export const ATTACHMENT_DOWNSCALE_MIN_BYTES = 3 * 1024 * 1024;

/** A smaller copy of a large image, or null when the original stays. */
export async function downscaleLargeAttachment(
  file: File,
): Promise<File | null> {
  if (
    file.size < ATTACHMENT_DOWNSCALE_MIN_BYTES ||
    !file.type.startsWith("image/")
  ) {
    return null;
  }
  try {
    const scaled = await downscaleIncognitoImage(file);
    return scaled
      ? new File([scaled.blob], file.name, {
          type: scaled.mimeType,
          lastModified: file.lastModified,
        })
      : null;
  } catch {
    return null;
  }
}
