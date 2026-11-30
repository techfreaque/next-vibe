/**
 * A browser can lose its HTTP and WebSocket connections together while
 * navigator.onLine stays true. Keep one sample per transport in this page
 * so the two independent reports can be matched by their request IDs.
 */
const NEARBY_FAILURE_MS = 10_000;

type Transport = "http" | "websocket";
interface Failure {
  requestId: string;
  at: number;
}
const latest: Partial<Record<Transport, Failure>> = {};

export function recordBrowserTransportFailure(
  transport: Transport,
  requestId: string,
  at: number,
): void {
  latest[transport] = { requestId, at };
}

export function nearbyBrowserTransportFailure(
  transport: Transport,
  at: number,
): { transport: Transport; requestId: string; offsetMs: number } | undefined {
  const failure = latest[transport];
  if (!failure) {
    return undefined;
  }
  const offsetMs = failure.at - at;
  if (Math.abs(offsetMs) > NEARBY_FAILURE_MS) {
    return undefined;
  }
  return { transport, requestId: failure.requestId, offsetMs };
}
