import { setImmediate as yieldToEventLoop } from "node:timers/promises";

/** The event loop gets a turn after this many copied bytes. */
export const BYTES_PER_TURN = 1024 * 1024;

/**
 * `Buffer.concat` for bodies that can be large: a file read from storage or
 * downloaded from the web.
 *
 * Joining writes the whole body into fresh memory. On prod that took 7 to 17 ms
 * per MB (pauses of 2026-12-27), so one 72 MB file held every other request for
 * about a second. The copy is the same here, but other work runs in between.
 *
 * With `byteLength` each chunk goes to its place as it arrives, so the body is
 * in memory once. A body of any other length is then an error: a file that
 * broke off must never pass as complete.
 */
export async function joinInTurns(
  chunks: Iterable<Uint8Array> | AsyncIterable<Uint8Array>,
  byteLength?: number,
): Promise<Buffer<ArrayBuffer>> {
  if (byteLength === undefined) {
    const received: Uint8Array[] = [];
    let total = 0;
    for await (const chunk of chunks) {
      received.push(chunk);
      total += chunk.byteLength;
    }
    return joinInTurns(received, total);
  }
  // Fresh pages are filled by the kernel on first write, so not all at once.
  const joined = Buffer.allocUnsafeSlow(byteLength);
  let offset = 0;
  let copiedThisTurn = 0;
  for await (const chunk of chunks) {
    if (offset + chunk.byteLength > byteLength) {
      return Promise.reject(
        new Error(`Body is longer than its ${String(byteLength)} bytes`),
      );
    }
    for (let start = 0; start < chunk.byteLength; start += BYTES_PER_TURN) {
      if (copiedThisTurn >= BYTES_PER_TURN) {
        await yieldToEventLoop();
        copiedThisTurn = 0;
      }
      const slice = chunk.subarray(start, start + BYTES_PER_TURN);
      joined.set(slice, offset);
      offset += slice.byteLength;
      copiedThisTurn += slice.byteLength;
    }
  }
  return offset === byteLength
    ? joined
    : Promise.reject(
        new Error(
          `Body ended after ${String(offset)} of ${String(byteLength)} bytes`,
        ),
      );
}
