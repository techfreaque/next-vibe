/**
 * Incremental newline-delimited frame buffer for child-process stdout streams.
 *
 * Accumulates incoming chunks in an array and scans only each newly arrived
 * chunk for "\n", joining buffered chunks once per completed line. This keeps
 * multi-megabyte JSON protocol lines O(N) in time and memory instead of
 * repeatedly flattening growing rope strings via `buffer += chunk; buffer.indexOf("\n")`.
 */
export class LineFrameBuffer {
  private readonly chunks: string[] = [];
  private readonly lines: string[] = [];
  private pendingBytes = 0;

  /** Append a UTF-8 stdout chunk and extract any completed lines. */
  push(chunk: string): void {
    if (chunk.length === 0) {
      return;
    }
    let nl = chunk.indexOf("\n");
    if (nl === -1) {
      this.chunks.push(chunk);
      this.pendingBytes += Buffer.byteLength(chunk);
      return;
    }
    const firstPart = chunk.slice(0, nl);
    if (this.chunks.length > 0) {
      if (firstPart.length > 0) {
        this.chunks.push(firstPart);
      }
      this.lines.push(this.chunks.join(""));
      this.chunks.length = 0;
      this.pendingBytes = 0;
    } else {
      this.lines.push(firstPart);
    }
    let start = nl + 1;
    while (start < chunk.length) {
      nl = chunk.indexOf("\n", start);
      if (nl === -1) {
        const tail = chunk.slice(start);
        this.chunks.push(tail);
        this.pendingBytes = Buffer.byteLength(tail);
        return;
      }
      this.lines.push(chunk.slice(start, nl));
      start = nl + 1;
    }
  }

  /** Pop the next completed line, or undefined when none is ready. */
  shiftLine(): string | undefined {
    return this.lines.shift();
  }

  /** UTF-8 byte length of the currently buffered incomplete line. */
  get bufferedBytes(): number {
    return this.pendingBytes;
  }

  /** Discard all buffered chunks and queued lines. */
  clear(): void {
    this.chunks.length = 0;
    this.lines.length = 0;
    this.pendingBytes = 0;
  }
}
