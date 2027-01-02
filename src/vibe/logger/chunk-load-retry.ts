/**
 * Recover a webpack chunk whose download got no usable script.
 *
 * Prod 2026-12-07 (`UKPfGQ4O2Dx4ztjM`, 24 of 102 rows that day): Chromium
 * tabs on the live build lose an app chunk with status 0 and no request
 * start, while 15 sibling assets and an API call fail in the same seconds.
 * That is a client network drop, not a missing file. webpack rejects the
 * chunk promise at once. Flight preloads swallow that rejection, so the page
 * breaks later. The settings client route bubbles it up as a fake HTTP 500
 * ("Failed to apply linked chat model" for an incognito tab, `Gebn-z72wz5ZcBHo`).
 *
 * webpack forgets a failed chunk, so asking for it again starts a fresh
 * download. This wrapper retries once when the tab is visible and online, and
 * waits for both first. After a nearby transport loss or a download the
 * browser never dispatched, it gives the browser time to reconnect unless
 * an API response proves recovery. It never retries an HTTP
 * error (>= 400: stale tab after a deploy, chunk-reload owns that), except a
 * 502/503/504 that never reached our edges (no edge request id or timing):
 * a gateway in the visitor's path timed it out (prod dHsTHhN_HuniknE9,
 * 2026-12-18 20:41: 504 after exactly 30 s over HTTP/1.1 while the document
 * came through our edge). That retry uses a cache-busting query so the
 * gateway cannot answer from a cached error. A script that loaded without
 * registering its chunk and a loader timeout get the same new URL.
 * If a browser suspends the retry, let it make one foreground attempt.
 *
 * A download can also hang on a connection that died unnoticed while the
 * page's other requests already use a new one (prod hkF-Yy2OrfEKYymq 12-31: no
 * byte for 13.5 s while 19 other files loaded; webpack waits 120 s). When our
 * hub answers and the script is still missing, a second copy is loaded beside
 * it. A script registers its chunk itself, so the first copy to arrive
 * resolves webpack's own promise and a later one changes nothing.
 */

import { askHubOnPageConnection } from "next-vibe/realtime/client/line-check";
import {
  addDocumentListener,
  addWindowListener,
  getVisibilityState,
} from "next-vibe/ui/lib/dom";
import { isOnline } from "next-vibe/ui/lib/media";
import { onNextNetworkReachable } from "next-vibe/unified-ui/hooks/network-reachable";

import { nearbyBrowserTransportFailure } from "./browser-transport-evidence";
import { chunkLoadDiagnostics, describeUrl } from "./resource-diagnostics";

type EnsureChunk = (chunkId: string | number) => Promise<void>;

/** The part of the webpack runtime (`__webpack_require__`) this module wraps. */
export interface WebpackChunkRuntime {
  e: EnsureChunk;
  /** Script file name of a chunk (relative to the public path). */
  u?: (chunkId: string | number) => string;
  /** Loads one script; `done` runs on load, error and timeout. */
  l?: (
    url: string,
    done: () => void,
    key: string | undefined,
    chunkId: string | number,
  ) => void;
  /** Public path in front of the file name. */
  p?: string;
}

/** Query parameter that only changes the URL a gateway sees; edges ignore it. */
export const CHUNK_RETRY_BUST_PARAM = "vibe-retry";

/** A 5xx no edge of ours answered: a gateway in the visitor's path. */
export function isGatewayChunkFailure(
  diagnostics: ReturnType<typeof chunkLoadDiagnostics>,
): boolean {
  const status = diagnostics.responseStatus ?? null;
  return (
    (status === 502 || status === 503 || status === 504) &&
    diagnostics.resourceOrigin === "same-origin" &&
    (diagnostics.edgeRequestId ?? null) === null &&
    (diagnostics.responseSource ?? null) === null
  );
}

/**
 * The script's load event fired and webpack still found no registered chunk:
 * whatever answered was not the script we built. The browser would serve the
 * same body again (prod KlZ0uDyx1nTT9X85: a cached HTTP 200 of another media
 * type survived the page reload; uHVkvhY3ZF2YEMH0: Firefox, 2 ms, no status),
 * so only a download under a fresh URL can answer differently.
 */
function isUnregisteredScript(
  diagnostics: ReturnType<typeof chunkLoadDiagnostics>,
): boolean {
  return (
    diagnostics.chunkFailKind === "missing" &&
    diagnostics.resourceOrigin === "same-origin" &&
    (diagnostics.responseStatus ?? 0) < 400
  );
}

