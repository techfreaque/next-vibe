/**
 * Only render markdown media elements when `src` is a concrete URL or root path.
 * Bare relative placeholders (e.g. `BASE/foo.webp` written by a model) resolve
 * against the active chat route (`/pl-GLOBAL/threads/private/BASE/...`), always
 * 404 with HTML, and produce broken-image icons plus resource-load error logs.
 */
export function isRenderableMarkdownMediaSrc(src: string): boolean {
  const trimmed = src.trim();
  if (!trimmed) {
    return false;
  }
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed.length > 1;
  }
  if (/^(?:blob:|data:(?:image|video)\/)/i.test(trimmed)) {
    return true;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      return Boolean(parsed.hostname);
    } catch {
      return false;
    }
  }
  return false;
}
