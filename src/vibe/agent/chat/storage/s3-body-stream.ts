import { Readable } from "node:stream";
import { setImmediate as yieldToEventLoop } from "node:timers/promises";

import { z } from "zod";

import { BYTES_PER_TURN } from "../../media/shared/join-in-turns";

const webByteChunkSchema = z.instanceof(Uint8Array);

/** The same memory where the type allows it: a copy fills fresh pages. */
function asArrayBufferView(chunk: Uint8Array): Uint8Array<ArrayBuffer> {
  const { buffer, byteOffset, byteLength } = chunk;
  return buffer instanceof ArrayBuffer
    ? new Uint8Array(buffer, byteOffset, byteLength)
    : new Uint8Array(chunk);
}

/**
 * The storage is on the same host and answers faster than a timer gets its
 * turn, so a large file held the renderer for a second (prod 2026-12-31 16:54).
 * Other work runs after every {@link BYTES_PER_TURN}.
 */
export function streamS3NodeBody(
  source: Readable,
): ReadableStream<Uint8Array<ArrayBuffer>> {
  const chunks: AsyncIterator<Uint8Array | string, undefined> =
    source[Symbol.asyncIterator]();
  let cancelled = false;
  let bytesThisTurn = 0;

  return new ReadableStream({
    async pull(controller): Promise<void> {
      if (bytesThisTurn >= BYTES_PER_TURN) {
        bytesThisTurn = 0;
        await yieldToEventLoop();
      }
      const chunk = await chunks.next();
      // Node's event-driven adapter can enqueue a late ChecksumStream chunk
      // after cancellation. Recheck before touching the Web stream.
      if (cancelled) {
        return;
      }
      if (chunk.done) {
        controller.close();
      } else if (chunk.value instanceof Uint8Array) {
        bytesThisTurn += chunk.value.byteLength;
        controller.enqueue(asArrayBufferView(chunk.value));
      } else {
        source.destroy();
        controller.error(new TypeError("S3 body emitted a non-byte chunk"));
      }
    },
    cancel(): void {
      cancelled = true;
      source.destroy();
    },
  });
}

/** The SDK's Web stream has no declared chunk type. */
export function streamS3WebBody(
  source: ReadableStream,
): ReadableStream<Uint8Array<ArrayBuffer>> {
  return source.pipeThrough(
    new TransformStream({
      transform(
        chunk,
        controller: TransformStreamDefaultController<Uint8Array<ArrayBuffer>>,
      ) {
        const parsed = webByteChunkSchema.safeParse(chunk);
        if (!parsed.success) {
          controller.error(new TypeError("S3 body emitted a non-byte chunk"));
          return;
        }
        controller.enqueue(asArrayBufferView(parsed.data));
      },
    }),
  );
}

/** The chunks of an object body: the SDK returns a Node or a Web stream. */
export function s3BodyChunks(
  body: Readable | { transformToWebStream: () => ReadableStream },
): AsyncIterable<Uint8Array> {
  return body instanceof Readable
    ? body
    : streamS3WebBody(body.transformToWebStream());
}