/** Append the cache-busting query to a chunk file name. */
export function bustChunkUrl(url: string, at: number): string {
  return `${url}${url.includes("?") ? "&" : "?"}${CHUNK_RETRY_BUST_PARAM}=${at.toString(36)}`;
}

/**
 * The failed script never left the browser. Chromium publishes a status-0
 * entry without a request start ("never-sent"). WebKit publishes no entry at
 * all for a load that got no response while it keeps entries for every other
 * asset (prod mcX2W3v6NqI7ghpt 12-19: iOS Brave, chunk failed 155 ms in,
 * retry started the same millisecond and failed 119 ms later, no entry for
 * either load, other timings present).
 */
function neverLeftBrowser(
  diagnostics: ReturnType<typeof chunkLoadDiagnostics>,
): boolean {
  return (
    diagnostics.responseSource === "never-sent" ||
    (diagnostics.chunkFailKind === "error" &&
      diagnostics.resourceOrigin === "same-origin" &&
      diagnostics.resourceFailureKind === "no-resource-timing" &&
      diagnostics.resourceTimingCandidateCount === 0 &&
      diagnostics.otherResourceTimingsPresent === true)
  );
}

export interface ChunkRetryEnvironment {
  isReady: () => boolean;
  getVisibility?: () => DocumentVisibilityState;
  getLastVisibilityChangeAt?: () => number | null;
  getConnectivityEpoch?: () => number;
  waitForTransport?: (failedAt: number, didNotStart: boolean) => Promise<void>;
  /**
   * Resolves once any request got an HTTP answer after `lostAt`: proof the
   * network is back for a retry that never left the browser either.
   */
  waitForReachable?: (lostAt: number) => Promise<void>;
  /** Whether our hub answers a small question quickly right now. */
  isLineAnswering?: () => Promise<boolean>;
  /** Calls `onChange` when visibility or connectivity changes; returns the unsubscribe. */
  watchReadiness: (onChange: () => void) => () => void;
}

function isNotExplicitlyFalse(value: boolean | undefined): boolean {
  return value !== false;
}

let lastVisibilityChangeAt: number | null = null;
let connectivityEpoch = 0;
let trackingVisibility = false;

// Give the connection the same initial retry backoff as interrupted API reads.
const TRANSPORT_RETRY_BACKOFF_MS = 1_000;

/** Same patience as a read that got no answer (unconfirmed-send.ts). */
const HANGING_AFTER_MS = 5_000;
const HANGING_ASK_AGAIN_MS = 3_000;
/** A line busy with the script itself answers slower: then it is not hanging. */
const QUICK_ANSWER_MS = 1_500;

function waitForChunkTransport(
  failedAt: number,
  didNotStart: boolean,
): Promise<void> {
  const http = nearbyBrowserTransportFailure("http", failedAt);
  const websocket = nearbyBrowserTransportFailure("websocket", failedAt);
  const lastFailureOffset = Math.max(
    http?.offsetMs ?? -Infinity,
    websocket?.offsetMs ?? -Infinity,
  );
  if (!didNotStart && !Number.isFinite(lastFailureOffset)) {
    return Promise.resolve();
  }
  // A chunk can be the only pending request. Resume after the backoff even
  // if there is no independent request to signal that the connection is back.
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      stop();
      resolve();
    }, TRANSPORT_RETRY_BACKOFF_MS);
    const stop = onNextNetworkReachable(
      () => {
        clearTimeout(timer);
        resolve();
      },
      Number.isFinite(lastFailureOffset)
        ? failedAt + lastFailureOffset
        : failedAt,
    );
  });
}

const browserEnvironment: ChunkRetryEnvironment = {
  isReady: () =>
    getVisibilityState() === "visible" && isNotExplicitlyFalse(isOnline()),
  getVisibility: getVisibilityState,
  getLastVisibilityChangeAt: () => lastVisibilityChangeAt,
  getConnectivityEpoch: () => connectivityEpoch,
  waitForTransport: waitForChunkTransport,
  waitForReachable: (lostAt) =>
    new Promise((resolve) => {
      onNextNetworkReachable(resolve, lostAt);
    }),
  isLineAnswering: async () =>
    (await askHubOnPageConnection(QUICK_ANSWER_MS)).answered,
  watchReadiness: (onChange) => {
    const stopVisibility = addDocumentListener("visibilitychange", onChange);
    const stopOnline = addWindowListener("online", onChange);
    const stopPageShow = addWindowListener("pageshow", onChange);
    return (): void => {
      stopVisibility();
      stopOnline();
      stopPageShow();
    };
  },
};

