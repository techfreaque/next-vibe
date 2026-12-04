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

interface EdgeResponse {
  at: number;
  requestId: string;
  edgeRequestId: string | null;
  node: string;
  status: number;
}

let latestEdgeResponses: EdgeResponse[] = [];

export function recordBrowserEdgeResponse(response: EdgeResponse): void {
  // Keep a few distinct calls so the failed call itself can be excluded.
  latestEdgeResponses = [
    ...latestEdgeResponses
      .filter(({ requestId }) => requestId !== response.requestId)
      .slice(-3),
    response,
  ];
}

function nearbyBrowserEdgeResponse(
  at: number,
  excludeRequestId?: string,
): (Omit<EdgeResponse, "at"> & { offsetMs: number }) | undefined {
  const response = latestEdgeResponses.findLast(
    (candidate) =>
      candidate.requestId !== excludeRequestId &&
      Math.abs(candidate.at - at) <= NEARBY_FAILURE_MS,
  );
  if (!response) {
    return undefined;
  }
  const { at: responseAt, ...details } = response;
  return { ...details, offsetMs: responseAt - at };
}

export function browserTransportComparison(
  transport: Transport,
  at: number,
  excludeRequestId?: string,
): (
  Partial<NonNullable<ReturnType<typeof nearbyBrowserTransportFailure>>> & {
    edgeResponse?: NonNullable<ReturnType<typeof nearbyBrowserEdgeResponse>>;
  }
) | undefined {
  const failure = nearbyBrowserTransportFailure(transport, at);
  const edgeResponse = nearbyBrowserEdgeResponse(at, excludeRequestId);
  if (!edgeResponse) {
    return failure;
  }
  return { ...failure, edgeResponse };
}

interface ApplicationScriptFailure {
  [key: string]: string | number | null;
  resource: string | null;
  edgeRequestId: string | null;
  responseStatus: number | null;
  timingPhase: string | null;
}

let latestApplicationScriptFailure:
  | { at: number; evidence: ApplicationScriptFailure }
  | undefined;

export function recordApplicationScriptFailure(
  evidence: ApplicationScriptFailure,
  at: number,
): void {
  latestApplicationScriptFailure = { at, evidence };
}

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

export function routeRenderTransportEvidence(at: number): {
  script: (ApplicationScriptFailure & { offsetMs: number }) | null;
  http: NonNullable<ReturnType<typeof nearbyBrowserTransportFailure>> | null;
  websocket: NonNullable<ReturnType<typeof nearbyBrowserTransportFailure>> | null;
} {
  const failure = latestApplicationScriptFailure;
  const offsetMs = failure ? failure.at - at : 0;
  return {
    script:
      failure && Math.abs(offsetMs) <= NEARBY_FAILURE_MS
        ? { ...failure.evidence, offsetMs }
        : null,
    http: nearbyBrowserTransportFailure("http", at) ?? null,
    websocket: nearbyBrowserTransportFailure("websocket", at) ?? null,
  };
}
