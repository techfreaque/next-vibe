import { isBrowserNetworkLossMessage } from "../core/utils/parse-error";

/**
 * A browser can lose its HTTP and WebSocket connections together while
 * navigator.onLine stays true. Keep a bounded history in this page so the
 * closest independent observation survives later traffic and retry reports.
 */
const NEARBY_FAILURE_MS = 10_000;
const TRANSPORT_SAMPLE_LIMIT = 8;

type Transport = "http" | "websocket";
interface Failure {
  requestId: string;
  at: number;
}
const failures: Record<Transport, Failure[]> = { http: [], websocket: [] };

interface EdgeResponse {
  at: number;
  requestId: string;
  edgeRequestId: string | null;
  node: string;
  status: number;
  /** Endpoint path + method of the call that got this edge answer. */
  endpoint?: string;
}

const edgeResponses: EdgeResponse[] = [];

type RequestTransportEvidence = {
  endpoint: string;
  requestId: string;
  phase: string | null;
  responseStatus: number | null;
  responsePhase?: "before-headers" | "before-open" | "open";
};

export type BrowserAbortReason = Error | DOMException;

const requestAborts = new WeakMap<
  BrowserAbortReason,
  RequestTransportEvidence[]
>();

const requestFailures = new WeakMap<Error, RequestTransportEvidence>();

/** A fetch wrapper can fork a rejected promise while the request's caller
 * handles the original. Link by exception identity, since unrelated requests
 * can fail with identical messages and stacks. */
export function recordBrowserRequestFailure(
  reason: Error,
  receipt: RequestTransportEvidence,
): void {
  const interruptedBody =
    reason.name === "TypeError" &&
    reason.message === "Error in input stream" &&
    (receipt.phase === "response-body" || receipt.phase === "read-body");
  if (isBrowserNetworkLossMessage(reason.message) || interruptedBody) {
    requestFailures.set(reason, receipt);
  }
}

export function browserRequestFailureEvidence(
  reason: Error | undefined,
): RequestTransportEvidence | null {
  return reason ? (requestFailures.get(reason) ?? null) : null;
}

/**
 * Firefox rejects a body read (`response.clone().text()`) with a new
 * DOMException instead of the signal's reason. Both are created inside the
 * same `abort()` call, so they carry the same stack (prod P4wTcgeF_zFlEV2t).
 */
const recentAbortStacks: {
  stack: string;
  at: number;
  receipts: RequestTransportEvidence[];
}[] = [];

/**
 * Our latest cancels and how long ago they were, for a rejection no record
 * matches (WebKit rejects with its own, stackless error). Evidence only.
 */
export function recentRequestAbortEvidence(
  now = Date.now(),
): { endpoint: string; phase: string | null; ageMs: number }[] {
  return recentAbortStacks.map(({ at, receipts: [receipt] }) => ({
    endpoint: receipt?.endpoint ?? "",
    phase: receipt?.phase ?? null,
    ageMs: now - at,
  }));
}

/**
 * Match an unhandled abort by the actual AbortSignal reason, or by the stack
 * of the `abort()` call that created it, never by timing.
 */
export function recordBrowserRequestAbort(
  reason: BrowserAbortReason,
  receipt: RequestTransportEvidence,
): void {
  const receipts = requestAborts.get(reason);
  if (!receipts) {
    const recorded = [receipt];
    requestAborts.set(reason, recorded);
    if (reason.stack) {
      recentAbortStacks.push({
        stack: reason.stack,
        at: Date.now(),
        receipts: recorded,
      });
      if (recentAbortStacks.length > TRANSPORT_SAMPLE_LIMIT) {
        recentAbortStacks.shift();
      }
    }
    return;
  }
  if (
    receipts.length < TRANSPORT_SAMPLE_LIMIT &&
    !receipts.some(({ requestId }) => requestId === receipt.requestId)
  ) {
    receipts.push(receipt);
  }
}

export function browserRequestAbortEvidence(
  reason: BrowserAbortReason,
): readonly RequestTransportEvidence[] | undefined {
  return (
    requestAborts.get(reason) ??
    (reason.name === "AbortError" && reason.stack
      ? recentAbortStacks.findLast(({ stack }) => stack === reason.stack)
          ?.receipts
      : undefined)
  );
}