/** How one download of a chunk failed, for the failure report. */
export type ChunkRetryFailure = {
  /** Date.now() when the download rejected. */
  failedAt: number;
  /** Retry downloads (1, or 2 after a network-back reload); 1 for the first. */
  attempts: number;
  failKind: string | null;
  responseStatus: number | null;
  responseSource: string | null;
  resourceFailureKind: string | null;
  transferSize: number | null;
  encodedBodySize: number | null;
  resourceTimingPhase?: ReturnType<
    typeof chunkLoadDiagnostics
  >["resourceTimingPhase"];
  edgeRequestId?: string;
};

export interface ChunkRetryRecord {
  /** Resolves true when the second download loaded the chunk. */
  settlement: Promise<boolean>;
  /** Date.now() when the second download started; null while waiting. */
  retryStartedAt: number | null;
  /** Set once the retry failed: what the retry's own transfer looked like. */
  retryFailure: ChunkRetryFailure | null;
}

function describeFailure(
  error: Error,
  attempts: number,
  startedAtMonotonic: number,
): ChunkRetryFailure {
  const diagnostics = chunkLoadDiagnostics(
    error.message,
    undefined,
    undefined,
    undefined,
    startedAtMonotonic,
  );
  return {
    failedAt: Date.now(),
    attempts,
    failKind: diagnostics.chunkFailKind ?? null,
    responseStatus: diagnostics.responseStatus ?? null,
    responseSource: diagnostics.responseSource ?? null,
    resourceFailureKind: diagnostics.resourceFailureKind ?? null,
    transferSize: diagnostics.transferSize ?? null,
    encodedBodySize: diagnostics.encodedBodySize ?? null,
    resourceTimingPhase: diagnostics.resourceTimingPhase,
    ...(diagnostics.edgeRequestId && {
      edgeRequestId: diagnostics.edgeRequestId,
    }),
  };
}

interface ChunkAttemptEvidence {
  webpackFirstLoadStartedAtMs: number;
  webpackFirstLoadFailedAtMs: number;
  webpackFirstLoadVisibilityAtStart: DocumentVisibilityState | null;
  webpackFirstLoadVisibilityAtFailure: DocumentVisibilityState | null;
  webpackLastVisibilityChangeAtMs: number | null;
  webpackFirstLoadReadyAtFailure: boolean;
  webpackRetryStartedAtMs: number | null;
  /** The first download's own transfer: the report's fields describe the last. */
  webpackFirstFailure: ChunkRetryFailure;
  /** performance.now() at the last download after the first; null: none. */
  webpackLastRetryStartedAtMonotonicMs: number | null;
  /** The copy loaded beside a hanging download; null: none was started. */
  webpackSecondCopyStartedAtMs: number | null;
}

/** Chunk path (as the resource listener names it) -> its retry. */
const settlements = new Map<string, ChunkRetryRecord>();
const MAX_SETTLEMENTS = 50;
const wrappedRuntimes = new WeakSet<WebpackChunkRuntime>();
let installed = false;
/** Chunk paths whose lost download was judged not worth a retry. */
const refusals = new Set<string>();
const failedAttempts = new WeakMap<Error, ChunkAttemptEvidence>();

/** Use the rejected error itself to identify this transfer even without Resource Timing. */
export function chunkAttemptEvidence(
  error: Error,
): ChunkAttemptEvidence | undefined {
  return failedAttempts.get(error);
}

/** The pending or finished retry for this chunk path on this page, if any. */
export function chunkRetryFor(
  resource: string | null,
): ChunkRetryRecord | null {
  return resource === null ? null : (settlements.get(resource) ?? null);
}

/**
 * Why no retry took over a lost chunk script: this page has none, its retry
 * saw the failure and refused it, or nothing asked webpack for the chunk
 * through it (prod UKPfGQ4O2Dx4ztjM 12-29).
 */
export function missingChunkRetryReason(
  resource: string | null,
): "not-installed" | "not-asked" | "refused" {
  if (resource !== null && refusals.has(resource)) {
    return "refused";
  }
  return installed ? "not-asked" : "not-installed";
}

export function resetChunkLoadRetryForTests(): void {
  settlements.clear();
  refusals.clear();
}

function rememberSettlement(path: string, record: ChunkRetryRecord): void {
  settlements.delete(path);
  settlements.set(path, record);
  while (settlements.size > MAX_SETTLEMENTS) {
    const oldest = settlements.keys().next().value;
    if (oldest === undefined) {
      break;
    }
    settlements.delete(oldest);
  }
}

