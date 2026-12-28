import { Readable } from "node:stream";

import { z } from "zod";

const webByteChunkSchema = z.instanceof(Uint8Array);

export function streamS3NodeBody(
  source: Readable,
): ReadableStream<Uint8Array<ArrayBuffer>> {
  const chunks: AsyncIterator<Uint8Array | string, undefined> =
    source[Symbol.asyncIterator]();
  let cancelled = false;

  return new ReadableStream({
    async pull(controller): Promise<void> {
      const chunk = await chunks.next();
      // Node's event-driven adapter can enqueue a late ChecksumStream chunk
      // after cancellation. Recheck before touching the Web stream.
      if (cancelled) {
        return;
      }
      if (chunk.done) {
        controller.close();
      } else if (chunk.value instanceof Uint8Array) {
        controller.enqueue(new Uint8Array(chunk.value));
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
        const { buffer, byteOffset, byteLength } = parsed.data;
        controller.enqueue(
          buffer instanceof ArrayBuffer
            ? new Uint8Array(buffer, byteOffset, byteLength)
            : new Uint8Array(parsed.data),
        );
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