/**
 * The one request of ours whose recorded cancel this rejection is, else null.
 * Two cancels from the same line of code have the same stack, and one signal
 * can end several requests: then the record does not say which one this is,
 * and the rejection stays a fault to look into.
 */
export function ownRequestAbort(
  reason: BrowserAbortReason,
): RequestTransportEvidence | null {
  const sameStack = recentAbortStacks.filter(
    ({ stack }) => stack === reason.stack,
  );
  const receipts =
    requestAborts.get(reason) ??
    (reason.name === "AbortError" && sameStack.length === 1
      ? sameStack[0]?.receipts
      : undefined);
  const [receipt] = receipts ?? [];
  return receipts?.length === 1 && receipt?.requestId ? receipt : null;
}

export type ForeignFetchWrapperEvidence = {
  /** `fetch.name` of the replacement ("" for an anonymous wrapper). */
  name: string;
  /** Length of the replacement's source text; the text itself is not sent. */
  sourceLength: number;
};

/**
 * The browser prints its own `fetch` with its name. A bound function or a
 * Proxy around it prints as native too, but without the name.
 */
const NATIVE_FETCH_SOURCE =
  /^\s*(?:async\s+)?function\s+fetch\s*\([^)]*\)\s*\{\s*\[native code\]\s*\}\s*$/;

/**
 * Describes `fetch` when something other than the browser replaced it (an
 * extension or injected script), else null. A wrapper that chains on the
 * fetch promise without a rejection handler turns every caller abort into an
 * unhandled AbortError with the caller's own abort reason: callApi already
 * handled the fetch rejection itself (prod MkrV_qfEfLYeskfN, voices GET).
 */
export function foreignFetchWrapperEvidence(
  fetchFn: typeof fetch = globalThis.fetch,
): ForeignFetchWrapperEvidence | null {
  const source = Function.prototype.toString.call(fetchFn);
  return NATIVE_FETCH_SOURCE.test(source)
    ? null
    : { name: fetchFn.name, sourceLength: source.length };
}

function recordSample<T extends Failure>(samples: T[], sample: T): void {
  const previous = samples.findIndex(
    ({ requestId }) => requestId === sample.requestId,
  );
  if (previous >= 0) {
    samples.splice(previous, 1);
  }
  samples.push(sample);
  if (samples.length > TRANSPORT_SAMPLE_LIMIT) {
    samples.shift();
  }
}

function nearestSample<T extends Failure>(
  samples: readonly T[],
  at: number,
  excludeRequestId?: string | ReadonlySet<string>,
): T | undefined {
  let nearest: T | undefined;
  let nearestDistance = NEARBY_FAILURE_MS;
  for (const sample of samples) {
    const excluded =
      typeof excludeRequestId === "string"
        ? sample.requestId === excludeRequestId
        : excludeRequestId?.has(sample.requestId) === true;
    const distance = Math.abs(sample.at - at);
    if (!excluded && distance <= nearestDistance) {
      nearest = sample;
      nearestDistance = distance;
    }
  }
  return nearest;
}

const edgeResponseListeners = new Set<(response: EdgeResponse) => void>();

/**
 * Notified when an HTTP request got an answer from our edge: proof that this
 * page's network path to us works right now.
 */
export function onBrowserEdgeResponse(
  listener: (response: EdgeResponse) => void,
): () => void {
  edgeResponseListeners.add(listener);
  return () => {
    edgeResponseListeners.delete(listener);
  };
}

export function recordBrowserEdgeResponse(response: EdgeResponse): void {
  recordSample(edgeResponses, response);
  for (const listener of edgeResponseListeners) {
    listener(response);
  }
}