/** The chunk path when this rejection is a network loss worth one more try. */
export function retryableChunkPath(
  error: Error,
  readyAtFailure = true,
): string | null {
  if (error.name !== "ChunkLoadError") {
    return null;
  }
  return pathForRetry(chunkLoadDiagnostics(error.message), readyAtFailure);
}

function pathForRetry(
  diagnostics: ReturnType<typeof chunkLoadDiagnostics>,
  readyAtFailure: boolean,
): string | null {
  const status = diagnostics.responseStatus ?? null;
  if (
    diagnostics.chunkUrl &&
    (isGatewayChunkFailure(diagnostics) || isUnregisteredScript(diagnostics))
  ) {
    return diagnostics.chunkUrl;
  }
  if (!diagnostics.chunkUrl || (status !== null && status >= 400)) {
    return null;
  }
  if (diagnostics.chunkFailKind === "error") {
    return diagnostics.chunkUrl;
  }
  const uniqueTransfer = diagnostics.resourceTimingCandidateCount === 1;
  const emptyEdgeScript =
    uniqueTransfer &&
    status === 200 &&
    diagnostics.responseSource === "edge" &&
    diagnostics.responseMediaType === "javascript" &&
    diagnostics.encodedBodySize === 0 &&
    diagnostics.decodedBodySize === 0;
  // A suspended browser can also discard a partly transferred HTTP 200
  // script. The load callback can run without the chunk having registered.
  // Only retry this ambiguous "missing" signal after a browser interruption
  // and a uniquely correlated edge response.
  const interruptedEdgeScript =
    !readyAtFailure &&
    uniqueTransfer &&
    status === 200 &&
    diagnostics.responseSource === "edge";
  if (
    diagnostics.chunkFailKind === "missing" &&
    (emptyEdgeScript || interruptedEdgeScript)
  ) {
    return diagnostics.chunkUrl;
  }
  // A loader timeout is a script that never came: a suspended background tab
  // (prod B5bUR-h5qBQqXoY3, Q9Whc_hfXN4zh8n6, anS4k6BnFWfdwg_w), a request the
  // browser never sent, or a connection that died with the tab in front (prod
  // ziWYYq4JzxoT_IZi: a rating waited 120 s for it and was lost).
  if (diagnostics.chunkFailKind === "timeout") {
    return diagnostics.chunkUrl;
  }
  return null;
}

function waitUntilReady(environment: ChunkRetryEnvironment): Promise<void> {
  if (environment.isReady()) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const stop = environment.watchReadiness(() => {
      if (environment.isReady()) {
        stop();
        resolve();
      }
    });
  });
}

/**
 * Calls `onHanging` once if this download is still pending after a while
 * although the page is in front and our hub answers.
 */
function watchHangingDownload(
  download: Promise<void>,
  environment: ChunkRetryEnvironment,
  onHanging: () => void,
): void {
  const { isLineAnswering } = environment;
  if (!isLineAnswering) {
    return;
  }
  let settled = false;
  let timer: ReturnType<typeof setTimeout>;
  const askLater = (ms: number): void => {
    timer = setTimeout(() => {
      void (async (): Promise<void> => {
        const isHanging = environment.isReady() && (await isLineAnswering());
        if (settled) {
          return;
        }
        if (isHanging) {
          onHanging();
        } else {
          askLater(HANGING_ASK_AGAIN_MS);
        }
      })();
    }, ms);
  };
  const end = (): void => {
    settled = true;
    clearTimeout(timer);
  };
  askLater(HANGING_AFTER_MS);
  // The importer handles the failure; this only ends the watch.
  void download.catch(() => undefined).finally(end);
}

