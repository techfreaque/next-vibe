/**
 * Page-level clock of the browser events that decide whether a fetch can
 * reach the network: `online` / `offline`, visibility changes and BFCache
 * restores. A transport failure report says which of them happened right
 * before or during the request, so a reconnect-triggered refetch burst
 * (laptop wake, Wi-Fi switch) is told apart from a request that died on a
 * steady connection.
 *
 * 2026-11-30: hidden-tab GET bursts failed in 77 ms (Firefox) and 1-2 s
 * (Chrome) and the reports could not show whether an `online` event had
 * just fired: the trigger was inferred from timestamps only.
 */

import type { LoggerMetadata } from "../../logger/types";

/** An event this close before the request start counts as its trigger. */
export const REQUEST_TRIGGER_WINDOW_MS = 5_000;

export interface NetworkEventClock {
  lastOnlineAt: number | null;
  lastOfflineAt: number | null;
  lastVisibleAt: number | null;
  lastHiddenAt: number | null;
  /** BFCache restore (`pageshow` with `persisted`). */
  lastPageRestoreAt: number | null;
}

export type RequestTrigger =
  | "after-online-event"
  | "after-page-resume"
  | "while-offline"
  | "steady";

export interface NetworkEventListeners {
  addWindowListener: (
    event: "online" | "offline" | "pageshow",
    handler: (persisted: boolean) => void,
  ) => void;
  addVisibilityListener: (handler: (visible: boolean) => void) => void;
}

export function createNetworkEventClock(): NetworkEventClock {
  return {
    lastOnlineAt: null,
    lastOfflineAt: null,
    lastVisibleAt: null,
    lastHiddenAt: null,
    lastPageRestoreAt: null,
  };
}

/** Wire a clock to the page's events. `now` is injectable for tests. */
export function trackNetworkEvents(
  clock: NetworkEventClock,
  listeners: NetworkEventListeners,
  now: () => number = Date.now,
): void {
  listeners.addWindowListener("online", () => {
    clock.lastOnlineAt = now();
  });
  listeners.addWindowListener("offline", () => {
    clock.lastOfflineAt = now();
  });
  listeners.addWindowListener("pageshow", (persisted) => {
    if (persisted) {
      clock.lastPageRestoreAt = now();
    }
  });
  listeners.addVisibilityListener((visible) => {
    if (visible) {
      clock.lastVisibleAt = now();
    } else {
      clock.lastHiddenAt = now();
    }
  });
}

/** ms from `event` to `reference`, null when it did not happen before it. */
function msBefore(event: number | null, reference: number): number | null {
  return event !== null && event <= reference ? reference - event : null;
}

function happenedDuring(
  event: number | null,
  startedAt: number,
  endedAt: number,
): boolean {
  return event !== null && event > startedAt && event <= endedAt;
}

/** What the page went through right before the request started. */
export function classifyRequestTrigger(
  clock: NetworkEventClock,
  startedAt: number,
): RequestTrigger {
  const offlineBefore = msBefore(clock.lastOfflineAt, startedAt);
  const onlineBefore = msBefore(clock.lastOnlineAt, startedAt);
  if (
    offlineBefore !== null &&
    (onlineBefore === null || onlineBefore > offlineBefore)
  ) {
    return "while-offline";
  }
  if (onlineBefore !== null && onlineBefore <= REQUEST_TRIGGER_WINDOW_MS) {
    return "after-online-event";
  }
  const resumeBefore = [
    msBefore(clock.lastVisibleAt, startedAt),
    msBefore(clock.lastPageRestoreAt, startedAt),
  ].filter((ms): ms is number => ms !== null);
  if (resumeBefore.some((ms) => ms <= REQUEST_TRIGGER_WINDOW_MS)) {
    return "after-page-resume";
  }
  return "steady";
}

/**
 * Report fields for one failed request. Timings are relative (ms), never
 * wall-clock: client clocks were hours off on prod (2026-11-30).
 */
export function describeNetworkEvents(
  clock: NetworkEventClock,
  startedAt: number,
  failedAt: number,
): Record<string, LoggerMetadata> {
  const hiddenDuringRequest = happenedDuring(
    clock.lastHiddenAt,
    startedAt,
    failedAt,
  );
  const visibleDuringRequest = happenedDuring(
    clock.lastVisibleAt,
    startedAt,
    failedAt,
  );
  return {
    requestTrigger: classifyRequestTrigger(clock, startedAt),
    onlineEventBeforeStartMs: msBefore(clock.lastOnlineAt, startedAt),
    offlineEventBeforeStartMs: msBefore(clock.lastOfflineAt, startedAt),
    visibleBeforeStartMs: msBefore(clock.lastVisibleAt, startedAt),
    pageRestoreBeforeStartMs: msBefore(clock.lastPageRestoreAt, startedAt),
    onlineEventDuringRequest: happenedDuring(
      clock.lastOnlineAt,
      startedAt,
      failedAt,
    ),
    offlineEventDuringRequest: happenedDuring(
      clock.lastOfflineAt,
      startedAt,
      failedAt,
    ),
    hiddenDuringRequest,
    lastHiddenAfterStartMs:
      hiddenDuringRequest && clock.lastHiddenAt !== null
        ? clock.lastHiddenAt - startedAt
        : null,
    lastVisibleAfterStartMs:
      visibleDuringRequest && clock.lastVisibleAt !== null
        ? clock.lastVisibleAt - startedAt
        : null,
  };
}
