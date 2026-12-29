/**
 * Request body size limit.
 *
 * Next.js buffers every request body through the proxy (src/proxy.ts) and
 * TRUNCATES anything above `proxyClientMaxBodySize` (next.config.ts imports
 * this constant). A truncated multipart body fails `request.formData()`, the
 * handler then validates `{}` and the user gets "rootFolderId: Invalid
 * option ... threadId: expected string" for what was really a 47 MB upload
 * (prod 2026-11-18). Clients check attachments against this before sending,
 * the server answers an oversized Content-Length with a clear error.
 *
 * Kept dependency-free: next.config.ts loads it at build time.
 */
export const MAX_REQUEST_BODY_BYTES = 30 * 1024 * 1024;

/**
 * Hard cap the Bun front server (realtime/server/server.ts) puts on every
 * request body, chunked included (Bun answers 413 itself). It sits a little
 * above MAX_REQUEST_BODY_BYTES so a body just over the app limit still
 * reaches the handler and gets the clear "upload too big" message.
 */
export const MAX_SERVER_REQUEST_BODY_BYTES =
  MAX_REQUEST_BODY_BYTES + 2 * 1024 * 1024;

/** Room left for the JSON fields and multipart framing next to the files. */
const BODY_OVERHEAD_BYTES = 512 * 1024;

/** Largest total of file bytes one request may carry. */
export const MAX_UPLOAD_BYTES = MAX_REQUEST_BODY_BYTES - BODY_OVERHEAD_BYTES;

export function bytesToMegabytes(bytes: number): string {
  return (bytes / (1024 * 1024)).toFixed(1);
}

/** Limit as shown to users (whole MB). */
export const MAX_UPLOAD_MEGABYTES = String(
  Math.floor(MAX_REQUEST_BODY_BYTES / (1024 * 1024)),
);

/**
 * Total size of the files a request would upload. Returns the total when it
 * exceeds MAX_UPLOAD_BYTES, else null.
 */
export function getOversizedUploadBytes(
  files: ReadonlyArray<{ size: number } | null | undefined>,
): number | null {
  let total = 0;
  for (const file of files) {
    total += file?.size ?? 0;
  }
  return total > MAX_UPLOAD_BYTES ? total : null;
}

/**
 * True when a Content-Length header announces a body the proxy cannot pass
 * through intact.
 */
export function isContentLengthTooLarge(contentLength: string | null): boolean {
  if (!contentLength) {
    return false;
  }
  const bytes = Number(contentLength);
  return Number.isFinite(bytes) && bytes > MAX_REQUEST_BODY_BYTES;
}

const BODY_BYTES_PER_TURN = 4 * 1024 * 1024;
const BODY_CHUNKS_PER_TURN = 128;

/** Bound work across already-buffered chunks whose reads finish in microtasks. */
export function bodyWorkBudget(
  bytesPerTurn = BODY_BYTES_PER_TURN,
): (bytes: number) => Promise<void> | undefined {
  let bytesThisTurn = 0;
  let chunksThisTurn = 0;
  return (bytes) => {
    bytesThisTurn += bytes;
    chunksThisTurn++;
    if (bytesThisTurn < bytesPerTurn && chunksThisTurn < BODY_CHUNKS_PER_TURN) {
      return undefined;
    }
    bytesThisTurn = 0;
    chunksThisTurn = 0;
    return new Promise<void>((resolve) => {
      setImmediate(resolve);
    });
  };
}

/**
 * Reads a request body, counting bytes as they arrive. A body without a
 * Content-Length (chunked transfer) is only measurable this way; reading
 * stops and the stream is cancelled once it passes `maxBytes`.
 */
export async function readBoundedRequestBody(
  body: ReadableStream<Uint8Array> | null,
  maxBytes: number = MAX_REQUEST_BODY_BYTES,
): Promise<
  | { tooLarge: true; receivedBytes: number }
  | { tooLarge: false; bytes: Uint8Array<ArrayBuffer> }
> {
  if (!body) {
    return { tooLarge: false, bytes: new Uint8Array(0) };
  }
  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let receivedBytes = 0;
  const readBudget = bodyWorkBudget();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      receivedBytes += value.byteLength;
      if (receivedBytes > maxBytes) {
        // A cloned stream can wait for its sibling before cancellation settles.
        void reader.cancel().catch(() => undefined);
        return { tooLarge: true, receivedBytes };
      }
      chunks.push(value);
      const pause = readBudget(value.byteLength);
      if (pause) {
        await pause;
      }
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(receivedBytes);
  let offset = 0;
  const copyBudget = bodyWorkBudget();
  for (const chunk of chunks) {
    for (
      let start = 0;
      start < chunk.byteLength;
      start += BODY_BYTES_PER_TURN
    ) {
      const piece = chunk.subarray(start, start + BODY_BYTES_PER_TURN);
      bytes.set(piece, offset);
      offset += piece.byteLength;
      const pause = copyBudget(piece.byteLength);
      if (pause) {
        await pause;
      }
    }
  }
  return { tooLarge: false, bytes };
}