/** Wrap `ensureChunk` so a no-response failure is downloaded once more. */
export function withChunkLoadRetry(
  ensureChunk: EnsureChunk,
  environment: ChunkRetryEnvironment = browserEnvironment,
  /** Makes the next synchronous script URL for this chunk cache-busting. */
  bustNextLoad?: (chunkKey: string) => () => void,
  /** Loads the chunk's script again beside a hanging one; returns its path. */
  loadSecondCopy?: (chunkId: string | number) => string | null,
): EnsureChunk {
  const pending = new Map<string, Promise<void>>();
  // webpack's contract is a promise that rejects with the ChunkLoadError, so
  // failures pass through as rejections (no ResponseType at this boundary).
  return (chunkId) => {
    // webpack indexes chunks by object property, so 123 and "123" are the
    // same chunk. Share the recovery and its receipt across its importers.
    const key = String(chunkId);
    const existing = pending.get(key);
    if (existing !== undefined) {
      return existing;
    }
    const startedAt = Date.now();
    const startedAtMonotonic = performance.now();
    const visibilityAtStart = environment.getVisibility?.() ?? null;
    const visibilityChangeAtStart = environment.getLastVisibilityChangeAt?.();
    const connectivityAtStart = environment.getConnectivityEpoch?.();
    let secondCopyStartedAt: number | null = null;
    const settlers: ((recovered: boolean) => void)[] = [];
    const settle = (recovered: boolean): void => {
      for (const settler of settlers) {
        settler(recovered);
      }
    };
    /** The outcome of this chunk for the reports of its lost scripts. */
    const newRecord = (): ChunkRetryRecord => ({
      settlement: new Promise<boolean>((resolve) => {
        settlers.push(resolve);
      }),
      retryStartedAt: null,
      retryFailure: null,
    });
    let record: ChunkRetryRecord | null = null;
    const download = (): Promise<void> => {
      const running = ensureChunk(chunkId);
      if (loadSecondCopy) {
        watchHangingDownload(running, environment, () => {
          const path = loadSecondCopy(chunkId);
          secondCopyStartedAt = Date.now();
          // Either script can still fail: its report waits for the chunk.
          if (path !== null && record === null) {
            record = newRecord();
            rememberSettlement(path, record);
          }
        });
      }
      return running;
    };
    const load = download()
      .catch(async (error: Error) => {
        if (!(error instanceof Error) || error.name !== "ChunkLoadError") {
          return Promise.reject(error);
        }
        const failedAt = Date.now();
        const readyAtFailure = environment.isReady();
        const evidence: ChunkAttemptEvidence = {
          webpackFirstLoadStartedAtMs: startedAt,
          webpackFirstLoadFailedAtMs: failedAt,
          webpackFirstLoadVisibilityAtStart: visibilityAtStart,
          webpackFirstLoadVisibilityAtFailure:
            environment.getVisibility?.() ?? null,
          webpackLastVisibilityChangeAtMs:
            environment.getLastVisibilityChangeAt?.() ?? null,
          webpackFirstLoadReadyAtFailure: readyAtFailure,
          webpackRetryStartedAtMs: null,
          webpackFirstFailure: describeFailure(error, 1, startedAtMonotonic),
          webpackLastRetryStartedAtMonotonicMs: null,
          webpackSecondCopyStartedAtMs: secondCopyStartedAt,
        };
        failedAttempts.set(error, evidence);
        const diagnostics = chunkLoadDiagnostics(error.message);
        const browserInterrupted =
          visibilityAtStart === "hidden" ||
          environment.getLastVisibilityChangeAt?.() !==
            visibilityChangeAtStart ||
          environment.getConnectivityEpoch?.() !== connectivityAtStart;
        const path = pathForRetry(
          diagnostics,
          readyAtFailure && !browserInterrupted,
        );
        if (path === null) {
          if (diagnostics.chunkUrl) {
            refusals.add(diagnostics.chunkUrl);
          }
          return Promise.reject(error);
        }
        const retryRecord = newRecord();
        record = retryRecord;
        rememberSettlement(path, retryRecord);
        if (environment.waitForTransport) {
          await environment.waitForTransport(
            failedAt,
            neverLeftBrowser(diagnostics) ||
              browserInterrupted ||
              diagnostics.chunkFailKind === "timeout",
          );
        }
        await waitUntilReady(environment);
        retryRecord.retryStartedAt = Date.now();
        evidence.webpackRetryStartedAtMs = retryRecord.retryStartedAt;
        const visibilityAtRetry = environment.getLastVisibilityChangeAt?.();
        const connectivityAtRetry = environment.getConnectivityEpoch?.();
        const bypassCache =
          isGatewayChunkFailure(diagnostics) ||
          isUnregisteredScript(diagnostics) ||
          // The first request can still hang and hold this URL in the cache.
          diagnostics.chunkFailKind === "timeout";
        let lastRetryStartedAtMonotonic = 0;
        const downloadAgain = (freshUrl = bypassCache): Promise<void> => {
          // A suspended retry did not replace the bad cache entry. Keep
          // bypassing it when the existing recovery resumes. webpack reads
          // the URL synchronously, so this applies to this download alone.
          const restoreUrl = freshUrl ? bustNextLoad?.(key) : undefined;
          try {
            lastRetryStartedAtMonotonic = performance.now();
            return download();
          } finally {
            restoreUrl?.();
          }
        };
        let attempts = 1;
        const retry = downloadAgain().catch(async (retryError: Error) => {
          // A retry that starts in the foreground can still be cut by a tab
          // switch. A suspended browser can deliver the rejection after the
          // page is visible again, so also check for a transition in flight.
          const browserInterruptedRetry =
            environment.getLastVisibilityChangeAt?.() !== visibilityAtRetry ||
            environment.getConnectivityEpoch?.() !== connectivityAtRetry;
          // The retry left the browser no more than the first load did: the
          // network was still down when the 1 s backoff ran out (prod
          // UKPfGQ4O2Dx4ztjM 12-19: cellular, both loads without a request
          // start, the same tab's chat send lost to offline/online flaps
          // minutes later). Load once more when a request gets an HTTP answer
          // again; the report waits for that load (or the page leaving).
          if (
            environment.waitForReachable &&
            retryError instanceof Error &&
            retryableChunkPath(retryError, false) === path &&
            neverLeftBrowser(chunkLoadDiagnostics(retryError.message))
          ) {
            await environment.waitForReachable(Date.now());
            await waitUntilReady(environment);
            attempts = 2;
            // The network answers other requests while this URL was lost
            // twice (prod I1DcYI0k5R2Ym9y6): ask under a new one.
            return downloadAgain(true);
          }
          if (
            (environment.isReady() && !browserInterruptedRetry) ||
            !(retryError instanceof Error) ||
            retryableChunkPath(retryError, false) !== path
          ) {
            return Promise.reject(retryError);
          }
          await waitUntilReady(environment);
          attempts = 2;
          return downloadAgain();
        });
        return retry.catch((retryError: Error) => {
          evidence.webpackSecondCopyStartedAtMs = secondCopyStartedAt;
          if (retryError instanceof Error) {
            evidence.webpackLastRetryStartedAtMonotonicMs =
              lastRetryStartedAtMonotonic;
            failedAttempts.set(retryError, evidence);
            retryRecord.retryFailure = describeFailure(
              retryError,
              attempts,
              lastRetryStartedAtMonotonic,
            );
          }
          return Promise.reject(retryError);
        });
      })
      .then(
        () => settle(true),
        (error: Error) => {
          settle(false);
          return Promise.reject(error);
        },
      )
      .finally(() => {
        pending.delete(key);
      });
    pending.set(key, load);
    return load;
  };
}

