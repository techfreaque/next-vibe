/**
 * Stale-build recovery for failed code chunks.
 *
 * After a deploy, a tab still running the old build asks for chunk hashes the
 * new server no longer has (404), and slow or flaky networks time out on a
 * chunk (webpack "timeout"). Either way the page is broken until it loads the
 * current build. Every place that can see a chunk failure (route error page,
 * error boundaries, global listeners, the definition loader, the icon loader)
 * calls `handleChunkLoadFailure`:
 *  - first failure in the window: reload the page once (guarded in
 *    sessionStorage so it can never loop). The failure report is kept in
 *    that record and sent ONCE, together with its outcome: one row per
 *    incident instead of a failure row plus a separate "started" row;
 *  - the reloaded page starts without a chunk error: the failure is reported
 *    with the observed recovery (build ids, retried asset timing);
 *  - a failure again within CHUNK_RELOAD_WINDOW_MS of that reload: the reload
 *    did not help, reported with both failures' diagnostics;
 *  - the page is left before the reload, or the next document cannot observe
 *    the outcome (other path, window expired): the failure is reported with
 *    that reason, so no failure is ever lost;
 *  - no working reload guard (storage unavailable): report the failure and
 *    skip the reload.
 * Platform-neutral: reloadPage / session storage are no-ops where they do not
 * apply (native, CLI).
 */

import {
  addDocumentListener,
  addWindowListener,
  getHistoryPosition,
  getReadyState,
  getReferrer,
  getVisibilityState,
  prefetchAsset,
  refreshCachedAsset,
} from "next-vibe/ui/lib/dom";
import {
  getCurrentOrigin,
  getCurrentPathname,
  getCurrentUrl,
  getPageNavigationRequestedAt,
  reloadPage,
} from "next-vibe/ui/lib/location";
import { isOnline } from "next-vibe/ui/lib/media";
import {
  getSessionItem,
  removeSessionItem,
  setSessionItem,
} from "next-vibe/ui/lib/storage";
import { z } from "zod";

import { sanitizeTelemetryUrl } from "../core/utils/telemetry-url";
import {
  readEdgeRequestId,
  readEdgeTimingNode,
} from "../realtime/core/proxy-timing";
import {
  browserTransportComparison,
  routeRenderTransportEvidence,
} from "./browser-transport-evidence";
import { chunkAttemptEvidence } from "./chunk-load-retry";
import {
  CHUNK_LOAD_ERROR_MESSAGE,
  CHUNK_RELOAD_DELAY_MS,
  CHUNK_RELOAD_KEY,
  CHUNK_RELOAD_WINDOW_MS,
} from "./chunk-reload-policy";
import { navigationDataEvidence } from "./navigation-data";
import { OperationalOutcome } from "./operational-outcomes";
import { TEARDOWN_LEAD_MS } from "./page-lifecycle";
import {
  chunkLoadDiagnostics,
  describeUrl,
  isApplicationBundlePath,
  navigationTimingEvidence,
  retriedChunkResourceTiming,
} from "./resource-diagnostics";
import type { EndpointLogger, ErrorLogLevel, LoggerMetadata } from "./types";
import { showUpdateNotice } from "./update-notice";

/**
 * Bound for the recovered document's single prefetch of a lazy chunk: past it
 * the failure is reported without asset evidence, as before the probe.
 */
const LAZY_CHUNK_PROBE_LIMIT_MS = 15_000;

/** webpack's default chunkLoadTimeout (next.config sets none). */
const CHUNK_LOADER_TIMEOUT_MS = 120_000;
/** Cap secondary chunks attached to one pending reload record. */
const MAX_SECONDARY_PENDING_CHUNKS = 5;
/** Window for correlating a `<script>` element error with its ChunkLoadError. */
const CHUNK_HANDLED_WINDOW_BEFORE_MS = 5_000;
const CHUNK_HANDLED_WINDOW_AFTER_MS = 10_000;
const MAX_HANDLED_CHUNK_URLS = 32;
/** Longest wait for a broken cached chunk to be fetched again before reloading. */
const CHUNK_CACHE_REFRESH_LIMIT_MS = 4_000;

/**
 * The exact same-origin app-bundle URL whose cached copy must be replaced
 * before the reload, or null. A "missing" chunk ran but never registered:
 * its body was cut. Asset responses are compressed without Content-Length,
 * so the browser cached the cut body as complete (immutable, one year) and
 * a plain reload served it again from cache (prod ydNcMqGI94lH1H_L
 * 2026-12-18 18:45: 512-byte body, deliveryType cache, after the reload).
 */
export function chunkCopyToRefresh(
  message: string,
  failKind: string | null | undefined,
): string | null {
  if (failKind !== "missing") {
    return null;
  }
  const raw = /Loading (?:CSS )?chunk \S+ failed\.?\s*\(missing: (\S+)\)/i.exec(
    message,
  )?.[1];
  if (!raw) {
    return null;
  }
  try {
    const url = new URL(raw, getCurrentUrl());
    return url.origin === getCurrentOrigin() &&
      isApplicationBundlePath(url.pathname)
      ? url.href
      : null;
  } catch {
    return null;
  }
}

/** If location.reload() has not unloaded the page after this long, it was aborted. */
const CHUNK_RELOAD_STALE_MS = 30_000;

interface SecondaryPendingChunk {
  source: string;
  chunkId: string | null;
  chunkUrl: string | null;
  failKind: string | null;
  responseStatus: number | null;
  edgeRequestId: string | null;
  elapsedMs: number;
  afterReloadRequested: boolean;
  timeoutBeforeLoaderLimit: boolean | null;
}

const secondaryPendingChunkSchema = z.object({
  source: z.string(),
  chunkId: z.string().nullable(),
  chunkUrl: z.string().nullable(),
  failKind: z.string().nullable(),
  responseStatus: z.number().nullable(),
  edgeRequestId: z.string().nullable(),
  elapsedMs: z.number(),
  afterReloadRequested: z.boolean(),
  timeoutBeforeLoaderLimit: z.boolean().nullable(),
});

const secondaryPendingChunksSchema = z.array(secondaryPendingChunkSchema);

/** One reload per page, including when several chunks fail before it starts. */
let pendingReload: ChunkReloadRecord | null = null;
let pendingReloadBrowserEntry: PerformanceResourceTiming | null = null;
let reloadRequestedAt: number | null = null;
let staleReloadClears = 0;
let failedAfterReloadAt: number | null = null;
let observedReloadAt: number | null = null;
/** Deduplicate identical chunk errors seen by both route-error and unhandledrejection on one page. */
const reportedPostReloadChunks = new Set<string>();
/** Chunk URLs already accepted by handleChunkLoadFailure on this document. */
const handledChunkUrls = new Map<string, number>();
let detectedBuildId: string | null | undefined;

/** Test hook: forget the reload scheduled on this page. */
/**
 * A chunk that fails this soon after the page asked to navigate away was
 * cancelled by that navigation.
 */
const PAGE_NAVIGATION_ABORT_WINDOW_MS = 5_000;

export function resetChunkReloadForTests(): void {
  pendingReload = null;
  pendingReloadBrowserEntry = null;
  reloadRequestedAt = null;
  staleReloadClears = 0;
  failedAfterReloadAt = null;
  observedReloadAt = null;
  detectedBuildId = undefined;
  reportedPostReloadChunks.clear();
  handledChunkUrls.clear();
}

function recordHandledChunkUrl(chunkUrl: string | null, at: number): void {
  if (!chunkUrl) {
    return;
  }
  handledChunkUrls.delete(chunkUrl);
  handledChunkUrls.set(chunkUrl, at);
  while (handledChunkUrls.size > MAX_HANDLED_CHUNK_URLS) {
    const oldest = handledChunkUrls.keys().next().value;
    if (oldest === undefined) {
      break;
    }
    handledChunkUrls.delete(oldest);
  }
}

/**
 * Whether `handleChunkLoadFailure` already took ownership of a failed dynamic
 * webpack chunk URL around `failedAtMs`, so the window `<script>` resource
 * listener does not emit a duplicate `Resource failed to load: <script>` row
 * (prod `UKPfGQ4O2Dx4ztjM` + `7tSxb_5CCEtL6wLd`; `oX_GLnYz0oARoyxZ` + `2wdFMfzTRowCjNrL`).
 */
export function wasChunkUrlHandledByReload(
  resource: string | null,
  failedAtMs: number,
): boolean {
  if (!resource) {
    return false;
  }
  const handledAt = handledChunkUrls.get(resource);
  if (handledAt === undefined) {
    return false;
  }
  return (
    handledAt >= failedAtMs - CHUNK_HANDLED_WINDOW_BEFORE_MS &&
    handledAt <= failedAtMs + CHUNK_HANDLED_WINDOW_AFTER_MS
  );
}

/**
 * Whether `handleChunkLoadFailure` currently owns an active (non-stale) reload
 * on this document. Callers whose operation failed only because a chunk failed
 * to load can skip redundant error logging and keep URL parameters intact for
 * the reloaded page.
 */
export function isChunkReloadPending(now = Date.now()): boolean {
  return (
    pendingReload !== null &&
    (reloadRequestedAt === null ||
      now - reloadRequestedAt < CHUNK_RELOAD_STALE_MS)
  );
}

