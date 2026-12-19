/**
 * Default character cap for JSON `cortex-read` responses (AI tools, UI previews).
 * Large virtual thread files (1-3 MB) previously entered `chat_messages.metadata`
 * and Redis/WS broadcasts verbatim, stalling the Bun WS proxy event loop
 * (prod 9IkJ-zjqy 2026-12-14 05:21 UTC: 1.1 MB frame -> 181 ms main-thread CPU).
 * Full raw downloads (`?download=true`) pass `maxChars: Infinity`.
 */
export const CORTEX_READ_MAX_CHARS = 128_000;

/**
 * Smallest page an explicit maxLines reads. Every page is a model step that
 * re-sends the whole prompt: GLM 5.3 paged four 1-2 KB memory notes with
 * maxLines 1, 4, 6 and 10 plus startLine follow-ups, eight steps of a
 * 90-108k-token prompt for about 5 KB of text (prod 2026-12-19 T-159).
 * A short file now comes whole in the first call; long files still page.
 * An explicit startLine..endLine range (cortex-edit's shape) stays exact.
 */
export const MIN_READ_PAGE_LINES = 200;

/** A read starts at a one-based line number and optionally limits the count. */
export interface ReadLineRange {
  startLine?: number;
  maxLines?: number;
  maxChars?: number;
}

export function readLineRange(
  content: string,
  { startLine = 1, maxLines, maxChars = CORTEX_READ_MAX_CHARS }: ReadLineRange,
): { content: string; truncated: boolean } {
  if (startLine === 1 && maxLines === undefined && content.length <= maxChars) {
    return { content, truncated: false };
  }
  const lines = content.split("\n");
  const first = startLine - 1;
  const end = maxLines === undefined ? lines.length : first + maxLines;
  const sliced = lines.slice(first, end).join("\n");
  const lineTruncated = first > 0 || end < lines.length;
  if (sliced.length <= maxChars) {
    return {
      content: sliced,
      truncated: lineTruncated,
    };
  }
  const lastNewline = sliced.lastIndexOf("\n", maxChars);
  const cutAt =
    lastNewline >= Math.floor(maxChars * 0.8) ? lastNewline : maxChars;
  return {
    content: sliced.slice(0, cutAt).toWellFormed(),
    truncated: true,
  };
}
