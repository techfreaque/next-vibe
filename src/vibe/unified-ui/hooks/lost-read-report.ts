/**
 * Failure reports of query reads the network lost before any HTTP response,
 * held until the same read settles again.
 *
 * The query hooks read such a result again on reconnect, on mount and on the
 * next HTTP answer any request gets (use-api-query.ts, network-reachable.ts).
 * Reporting the loss at once wrote an error row for reads the page recovered
 * a moment later (prod 42EF_zBN 2026-12-11: Firefox fired `online` before the
 * link worked, the reconnect read and its retry failed in 69 ms, the next read
 * succeeded). Now the report waits for the outcome:
 * - the same read succeeds: the loss is counted as a recovered read;
 * - it fails with an HTTP answer (5xx, refusal): the loss is reported;
 * - it is lost again: the loss streak grows, still one report;
 * - the page goes hidden first: the report stays held. Mobile browsers kill
 *   reads of a hidden page and the network often needs a moment after the
 *   return (prod oJ0W725R, 42EF_zBN, tHvHh-pP 2026-12-17/18: read lost right
 *   after a resume, its retry lost too, then the tab hid and the loss was
 *   reported although nothing had a chance to read it again). When the page
 *   is visible again the query hooks read it once more (onLostReadPageReturn)
 *   and that read settles it like any other;
 * - the page came back and nothing read it again before it hid once more:
 *   reported ("not-read-again"), the visitor saw the failed read;
 * - the page unloads (non-persisted pagehide): reported ("page-left"), unless
 *   the visitor never saw the page since the loss ("left-unseen", counted) or
 *   the browser aborted the read for the navigation ("page-unloaded",
 *   counted; prod uaFJD3Dx_KpOGALA: iOS Chrome fires visibilitychange hidden
 *   just before pagehide, and the read had failed 362 ms into the unload).
 *   A persisted pagehide (back-forward cache) keeps the report: the page can
 *   come back and read again.
 */

import {
  addDocumentListener,
  addWindowListener,
  getVisibilityState,
} from "next-vibe/ui/lib/dom";

import type { WidgetData } from "../../core/utils/json";

export type LostReadFailureReason =
  | "failed"
  | "not-read-again"
  | "page-left"
  | "page-unloaded"
  | "left-unseen";

export type LostReadSettlement =
  | {
      recovered: true;
      requestId: string;
      lostAttempts: number;
      /** The page was hidden between the loss and this read. */
      hiddenBeforeSettle: boolean;
    }
  | {
      recovered: false;
      reason: LostReadFailureReason;
      requestId: string | null;
      lostAttempts: number;
      hiddenBeforeSettle: boolean;
    };

interface HeldReport {
  lostAttempts: number;
  /** When the first loss of this read was held. */
  heldAt: number;
  /** When the latest loss of this read joined the report. */
  lastLossAt: number;
  /** The page was visible at some moment since the first loss. */
  seenSinceLoss: boolean;
  /** The page hid while this report was held. */
  hiddenBeforeSettle: boolean;
  /** When the page last became visible again while this report was held. */
  returnedAt: number | undefined;
  flush: (settlement: LostReadSettlement) => void;
}

type PageReturnListener = () => void;

declare global {
  var __vibeLostReadReports: Map<string, HeldReport> | undefined;
  var __vibeLostReadPageWatch: boolean | undefined;
  var __vibeLostReadReturnListeners: Set<PageReturnListener> | undefined;
}

function held(): Map<string, HeldReport> {
  globalThis.__vibeLostReadReports ??= new Map();
  return globalThis.__vibeLostReadReports;
}

function returnListeners(): Set<PageReturnListener> {
  globalThis.__vibeLostReadReturnListeners ??= new Set();
  return globalThis.__vibeLostReadReturnListeners;
}

/** A loss this close before a non-persisted pagehide was the unload's doing. */
export const LOST_READ_UNLOAD_WINDOW_MS = 1_000;

declare global {
  var __vibeLostReadUnloadAt: number | undefined;
}

function flushWhere(
  pick: (report: HeldReport) => LostReadFailureReason | null,
): void {
  const reports = held();
  for (const [key, report] of [...reports]) {
    const reason = pick(report);
    if (reason === null) {
      continue;
    }
    reports.delete(key);
    report.flush({
      recovered: false,
      reason,
      requestId: null,
      lostAttempts: report.lostAttempts,
      hiddenBeforeSettle: report.hiddenBeforeSettle,
    });
  }
}

