import { Readable } from "node:stream";

import type { ServiceInputTypes } from "@aws-sdk/client-s3";

/** One write to the socket. */
const WRITE_BYTES = 64 * 1024;
/** The event loop gets a turn after this many bytes, even on a fast link. */
const BYTES_PER_TURN = 1024 * 1024;

async function* bodySlices(bytes: Uint8Array): AsyncGenerator<Buffer> {
  for (let start = 0; start < bytes.byteLength; start += WRITE_BYTES) {
    if (start > 0 && start % BYTES_PER_TURN === 0) {
      await new Promise<void>((resolve) => {
        setImmediate(resolve);
      });
    }
    yield Buffer.from(
      bytes.buffer,
      bytes.byteOffset + start,
      Math.min(WRITE_BYTES, bytes.byteLength - start),
    );
  }
}

/**
 * A signed S3 request whose large body is written to the socket slice by slice.
 *
 * The SDK hands a Buffer to `request.end()`, and node:net then copies the whole
 * body twice in one go (header + body joined, then the unsent rest buffered).
 * Prod S1 2026-12-27 21:57:34: one upload copied 72 MB of fresh memory that way
 * and held the event loop for 1,048 ms, past the edge readiness deadline.
 *
 * Runs per attempt, below signing and retries: those still see the Buffer, so a
 * retry sends the whole body again and the content length is already set.
 */
export function withSlicedBody<TArgs extends { input: ServiceInputTypes }>(
  args: TArgs,
): TArgs {
  if (
    !("request" in args) ||
    typeof args.request !== "object" ||
    args.request === null ||
    !("body" in args.request) ||
    !(args.request.body instanceof Uint8Array) ||
    args.request.body.byteLength <= WRITE_BYTES
  ) {
    return args;
  }
  return {
    ...args,
    request: {
      ...args.request,
      body: Readable.from(bodySlices(args.request.body), {
        objectMode: false,
        highWaterMark: WRITE_BYTES,
      }),
    },
  };
}