/** Install once per webpack runtime (instrumentation can re-run under HMR). */
export function installChunkLoadRetry(
  runtime: WebpackChunkRuntime,
  environment: ChunkRetryEnvironment = browserEnvironment,
): void {
  if (wrappedRuntimes.has(runtime)) {
    return;
  }
  if (environment === browserEnvironment && !trackingVisibility) {
    addDocumentListener("visibilitychange", () => {
      lastVisibilityChangeAt = Date.now();
    });
    addWindowListener("offline", () => {
      connectivityEpoch += 1;
    });
    trackingVisibility = true;
  }
  wrappedRuntimes.add(runtime);
  installed = true;
  const chunkFileName = runtime.u;
  const busting = new Set<string>();
  const loadScript = runtime.l;
  // Busted at the script loader, not in `u`: Flight wraps `u` after us and
  // answers its chunks from its own map, so a wrapper there never sees them.
  if (loadScript) {
    runtime.l = (url, done, key, chunkId): void => {
      const freshUrl = busting.has(String(chunkId));
      loadScript(
        freshUrl ? bustChunkUrl(url, Date.now()) : url,
        done,
        key,
        chunkId,
      );
    };
  }
  runtime.e = withChunkLoadRetry(
    runtime.e,
    environment,
    loadScript
      ? (chunkKey): (() => void) => {
          busting.add(chunkKey);
          return (): void => {
            busting.delete(chunkKey);
          };
        }
      : undefined,
    chunkFileName && loadScript
      ? (chunkId): string | null => {
          // The name webpack asks for now: Flight wraps `u` after us and
          // alone knows the files of the string ids it passes.
          const url = `${runtime.p ?? ""}${(runtime.u ?? chunkFileName)(chunkId)}`;
          loadScript(
            bustChunkUrl(url, Date.now()),
            () => undefined,
            undefined,
            chunkId,
          );
          return describeUrl(url);
        }
      : undefined,
  );
}
