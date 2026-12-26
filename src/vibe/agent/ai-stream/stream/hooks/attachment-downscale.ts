/**
 * Photos ride to the server inside the send request (form-data). A 17.6 MB
 * upload over a cellular uplink died at 98% and again on the resend (prod
 * 2026-12-15, ai-stream POST, tab hidden during the request), and a 1.87 MB
 * photo never arrived over an uplink running at 2-10 KB/s that dropped after
 * ~110-140 s on each of three tries (prod kFmo4rJKgq-5Ab6F 2026-12-18): the
 * longer the upload, the likelier the connection or the tab goes away first.
 * An image of 1 MB or more is replaced by a copy of at most 2048 px at high
 * JPEG/WebP quality (EXIF rotation baked in). A PNG without transparency
 * becomes a JPEG: resizing alone left them the heaviest uploads (prod
 * 2026-12-20..26: 349 of 1,014 PNGs were still over 1 MB, 39 of 844 JPEGs).
 * Vision models scale inputs to about 1.5-2k px, so the copy keeps all they
 * use. Small images, transparent pixels, animations, other formats, a copy
 * that is not smaller and anything the browser cannot re-encode stay as they
 * are. Studio reference uploads do not pass through here and keep their
 * original bytes.
 */

import { downscaleIncognitoImage } from "../../../chat/incognito/downscale-image";

/** Images below this size upload fast enough; keep their original bytes. */
export const ATTACHMENT_DOWNSCALE_MIN_BYTES = 1024 * 1024;
/** Long edge of the replacement copy: what vision models read. */
export const ATTACHMENT_DOWNSCALE_MAX_EDGE_PX = 2048;
/** Encoder quality of the copy for lossy formats (JPEG/WebP). */
export const ATTACHMENT_DOWNSCALE_QUALITY = 0.9;

/**
 * One encode per picked file: the composer starts it when the file is
 * attached, and a send that comes before it ends waits for the same copy. A
 * copy maps to null, so it is never encoded a second time.
 */
const copies = new WeakMap<File, Promise<File | null>>();

async function encodeCopy(file: File): Promise<File | null> {
  try {
    const scaled = await downscaleIncognitoImage(
      file,
      ATTACHMENT_DOWNSCALE_MAX_EDGE_PX,
      ATTACHMENT_DOWNSCALE_QUALITY,
      true,
    );
    if (!scaled) {
      return null;
    }
    // The chat shows the picked name, so the copy keeps it. Storage names the
    // stored file after its real type (storage/download-name.ts).
    const copy = new File([scaled.blob], file.name, {
      type: scaled.mimeType,
      lastModified: file.lastModified,
    });
    copies.set(copy, Promise.resolve(null));
    return copy;
  } catch {
    return null;
  }
}

/** A smaller copy of a large image, or null when the original stays. */
export function downscaleLargeAttachment(file: File): Promise<File | null> {
  if (
    file.size < ATTACHMENT_DOWNSCALE_MIN_BYTES ||
    !file.type.startsWith("image/")
  ) {
    return Promise.resolve(null);
  }
  const started = copies.get(file);
  if (started) {
    return started;
  }
  const copy = encodeCopy(file);
  copies.set(file, copy);
  return copy;
}

/**
 * The files a message uploads. Every message with files passes here (send,
 * edit, reply, regenerate), so one sent before the composer swapped its photo
 * and files picked outside the composer go out as the smaller copy too.
 */
export async function downscaleAttachmentsForUpload(
  files: File[] | undefined,
): Promise<File[] | undefined> {
  return files
    ? Promise.all(
        files.map(
          async (file) => (await downscaleLargeAttachment(file)) ?? file,
        ),
      )
    : files;
}