function nearbyBrowserEdgeResponse(
  at: number,
  excludeRequestId?: string,
  side?: "before" | "at-or-after",
): (Omit<EdgeResponse, "at"> & { offsetMs: number }) | undefined {
  const samples = side
    ? edgeResponses.filter((sample) =>
        side === "before" ? sample.at < at : sample.at >= at,
      )
    : edgeResponses;
  const response = nearestSample(samples, at, excludeRequestId);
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
):
  | (Partial<NonNullable<ReturnType<typeof nearbyBrowserTransportFailure>>> & {
      edgeResponse?: NonNullable<ReturnType<typeof nearbyBrowserEdgeResponse>>;
      precedingEdgeResponse?: NonNullable<
        ReturnType<typeof nearbyBrowserEdgeResponse>
      >;
      followingEdgeResponse?: NonNullable<
        ReturnType<typeof nearbyBrowserEdgeResponse>
      >;
    })
  | undefined {
  const failure = nearbyBrowserTransportFailure(
    transport,
    at,
    excludeRequestId,
  );
  const edgeResponse = nearbyBrowserEdgeResponse(at, excludeRequestId);
  if (!edgeResponse) {
    return failure;
  }
  // A receipt just before the drop does not say whether another request
  // still reached the edge afterward. Keep the nearest receipt on that side.
  const opposite = nearbyBrowserEdgeResponse(
    at,
    excludeRequestId,
    edgeResponse.offsetMs < 0 ? "at-or-after" : "before",
  );
  return {
    ...failure,
    edgeResponse,
    ...(opposite
      ? edgeResponse.offsetMs < 0
        ? { followingEdgeResponse: opposite }
        : { precedingEdgeResponse: opposite }
      : {}),
  };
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
  recordSample(failures[transport], { requestId, at });
}

interface HttpAttempt {
  requestId: string;
  startedAt: number;
  settledAt: number | null;
  /** The browser got a response (any status); false: the fetch rejected. */
  responded: boolean | null;
}
const HTTP_ATTEMPT_LIMIT = 32;
const httpAttempts: HttpAttempt[] = [];

/** callApi: a same-origin fetch is being dispatched. */
export function recordBrowserHttpStart(requestId: string, at: number): void {
  httpAttempts.push({
    requestId,
    startedAt: at,
    settledAt: null,
    responded: null,
  });
  if (httpAttempts.length > HTTP_ATTEMPT_LIMIT) {
    httpAttempts.shift();
  }
}

/** callApi: that fetch resolved (`responded`) or rejected. */
export function recordBrowserHttpSettled(
  requestId: string,
  at: number,
  responded: boolean,
): void {
  for (let index = httpAttempts.length - 1; index >= 0; index--) {
    const attempt = httpAttempts[index];
    if (attempt?.requestId === requestId && attempt.settledAt === null) {
      attempt.settledAt = at;
      attempt.responded = responded;
      return;
    }
  }
}

/**
 * The HTTP request that was in flight across `at` (started before it, still
 * open or settled after it). An open one wins, the earliest first: its end is
 * what a caller may wait for. Otherwise the latest that settled after `at`.
 */
export function browserHttpAcross(at: number): {
  requestId: string;
  startedBeforeMs: number;
  settledAfterMs: number | null;
  responded: boolean | null;
} | null {
  let open: HttpAttempt | null = null;
  let settled: HttpAttempt | null = null;
  for (const attempt of httpAttempts) {
    if (attempt.startedAt >= at) {
      continue;
    }
    if (attempt.settledAt === null) {
      if (open === null || attempt.startedAt < open.startedAt) {
        open = attempt;
      }
    } else if (
      attempt.settledAt >= at &&
      (settled === null || (settled.settledAt ?? 0) < attempt.settledAt)
    ) {
      settled = attempt;
    }
  }
  const chosen = open ?? settled;
  return chosen
    ? {
        requestId: chosen.requestId,
        startedBeforeMs: at - chosen.startedAt,
        settledAfterMs:
          chosen.settledAt === null ? null : chosen.settledAt - at,
        responded: chosen.responded,
      }
    : null;
}

/**
 * What this page's HTTP traffic saw since `since`: the latest request that
 * got no answer at all, and whether any request got an answer from our edge.
 */
