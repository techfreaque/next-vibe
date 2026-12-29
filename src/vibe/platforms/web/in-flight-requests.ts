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

import { AsyncLocalStorage } from "node:async_hooks";

import {
  registerRunHeartbeat,
  type RunHeartbeat,
} from "../../core/run-liveness";
import { readEdgeRequestId } from "../../realtime/core/proxy-timing";

type HttpRequest = {
  endpoint: string;
  method: string;
  requestId: string | null;
};

type InFlightHttp = HttpRequest & {
  phase: "handler" | "response";
  startedAt: number;
  heartbeat?: RunHeartbeat;
  /** Requests registered before a dev reload still carry their old clock. */
  lastProgressAt?: number;
};

declare global {
  var __vibeInFlightHttp: Map<symbol, InFlightHttp> | undefined;
  var __vibeInFlightProgress: AsyncLocalStorage<InFlightScope> | undefined;
}

type InFlightScope = {
  progress: () => void;
  hold: () => () => void;
};

function progressScope(): AsyncLocalStorage<InFlightScope> {
  globalThis.__vibeInFlightProgress ??= new AsyncLocalStorage();
  return globalThis.__vibeInFlightProgress;
}

/**
 * Mark real work progress on the HTTP request the caller runs under (a provider
 * poll answered, a download chunk landed). A long media POST whose client is
 * gone then reads as alive to the deploy drain while the provider job runs,
 * instead of looking leaked after the idle limit. No-op outside a request.
 */
export function reportInFlightProgress(): void {
  progressScope().getStore()?.progress();
}

/**
 * Keep the current HTTP request counted after its handler has answered, until
 * the returned function is called. For work that goes on past the response
 * (a Studio run whose slow provider job let the browser go): a drain waits for
 * it instead of cutting it off. No-op outside a request.
 */
export function holdInFlightRequest(): () => void {
  return progressScope().getStore()?.hold() ?? ((): void => undefined);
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
  return startTracking(request, phase).finish;
}

function startTracking(
  request: HttpRequest,
  phase: InFlightHttp["phase"],
): { finish: () => void; progress: () => void } {
  const active = state();
  const key = Symbol();
  const heartbeat = registerRunHeartbeat(key);
  const startedAt = performance.now();
  const entry: InFlightHttp = {
    ...request,
    phase,
    startedAt,
    heartbeat,
  };
  active.set(key, entry);
  const progress = heartbeat.beat;
  let holds = 0;
  let finished = false;
  const settle = (): void => {
    if (finished && holds === 0) {
      active.delete(key);
      heartbeat.release();
    }
  };
  const hold = (): (() => void) => {
    holds++;
    let released = false;
    return (): void => {
      if (!released) {
        released = true;
        holds--;
        settle();
      }
    };
  };
  if (phase === "handler") {
    // Applies to the rest of the calling async chain, i.e. the handler.
    progressScope().enterWith({ progress, hold });
  }
  return {
    finish: (): void => {
      finished = true;
      settle();
    },
    progress,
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
    const { endpoint, method, requestId, phase, startedAt } = oldest;
    return {
      endpoint,
      method,
      requestId,
      phase,
      ageMs: Math.round(performance.now() - startedAt),
    };
  }
  return undefined;
}

function requestIdleMs(entry: InFlightHttp, now: number): number {
  return (
    entry.heartbeat?.idleMs(now) ??
    Math.round(now - (entry.lastProgressAt ?? entry.startedAt))
  );
}

function progressIdleMs(entry: InFlightHttp, now: number): number {
  return (
    entry.heartbeat?.progressIdleMs?.(now) ??
    Math.round(now - (entry.lastProgressAt ?? entry.startedAt))
  );
}

/**
 * The request with the oldest owner heartbeat, for the deploy drain.
 */
export function stalestInFlightRequest(clock: "owner" | "work" = "owner"):
  | (HttpRequest & {
      phase: InFlightHttp["phase"];
      ageMs: number;
      idleMs: number;
      progressIdleMs: number;
    })
  | undefined {
  const now = performance.now();
  const idle = clock === "owner" ? requestIdleMs : progressIdleMs;
  let stalest: InFlightHttp | undefined;
  for (const entry of state().values()) {
    if (!stalest || idle(entry, now) > idle(stalest, now)) {
      stalest = entry;
    }
  }
  if (!stalest) {
    return undefined;
  }
  const { endpoint, method, requestId, phase, startedAt } = stalest;
  return {
    endpoint,
    method,
    requestId,
    phase,
    ageMs: Math.round(now - startedAt),
    idleMs: requestIdleMs(stalest, now),
    progressIdleMs: progressIdleMs(stalest, now),
  };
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
  const { finish, progress } = startTracking(request, "response");
  const stream = new ReadableStream({
    async pull(controller): Promise<void> {
      try {
        const chunk = await reader.read();
        if (chunk.done) {
          finish();
          controller.close();
        } else {
          progress();
          controller.enqueue(chunk.value);
        }
      } catch (error) {
        finish();
        controller.error(error);
      }
    },
    async cancel(reason): Promise<void> {
      // Release the drain slot immediately on client cancel: an upstream
      // body whose cancel() promise stalls (e.g. a teed stream) must not
      // hold the HTTP drain counter open after the client has disconnected.
      finish();
      await reader.cancel(reason);
    },
  });
  return new Response(stream, response);
}

/** The oldest in-flight API requests with validated IDs for stall correlation. */
export function describeInFlightRequests(limit = 3): string {
  const now = performance.now();
  const entries = [...state().values()]
    .toSorted((a, b) => a.startedAt - b.startedAt)
    .slice(0, limit)
    .map(({ method, endpoint, phase, startedAt, requestId }) => {
      const age = Math.round((now - startedAt) / 1000);
      const id = readEdgeRequestId(requestId ?? undefined);
      return `${method} ${endpoint} ${phase} age=${String(age)}s${id ? ` requestId=${id}` : ""}`;
    });
  const extra = state().size - entries.length;
  return entries.length === 0
    ? "none"
    : `${entries.join("; ")}${extra > 0 ? `; +${String(extra)} more` : ""}`;
}
