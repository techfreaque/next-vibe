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
 * - its caller cancels it (view closed, newer filter): the report stays held
 *   (prod tHvHh-pPMRUFkeyn: reported as "failed" after such a read);
 * - the page goes hidden first: the report stays held. Mobile browsers kill
 *   reads of a hidden page and the network often needs a moment after the
 *   return (prod oJ0W725R, 42EF_zBN, tHvHh-pP 2026-12-17/18: read lost right
 *   after a resume, its retry lost too, then the tab hid and the loss was
 *   reported although nothing had a chance to read it again). When the page
 *   is visible again the query hooks read it once more (onLostReadPageReturn)
 *   and that read settles it like any other;
 * - the page came back and nothing read it again before it hid once more:
 *   reported ("not-read-again"), the visitor saw the failed read. A read that
 *   is still under way then settles it as usual (prod _YWar9kTzQ1n649w: back
 *   for 1.3 s on a slow line);
 * - the page unloads (non-persisted pagehide): reported ("page-left"), unless
 *   the visitor never saw the page since the loss ("left-unseen", counted).
 *   A persisted pagehide (back-forward cache) keeps the report: the page can
 *   come back and read again.
 */

import {
  addDocumentListener,
  addWindowListener,
  getVisibilityState,
} from "next-vibe/ui/lib/dom";

import type { WidgetData } from "../../core/utils/json";
import { pageLifecycle } from "../../logger/page-lifecycle";

export type LostReadFailureReason =
  | "failed"
  | "not-read-again"
  | "page-left"
  | "left-unseen";

export type LostReadSettlement =
  | {
      recovered: true;
      requestId: string;
      lostAttempts: number;
      /** The page was hidden between the loss and this read. */
      hiddenBeforeSettle: boolean;
      readersOnReturn: number | null;
    }
  | {
      recovered: false;
      reason: LostReadFailureReason;
      requestId: string | null;
      /** HTTP status of the answer that settled it; null: there was none. */
      status: number | null;
      lostAttempts: number;
      hiddenBeforeSettle: boolean;
      /** Views waiting for a lost read when the page last came back. */
      readersOnReturn: number | null;
    };

interface HeldReport {
  lostAttempts: number;
  /** When the latest loss of this read joined the report. */
  lastLossAt: number;
  /** The page was visible at some moment since the first loss. */
  seenSinceLoss: boolean;
  /** The page hid while this report was held. */
  hiddenBeforeSettle: boolean;
  /** When the page last became visible again while this report was held. */
  returnedAt: number | undefined;
  /** The read was started again and has not settled yet. */
  readingAgain: boolean;
  readersOnReturn: number | null;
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
      status: null,
      lostAttempts: report.lostAttempts,
      hiddenBeforeSettle: report.hiddenBeforeSettle,
      readersOnReturn: report.readersOnReturn,
    });
  }
}

/**
 * The tab went hidden. Reports stay held for the return, except a read the
 * page did not read again during its last visible stretch: the visitor saw
 * that failure.
 */
export function onPageHidden(): void {
  flushWhere((report) =>
    report.returnedAt !== undefined &&
    report.lastLossAt < report.returnedAt &&
    !report.readingAgain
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
      report.readersOnReturn = returnListeners().size;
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
export function onPagehide(persisted: boolean): void {
  if (persisted) {
    // Back-forward cache: the page can be shown again and read again.
    onPageHidden();
    return;
  }
  flushWhere((report) => (report.seenSinceLoss ? "page-left" : "left-unseen"));
}

/** A read starts: if an earlier loss of it is held, this one settles it. */
export function noteLostReadStarted(key: string): void {
  watchLostReads();
  const report = held().get(key);
  if (report) {
    report.readingAgain = true;
  }
}

/** The read that was to settle a held loss was cancelled before its answer. */
export function noteLostReadCancelled(key: string): void {
  const report = held().get(key);
  if (report) {
    report.readingAgain = false;
  }
}

/**
 * Called when a read starts, before anything is lost: a loss that is first
 * reported while the page leaves would otherwise wait for a pagehide that is
 * already over, and never be reported. The page lifecycle listens first, so
 * its pagehide reports are held before this one settles them.
 */
function watchLostReads(): void {
  if (globalThis.__vibeLostReadPageWatch || typeof document === "undefined") {
    return;
  }
  globalThis.__vibeLostReadPageWatch = true;
  pageLifecycle();
  let hiddenTask: ReturnType<typeof setTimeout> | undefined;
  const cancelHiddenTask = (): void => {
    clearTimeout(hiddenTask);
    hiddenTask = undefined;
  };
  addDocumentListener("visibilitychange", () => {
    if (getVisibilityState() === "hidden") {
      // Wait one task: a non-persisted pagehide that follows decides how
      // the page left (iOS fires hidden just before pagehide).
      hiddenTask ??= setTimeout(() => {
        hiddenTask = undefined;
        onPageHidden();
      }, 0);
    } else {
      // The page can return before the deferred task runs. Apply its hidden
      // transition first so the held read receives the return notification.
      if (hiddenTask !== undefined) {
        cancelHiddenTask();
        onPageHidden();
      }
      onPageVisible();
    }
  });
  if (typeof window !== "undefined") {
    addWindowListener("pagehide", (event) => {
      cancelHiddenTask();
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
  watchLostReads();
  const visible = getVisibilityState() !== "hidden";
  const reports = held();
  const earlier = reports.get(key);
  if (earlier) {
    earlier.lostAttempts += 1;
    earlier.lastLossAt = now;
    earlier.readingAgain = false;
    earlier.seenSinceLoss ||= visible;
    return true;
  }
  // A read lost while the page is hidden is held too: it is read again
  // once the page is visible (onLostReadPageReturn).
  reports.set(key, {
    lostAttempts: 1,
    lastLossAt: now,
    seenSinceLoss: visible,
    hiddenBeforeSettle: !visible,
    returnedAt: undefined,
    readingAgain: false,
    readersOnReturn: null,
    flush,
  });
  return true;
}

/** The read `key` settled again; report or count a held loss of it. */
export function settleLostRead(
  key: string,
  outcome:
    | { recovered: true; requestId: string }
    | { recovered: false; requestId: string; status: number | null },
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
          readersOnReturn: report.readersOnReturn,
        }
      : {
          recovered: false,
          reason: "failed",
          requestId: outcome.requestId,
          status: outcome.status,
          lostAttempts: report.lostAttempts,
          hiddenBeforeSettle: report.hiddenBeforeSettle,
          readersOnReturn: report.readersOnReturn,
        },
  );
}