function appendSecondaryPendingChunk(
  logger: EndpointLogger,
  entry: SecondaryPendingChunk,
  level: ErrorLogLevel,
): boolean {
  if (pendingReload === null) {
    return false;
  }
  const stored = readRecord(logger);
  if (stored?.at !== pendingReload.at || stored.reported) {
    return false;
  }
  const firstReport = parseStoredReport(stored);
  const existingParsed = secondaryPendingChunksSchema.safeParse(
    firstReport["secondaryChunkFailures"],
  );
  const existing: SecondaryPendingChunk[] = existingParsed.success
    ? existingParsed.data
    : [];
  const alreadyRecorded = existing.some(
    (item) =>
      (entry.chunkUrl !== null && item.chunkUrl === entry.chunkUrl) ||
      (entry.chunkId !== null && item.chunkId === entry.chunkId),
  );
  const nextSecondary: SecondaryPendingChunk[] =
    alreadyRecorded || existing.length >= MAX_SECONDARY_PENDING_CHUNKS
      ? existing
      : [...existing, entry];
  const merged: ChunkReloadRecord = {
    ...stored,
    level: level === "error" ? level : stored.level,
    report: JSON.stringify({
      ...firstReport,
      secondaryChunkFailures: nextSecondary,
    }),
  };
  const serialized = JSON.stringify(merged);
  setSessionItem(CHUNK_RELOAD_KEY, serialized, logger);
  if (getSessionItem(CHUNK_RELOAD_KEY, logger) === serialized) {
    Object.assign(pendingReload, merged);
    return true;
  }
  return false;
}

/**
 * Claim an application-bundle `<script>` resource error when `chunk-reload`
 * already owns either that exact chunk URL or an active reload for this page.
 * Sibling chunks failing in the same burst (e.g. 15 async chunks dropping
 * together before `location.reload()` completes, prod `UKPfGQ4O2Dx4ztjM`
 * 12:02Z) are attached to the pending reload's `secondaryChunkFailures` so no
 * diagnostic detail is lost if the reload fails or is aborted, without emitting
 * a burst of duplicate `<script>` rows when the reload recovers cleanly.
 */
export function claimScriptFailureForPendingReload(
  logger: EndpointLogger,
  {
    resource,
    failedAtMs,
    responseStatus,
    edgeRequestId,
  }: {
    resource: string | null;
    failedAtMs: number;
    responseStatus: number | null;
    edgeRequestId: string | null;
  },
): boolean {
  if (wasChunkUrlHandledByReload(resource, failedAtMs)) {
    return true;
  }
  if (
    !resource ||
    !isApplicationBundlePath(resource) ||
    pendingReload === null
  ) {
    return false;
  }
  if (
    reloadRequestedAt !== null &&
    failedAtMs - reloadRequestedAt >= CHUNK_RELOAD_STALE_MS
  ) {
    return false;
  }
  if (failedAtMs < pendingReload.at - CHUNK_HANDLED_WINDOW_BEFORE_MS) {
    return false;
  }
  recordHandledChunkUrl(resource, failedAtMs);
  appendSecondaryPendingChunk(
    logger,
    {
      source: "window.error.resource",
      chunkId: null,
      chunkUrl: resource,
      failKind: "script-error",
      responseStatus,
      edgeRequestId,
      elapsedMs: Math.max(0, failedAtMs - pendingReload.at),
      afterReloadRequested: reloadRequestedAt !== null,
      timeoutBeforeLoaderLimit: null,
    },
    "warn",
  );
  return true;
}

interface ChunkReloadRecord {
  at: number;
  reloadRequestedAt: number | null;
  source: string;
  path: string | null;
  level: ErrorLogLevel;
  buildId: string | null;
  chunkId: string | null;
  chunkUrl: string | null;
  chunkDeploymentId?: string;
  failKind: string | null;
  responseStatus: number | null;
  edgeRequestId: string | null;
  edgeTimingNode: ReturnType<typeof readEdgeTimingNode>;
  resourceStartedAtMs: number | null;
  outcome: "started" | "failed" | null;
  /** The first failure's full report, sent once with its outcome. */
  report: string | null;
  /** false while that report still waits for its outcome. */
  reported: boolean;
}

const storedReportSchema = z.record(z.string(), z.json());

function parseStoredReport(
  record: ChunkReloadRecord,
): Record<string, LoggerMetadata> {
  if (record.report === null) {
    return {};
  }
  try {
    const parsed = storedReportSchema.safeParse(JSON.parse(record.report));
    return parsed.success ? parsed.data : { storedReportUnreadable: true };
  } catch {
    return { storedReportUnreadable: true };
  }
}

/**
 * Stale client after a deploy or a chunk that never arrived. webpack:
 * ChunkLoadError "Loading chunk N failed" / "Loading CSS chunk N failed";
 * Vite/native ESM: "Failed to fetch dynamically imported module" (Chrome) /
 * "error loading dynamically imported module" (Firefox) / "Importing a module
 * script failed" (Safari).
 */
export function isChunkLoadError(error: {
  name?: string;
  message?: string;
}): boolean {
  return (
    error.name === "ChunkLoadError" ||
    CHUNK_LOAD_ERROR_MESSAGE.test(error.message ?? "")
  );
}

// webpack's module-scope runtime; `u` maps a chunk id to the file this
// build serves for it. Absent outside webpack (Bun tests, TanStack/Vite).
declare const __webpack_require__:
  | { u?: (chunkId: string | number) => string }
  | undefined;

function runtimeChunkFile(chunkId: string): string | null {
  try {
    return typeof __webpack_require__ !== "undefined" &&
      typeof __webpack_require__.u === "function"
      ? // The runtime compares ids with ===: a digit string matches no entry.
        __webpack_require__.u(/^\d+$/.test(chunkId) ? Number(chunkId) : chunkId)
      : null;
  } catch {
    return null;
  }
}

