import "server-only";

export type UnlimitedStreamInit = {
  method: string;
  body: string;
  headers?: HeadersInit;
  signal?: AbortSignal | null;
};

export type UnlimitedStreamFetch = (
  input: string | URL,
  init: UnlimitedStreamInit,
) => Promise<Response>;

let unlimitedNodeStreamFetch: Promise<UnlimitedStreamFetch> | undefined;

/**
 * The production Next.js server runs on Node, whose global fetch is a built-in
 * undici with a hidden 300 s headers timeout and a hidden 300 s body-idle
 * timeout (UND_ERR_HEADERS_TIMEOUT / UND_ERR_BODY_TIMEOUT, surfaced as
 * "TypeError: terminated"). Bun's `timeout: false` does not reach it. A
 * supplier that stays quiet for five minutes is not a dead connection, so a
 * streaming request goes through undici's own fetch with both timers off. It
 * must be the same undici copy that owns the dispatcher: Node's built-in fetch
 * rejects a dispatcher from the npm package (UND_ERR_INVALID_ARG). The run's
 * abort signal, TCP keep-alive and the stall breaker end a truly dead stream.
 */
export function loadUnlimitedNodeStreamFetch(): Promise<UnlimitedStreamFetch> {
  unlimitedNodeStreamFetch ??= import("undici").then(
    ({ Agent, fetch: undiciFetch }) => {
      const dispatcher = new Agent({ bodyTimeout: 0, headersTimeout: 0 });
      return async (input, init): Promise<Response> => {
        const received = await undiciFetch(input, {
          method: init.method,
          body: init.body,
          headers: Object.fromEntries(new Headers(init.headers)),
          signal: init.signal,
          dispatcher,
        });
        const reader = received.body?.getReader();
        // Re-wrap the body so an undici read error reaches the caller as is.
        const body = reader
          ? new ReadableStream<Uint8Array>(
              {
                async pull(controller): Promise<void> {
                  const chunk = await reader.read();
                  if (chunk.done) {
                    controller.close();
                  } else {
                    controller.enqueue(chunk.value);
                  }
                },
                cancel: (reason): Promise<void> => reader.cancel(reason),
              },
              { highWaterMark: 0 },
            )
          : null;
        const response = new Response(body, {
          status: received.status,
          statusText: received.statusText,
          headers: Object.fromEntries(received.headers),
        });
        Object.defineProperties(response, {
          url: { value: received.url },
          redirected: { value: received.redirected },
          type: { value: received.type },
        });
        return response;
      };
    },
  );
  return unlimitedNodeStreamFetch;
}