export function browserHttpPathSince(since: number): {
  edgeAnswered: boolean;
  /** When the first answer from our edge arrived, after `since` (null: none). */
  firstEdgeAnswerAfterMs: number | null;
  /** The server that gave it: an iPhone keeps no other trace of it. */
  firstEdgeAnswerNode: string | null;
  /** False: older answers were dropped, an earlier one may have come. */
  firstEdgeAnswerIsKnown: boolean;
  lastEdgeAnswerAfterMs: number | null;
  lastFailure: { requestId: string; afterMs: number } | null;
} {
  let lastFailure: Failure | null = null;
  for (const failure of failures.http) {
    if (failure.at >= since && (!lastFailure || failure.at > lastFailure.at)) {
      lastFailure = failure;
    }
  }
  let firstEdgeAnswer: EdgeResponse | null = null;
  let lastEdgeAnswerAt: number | null = null;
  for (const response of edgeResponses) {
    const { at } = response;
    if (at >= since) {
      lastEdgeAnswerAt = Math.max(at, lastEdgeAnswerAt ?? at);
      if (firstEdgeAnswer === null || at < firstEdgeAnswer.at) {
        firstEdgeAnswer = response;
      }
    }
  }
  return {
    edgeAnswered: firstEdgeAnswer !== null,
    firstEdgeAnswerAfterMs:
      firstEdgeAnswer === null ? null : firstEdgeAnswer.at - since,
    firstEdgeAnswerNode: firstEdgeAnswer?.node ?? null,
    firstEdgeAnswerIsKnown:
      edgeResponses.length < TRANSPORT_SAMPLE_LIMIT ||
      edgeResponses.some(({ at }) => at < since),
    lastEdgeAnswerAfterMs:
      lastEdgeAnswerAt === null ? null : lastEdgeAnswerAt - since,
    lastFailure: lastFailure
      ? { requestId: lastFailure.requestId, afterMs: lastFailure.at - since }
      : null,
  };
}

export function nearbyBrowserTransportFailure(
  transport: Transport,
  at: number,
  excludeRequestId?: string | ReadonlySet<string>,
): { transport: Transport; requestId: string; offsetMs: number } | undefined {
  const failure = nearestSample(failures[transport], at, excludeRequestId);
  return failure
    ? { transport, requestId: failure.requestId, offsetMs: failure.at - at }
    : undefined;
}

let lastSocketRead: { at: number; openedAt: number | null } | null = null;

/** The realtime WebSocket, which has a connection of its own, brought bytes. */
export function recordBrowserSocketRead(
  at: number,
  openedAt: number | null,
): void {
  lastSocketRead = { at, openedAt };
}

/**
 * Did another connection work while a request got no answer? A browser keeps
 * sending over an HTTP/2 connection that died unnoticed, for a minute and
 * longer, and a repeated request goes out on it too. Bytes on the WebSocket
 * after the request began tell that from a line that was down (prod
 * uaFJD3Dx_KpOGALA, ripN_7Xp7DuiXG9M 12-27: Firefox reads lost after 15 to 47 s).
 */
export function otherConnectionSince(since: number): {
  socketHeardAfterMs: number | null;
  /** Negative: the socket was open before the request began. */
  socketOpenedAfterMs: number | null;
  edgeAnsweredAfterMs: number | null;
} {
  const heard =
    lastSocketRead !== null && lastSocketRead.at >= since
      ? lastSocketRead
      : null;
  return {
    socketHeardAfterMs: heard === null ? null : heard.at - since,
    socketOpenedAfterMs:
      heard === null || heard.openedAt === null ? null : heard.openedAt - since,
    edgeAnsweredAfterMs: browserHttpPathSince(since).firstEdgeAnswerAfterMs,
  };
}

/** Test hook: clear recorded transport evidence between isolated test cases. */
export function resetBrowserTransportEvidenceForTests(): void {
  failures.http.length = 0;
  failures.websocket.length = 0;
  edgeResponses.length = 0;
  recentAbortStacks.length = 0;
  httpAttempts.length = 0;
  lastSocketRead = null;
  latestApplicationScriptFailure = undefined;
}

export function routeRenderTransportEvidence(at: number): {
  script: (ApplicationScriptFailure & { offsetMs: number }) | null;
  http: NonNullable<ReturnType<typeof nearbyBrowserTransportFailure>> | null;
  websocket: NonNullable<
    ReturnType<typeof nearbyBrowserTransportFailure>
  > | null;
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