/** The page unloads: every held report ends with how the page left. */
function flushOnUnload(now: number): void {
  const unloadedAt = globalThis.__vibeLostReadUnloadAt;
  flushWhere((report) => {
    const unloaded =
      unloadedAt !== undefined &&
      unloadedAt >= report.heldAt &&
      unloadedAt - report.heldAt <= LOST_READ_UNLOAD_WINDOW_MS &&
      now - unloadedAt <= LOST_READ_UNLOAD_WINDOW_MS;
    if (unloaded) {
      return "page-unloaded";
    }
    return report.seenSinceLoss ? "page-left" : "left-unseen";
  });
}

/**
 * The tab went hidden. Reports stay held for the return, except a read the
 * page did not read again during its last visible stretch: the visitor saw
 * that failure.
 */
export function onPageHidden(): void {
  flushWhere((report) =>
    report.returnedAt !== undefined && report.lastLossAt < report.returnedAt
      ? "not-read-again"
      : null,
  );
  for (const report of held().values()) {
    report.hiddenBeforeSettle = true;
    report.returnedAt = undefined;
  }
}

/** The tab is visible again: held reads are read once more. */
export function onPageVisible(now: number = Date.now()): void {
  let waiting = false;
  for (const report of held().values()) {
    report.seenSinceLoss = true;
    if (report.hiddenBeforeSettle) {
      report.returnedAt = now;
      waiting = true;
    }
  }
  if (!waiting) {
    return;
  }
  for (const listener of [...returnListeners()]) {
    listener();
  }
}

/** `pagehide`: a non-persisted one is the page unloading. */
export function onPagehide(persisted: boolean, now: number = Date.now()): void {
  if (persisted) {
    // Back-forward cache: the page can be shown again and read again.
    onPageHidden();
    return;
  }
  globalThis.__vibeLostReadUnloadAt = now;
  flushOnUnload(now);
}

function watchPage(): void {
  if (globalThis.__vibeLostReadPageWatch || typeof document === "undefined") {
    return;
  }
  globalThis.__vibeLostReadPageWatch = true;
  addDocumentListener("visibilitychange", () => {
    if (getVisibilityState() === "hidden") {
      // Wait one task: a non-persisted pagehide that follows decides how
      // the page left (iOS fires hidden just before pagehide).
      setTimeout(onPageHidden, 0);
    } else {
      onPageVisible();
    }
  });
  if (typeof window !== "undefined") {
    addWindowListener("pagehide", (event) => {
      onPagehide(event.persisted);
    });
  }
}

/**
 * Run `listener` each time the page is visible again while a lost read is
 * held. The query hook of a lost read reads it again from here.
 */
export function onLostReadPageReturn(listener: PageReturnListener): () => void {
  const set = returnListeners();
  set.add(listener);
  return () => {
    set.delete(listener);
  };
}

/** Stable identity of one query read: endpoint plus its inputs. */
export function lostReadKey(
  endpointId: string,
  requestData: WidgetData,
  pathParams: WidgetData,
): string | null {
  try {
    return `${endpointId}|${JSON.stringify(requestData) ?? ""}|${JSON.stringify(pathParams) ?? ""}`;
  } catch {
    // Inputs that do not serialize cannot be matched to a later read.
    return null;
  }
}

/**
 * Hold the report of a read lost before any HTTP response. Returns false when
 * it cannot be held (no document to watch): the caller reports it now. A
 * second loss of a read already held joins the held report.
 */
export function holdLostReadReport(
  key: string,
  flush: (settlement: LostReadSettlement) => void,
  now: number = Date.now(),
): boolean {
  if (typeof document === "undefined") {
    return false;
  }
  watchPage();
  const visible = getVisibilityState() !== "hidden";
  const reports = held();
  const earlier = reports.get(key);
  if (earlier) {
    earlier.lostAttempts += 1;
    earlier.lastLossAt = now;
    return true;
  }
  // A read lost while the page is hidden is held too: it is read again
  // once the page is visible (onLostReadPageReturn).
  reports.set(key, {
    lostAttempts: 1,
    heldAt: now,
    lastLossAt: now,
    seenSinceLoss: visible,
    hiddenBeforeSettle: !visible,
    returnedAt: undefined,
    flush,
  });
  return true;
}

/** The read `key` settled again; report or count a held loss of it. */
export function settleLostRead(
  key: string,
  outcome: { recovered: boolean; requestId: string },
): void {
  const reports = held();
  const report = reports.get(key);
  if (!report) {
    return;
  }
  reports.delete(key);
  report.flush(
    outcome.recovered
      ? {
          recovered: true,
          requestId: outcome.requestId,
          lostAttempts: report.lostAttempts,
          hiddenBeforeSettle: report.hiddenBeforeSettle,
        }
      : {
          recovered: false,
          reason: "failed",
          requestId: outcome.requestId,
          lostAttempts: report.lostAttempts,
          hiddenBeforeSettle: report.hiddenBeforeSettle,
        },
  );
}
