/**
 * JSON previews also enter tool result storage and realtime broadcasts.
 * Downloads pass an unbounded limit because they return the file directly.
 */
export const CORTEX_READ_MAX_BYTES = 128_000;

export interface ReadLineRange {
  startLine?: number;
  startByte?: number;
  maxLines?: number;
  maxBytes?: number;
}

interface ReadPosition {
  startLine: number;
  startByte: number;
}

interface ReadPage {
  firstLine: number;
  lastLine: number;
  returnedBytes: number;
  next?: ReadPosition;
}

/** Find the UTF-8 character boundary at or before a byte offset. */
function utf8Boundary(bytes: Buffer, offset: number): number {
  while (offset > 0 && ((bytes[offset] ?? 0) & 0xc0) === 0x80) {
    offset--;
  }
  return offset;
}

export function readLineRange(
  content: string,
  {
    startLine = 1,
    startByte = 0,
    maxLines,
    maxBytes = CORTEX_READ_MAX_BYTES,
  }: ReadLineRange,
): {
  content: string;
  truncated: boolean;
  totalLines: number;
  page?: ReadPage;
} {
  const lines = content.split("\n");
  const totalLines = lines.length;
  const firstLine = lines[startLine - 1];
  if (firstLine === undefined || startByte > Buffer.byteLength(firstLine)) {
    return { content: "", truncated: true, totalLines };
  }
  const end = Math.min(totalLines, startLine - 1 + (maxLines ?? totalLines));
  const selected = Buffer.from(lines.slice(startLine - 1, end).join("\n"));
  if (utf8Boundary(selected, startByte) !== startByte) {
    return { content: "", truncated: true, totalLines };
  }
  const from = startByte;
  const bounded = selected.length - from > maxBytes;
  const lastNewline = bounded
    ? selected.lastIndexOf(0x0a, from + maxBytes)
    : -1;
  const cutAtLine = bounded && lastNewline >= from;
  const to = bounded
    ? cutAtLine
      ? lastNewline
      : utf8Boundary(selected, from + maxBytes)
    : selected.length;
  const excerpt = selected.toString("utf8", from, to);
  const lastLine = startLine + excerpt.split("\n").length - 1;
  let next: ReadPosition | undefined;
  if (cutAtLine) {
    next = { startLine: lastLine + 1, startByte: 0 };
  } else if (bounded) {
    next = { startLine: lastLine, startByte: to };
  } else if (end < totalLines) {
    next = { startLine: end + 1, startByte: 0 };
  }
  return {
    content: excerpt,
    truncated: startLine > 1 || from > 0 || next !== undefined,
    totalLines,
    page: {
      firstLine: startLine,
      lastLine,
      returnedBytes: to - from,
      next,
    },
  };
}