/** Webpack's `__webpack_require__` finding no factory for a module id. */
const MISSING_MODULE_FACTORY =
  /^(?:Cannot read properties of undefined \(reading 'call'\)|can't access property "call", [\w$.[\]]+ is undefined|undefined is not an object \(evaluating '[\w$.[\]]+\.call'\))$/;
const WEBPACK_RUNTIME_TOP_FRAME =
  /^\s*(?:at\s+(?:\S+\s+\()?|[^@\n]*@)\S*\/_next\/static\/chunks\/webpack-[0-9a-f]{8,}\.js:\d+:\d+\)?\s*$/;

/**
 * A chunk of another build running in this page: thrown inside a code chunk
 * this page's webpack runtime would never request, because its file name for
 * that chunk id is a different build's. Next's router loaded the live build's
 * chunk list into a page still running a replaced build, so the new modules
 * call exports the old modules lack ("(0 , x.y) is not a function", prod
 * 6cf98a79 12-11: page build 3fdd968ef7 restored by back/forward, chunk
 * 274293-44eaf09f of r1210e+ while the page's runtime names 274293-7cdeae2a)
 * or require module ids the old runtime never registered (webpack's missing
 * factory "reading 'call'", prod oyy4WrY6gAfJW6hU 12-18: r1218n page whose
 * runtime names 983366-217665c0 ran r1218o/p's 983366-17a40114). Returns the
 * skewed asset path.
 */
export function buildSkewedBundleAsset(
  error: { name?: string; message?: string; stack?: string },
  chunkFile: (chunkId: string) => string | null = runtimeChunkFile,
): string | null {
  if (error.name !== "TypeError") {
    return null;
  }
  const message = error.message ?? "";
  const stack = error.stack ?? "";
  const missingExport =
    /^\(0\s*,\s*[\w$]+\.[\w$]+\) is not a (?:function|constructor)/.test(
      message,
    );
  // The missing-factory TypeError counts only when webpack's own require
  // threw it: an app bug reading `.call` of undefined stays an error.
  const missingFactory =
    MISSING_MODULE_FACTORY.test(message) &&
    WEBPACK_RUNTIME_TOP_FRAME.test(
      stack.split(/\r?\n/).find((line) => /^\s*(?:at\s|\S*@)/.test(line)) ?? "",
    );
  if (!missingExport && !missingFactory) {
    return null;
  }
  for (const asset of stack.matchAll(
    /\/_next\/static\/chunks\/(([0-9]+)[-.][0-9a-f]{8,}\.js)/g,
  )) {
    if (!asset[1] || !asset[2]) {
      continue;
    }
    const expected = chunkFile(asset[2]);
    if (expected === null) {
      return null;
    }
    if (!expected.endsWith(`/${asset[1]}`)) {
      return `/_next/static/chunks/${asset[1]}`;
    }
    // The first frame's chunk is the old build's own: the existing rule
    // looked at that frame only (an export missing from its own chunk is a
    // real bug).
    if (missingExport) {
      return null;
    }
  }
  return null;
}

function readRecord(logger: EndpointLogger): ChunkReloadRecord | null {
  const raw = getSessionItem(CHUNK_RELOAD_KEY, logger);
  if (!raw) {
    return null;
  }
  try {
    const rawParsed = z
      .union([
        z.number(),
        z
          .object({
            at: z.number(),
            reloadRequestedAt: z.number().nullable().optional(),
            source: z.string().optional(),
            path: z.string().nullable().optional(),
            level: z.string().optional(),
            buildId: z.string().nullable().optional(),
            chunkId: z.string().nullable().optional(),
            chunkUrl: z.string().nullable().optional(),
            chunkDeploymentId: z
              .string()
              .regex(/^[a-f0-9]{40}$/)
              .optional()
              .catch(undefined),
            failKind: z.string().nullable().optional(),
            responseStatus: z.number().nullable().optional(),
            edgeRequestId: z.string().nullable().optional(),
            edgeTimingNode: z.string().nullable().optional(),
            resourceStartedAtMs: z.number().nullable().optional(),
            outcome: z.string().nullable().optional(),
            report: z.string().nullable().optional(),
            reported: z.boolean().optional(),
          })
          .passthrough(),
      ])
      .safeParse(JSON.parse(raw));
    if (!rawParsed.success) {
      return null;
    }
    const parsed =
      typeof rawParsed.data === "number"
        ? {
            at: rawParsed.data,
            reloadRequestedAt: undefined,
            source: undefined,
            path: undefined,
            level: undefined,
            buildId: undefined,
            chunkId: undefined,
            chunkUrl: undefined,
            chunkDeploymentId: undefined,
            failKind: undefined,
            responseStatus: undefined,
            edgeRequestId: undefined,
            edgeTimingNode: undefined,
            resourceStartedAtMs: undefined,
            outcome: undefined,
            report: undefined,
            reported: undefined,
          }
        : rawParsed.data;
    if (!Number.isFinite(parsed.at)) {
      return null;
    }
    return {
      at: parsed.at,
      reloadRequestedAt:
        typeof parsed.reloadRequestedAt === "number" &&
        Number.isFinite(parsed.reloadRequestedAt)
          ? parsed.reloadRequestedAt
          : null,
      source: typeof parsed.source === "string" ? parsed.source : "unknown",
      path: typeof parsed.path === "string" ? parsed.path : null,
      level: parsed.level === "warn" ? "warn" : "error",
      buildId: typeof parsed.buildId === "string" ? parsed.buildId : null,
      chunkId: typeof parsed.chunkId === "string" ? parsed.chunkId : null,
      chunkUrl: typeof parsed.chunkUrl === "string" ? parsed.chunkUrl : null,
      chunkDeploymentId: parsed.chunkDeploymentId,
      failKind: typeof parsed.failKind === "string" ? parsed.failKind : null,
      responseStatus:
        typeof parsed.responseStatus === "number"
          ? parsed.responseStatus
          : null,
      edgeRequestId: readEdgeRequestId(parsed.edgeRequestId ?? undefined),
      edgeTimingNode: readEdgeTimingNode(parsed.edgeTimingNode ?? undefined),
      resourceStartedAtMs:
        typeof parsed.resourceStartedAtMs === "number" &&
        Number.isFinite(parsed.resourceStartedAtMs)
          ? parsed.resourceStartedAtMs
          : null,
      outcome:
        parsed.outcome === "started" || parsed.outcome === "failed"
          ? parsed.outcome
          : null,
      report: typeof parsed.report === "string" ? parsed.report : null,
      // Records from older builds were reported when the failure happened.
      reported: parsed.reported !== false,
    };
  } catch {
    return null;
  }
}

export function currentBuildId(): string | null {
  if (typeof document === "undefined") {
    return null;
  }
  if (detectedBuildId !== undefined) {
    return detectedBuildId;
  }
  const buildId = readDocumentBuildId(document);
  if (buildId !== null || getReadyState() === "complete") {
    detectedBuildId = buildId;
  }
  return buildId;
}

export function readDocumentBuildId(doc: Document): string | null {
  try {
    const nextData = doc.getElementById("__NEXT_DATA__")?.textContent;
    if (nextData) {
      const parsed = z
        .object({ buildId: z.string().optional() })
        .safeParse(JSON.parse(nextData));
      if (parsed.success && parsed.data.buildId) {
        return parsed.data.buildId;
      }
    }
    // App Router publishes the deployment id in asset URLs when configured.
    const script = doc.querySelector<HTMLScriptElement>(
      'script[src*="/_next/static/"][src*="dpl="]',
    );
    const assetQuery = script?.src.split("?", 2)[1]?.split("#", 1)[0];
    const deploymentId = new URLSearchParams(assetQuery).get("dpl");
    if (deploymentId) {
      return deploymentId;
    }
    // Otherwise the build id is on the root row of Next's inlined Flight data.
    let tail = "";
    const scripts =
      doc.body?.querySelectorAll<HTMLScriptElement>("script:not([src])");
    for (const inline of scripts ?? []) {
      const call = /^self\.__next_f\.push\((\[1,.*\])\)$/.exec(inline.text);
      if (!call?.[1]) {
        continue;
      }
      const parsedPush = z
        .tuple([z.number(), z.string()])
        .safeParse(JSON.parse(call[1]));
      if (!parsedPush.success) {
        continue;
      }
      const [, data] = parsedPush.data;
      const rows = (tail + data).split("\n");
      tail = rows.pop() ?? "";
      const root = rows.find((row) => row.startsWith("0:{"));
      if (root) {
        const parsedRoot = z
          .object({ b: z.string().optional() })
          .safeParse(JSON.parse(root.slice(2)));
        return parsedRoot.success && parsedRoot.data.b
          ? parsedRoot.data.b
          : null;
      }
    }
  } catch {
    // Optional build diagnostics must never interrupt the error report.
  }
  return null;
}

function isNotExplicitlyFalse(value: boolean | undefined): boolean {
  return value !== false;
}

function logChunk(
  logger: EndpointLogger,
  level: ErrorLogLevel,
  message: string,
  details: Record<string, LoggerMetadata>,
): void {
  const report = { ...details, ...navigationTimingEvidence() };
  if (level === "warn") {
    logger.warn(message, report);
  } else {
    logger.error(message, report);
  }
}

export function chunkNavigationType():
  | "reload"
  | "navigate"
  | "back_forward"
  | null {
  if (
    typeof performance === "undefined" ||
    typeof performance.getEntriesByType !== "function" ||
    !Number.isFinite(performance.timeOrigin)
  ) {
    return null;
  }
  const navigation = performance.getEntriesByType("navigation")[0];
  if (!navigation || !("type" in navigation)) {
    return null;
  }
  const type = navigation.type;
  return type === "reload" || type === "navigate" || type === "back_forward"
    ? type
    : null;
}

/** The address this document was loaded from, before any client navigation. */
export function loadedDocumentUrl(): string | null {
  if (
    typeof performance === "undefined" ||
    typeof performance.getEntriesByType !== "function"
  ) {
    return null;
  }
  const navigation = performance.getEntriesByType("navigation")[0];
  return navigation && typeof navigation.name === "string"
    ? navigation.name
    : null;
}

function navigationDocumentPath(): string | null {
  const url = loadedDocumentUrl();
  return url === null ? null : describeUrl(url);
}

/**
 * Attribute a reloaded document even when SPA `history.replaceState` changed
 * `location.pathname` after navigation (e.g. `/threads/incognito/new` ->
 * `/threads/incognito/:id`, prod `eyvipln1ubvqw2zQ` / `2wdFMfzTRowCjNrL` /
 * `7tSxb_5CCEtL6wLd`).
 */
/** A failed route transition's hard navigation starts within this long. */
const CHUNK_HARD_NAVIGATION_FALLBACK_MS = 15_000;

function matchesReloadPath(recordPath: string | null): boolean {
  if (recordPath === null) {
    return false;
  }
  if (recordPath === sanitizeTelemetryUrl(getCurrentPathname())) {
    return true;
  }
  const docPath = navigationDocumentPath();
  return docPath !== null && recordPath === docPath;
}

/** The error page caught a failed fetch of the next page's data. */
export const ROUTE_DATA_SOURCE = "route-error:fetch";

/**
 * When a visitor clicks a link or closes a tab on a healthy page while a lazy
 * webpack chunk is still loading, browsers abort the `<script>` right before
 * non-persisted `pagehide`:
 *  - Chromium/WebKit leave `requestStart = 0` (`responseStatus: 0`,
 *    `responseSource: "never-sent"`, `resourceTimingPhase: "no-request-start"`).
 *  - Firefox/Gecko on a reused HTTP/2 connection stamps `requestStart =
 *    responseStart = responseEnd` at the abort time (`responseStatus: 0`,
 *    `responseSource: null`, `resourceTimingPhase: "response"`,
 *    `transferSize: 0`, `encodedBodySize: 0`, `decodedBodySize: 0`,
 *    `responseWaitMs: 0`, `responseReadMs: 0`, zero edge receipt).
 * Count those verified zero-byte unload teardowns when nearby edge assets on
 * the same document loaded cleanly instead of reporting
 * `[chunk] Load failed, page left before the reload`, while keeping HTTP
 * 404/500 errors, timeouts, non-zero waits/transfers, missing `responseStatus`,
 * network-outage failures, and bfcache hides at error level.
 *
 * The data of a page change is a fetch and leaves no such transfer behind.
 * WebKit and Firefox cut it when a navigation starts, and `pagehide` follows
 * when the next document answers (prod SACf18Zqb-clC__o, rJMW5n07mpUrLk0w,
 * bGTgsGyWOupUwZho, bNm8H9XTEwROFlBn: 0.2-0.9 s later).
 */
export function isPagehideAbortedChunkLoad(params: {
  source: string;
  reloadRequestedAt: number | null;
  persisted: boolean | null;
  failKind: string | null;
  edgeRequestId: string | null;
  responseStatus: number | null;
  responseSource: string | null;
  resourceTimingPhase: string | null;
  transferSize?: number | null;
  encodedBodySize?: number | null;
  decodedBodySize?: number | null;
  responseWaitMs?: number | null;
  responseReadMs?: number | null;
  nearbyAssetEdgeTransfers: number | null;
  nearbyAssetHttpErrors: number | null;
  elapsedSinceFailureMs: number;
}): boolean {
  const zeroByteUnloadAbort =
    (params.responseSource === "never-sent" &&
      params.resourceTimingPhase === "no-request-start") ||
    (params.responseSource === null &&
      params.resourceTimingPhase === "response" &&
      params.transferSize === 0 &&
      params.encodedBodySize === 0 &&
      params.decodedBodySize === 0 &&
      params.responseWaitMs === 0 &&
      params.responseReadMs === 0);
  if (params.source === ROUTE_DATA_SOURCE) {
    return (
      params.reloadRequestedAt === null &&
      params.persisted === false &&
      params.elapsedSinceFailureMs >= 0 &&
      params.elapsedSinceFailureMs <= TEARDOWN_LEAD_MS
    );
  }
  return (
    params.reloadRequestedAt === null &&
    params.persisted === false &&
    params.failKind === "error" &&
    params.edgeRequestId === null &&
    params.responseStatus === 0 &&
    zeroByteUnloadAbort &&
    params.nearbyAssetEdgeTransfers !== null &&
    params.nearbyAssetEdgeTransfers > 0 &&
    params.nearbyAssetHttpErrors === 0 &&
    params.elapsedSinceFailureMs >= 0 &&
    params.elapsedSinceFailureMs <= CHUNK_RELOAD_DELAY_MS
  );
}

function isObservedAutomaticReload(
  record: ChunkReloadRecord,
  navigationType: ReturnType<typeof chunkNavigationType>,
): boolean {
  return (
    navigationType === "reload" &&
    record.reloadRequestedAt !== null &&
    record.reloadRequestedAt >= record.at &&
    performance.timeOrigin >= record.reloadRequestedAt
    // No path check: a "reload" document that started after this tab asked
    // for the reload is that reload. The server can redirect the reloaded
    // URL (prod QeNc9SMLhvlZhe1v 12-19: /threads/private reloads into
    // /threads/private/new, 4 ms after the request) and a "reload" never
    // starts on another page.
  );
}

/**
 * The guard window starts when the reload was asked for. A tab that failed in
 * the background reloads only once it is visible and online again (hours
 * later, prod `9gFTcFESkn8cU1hw`: reload 6.5 h after the failure, page
 * started 3 ms after it), and that reload is still this incident's reload.
 */
function incidentWindowStart(record: ChunkReloadRecord): number {
  return record.reloadRequestedAt ?? record.at;
}

/**
 * The failure happened while the tab was hidden and the failing document was
 * never shown again: no reload was asked for (a visible, online tab asks for
 * it at once) and the record says the tab never came back to the foreground.
 * Prod `lJp4Rq0mp2SKjMen` (Android tab frozen 83 min, closed hidden) and
 * `4uGjGAleLKXVElle` (hidden tab, next document a session restore 5.7 h later).
 */
function failedUnseen(record: ChunkReloadRecord): boolean {
  if (record.reloadRequestedAt !== null) {
    return false;
  }
  const report = parseStoredReport(record);
  return (
    report["visibilityAtFailure"] === "hidden" &&
    report["shownAfterFailure"] !== true
  );
}

/**
 * Session-history position of the outcome document against the one stored
 * when the reload was asked for. Same entry key = the reloaded entry (even
 * when the browser reports another navigation type or the server redirected);
 * a negative index delta = the tab went back that many entries (prod
 * m1RAgl7hpXN20DtJ: a back_forward document of an older page started 43 ms
 * after location.reload() was called, with no way to tell a user's back
 * gesture from the browser loading another entry).
 */
function outcomeHistoryEvidence(record: ChunkReloadRecord): {
  outcomeHistoryLength: number | null;
  outcomeHistoryIndexDelta: number | null;
  outcomeHistoryEntryIsReloaded: boolean | null;
  pagehideAfterReloadRequestMs: number | null;
} {
  const report = parseStoredReport(record);
  const position = getHistoryPosition();
  const reloadIndex = report["reloadHistoryIndex"];
  const reloadKey = report["reloadHistoryEntryKey"];
  const pagehideAfter = report["pagehideAfterReloadRequestMs"];
  return {
    outcomeHistoryLength: position.length,
    outcomeHistoryIndexDelta:
      typeof reloadIndex === "number" && position.index !== null
        ? position.index - reloadIndex
        : null,
    outcomeHistoryEntryIsReloaded:
      typeof reloadKey === "string" && position.entryKey !== null
        ? position.entryKey === reloadKey
        : null,
    pagehideAfterReloadRequestMs:
      typeof pagehideAfter === "number" ? pagehideAfter : null,
  };
}

/** Observe the next same-route document after the app installs its logger. */
export function observeChunkReloadOutcome(logger: EndpointLogger): void {
  const previous = readRecord(logger);
  if (
    !previous ||
    pendingReload !== null ||
    observedReloadAt === previous.at ||
    typeof performance === "undefined" ||
    !Number.isFinite(performance.timeOrigin) ||
    // Still the document that failed (it reports on its own).
    performance.timeOrigin < previous.at
  ) {
    return;
  }
  const navigationType = chunkNavigationType();
  const docStartedAfterFailureMs = Math.round(
    performance.timeOrigin - previous.at,
  );
  const documentMatchesFailurePath =
    matchesReloadPath(previous.path) ||
    isObservedAutomaticReload(previous, navigationType);
  const referrerMatchesFailurePath =
    previous.path !== null &&
    sanitizeTelemetryUrl(getReferrer()) === previous.path;
  // A route transition whose chunk failed ends in Next's hard navigation to
  // the destination: a new document of ANOTHER path that the failed page
  // referred to, started right after the failure (prod mcX2W3v6NqI7ghpt /
  // 7VDiqfI041Nq2U-z: failed on the page, loaded the clicked destination).
  const hardNavigationFallback =
    previous.outcome === null &&
    navigationType === "navigate" &&
    previous.path !== null &&
    !documentMatchesFailurePath &&
    docStartedAfterFailureMs >= 0 &&
    docStartedAfterFailureMs <= CHUNK_HARD_NAVIGATION_FALLBACK_MS &&
    referrerMatchesFailurePath;
  const observationReason =
    previous.outcome !== null
      ? "previously-settled"
      : performance.timeOrigin - incidentWindowStart(previous) >=
          CHUNK_RELOAD_WINDOW_MS
        ? "window-expired"
        : hardNavigationFallback
          ? null
          : !documentMatchesFailurePath
            ? "route-changed"
            : navigationType === null
              ? "no-navigation-timing"
              : null;
  if (observationReason !== null) {
    if (previous.reported) {
      return;
    }
    observedReloadAt = previous.at;
    const navigationEvidence = navigationTimingEvidence();
    const outcomeDocument = {
      outcomeDocumentEdgeRequestId: navigationEvidence.documentEdgeRequestId,
      outcomeDocumentEdgeTimingNode: navigationEvidence.documentEdgeTimingNode,
      outcomeDocumentStartedAfterFailureMs: docStartedAfterFailureMs,
      outcomeDocumentReferrerMatchesFailurePath: referrerMatchesFailurePath,
      outcomeDocumentStartedAfterReloadRequestMs:
        previous.reloadRequestedAt === null
          ? null
          : Math.round(performance.timeOrigin - previous.reloadRequestedAt),
      ...outcomeHistoryEvidence(previous),
    };
    if (failedUnseen(previous)) {
      // Nobody saw the failed document: count it, with its evidence.
      setSessionItem(
        CHUNK_RELOAD_KEY,
        JSON.stringify({ ...previous, reported: true }),
        logger,
      );
      logger.info(OperationalOutcome.CHUNK_LEFT_UNSEEN, {
        ...parseStoredReport(previous),
        ...outcomeDocument,
        recoveredByReload: null,
        recoveryEvidence: "background-tab-unseen",
        sinceFailureMs: Date.now() - previous.at,
        buildIdAfter: currentBuildId(),
      });
      return;
    }
    // The outcome cannot be attributed to this document. Keep the failure.
    reportStoredFailure(
      logger,
      previous,
      "[chunk] Load failed, reload outcome not observed",
      {
        ...outcomeDocument,
        recoveredByReload: null,
        recoveryEvidence: "not-observed",
        reloadObservationReason: observationReason,
        reloadTimerOutcome: reloadTimerOutcome(previous),
        observedNavigationType: navigationType,
        sinceFailureMs: Date.now() - previous.at,
        reloadRequestedAt: previous.reloadRequestedAt,
        buildIdAfter: currentBuildId(),
      },
    );
    return;
  }
  const reloaded = isObservedAutomaticReload(previous, navigationType);
  observedReloadAt = previous.at;
  const onLoaded = (): void => {
    // Let startup errors already queued by hydration reach their handlers.
    setTimeout(() => {
      void settleLaterDocument();
    }, CHUNK_RELOAD_DELAY_MS);
  };
  const settleLaterDocument = async (): Promise<void> => {
    if (failedAfterReloadAt === previous.at) {
      return;
    }
    let { evidence: retriedAsset, assetMatch } = retriedChunkResourceTiming(
      previous.chunkUrl,
    );
    // A lazy chunk (a mutation's or dialog's code) is not part of the
    // recovered document's startup, so the page that the reload started
    // never asks for it and gives no asset evidence (prod lh2PROmsHqwLNwuQ
    // 2026-12-18: chat settings POST chunk timed out at 30 s with two
    // siblings, the "navigate" document started 1.6 s after the reload
    // request, no timing for the chunk). Ask for it once on this document:
    // a body received proves the reload's document can load it.
    const buildAfter = currentBuildId();
    const probedLazyChunk =
      !reloaded &&
      navigationType === "navigate" &&
      previous.reloadRequestedAt !== null &&
      performance.timeOrigin >= previous.reloadRequestedAt &&
      assetMatch === "unavailable" &&
      previous.chunkUrl !== null &&
      isApplicationBundlePath(previous.chunkUrl);
    // How the probe ended: "limit" means this document's network to us is
    // still stuck; "load" without a timing entry means the browser fetched
    // it but kept no ResourceTiming (prod g1HVXyGNCn-f5kHY 12-19: Android,
    // the first load hung 120 s with no request start, the probe left no
    // timing and the row could not say which).
    let lazyChunkProbe: Awaited<ReturnType<typeof prefetchAsset>> | null = null;
    let lazyChunkProbeMs: number | null = null;
    if (probedLazyChunk && previous.chunkUrl !== null) {
      const probeStartedAt = Date.now();
      // The logged path strips query parameters. The edge needs the original
      // deployment ID to look up this chunk in that release's staged assets.
      const probeUrl = previous.chunkDeploymentId
        ? `${previous.chunkUrl}?dpl=${previous.chunkDeploymentId}`
        : previous.chunkUrl;
      lazyChunkProbe = await prefetchAsset(
        probeUrl,
        "script",
        LAZY_CHUNK_PROBE_LIMIT_MS,
      );
      lazyChunkProbeMs = Date.now() - probeStartedAt;
      if (failedAfterReloadAt === previous.at) {
        return;
      }
      ({ evidence: retriedAsset, assetMatch } = retriedChunkResourceTiming(
        previous.chunkUrl,
      ));
    }
    const navigationEvidence = navigationTimingEvidence();
    // Chromium and WebKit can start the document after location.reload()
    // as a "navigate" (Next's hard-navigation fallback for a failed route
    // races the reload). It is still the recovery when it started after
    // the reload was asked for and downloaded the failed chunk (prod
    // `q-UmDEnyjkzLM87C`, `z4talw_Fcujik1Ao`: 3.5 s / 6.9 s later, chunk
    // body received). Without the asset evidence it stays actionable.
    // A newer build has its own chunks: that the old one is gone from our
    // servers proves that this document never needs it (prod
    // 6Qw_J0qkOOSMuyuq 12-27: a tab 21 h old, chunk timed out after 120 s).
    const startedOnNewerBuild =
      previous.buildId !== null &&
      buildAfter !== null &&
      previous.buildId !== buildAfter &&
      retriedAsset.responseStatus === 404;
    const navigatedAfterReload =
      !reloaded &&
      navigationType === "navigate" &&
      previous.reloadRequestedAt !== null &&
      performance.timeOrigin >= previous.reloadRequestedAt &&
      (startedOnNewerBuild ||
        retriedAsset.resourceFailureKind === "body-received") &&
      (assetMatch === "exact" || assetMatch === "public-asset-path");
    const context = {
      // The stored failure describes the old document. Keep the receipt
      // for the later document distinct from that and the retried asset.
      outcomeDocumentEdgeRequestId: navigationEvidence.documentEdgeRequestId,
      outcomeDocumentEdgeTimingNode: navigationEvidence.documentEdgeTimingNode,
      outcomeDocumentStartedAfterFailureMs: Math.round(
        performance.timeOrigin - previous.at,
      ),
      lazyChunkProbe,
      lazyChunkProbeMs,
      retriedAssetStatus: retriedAsset.responseStatus,
      retriedAssetMediaType: retriedAsset.responseMediaType,
      retriedAssetDeliveryType: retriedAsset.deliveryType,
      retriedAssetEdgeTimingNode: retriedAsset.edgeTimingNode,
      retriedAssetFailureKind: retriedAsset.resourceFailureKind,
      retriedAssetEdgeRequestId: retriedAsset.edgeRequestId,
      retriedAssetMatch: assetMatch,
      source: previous.source,
      chunkId: previous.chunkId,
      chunkUrl: previous.chunkUrl,
      chunkFailKind: previous.failKind,
      responseStatus: previous.responseStatus,
      firstEdgeRequestId: previous.edgeRequestId,
      firstEdgeTimingNode: previous.edgeTimingNode,
      firstResourceStartedAtMs: previous.resourceStartedAtMs,
      chunkReloadAt: previous.at,
      reloadRequestedAt: previous.reloadRequestedAt,
      buildIdBefore: previous.buildId,
      buildIdAfter: buildAfter,
      recoveredByReload: reloaded ? true : null,
      recoveryEvidence: reloaded
        ? "page-startup"
        : navigatedAfterReload && startedOnNewerBuild
          ? "navigation-after-reload-newer-build"
          : navigatedAfterReload
            ? probedLazyChunk
              ? "navigation-after-reload-probed-chunk"
              : "navigation-after-reload-loaded-chunk"
            : hardNavigationFallback
              ? "hard-navigation-fallback"
              : "later-navigation",
      observedNavigationType: navigationType,
    };
    if (
      reloaded ||
      previous.reported ||
      navigatedAfterReload ||
      hardNavigationFallback
    ) {
      logger.info(
        reloaded
          ? OperationalOutcome.CHUNK_RELOAD
          : OperationalOutcome.CHUNK_LATER_NAVIGATION,
        {
          ...parseStoredReport(previous),
          ...context,
          ...navigationEvidence,
        },
      );
      setSessionItem(
        CHUNK_RELOAD_KEY,
        JSON.stringify({ ...previous, reported: true, outcome: "started" }),
        logger,
      );
      return;
    }
    reportStoredFailure(
      logger,
      { ...previous, outcome: "started" },
      "[chunk] Load failed, page started on a later navigation",
      context,
    );
  };
  if (getReadyState() === "complete") {
    onLoaded();
  } else {
    addWindowListener("load", onLoaded, { once: true });
  }
}

/**
 * The reload timer ran but the tab was offline or hidden. Stored so the next
 * document can tell a deferred reload from a document that was frozen or
 * replaced before its reload timer ever ran (prod mcX2W3v6NqI7ghpt 12-19:
 * iOS Brave, visible and online at the failure, no reload request, no
 * pagehide report, next document 19 s later on another path).
 */
function markReloadDeferred(
  logger: EndpointLogger,
  record: ChunkReloadRecord,
  reason: "hidden" | "offline",
): void {
  const stored = readRecord(logger);
  if (stored?.at !== record.at || stored.reported) {
    return;
  }
  const report = parseStoredReport(stored);
  if (typeof report["reloadDeferredAfterMs"] === "number") {
    return;
  }
  const merged: ChunkReloadRecord = {
    ...stored,
    report: JSON.stringify({
      ...report,
      reloadDeferredReason: reason,
      reloadDeferredAfterMs: Math.max(0, Date.now() - record.at),
    }),
  };
  setSessionItem(CHUNK_RELOAD_KEY, JSON.stringify(merged), logger);
  if (pendingReload?.at === record.at) {
    Object.assign(pendingReload, merged);
  }
}

/** What the failed document's reload timer did, as far as the record shows. */
function reloadTimerOutcome(
  record: ChunkReloadRecord,
): "requested" | "deferred" | "never-ran" {
  if (record.reloadRequestedAt !== null) {
    return "requested";
  }
  return typeof parseStoredReport(record)["reloadDeferredAfterMs"] === "number"
    ? "deferred"
    : "never-ran";
}

/**
 * The failed document came to the foreground: whoever looks at it now sees
 * its state, so a later exit is no longer "unseen".
 */
function markShownAfterFailure(
  logger: EndpointLogger,
  record: ChunkReloadRecord,
): void {
  const stored = readRecord(logger);
  if (stored?.at !== record.at || stored.reported) {
    return;
  }
  const report = parseStoredReport(stored);
  if (report["shownAfterFailure"] === true) {
    return;
  }
  const merged: ChunkReloadRecord = {
    ...stored,
    report: JSON.stringify({ ...report, shownAfterFailure: true }),
  };
  setSessionItem(CHUNK_RELOAD_KEY, JSON.stringify(merged), logger);
  if (pendingReload?.at === record.at) {
    Object.assign(pendingReload, merged);
  }
}

/**
 * Send the stored first-failure report once, merged with what happened next,
 * and mark the record reported.
 */
function reportStoredFailure(
  logger: EndpointLogger,
  record: ChunkReloadRecord,
  message: string,
  outcome: Record<string, LoggerMetadata>,
): void {
  setSessionItem(
    CHUNK_RELOAD_KEY,
    JSON.stringify({ ...record, reported: true }),
    logger,
  );
  const report = { ...parseStoredReport(record), ...outcome };
  if (record.level === "warn") {
    logger.warn(message, report);
  } else {
    logger.error(message, report);
  }
}

/**
 * Report every chunk load failure and reload once within the guard window.
 * Returns true while a reload is in flight (the caller should render nothing
 * new / never resolve), false when the caller must show its error state.
 */
export function handleChunkLoadFailure(
  logger: EndpointLogger,
  {
    source,
    error,
    level = "error",
    context,
  }: {
    /** Who saw it: "route-error", "error-boundary:<name>", "definition-loader", ... */
    source: string;
    error: Error;
    level?: ErrorLogLevel;
    context?: Record<string, LoggerMetadata>;
  },
): boolean {
  const transfer: {
    failedEntry: PerformanceResourceTiming | null;
    chunkDeploymentId?: string;
  } = {
    failedEntry: null,
  };
  const failedAtMonotonic =
    typeof performance === "undefined" ? undefined : performance.now();
  const attempt = chunkAttemptEvidence(error);
  // A retried chunk has one timing entry per download under the same URL:
  // without the retry's start neither of them can be told apart.
  const retryStartedAtMonotonic =
    attempt?.webpackLastRetryStartedAtMonotonicMs ?? undefined;
  const diagnostics = chunkLoadDiagnostics(
    error.message,
    (entry) => {
      transfer.failedEntry = entry;
    },
    failedAtMonotonic,
    (deploymentId) => {
      transfer.chunkDeploymentId = deploymentId;
    },
    retryStartedAtMonotonic,
  );
  const failedBrowserEntry =
    isApplicationBundlePath(diagnostics.chunkUrl ?? null) &&
    diagnostics.resourceOrigin === "same-origin" &&
    diagnostics.resourceTimingInitiator === "script" &&
    diagnostics.chunkFailKind === "error" &&
    diagnostics.responseStatus === 0 &&
    diagnostics.resourceTimingPhase === "no-request-start"
      ? transfer.failedEntry
      : null;
  const buildId = currentBuildId();
  const now = Date.now();
  recordHandledChunkUrl(diagnostics.chunkUrl ?? null, now);
  const pageAgeMs =
    typeof performance === "undefined" ? null : Math.round(performance.now());
  const details = {
    source,
    errorName: error.name,
    errorMessage: error.message.slice(0, 300),
    stack: error.stack?.slice(0, 1500),
    ...diagnostics,
    ...attempt,
    chunkId: diagnostics.chunkId ?? null,
    pageAgeMs,
    wallClockPageAgeMs:
      typeof performance !== "undefined" &&
      Number.isFinite(performance.timeOrigin)
        ? Math.round(now - performance.timeOrigin)
        : null,
    // Compare both browser clocks when the 120 s loader timer appears to
    // fire early. Virtual time and clock changes can affect this evidence.
    timeoutBeforeLoaderLimit:
      diagnostics.chunkFailKind === "timeout" && pageAgeMs !== null
        ? pageAgeMs < CHUNK_LOADER_TIMEOUT_MS
        : null,
    visibilityAtFailure: getVisibilityState(),
    ...context,
    browserTransportDetail: {
      ...routeRenderTransportEvidence(now),
      navigationData: navigationDataEvidence(now),
      comparison: browserTransportComparison("http", now) ?? null,
    },
  };
  const navigationRequestedAt = getPageNavigationRequestedAt();
  if (
    navigationRequestedAt !== null &&
    now >= navigationRequestedAt &&
    now - navigationRequestedAt <= PAGE_NAVIGATION_ABORT_WINDOW_MS &&
    diagnostics.chunkFailKind === "error" &&
    diagnostics.edgeRequestId === null &&
    (diagnostics.responseStatus ?? 0) === 0
  ) {
    // This document itself asked to navigate away (assignUrl) just before
    // the chunk failed with no response: the browser cancelled the load for
    // the navigation (prod 7VDiqfI0: /track redirect 12 ms after its
    // tracking GET answered, chunk failed 47 ms after it started, no
    // resource timing, iOS Safari). The page is leaving; no reload.
    logger.info(OperationalOutcome.CHUNK_ABORTED_BY_PAGE_NAVIGATION, {
      ...details,
      navigationRequestedBeforeFailureMs: now - navigationRequestedAt,
    });
    return true;
  }
  if (
    diagnostics.chunkFailKind === "timeout" &&
    pageAgeMs !== null &&
    pageAgeMs < CHUNK_LOADER_TIMEOUT_MS &&
    details.wallClockPageAgeMs !== null &&
    details.wallClockPageAgeMs < CHUNK_LOADER_TIMEOUT_MS
  ) {
    // webpack's 120 s chunk timer fired although both the monotonic and the
    // wall clock of this document read less than 120 s since it started.
    // Real browsers fire timers late (throttling, sleep), never early: this
    // is a headless renderer fast-forwarding virtual time before the request
    // even started (prod `6huKfju5pfFzK3fM` / `kMi78QkN00ie5tm2`: Chrome 155,
    // 1920x1080, cloud-provider addresses, timeout at 4.9 s and again after
    // the reload). A reload cannot help it; count it, show the error state.
    logger.info(OperationalOutcome.CHUNK_VIRTUAL_CLOCK_TIMEOUT, details);
    return false;
  }
  if (
    pendingReload !== null &&
    reloadRequestedAt !== null &&
    now - reloadRequestedAt >= CHUNK_RELOAD_STALE_MS
  ) {
    // A previously requested reload did not unload this document within 30 s
    // (e.g. mobile Firefox aborted an offline reload navigation and kept the
    // SPA alive; prod i5c9gjjj6JmPi7rh). Clear the stale pending state; allow
    // at most one fresh reload attempt on this document so a browser that
    // blocks reloadPage() can never loop.
    const staleAt = pendingReload.at;
    const stored = readRecord(logger);
    if (stored?.at === staleAt && !stored.reported) {
      reportStoredFailure(
        logger,
        stored,
        "[chunk] Load failed, reload outcome not observed",
        {
          recoveredByReload: null,
          recoveryEvidence: "not-observed",
          reloadObservationReason: "document-still-active",
          reloadRequestedAt,
          sinceFailureMs: now - stored.at,
        },
      );
    }
    pendingReload = null;
    pendingReloadBrowserEntry = null;
    reloadRequestedAt = null;
    if (staleReloadClears === 0) {
      staleReloadClears++;
      if (stored?.at === staleAt && !stored.reported) {
        removeSessionItem(CHUNK_RELOAD_KEY, logger);
      }
    }
  }
  if (pendingReload !== null) {
    // The global rejection listener and the route boundary can see the same
    // failed script transfer. Keep both observers with the first report so
    // the reader can see the transfer and its reload outcome together.
    const sharedEdgeReceipt =
      pendingReload.edgeRequestId !== null &&
      pendingReload.edgeRequestId === diagnostics.edgeRequestId;
    // A script can fail before the browser observes a request start. A shared
    // timing entry identifies that attempt even when it has no edge receipt.
    const sharedBrowserEntry =
      reloadRequestedAt === null &&
      pendingReload.edgeRequestId === null &&
      diagnostics.edgeRequestId === null &&
      failedBrowserEntry !== null &&
      failedBrowserEntry === pendingReloadBrowserEntry &&
      ((pendingReload.source === "unhandledrejection" &&
        source === "route-error") ||
        (pendingReload.source === "route-error" &&
          source === "unhandledrejection"));
    if (
      pendingReload.source !== source &&
      pendingReload.chunkUrl !== null &&
      pendingReload.chunkUrl === diagnostics.chunkUrl &&
      (sharedEdgeReceipt || sharedBrowserEntry) &&
      diagnostics.resourceTimingCandidateCount === 1
    ) {
      const stored = readRecord(logger);
      if (stored?.at === pendingReload.at && !stored.reported) {
        const firstReport = parseStoredReport(stored);
        if (firstReport["resourceTimingCandidateCount"] === 1) {
          const merged: ChunkReloadRecord = {
            ...stored,
            level: level === "error" ? level : stored.level,
            report: JSON.stringify({
              ...firstReport,
              repeatedTransferObserver: source,
              repeatedTransferEvidence: sharedEdgeReceipt
                ? "edge-request-id"
                : "browser-resource-entry",
            }),
          };
          const serialized = JSON.stringify(merged);
          setSessionItem(CHUNK_RELOAD_KEY, serialized, logger);
          if (getSessionItem(CHUNK_RELOAD_KEY, logger) === serialized) {
            Object.assign(pendingReload, merged);
            return true;
          }
        }
      }
    }
    const isSamePendingChunk =
      (diagnostics.chunkUrl !== null &&
        pendingReload.chunkUrl !== null &&
        diagnostics.chunkUrl === pendingReload.chunkUrl) ||
      (diagnostics.chunkId !== null &&
        pendingReload.chunkId !== null &&
        diagnostics.chunkId === pendingReload.chunkId);
    const samePendingChunkWithoutNewTransfer =
      reloadRequestedAt === null &&
      isSamePendingChunk &&
      pendingReload.source === source &&
      pendingReload.failKind === (diagnostics.chunkFailKind ?? null) &&
      pendingReload.edgeRequestId === (diagnostics.edgeRequestId ?? null) &&
      (pendingReloadBrowserEntry === null ||
        failedBrowserEntry === null ||
        failedBrowserEntry === pendingReloadBrowserEntry);
    if (samePendingChunkWithoutNewTransfer) {
      // Multiple components sharing one lazy webpack chunk (e.g. sibling
      // `<Icon>` mounts calling `icon-loader`, prod G_ybILqqXQE3v1D2) receive
      // rejected promises in the same tick when that single chunk times out
      // before `reloadPage()` has been called. Merge their count onto the
      // pending record instead of opening a premature pending-reload warning.
      const stored = readRecord(logger);
      if (stored?.at === pendingReload.at && !stored.reported) {
        const firstReport = parseStoredReport(stored);
        const existingCount =
          typeof firstReport["duplicatePendingFailures"] === "number" &&
          Number.isFinite(firstReport["duplicatePendingFailures"])
            ? firstReport["duplicatePendingFailures"]
            : 0;
        const merged: ChunkReloadRecord = {
          ...stored,
          level: level === "error" ? level : stored.level,
          report: JSON.stringify({
            ...firstReport,
            duplicatePendingFailures: existingCount + 1,
          }),
        };
        const serialized = JSON.stringify(merged);
        setSessionItem(CHUNK_RELOAD_KEY, serialized, logger);
        if (getSessionItem(CHUNK_RELOAD_KEY, logger) === serialized) {
          Object.assign(pendingReload, merged);
          return true;
        }
      }
    }
    const isDistinctPendingChunk =
      (diagnostics.chunkUrl !== null &&
        pendingReload.chunkUrl !== null &&
        diagnostics.chunkUrl !== pendingReload.chunkUrl) ||
      (diagnostics.chunkId !== null &&
        pendingReload.chunkId !== null &&
        diagnostics.chunkId !== pendingReload.chunkId);
    if (isDistinctPendingChunk) {
      // A sibling chunk failing during the same pre-reload or unload window is
      // part of the same reload incident. Attach it to the pending record so
      // the reload outcome reports once instead of logging a premature error
      // before location.reload() finishes (prod 5T4ERMKBIEseMI0G / esK66MtoQGgK-NAL).
      if (
        appendSecondaryPendingChunk(
          logger,
          {
            source,
            chunkId: diagnostics.chunkId ?? null,
            chunkUrl: diagnostics.chunkUrl ?? null,
            failKind: diagnostics.chunkFailKind ?? null,
            responseStatus: diagnostics.responseStatus ?? null,
            edgeRequestId: diagnostics.edgeRequestId ?? null,
            elapsedMs: Math.max(0, now - pendingReload.at),
            afterReloadRequested: reloadRequestedAt !== null,
            timeoutBeforeLoaderLimit: details.timeoutBeforeLoaderLimit,
          },
          level,
        )
      ) {
        return true;
      }
    }
    logChunk(logger, level, "[chunk] Load failed while a reload is pending", {
      ...details,
      chunkReloadAt: pendingReload.at,
      reloadRequestedAt,
      reloadTimerElapsedMs:
        (reloadRequestedAt ?? Date.now()) - pendingReload.at,
      firstSource: pendingReload.source,
      firstChunkId: pendingReload.chunkId,
      firstFailKind: pendingReload.failKind,
      firstResponseStatus: pendingReload.responseStatus,
      firstEdgeRequestId: pendingReload.edgeRequestId,
      firstEdgeTimingNode: pendingReload.edgeTimingNode,
      firstResourceStartedAtMs: pendingReload.resourceStartedAtMs,
      sameFailedAsset:
        diagnostics.chunkUrl && pendingReload.chunkUrl
          ? diagnostics.chunkUrl === pendingReload.chunkUrl
          : null,
      buildIdBefore: pendingReload.buildId,
      buildIdAfter: null,
      recoveredByReload: null,
    });
    return true;
  }
  // Anything else can be the network, which no newer page repairs.
  const fileGone =
    source === "build-skew" ||
    diagnostics.responseStatus === 404 ||
    diagnostics.responseStatus === 410;
  const previous = readRecord(logger);
  if (
    previous &&
    now - incidentWindowStart(previous) < CHUNK_RELOAD_WINDOW_MS &&
    // A prior document can settle its report on pagehide before it ever
    // requests a reload. The next document still has its own recovery attempt.
    !(
      previous.reloadRequestedAt === null &&
      previous.outcome === null &&
      previous.reported &&
      previous.report !== null &&
      typeof performance !== "undefined" &&
      performance.timeOrigin > previous.at
    )
  ) {
    failedAfterReloadAt = previous.at;
    const dedupKey =
      diagnostics.chunkUrl ??
      diagnostics.chunkId ??
      error.message.slice(0, 120);
    if (reportedPostReloadChunks.has(dedupKey)) {
      return false;
    }
    reportedPostReloadChunks.add(dedupKey);
    if (fileGone) {
      showUpdateNotice(logger, "file-gone");
    }
    const navigationType = chunkNavigationType();
    const reloaded = isObservedAutomaticReload(previous, navigationType);
    const message =
      reloaded && previous.outcome !== "started"
        ? "[chunk] Load still failing after an automatic reload"
        : "[chunk] Load failed during the reload guard window";
    const firstReport = previous.reported ? null : parseStoredReport(previous);
    logChunk(logger, level, message, {
      ...details,
      ...(firstReport
        ? {
            firstErrorMessage: firstReport["errorMessage"] ?? null,
            firstStack: firstReport["stack"] ?? null,
            firstPageAgeMs: firstReport["pageAgeMs"] ?? null,
            firstWallClockPageAgeMs: firstReport["wallClockPageAgeMs"] ?? null,
            firstTimeoutBeforeLoaderLimit:
              firstReport["timeoutBeforeLoaderLimit"] ?? null,
            ...(firstReport["chunkTransferAtPageExit"] !== undefined
              ? {
                  firstChunkTransferAtPageExit:
                    firstReport["chunkTransferAtPageExit"],
                }
              : {}),
            ...(firstReport["chunkCacheRefresh"] !== undefined
              ? { firstChunkCacheRefresh: firstReport["chunkCacheRefresh"] }
              : {}),
            ...(firstReport["secondaryChunkFailures"] !== undefined
              ? {
                  secondaryChunkFailures: firstReport["secondaryChunkFailures"],
                }
              : {}),
          }
        : {}),
      sinceReloadMs: reloaded
        ? now - (previous.reloadRequestedAt ?? previous.at)
        : null,
      observedNavigationType: navigationType,
      chunkReloadAt: previous.at,
      reloadRequestedAt: previous.reloadRequestedAt,
      firstSource: previous.source,
      firstChunkId: previous.chunkId,
      firstChunkUrl: previous.chunkUrl,
      sameFailedAsset:
        diagnostics.chunkUrl && previous.chunkUrl
          ? diagnostics.chunkUrl === previous.chunkUrl
          : null,
      firstFailKind: previous.failKind,
      firstResponseStatus: previous.responseStatus,
      firstEdgeRequestId: previous.edgeRequestId,
      firstEdgeTimingNode: previous.edgeTimingNode,
      firstResourceStartedAtMs: previous.resourceStartedAtMs,
      buildIdBefore: previous.buildId,
      buildIdAfter: buildId,
      recoveredByReload: reloaded ? false : null,
    });
    if (previous.outcome === null || !previous.reported) {
      setSessionItem(
        CHUNK_RELOAD_KEY,
        JSON.stringify({
          ...previous,
          outcome: previous.outcome ?? "failed",
          reported: true,
        }),
        logger,
      );
    }
    return false;
  }
  const record: ChunkReloadRecord = {
    at: now,
    reloadRequestedAt: null,
    source,
    path:
      typeof window === "undefined"
        ? null
        : sanitizeTelemetryUrl(getCurrentPathname()),
    level,
    buildId,
    chunkId: diagnostics.chunkId ?? null,
    chunkUrl: diagnostics.chunkUrl ?? null,
    chunkDeploymentId: transfer.chunkDeploymentId,
    failKind: diagnostics.chunkFailKind ?? null,
    responseStatus: diagnostics.responseStatus ?? null,
    edgeRequestId: diagnostics.edgeRequestId ?? null,
    edgeTimingNode: diagnostics.edgeTimingNode ?? null,
    resourceStartedAtMs: diagnostics.resourceStartedAtMs ?? null,
    outcome: null,
    report: JSON.stringify({
      ...details,
      ...navigationTimingEvidence(),
      chunkReloadAt: now,
      buildIdBefore: buildId,
      buildIdAfter: null,
    }),
    reported: false,
  };
  const serialized = JSON.stringify(record);
  setSessionItem(CHUNK_RELOAD_KEY, serialized, logger);
  // Read back: without a working guard a reload could loop
  if (getSessionItem(CHUNK_RELOAD_KEY, logger) !== serialized) {
    logChunk(
      logger,
      level,
      "[chunk] Load failed and no reload guard is available",
      {
        ...details,
        buildIdBefore: buildId,
        buildIdAfter: null,
        reloadSkipped: true,
        recoveredByReload: false,
      },
    );
    if (fileGone) {
      showUpdateNotice(logger, "file-gone");
    }
    return false;
  }
  pendingReload = record;
  pendingReloadBrowserEntry = failedBrowserEntry;
  const lateChunkTransfer = (): ReturnType<
    typeof chunkLoadDiagnostics
  > | null => {
    if (transfer.failedEntry !== null || failedAtMonotonic === undefined) {
      return null;
    }
    const late = chunkLoadDiagnostics(
      error.message,
      undefined,
      failedAtMonotonic,
      undefined,
      retryStartedAtMonotonic,
    );
    if (
      late.resourceTimingCandidateCount !== 1 ||
      (late.resourceTimingInitiator !== "script" &&
        late.resourceTimingInitiator !== "link" &&
        late.resourceTimingInitiator !== "css")
    ) {
      return null;
    }
    return late;
  };
  let pageCached = false;
  let restoredFromPageCache = false;
  // The report waits for the reloaded page, which sends it with its outcome.
  // Leaving before the reload starts means no next page will: send it now,
  // unless the browser provably aborted an in-flight lazy chunk on a healthy
  // document during page unload.
  const stopWatchingPageHide = addWindowListener("pagehide", (event) => {
    const persisted =
      "persisted" in event && typeof event.persisted === "boolean"
        ? event.persisted
        : null;
    pageCached = persisted === true;
    if (reloadRequestedAt === null) {
      const stored = readRecord(logger);
      if (stored && stored.at === record.at && !stored.reported) {
        const lateTransfer = lateChunkTransfer();
        const lateHttpError = (lateTransfer?.responseStatus ?? 0) >= 400;
        const pagehideAfterFailureMs = Date.now() - stored.at;
        const pagehideEvidence = {
          pagehidePersisted: persisted,
          pagehideAfterFailureMs,
          ...(lateTransfer && { chunkTransferAtPageExit: lateTransfer }),
        };
        const storedReport = parseStoredReport(stored);
        const responseSource =
          typeof storedReport["responseSource"] === "string"
            ? storedReport["responseSource"]
            : null;
        const resourceTimingPhase =
          typeof storedReport["resourceTimingPhase"] === "string"
            ? storedReport["resourceTimingPhase"]
            : null;
        const transferSize =
          typeof storedReport["transferSize"] === "number"
            ? storedReport["transferSize"]
            : null;
        const encodedBodySize =
          typeof storedReport["encodedBodySize"] === "number"
            ? storedReport["encodedBodySize"]
            : null;
        const decodedBodySize =
          typeof storedReport["decodedBodySize"] === "number"
            ? storedReport["decodedBodySize"]
            : null;
        const responseWaitMs =
          typeof storedReport["responseWaitMs"] === "number"
            ? storedReport["responseWaitMs"]
            : null;
        const responseReadMs =
          typeof storedReport["responseReadMs"] === "number"
            ? storedReport["responseReadMs"]
            : null;
        const nearbyAssetEdgeTransfers =
          typeof storedReport["nearbyAssetEdgeTransfers"] === "number"
            ? storedReport["nearbyAssetEdgeTransfers"]
            : null;
        const nearbyAssetHttpErrors =
          typeof storedReport["nearbyAssetHttpErrors"] === "number"
            ? storedReport["nearbyAssetHttpErrors"]
            : null;
        if (
          !lateHttpError &&
          isPagehideAbortedChunkLoad({
            source: stored.source,
            reloadRequestedAt,
            persisted,
            failKind: stored.failKind,
            edgeRequestId: stored.edgeRequestId,
            responseStatus: stored.responseStatus,
            responseSource,
            resourceTimingPhase,
            transferSize,
            encodedBodySize,
            decodedBodySize,
            responseWaitMs,
            responseReadMs,
            nearbyAssetEdgeTransfers,
            nearbyAssetHttpErrors,
            elapsedSinceFailureMs: pagehideAfterFailureMs,
          })
        ) {
          stopWatchingTriggers();
          clearTimeout(reloadTimer);
          removeSessionItem(CHUNK_RELOAD_KEY, logger);
          logger.info(OperationalOutcome.CHUNK_ABORTED_ON_PAGEHIDE, {
            ...storedReport,
            ...pagehideEvidence,
            recoveredByReload: null,
            recoveryEvidence: "page-left-aborted",
          });
          return;
        }
        if (!pageCached) {
          stopWatchingTriggers();
          clearTimeout(reloadTimer);
        }
        record.reported = true;
        if (!lateHttpError && failedUnseen(stored)) {
          setSessionItem(
            CHUNK_RELOAD_KEY,
            JSON.stringify({ ...stored, reported: true }),
            logger,
          );
          logger.info(OperationalOutcome.CHUNK_LEFT_UNSEEN, {
            ...storedReport,
            ...pagehideEvidence,
            recoveredByReload: null,
            recoveryEvidence: "background-tab-unseen",
          });
          return;
        }
        reportStoredFailure(
          logger,
          stored,
          "[chunk] Load failed, page left before the reload",
          {
            recoveredByReload: null,
            recoveryEvidence: "page-left",
            ...pagehideEvidence,
          },
        );
      }
    }
  });
  const requestReload = (): void => {
    if (pendingReload !== record || reloadRequestedAt !== null || pageCached) {
      return;
    }
    if (
      !isNotExplicitlyFalse(isOnline()) ||
      getVisibilityState() === "hidden"
    ) {
      // Calling location.reload() while offline or hidden fails, gets aborted,
      // or turns into a delayed non-reload navigation on mobile browsers (prod
      // i5c9gjjj6JmPi7rh, ViM8aiSxAFAeDp64). Wait for the browser to return
      // online and visible before reloading.
      markReloadDeferred(
        logger,
        record,
        getVisibilityState() === "hidden" ? "hidden" : "offline",
      );
      return;
    }
    stopWatchingTriggers();
    clearTimeout(reloadTimer);
    // Another document may have stored a newer incident while this one was
    // cached. Leave its reload guard in place.
    if (restoredFromPageCache && readRecord(logger)?.at !== record.at) {
      return;
    }
    reloadRequestedAt = Date.now();
    // Capture the pathname actually being reloaded in case the SPA navigated
    // (e.g. /threads/private/new -> /threads/private/:id) during the 800 ms
    // delay before location.reload().
    const reloadPath =
      typeof window === "undefined"
        ? record.path
        : (sanitizeTelemetryUrl(getCurrentPathname()) ?? record.path);
    const lateTransfer = lateChunkTransfer();
    const reloadHistory = getHistoryPosition();
    const updatedRecord: ChunkReloadRecord = {
      ...pendingReload,
      path: reloadPath,
      reloadRequestedAt,
      report: JSON.stringify({
        ...parseStoredReport(pendingReload),
        // The next document compares its own history entry with this one:
        // a reload keeps the entry, a back/forward move changes it.
        reloadHistoryLength: reloadHistory.length,
        reloadHistoryIndex: reloadHistory.index,
        reloadHistoryEntryKey: reloadHistory.entryKey,
        ...(lateTransfer && { chunkTransferAtPageExit: lateTransfer }),
        ...(restoredFromPageCache && { restoredFromPageCache: true }),
      }),
    };
    Object.assign(pendingReload, updatedRecord);
    setSessionItem(CHUNK_RELOAD_KEY, JSON.stringify(updatedRecord), logger);
    // The reload is under way and the next document reports. Leave it the
    // time between the reload request and this page's exit.
    const requestedAt = reloadRequestedAt;
    addWindowListener(
      "pagehide",
      (event) => {
        const stored = readRecord(logger);
        if (!stored || stored.at !== record.at || stored.reported) {
          return;
        }
        setSessionItem(
          CHUNK_RELOAD_KEY,
          JSON.stringify({
            ...stored,
            report: JSON.stringify({
              ...parseStoredReport(stored),
              pagehideAfterReloadRequestMs: Date.now() - requestedAt,
              pagehideAfterReloadPersisted:
                "persisted" in event && typeof event.persisted === "boolean"
                  ? event.persisted
                  : null,
            }),
          }),
          logger,
        );
      },
      { once: true },
    );
    const brokenCopy = chunkCopyToRefresh(error.message, record.failKind);
    if (brokenCopy === null) {
      reloadPage();
      return;
    }
    void (async (): Promise<void> => {
      const outcome = await refreshCachedAsset(
        brokenCopy,
        CHUNK_CACHE_REFRESH_LIMIT_MS,
      );
      const refreshedRecord: ChunkReloadRecord = {
        ...updatedRecord,
        report: JSON.stringify({
          ...parseStoredReport(updatedRecord),
          chunkCacheRefresh: outcome,
        }),
      };
      if (pendingReload === record) {
        Object.assign(pendingReload, refreshedRecord);
      }
      setSessionItem(CHUNK_RELOAD_KEY, JSON.stringify(refreshedRecord), logger);
      reloadPage();
    })();
  };
  let reloadTimer = setTimeout(requestReload, CHUNK_RELOAD_DELAY_MS);
  const stopWatchingPageShow = addWindowListener("pageshow", (event) => {
    if (!pageCached || !event.persisted) {
      return;
    }
    pageCached = false;
    restoredFromPageCache = true;
    clearTimeout(reloadTimer);
    reloadTimer = setTimeout(
      requestReload,
      Math.max(0, record.at + CHUNK_RELOAD_DELAY_MS - Date.now()),
    );
  });
  // Hidden tabs can defer the timer long after its wall-clock deadline.
  const stopWatchingVisibility = addDocumentListener("visibilitychange", () => {
    if (getVisibilityState() === "visible") {
      markShownAfterFailure(logger, record);
    }
    if (
      getVisibilityState() === "visible" &&
      isNotExplicitlyFalse(isOnline()) &&
      Date.now() >= record.at + CHUNK_RELOAD_DELAY_MS
    ) {
      requestReload();
    }
  });
  const stopWatchingOnline = addWindowListener("online", () => {
    if (
      isNotExplicitlyFalse(isOnline()) &&
      getVisibilityState() === "visible" &&
      Date.now() >= record.at + CHUNK_RELOAD_DELAY_MS
    ) {
      requestReload();
    }
  });
  const stopWatchingTriggers = (): void => {
    stopWatchingVisibility();
    stopWatchingOnline();
    stopWatchingPageHide();
    stopWatchingPageShow();
  };
  return true;
}
