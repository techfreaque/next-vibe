/**
 * Models sometimes put a download URL in inline code (backticks), which
 * renders as an unclickable span. An inline code span whose whole content is
 * one http(s) URL is a link the reader wants to click.
 */
export function inlineCodeLinkUrl(code: string): string | null {
  const trimmed = code.trim();
  if (!/^https?:\/\/\S+$/i.test(trimmed)) {
    return null;
  }
  try {
    const url = new URL(trimmed);
    return url.protocol === "http:" || url.protocol === "https:"
      ? trimmed
      : null;
  } catch {
    return null;
  }
}
