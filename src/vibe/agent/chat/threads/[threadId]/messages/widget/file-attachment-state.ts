/**
 * An incognito attachment whose inline bytes were dropped to keep the browser
 * storage under its quota: no URL and no data left to show.
 */
export function isTrimmedIncognitoAttachment(attachment: {
  url: string;
  data?: string;
}): boolean {
  return !attachment.url && !attachment.data;
}

/**
 * Only retry network-fetched attachment URLs (root-relative or http/https).
 * Local blob:/data: URLs cannot benefit from a network retry.
 */
export function canRetryAttachmentImageUrl(url: string | null): boolean {
  if (!url) {
    return false;
  }
  return (
    url.startsWith("/") ||
    url.startsWith("https://") ||
    url.startsWith("http://")
  );
}
