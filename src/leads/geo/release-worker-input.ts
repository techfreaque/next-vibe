import { setImmediate as yieldToEventLoop } from "node:timers/promises";

export const RELEASE_WORKER_PIECE_SIZE = 256 * 1024;

/** Prepare transferable input without encoding or copying the whole release on the serving thread. */
export async function releaseWorkerInput(
  input: string | Buffer,
): Promise<Uint8Array<ArrayBuffer>[]> {
  const pieces: Uint8Array<ArrayBuffer>[] = [];
  const encoder = new TextEncoder();
  for (let start = 0; start < input.length;) {
    let end = Math.min(start + RELEASE_WORKER_PIECE_SIZE, input.length);
    if (typeof input === "string") {
      const last = input.charCodeAt(end - 1);
      if (end < input.length && last >= 0xd800 && last <= 0xdbff) {
        end -= 1;
      }
      pieces.push(encoder.encode(input.slice(start, end)));
    } else {
      pieces.push(new Uint8Array(input.subarray(start, end)));
    }
    start = end;
    if (start < input.length) {
      await yieldToEventLoop();
    }
  }
  return pieces;
}
