/**
 * Phone photos ride to the server inside the send request (form-data). A
 * 17.6 MB upload over a cellular uplink died at 98% and again on the resend
 * (prod 2026-12-15, ai-stream POST, tab hidden during the request): the
 * longer the upload, the likelier the connection or the tab goes away first.
 * A photo of 8 MB or more is replaced by a 4096 px copy as soon as it is
 * attached (EXIF rotation baked in, PNG stays PNG with its alpha). Small images, other
 * formats and anything the browser cannot re-encode stay as picked.
 */

import { downscaleIncognitoImage } from "../../../chat/incognito/downscale-image";

/** Images below this size upload fast enough; keep their original bytes. */
export const ATTACHMENT_DOWNSCALE_MIN_BYTES = 8 * 1024 * 1024;
/**
 * Long edge of the replacement copy. 4096 px keeps detail for zoom and
 * editing (the incognito store uses 2048 px, it resends the copy every turn).
 */
export const ATTACHMENT_DOWNSCALE_MAX_EDGE_PX = 4096;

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
    const scaled = await downscaleIncognitoImage(
      file,
      ATTACHMENT_DOWNSCALE_MAX_EDGE_PX,
    );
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
