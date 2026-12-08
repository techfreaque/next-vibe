/**
 * Gzip for the TanStack production server's dynamic responses (SSR HTML,
 * server function results), like Next's built-in `compress`. Static files are
 * precompressed at build time (Nitro `compressPublicAssets`), so this only
 * sees responses the app renders.
 *
 * Streamed HTML stays streamed: every chunk is flushed with Z_SYNC_FLUSH, so a
 * Suspense boundary's HTML reaches the browser as soon as React writes it.
 */

import "server-only";

import { constants, createGzip } from "node:zlib";

const COMPRESSIBLE =
  /^(?:text\/|application\/(?:json|javascript|xml|x-ndjson|manifest\+json)|image\/svg\+xml)/i;
/** Below this a known-length body is not worth a gzip frame (Next uses 1 KB). */
const MIN_BYTES = 1024;

function acceptsGzip(request: Request): boolean {
  return (request.headers.get("accept-encoding") ?? "")
    .split(",")
    .some((entry) => {
      const [name, ...parameters] = entry.split(";");
      if (name?.trim().toLowerCase() !== "gzip") {
        return false;
      }
      const quality = parameters
        .map((parameter) => parameter.trim().split("="))
        .find(([key]) => key?.toLowerCase() === "q")?.[1];
      return quality === undefined || Number(quality) > 0;
    });
}

function shouldCompress(request: Request, response: Response): boolean {
  if (
    request.method === "HEAD" ||
    !response.body ||
    response.status === 204 ||
    response.status === 304 ||
    response.headers.has("content-encoding") ||
    !acceptsGzip(request)
  ) {
    return false;
  }
  const type = response.headers.get("content-type") ?? "";
  // Event streams must reach the client unbuffered and unframed.
  if (!COMPRESSIBLE.test(type) || type.startsWith("text/event-stream")) {
    return false;
  }
  if (/\bno-transform\b/i.test(response.headers.get("cache-control") ?? "")) {
    return false;
  }
  const length = Number(response.headers.get("content-length"));
  return !(Number.isFinite(length) && length > 0 && length < MIN_BYTES);
}

function gzipStream(
  body: ReadableStream<Uint8Array>,
): ReadableStream<Uint8Array> {
  const gzip = createGzip({ level: 6 });
  const reader = body.getReader();
  let pending: Buffer[] = [];
  gzip.on("data", (chunk: Buffer) => {
    pending.push(chunk);
  });
  // One output chunk per input chunk: everything zlib produced up to the flush.
  const drain = (): Uint8Array => {
    const out = new Uint8Array(Buffer.concat(pending));
    pending = [];
    return out;
  };
  return new ReadableStream<Uint8Array>({
    async pull(controller): Promise<void> {
      const { done, value } = await reader.read();
      if (done) {
        // The gzip trailer is emitted after the writable side finishes: wait
        // for the readable side to end.
        await new Promise<void>((resolve, reject) => {
          gzip.once("error", reject);
          gzip.once("end", () => resolve());
          gzip.end();
        });
        const tail = drain();
        if (tail.byteLength > 0) {
          controller.enqueue(tail);
        }
        controller.close();
        return;
      }
      await new Promise<void>((resolve) => {
        gzip.write(value);
        gzip.flush(constants.Z_SYNC_FLUSH, () => resolve());
      });
      controller.enqueue(drain());
    },
    async cancel(reason): Promise<void> {
      gzip.destroy();
      await reader.cancel(reason);
    },
  });
}

export function compressResponse(
  request: Request,
  response: Response,
): Response {
  if (!shouldCompress(request, response) || !response.body) {
    return response;
  }
  const headers = new Headers(response.headers);
  headers.set("content-encoding", "gzip");
  headers.delete("content-length");
  headers.append("vary", "Accept-Encoding");
  return new Response(gzipStream(response.body), {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
