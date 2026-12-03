/**
 * In-flight HTTP request counter for the deploy drain.
 *
 * A drain-based rolling deploy waits until the node's in-flight work reaches 0
 * before the container is recreated (`scripts/ha-node-drain.sh app-wait`,
 * `src/vibe/platforms/web/drain.ts`). AI runs and async tasks were counted, but
 * a plain long HTTP request (image generation POST: 30-120 s) was not, so the
 * recreate cut it off and the browser got a bare 502 from Caddy.
 *
 * The API handler brackets the request with {@link trackInFlightRequest}.
 * Streaming responses keep the counter open until their bodies settle. The
 * Next drain watcher reports {@link inFlightRequestCount} as the http counter.
 *
 * State lives on globalThis: instrumentation.ts and the route handlers can be
 * separate bundles in the Next server, and a module-local counter would then
 * be two counters.
 */

type HttpRequest = {
  endpoint: string;
  method: string;
  requestId: string | null;
};

type InFlightHttp = HttpRequest & {
  phase: "handler" | "response";
  startedAt: number;
};

declare global {
  var __vibeInFlightHttp: Map<symbol, InFlightHttp> | undefined;
}

function state(): Map<symbol, InFlightHttp> {
  globalThis.__vibeInFlightHttp ??= new Map();
  return globalThis.__vibeInFlightHttp;
}

/** Count one request as in flight until the returned function is called. */
export function trackInFlightRequest(
  request: HttpRequest,
  phase: InFlightHttp["phase"] = "handler",
): () => void {
  const active = state();
  const key = Symbol();
  active.set(key, { ...request, phase, startedAt: performance.now() });
  return (): void => {
    active.delete(key);
  };
}

/** API requests currently being handled by this process. */
export function inFlightRequestCount(): number {
  return state().size;
}

/** Give the operator a route and correlation ID for the oldest HTTP work. */
export function oldestInFlightRequest():
  | (HttpRequest & { phase: InFlightHttp["phase"]; ageMs: number })
  | undefined {
  const oldest = state().values().next().value;
  if (oldest) {
    const { startedAt, ...request } = oldest;
    return { ...request, ageMs: Math.round(performance.now() - startedAt) };
  }
  return undefined;
}

/** Hold the drain open after the handler has returned the stream's headers. */
export function trackStreamingResponse(
  response: Response,
  request: HttpRequest,
): Response {
  if (!response.body) {
    return response;
  }
  const reader = response.body.getReader();
  const finish = trackInFlightRequest(request, "response");
  const stream = new ReadableStream({
    async pull(controller): Promise<void> {
      try {
        const chunk = await reader.read();
        if (chunk.done) {
          finish();
          controller.close();
        } else {
          controller.enqueue(chunk.value);
        }
      } catch (error) {
        finish();
        controller.error(error);
      }
    },
    async cancel(reason): Promise<void> {
      try {
        await reader.cancel(reason);
      } finally {
        finish();
      }
    },
  });
  return new Response(stream, response);
}
