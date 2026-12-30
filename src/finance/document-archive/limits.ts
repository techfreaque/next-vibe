export const MAX_ORIGINAL_BYTES = 2 * 1024 * 1024;
export const MAX_ORIGINAL_BASE64_LENGTH = Math.ceil(MAX_ORIGINAL_BYTES / 3) * 4;
export const ARCHIVE_PAGE_SIZE = 25;
export const EXPORT_VOLUME_SIZE = 4;
export const ORIGINAL_ACCEPT =
  ".pdf,.xml,.jpg,.jpeg,.png,application/pdf,application/xml,text/xml,image/jpeg,image/png";

export const ORIGINAL_FILENAME =
  /^([^/\\\p{C}]{1,140})\.(pdf|xml|png|jpe?g)$/iu;

/** A short decoded file header is enough to identify files the browser can preview. */
export function originalPreviewMime(signature: string): string | undefined {
  if (signature.startsWith("%PDF-")) {
    return "application/pdf";
  }
  if (signature.startsWith("\x89PNG\r\n\x1a\n")) {
    return "image/png";
  }
  if (signature.startsWith("\xff\xd8\xff")) {
    return "image/jpeg";
  }
  return undefined;
}
