/**
 * Chunked buffer copy and concatenation that yields to the event loop between
 * slices so multi-MB IMAP bodies and worker transfers do not fault thousands
 * of pages synchronously on the main thread (prod [EventLoop] y37fecNU 12-20
 * 15:16: 437 ms stall / 14,866 minor faults across Buffer.concat + ownBuffer).
 */

import "server-only";

export const BUFFER_COPY_SLICE_BYTES = 256 * 1024;

function yieldToEventLoop(): Promise<void> {
  return new Promise<void>((resolve) => {
    setImmediate(resolve);
  });
}

/**
 * Copy bytes into an ArrayBuffer of their own (transferable to a Worker),
 * yielding every {@link BUFFER_COPY_SLICE_BYTES} for multi-MB payloads.
 */
export async function ownBufferChunked(
  bytes: Uint8Array,
  sliceBytes = BUFFER_COPY_SLICE_BYTES,
): Promise<ArrayBuffer> {
  const own = new ArrayBuffer(bytes.byteLength);
  const target = new Uint8Array(own);
  if (bytes.byteLength <= sliceBytes) {
    target.set(bytes);
    return own;
  }
  for (let offset = 0; offset < bytes.byteLength; offset += sliceBytes) {
    const end = Math.min(offset + sliceBytes, bytes.byteLength);
    target.set(bytes.subarray(offset, end), offset);
    if (end < bytes.byteLength) {
      await yieldToEventLoop();
    }
  }
  return own;
}

/**
 * Concatenate chunks into one Buffer, yielding every
 * {@link BUFFER_COPY_SLICE_BYTES} when the combined body exceeds one slice.
 */
export async function concatBuffersChunked(
  chunks: readonly Uint8Array[],
  sliceBytes = BUFFER_COPY_SLICE_BYTES,
): Promise<Buffer> {
  if (chunks.length === 0) {
    return Buffer.alloc(0);
  }
  if (chunks.length === 1) {
    const only = chunks[0];
    return Buffer.isBuffer(only)
      ? only
      : Buffer.from(only.buffer, only.byteOffset, only.byteLength);
  }
  let totalLength = 0;
  for (const chunk of chunks) {
    totalLength += chunk.byteLength;
  }
  if (totalLength <= sliceBytes) {
    return Buffer.concat(chunks, totalLength);
  }
  const out = Buffer.allocUnsafe(totalLength);
  let outOffset = 0;
  let bytesSinceYield = 0;
  for (const chunk of chunks) {
    let chunkOffset = 0;
    while (chunkOffset < chunk.byteLength) {
      const remainingBudget = sliceBytes - bytesSinceYield;
      const take = Math.min(chunk.byteLength - chunkOffset, remainingBudget);
      out.set(chunk.subarray(chunkOffset, chunkOffset + take), outOffset);
      chunkOffset += take;
      outOffset += take;
      bytesSinceYield += take;
      if (bytesSinceYield >= sliceBytes && outOffset < totalLength) {
        bytesSinceYield = 0;
        await yieldToEventLoop();
      }
    }
  }
  return out;
}
