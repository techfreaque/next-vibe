/**
 * Phone photos ride to the server inside the send request (form-data). A
 * 17.6 MB upload over a cellular uplink died at 98% and again on the resend
 * (prod 2026-12-15, ai-stream POST, tab hidden during the request), and a
 * 1.87 MB photo never arrived over an uplink running at 2-10 KB/s that
 * dropped after ~110-140 s on each of three tries (prod kFmo4rJKgq-5Ab6F
 * 2026-12-18): the longer the upload, the likelier the connection or the tab
 * goes away first. A photo of 1 MB or more is replaced by a 2048 px copy at
 * high JPEG/WebP quality as soon as it is attached (EXIF rotation baked in,
 * PNG stays PNG with its alpha). Vision models scale inputs to about
 * 1.5-2k px, so the copy keeps all they use at a 3-4x smaller upload. Small
 * images, other formats, a copy that is not smaller and anything the browser
 * cannot re-encode stay as picked. Studio reference uploads do not pass
 * through here and keep their original bytes.
 */

import { downscaleIncognitoImage } from "../../../chat/incognito/downscale-image";

/** Images below this size upload fast enough; keep their original bytes. */
export const ATTACHMENT_DOWNSCALE_MIN_BYTES = 1024 * 1024;
/** Long edge of the replacement copy: what vision models read. */
export const ATTACHMENT_DOWNSCALE_MAX_EDGE_PX = 2048;
/** Encoder quality of the copy for lossy formats (JPEG/WebP). */
export const ATTACHMENT_DOWNSCALE_QUALITY = 0.9;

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
      ATTACHMENT_DOWNSCALE_QUALITY,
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
