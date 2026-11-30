import type { Readable } from "node:stream";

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
