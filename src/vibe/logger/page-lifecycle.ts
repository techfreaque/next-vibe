/**
 * Page lifecycle: what the page and the device went through, recorded in one
 * place. Client failure reporters attach `lifecycleEvidence()` to connect a
 * transport result with nearby page, network and suspension events. Temporal
 * proximity alone cannot identify who closed a socket or cancelled a read.
 * The timing of those observations is calculated here.
 *
 * Why: until 2026-12-19 each transport kept its own window (call-api read
 * abort 1 s / 10 s before pagehide, WS close 1 s before pagehide, a 20 s hold
 * after a device wake, a liveness-timer sleep detector inside the WS client).
 * Each new prod group added another one. A device sleep seen by the WS client
 * was unknown to callApi and the resource checks, so the same Mac waking from
 * sleep produced three different error groups (`76VcMk1v9iafeBT3`,
 * `kFmo4rJKgq-5Ab6F`, `VU0sKgSl7Ak0Lh7s`).
 *
 * Classification only: reporters still decide the log level, and a failure
 * with no lifecycle cause stays the error it is.
 */

import {
  addDocumentListener,
  addWindowListener,
  getPageScope,
  getVisibilityState,
} from "next-vibe/ui/lib/dom";
import { isOnline } from "next-vibe/ui/lib/media";

import type { LoggerMetadata } from "./types";

declare global {
  /** Page Lifecycle API (Chromium): fired when a page is frozen / runs again. */
  interface DocumentEventMap {
    freeze: Event;
    resume: Event;
  }
}

/** How often the page checks that its own timers still run. */
export const LIFECYCLE_TICK_MS = 5_000;
/**
 * Wall time the page's clocks or timers did not see for at least this long
 * means the device slept (laptop lid, screen lock) or froze the page.
 */
export const DEVICE_SLEEP_MIN_MS = 10_000;
/**
 * A transport error this close before a non-persisted pagehide was the page
 * tearing down its connections (prod `3o-uGXOeL5Iwts0q`: read abort 5 ms
 * before pagehide; `VU0sKgSl7Ak0Lh7s`: event stream ended 3 ms before it).
 */
export const TEARDOWN_LEAD_MS = 1_000;
/**
 * A load the browser itself cancelled (AbortError we did not request) this
 * close before the next pagehide was cancelled by a navigation: Firefox stops
 * loads when the visitor navigates and fires pagehide only once the next
 * document answers (prod `T5cqRuBWRGiv88t3`: 1,876 ms).
 */
export const NAVIGATION_LEAD_MS = 10_000;
/**
 * Record a nearby wake when an ongoing operation spanned the suspension.
 * Operations started after resume have their own transport evidence.
 */
export const WAKE_SETTLE_MS = 20_000;

const MAX_EVENTS = 64;
const TRAIL_EVENTS = 8;

export type PageLifecycleEventKind =
  | "pagehide"
  | "pageshow"
  | "hidden"
  | "visible"
  | "freeze"
  | "resume"
  | "offline"
  | "online"
  | "device-wake";

export interface DeviceSleep {
  /** Wall time the page stopped running (estimate). */
  startedAt: number;
  /** Wall time the page ran again. */
  endedAt: number;
  durationMs: number;
  /**
   * clock-jump: wall time moved while the monotonic clock did not (the OS
   * suspended). timer-gap: a visible page's timers did not run.
   */
  detectedBy: "clock-jump" | "timer-gap";
  visibleBefore: boolean;
}

export interface PageLifecycleEvent {
  kind: PageLifecycleEventKind;
  at: number;
  /** pagehide / pageshow only: the document went into / came from BFCache. */
  persisted?: boolean;
  /** device-wake only. */
  sleep?: DeviceSleep;
}

export type LifecycleReason =
  | "teardown"
  | "page-cached"
  | "offline"
  | "device-sleep"
  | "frozen";

export interface LifecycleCause {
  reason: LifecycleReason;
  evidence: Record<string, LoggerMetadata>;
}

export interface LifecycleWindow {
  /** When the operation started (fetch start, socket open, check start). */
  startedAt: number;
  /** When it failed (error, close, deadline). */
  failedAt: number;
  /**
   * The browser cancelled the load itself (AbortError we did not request):
   * a navigation that answers slowly may still come, so the teardown lead is
   * NAVIGATION_LEAD_MS instead of TEARDOWN_LEAD_MS.
   */
  cancelledByBrowser?: boolean;
  /**
   * Start of an interrupted browser load. An active document navigation
   * during that load can cancel it before the destination is ready.
   */
  navigationInterruptibleSince?: number;
}

export interface PageLifecycleEnv {
  now: () => number;
  monotonicNow: () => number;
  isVisible: () => boolean;
  isOnline: () => boolean;
  addWindowListener: (
    event: "pagehide" | "pageshow" | "online" | "offline",
    handler: (persisted: boolean) => void,
  ) => void;
  addDocumentListener: (
    event: "visibilitychange" | "freeze" | "resume",
    handler: () => void,
  ) => void;
  observeDocumentNavigation?: (
    handler: (isActive: () => boolean) => void,
  ) => void;
  setInterval: (handler: () => void, ms: number) => void;
}

type Listener = (event: PageLifecycleEvent) => void;

export interface PageLifecycle {
  /** Detect a device sleep now (any timer that may run first after a wake). */
  checkDeviceSleep: () => DeviceSleep | null;
  lifecycleCause: (span: LifecycleWindow) => LifecycleCause | null;
  lifecycleEvidence: (span: LifecycleWindow) => Record<string, LoggerMetadata>;
  lastEventAt: (kind: PageLifecycleEventKind) => number | null;
  lastPagehide: () => { at: number; persisted: boolean } | null;
  /** Latest BFCache restore (pageshow with persisted). */
  lastPageRestoreAt: () => number | null;
  /** ms from `startedAt` to a non-persisted pagehide after it, else null. */
  pageUnloadedSince: (startedAt: number) => number | null;
  /** Latest device wake or frozen-page resume. */
  lastWakeAt: () => number | null;
  /** Device sleep time inside [from, to]. */
  deviceSleptMs: (from: number, to: number) => number;
  /** The page went from hidden to visible inside (from, to]. */
  becameVisibleBetween: (from: number, to: number) => boolean;
  /**
   * Calls `listener` once, as soon as it is certain whether the page was
   * leaving when `span` failed, with the cause (null: the page stayed).
   *
   * A browser cancels its connections when a navigation starts and fires
   * pagehide only once the next document answers, so a failure cannot be
   * judged at the moment it happens. No clock decides: pagehide settles it,
   * and so does an answer to this page while no navigation is under way.
   */
  whenPageFateKnown: (
    span: LifecycleWindow,
    listener: (cause: LifecycleCause | null) => void,
  ) => void;
  /** The page received an answer from our server (any transport). */
  notePageAnswered: () => void;
  /** Listeners run after the event is recorded, so they can query it. */
  onPageLifecycle: (
    kind: PageLifecycleEventKind,
    listener: Listener,
  ) => () => void;
}

export function createPageLifecycle(env: PageLifecycleEnv): PageLifecycle {
  const events: PageLifecycleEvent[] = [];
  const lastAt = new Map<PageLifecycleEventKind, number>();
  const listeners = new Map<PageLifecycleEventKind, Set<Listener>>();
  let lastPagehideEvent: { at: number; persisted: boolean } | null = null;
  let lastRestoreAt: number | null = null;
  let documentNavigation: { at: number; isActive: () => boolean } | null = null;
  let visible = env.isVisible();
  let online = env.isOnline();
  const initialVisible = visible;
  const initialOnline = online;
  let tick: { wall: number; mono: number; visible: boolean } | null = null;
  let awaitingFate: (() => void)[] = [];

  const settleFates = (): void => {
    const settling = awaitingFate;
    awaitingFate = [];
    for (const settle of settling) {
      settle();
    }
  };

  const record = (event: PageLifecycleEvent): void => {
    events.push(event);
    if (events.length > MAX_EVENTS) {
      events.shift();
    }
    lastAt.set(event.kind, event.at);
    if (event.kind === "pagehide") {
      lastPagehideEvent = { at: event.at, persisted: event.persisted === true };
    } else if (event.kind === "pageshow" && event.persisted) {
      lastRestoreAt = event.at;
    }
    for (const listener of listeners.get(event.kind) ?? []) {
      listener(event);
    }
  };

  const checkDeviceSleep = (): DeviceSleep | null => {
    const wall = env.now();
    const mono = env.monotonicNow();
    const previous = tick;
    tick = { wall, mono, visible };
    if (previous === null) {
      return null;
    }
    const wallGap = wall - previous.wall;
    const unseenByMonotonic = wallGap - (mono - previous.mono);
    let sleep: DeviceSleep | null = null;
    if (unseenByMonotonic >= DEVICE_SLEEP_MIN_MS) {
      sleep = {
        startedAt: previous.wall + (mono - previous.mono),
        endedAt: wall,
        durationMs: unseenByMonotonic,
        detectedBy: "clock-jump",
        visibleBefore: previous.visible,
      };
    } else if (
      // Hidden pages are throttled on purpose: only a visible gap counts.
      previous.visible &&
      wallGap - LIFECYCLE_TICK_MS >= DEVICE_SLEEP_MIN_MS
    ) {
      sleep = {
        startedAt: previous.wall + LIFECYCLE_TICK_MS,
        endedAt: wall,
        durationMs: wallGap - LIFECYCLE_TICK_MS,
        detectedBy: "timer-gap",
        visibleBefore: true,
      };
    }
    if (sleep !== null) {
      record({ kind: "device-wake", at: wall, sleep });
    }
    return sleep;
  };

  const sleeps = (): DeviceSleep[] =>
    events.flatMap((event) => (event.sleep ? [event.sleep] : []));

  const stateAt = (
    t: number,
    on: PageLifecycleEventKind,
    off: PageLifecycleEventKind,
    initial: boolean,
  ): boolean => {
    let state = initial;
    for (const event of events) {
      if (event.at > t) {
        break;
      }
      if (event.kind === on) {
        state = true;
      } else if (event.kind === off) {
        state = false;
      }
    }
    return state;
  };

  const becameVisibleBetween = (from: number, to: number): boolean =>
    events.some(
      (event) => event.kind === "visible" && event.at > from && event.at <= to,
    );

  const lifecycleCause = (span: LifecycleWindow): LifecycleCause | null => {
    checkDeviceSleep();
    const { startedAt, failedAt } = span;
    const onlineAtFailure = stateAt(
      failedAt,
      "online",
      "offline",
      initialOnline,
    );
    const offlineDuring = events.find(
      (event) =>
        event.kind === "offline" &&
        event.at >= startedAt &&
        event.at <= failedAt,
    );
    if (!onlineAtFailure || offlineDuring) {
      const offlineAt = lastAtOrBefore("offline", failedAt);
      return {
        reason: "offline",
        evidence: {
          onlineAtFailure,
          offlineBeforeFailureMs:
            offlineAt === null ? null : failedAt - offlineAt,
        },
      };
    }

    const pagehide = lastPagehideEvent;
    const leadMs = span.cancelledByBrowser
      ? NAVIGATION_LEAD_MS
      : TEARDOWN_LEAD_MS;
    const navigationInterruption =
      span.navigationInterruptibleSince !== undefined &&
      documentNavigation !== null &&
      documentNavigation.at >= span.navigationInterruptibleSince &&
      documentNavigation.at <= failedAt &&
      documentNavigation.isActive() &&
      pagehide?.persisted === false;
    if (
      pagehide !== null &&
      pagehide.at >= startedAt &&
      pagehide.at >= failedAt &&
      (pagehide.at - failedAt <= leadMs || navigationInterruption)
    ) {
      const hiddenAtFailure = !stateAt(
        failedAt,
        "visible",
        "hidden",
        initialVisible,
      );
      // A hidden page that came back before it unloaded showed the failure.
      const returnedBeforeUnload =
        hiddenAtFailure && becameVisibleBetween(failedAt, pagehide.at);
      if (!returnedBeforeUnload) {
        return {
          reason: pagehide.persisted ? "page-cached" : "teardown",
          evidence: {
            pagehideAfterFailureMs: pagehide.at - failedAt,
            hiddenAtFailure,
            ...(navigationInterruption && documentNavigation
              ? { documentNavigationOffsetMs: documentNavigation.at - failedAt }
              : { teardownLeadMs: leadMs }),
          },
        };
      }
    }

    // The page was already unloading when the operation ended: the browser
    // cut it, however the request itself was doing (prod g94ezCHrj-4u6DOD: the
    // body of a 200 broke 9 ms after pagehide). A cached page runs again and
    // settles its own failures, so only a page that never came back counts.
    if (
      pagehide?.persisted === false &&
      pagehide.at >= startedAt &&
      pagehide.at < failedAt &&
      (lastAt.get("pageshow") ?? -1) < pagehide.at
    ) {
      return {
        reason: "teardown",
        evidence: { failureAfterPagehideMs: failedAt - pagehide.at },
      };
    }

    const sleep = sleeps()
      .filter(
        (s) =>
          s.startedAt <= failedAt &&
          s.endedAt > startedAt &&
          failedAt - s.endedAt <= WAKE_SETTLE_MS,
      )
      .at(-1);
    if (sleep) {
      return {
        reason: "device-sleep",
        evidence: {
          sleptMs: sleep.durationMs,
          wokeBeforeFailureMs: failedAt - sleep.endedAt,
          sleepDetectedBy: sleep.detectedBy,
          visibleBeforeSleep: sleep.visibleBefore,
        },
      };
    }

    const frozenAt = lastAtOrBefore("freeze", failedAt);
    const resumedAt = lastAtOrBefore("resume", failedAt);
    if (
      frozenAt !== null &&
      (resumedAt === null ||
        resumedAt < frozenAt ||
        (resumedAt > startedAt && failedAt - resumedAt <= WAKE_SETTLE_MS))
    ) {
      return {
        reason: "frozen",
        evidence: {
          frozenAfterStartMs:
            frozenAt < startedAt ? null : frozenAt - startedAt,
          resumedBeforeFailureMs:
            resumedAt === null || resumedAt < frozenAt
              ? null
              : failedAt - resumedAt,
        },
      };
    }
    return null;
  };

  const lastAtOrBefore = (
    kind: PageLifecycleEventKind,
    t: number,
  ): number | null => {
    for (let i = events.length - 1; i >= 0; i--) {
      const event = events[i];
      if (event && event.kind === kind && event.at <= t) {
        return event.at;
      }
    }
    return null;
  };

  const lifecycleEvidence = (
    span: LifecycleWindow,
  ): Record<string, LoggerMetadata> => {
    const cause = lifecycleCause(span);
    const navigation =
      documentNavigation?.isActive() === true ? documentNavigation : null;
    return {
      // Positive means the browser started navigating after the failure.
      ...(navigation && {
        documentNavigationOffsetMs: navigation.at - span.failedAt,
      }),
      ...(lastPagehideEvent &&
        lastPagehideEvent.at >= span.failedAt && {
          transportPagehideAfterFailureMs: lastPagehideEvent.at - span.failedAt,
          transportPagehidePersisted: lastPagehideEvent.persisted,
        }),
      lifecycle: {
        reason: cause?.reason ?? null,
        ...cause?.evidence,
        // Relative to the failure: client wall clocks can be hours off.
        trail: events
          .slice(-TRAIL_EVENTS)
          .map(
            (event) =>
              `${event.kind}${event.persisted ? "(persisted)" : ""}@${event.at - span.failedAt}`,
          ),
      },
    };
  };

  env.addWindowListener("pagehide", (persisted) => {
    record({ kind: "pagehide", at: env.now(), persisted });
    settleFates();
  });
  env.addWindowListener("pageshow", (persisted) => {
    checkDeviceSleep();
    documentNavigation = null;
    record({ kind: "pageshow", at: env.now(), persisted });
  });
  env.addWindowListener("online", () => {
    checkDeviceSleep();
    online = true;
    record({ kind: "online", at: env.now() });
  });
  env.addWindowListener("offline", () => {
    online = false;
    record({ kind: "offline", at: env.now() });
  });
  env.addDocumentListener("visibilitychange", () => {
    // Detect a sleep that ended with this event before the new visibility
    // changes how the next timer gap is read.
    checkDeviceSleep();
    visible = env.isVisible();
    if (tick !== null) {
      tick = { ...tick, visible };
    }
    record({ kind: visible ? "visible" : "hidden", at: env.now() });
  });
  env.addDocumentListener("freeze", () => {
    record({ kind: "freeze", at: env.now() });
  });
  env.addDocumentListener("resume", () => {
    checkDeviceSleep();
    record({ kind: "resume", at: env.now() });
  });
  env.observeDocumentNavigation?.((isActive) => {
    documentNavigation = { at: env.now(), isActive };
  });
  checkDeviceSleep();
  env.setInterval(checkDeviceSleep, LIFECYCLE_TICK_MS);

  return {
    checkDeviceSleep,
    lifecycleCause,
    lifecycleEvidence,
    lastEventAt: (kind) => lastAt.get(kind) ?? null,
    lastPagehide: () => lastPagehideEvent,
    lastPageRestoreAt: () => lastRestoreAt,
    pageUnloadedSince: (startedAt) =>
      lastPagehideEvent !== null &&
      !lastPagehideEvent.persisted &&
      lastPagehideEvent.at >= startedAt
        ? lastPagehideEvent.at - startedAt
        : null,
    lastWakeAt: () => {
      const wake = lastAt.get("device-wake") ?? null;
      const resume = lastAt.get("resume") ?? null;
      return wake === null
        ? resume
        : resume === null
          ? wake
          : Math.max(wake, resume);
    },
    deviceSleptMs: (from, to) =>
      sleeps().reduce(
        (sum, s) =>
          sum +
          Math.max(0, Math.min(to, s.endedAt) - Math.max(from, s.startedAt)),
        0,
      ),
    becameVisibleBetween,
    whenPageFateKnown: (span, listener) => {
      const cause = lifecycleCause(span);
      if (
        cause !== null ||
        (lastPagehideEvent !== null && lastPagehideEvent.at >= span.failedAt)
      ) {
        listener(cause);
        return;
      }
      awaitingFate.push(() => listener(lifecycleCause(span)));
    },
    notePageAnswered: () => {
      if (documentNavigation?.isActive() !== true) {
        settleFates();
      }
    },
    onPageLifecycle: (kind, listener) => {
      const set = listeners.get(kind) ?? new Set<Listener>();
      set.add(listener);
      listeners.set(kind, set);
      return (): void => {
        set.delete(listener);
      };
    },
  };
}

function browserEnv(): PageLifecycleEnv {
  return {
    now: () => Date.now(),
    monotonicNow: () => performance.now(),
    isVisible: () => {
      try {
        return getVisibilityState() === "visible";
      } catch {
        return true;
      }
    },
    isOnline: () => {
      try {
        return isOnline();
      } catch {
        return true;
      }
    },
    addWindowListener: (event, handler) => {
      if (event === "pagehide" || event === "pageshow") {
        addWindowListener(event, (e) => handler(e.persisted));
        return;
      }
      addWindowListener(event, () => handler(false));
    },
    addDocumentListener: (event, handler) => {
      if (getPageScope()?.document) {
        addDocumentListener(event, () => handler());
      }
    },
    observeDocumentNavigation: (handler) => {
      getPageScope()?.window.navigation?.addEventListener(
        "navigate",
        (event) => {
          if (
            !event.destination.sameDocument &&
            event.downloadRequest === null
          ) {
            handler(() => !event.defaultPrevented && !event.signal.aborted);
          }
        },
      );
    },
    setInterval: (handler, ms) => {
      setInterval(handler, ms);
    },
  };
}

/**
 * Off the browser (SSR, CLI, native) nothing is recorded and every query
 * answers "no lifecycle cause".
 */
const inertLifecycle: PageLifecycle = {
  checkDeviceSleep: () => null,
  lifecycleCause: () => null,
  lifecycleEvidence: () => ({}),
  lastEventAt: () => null,
  lastPagehide: () => null,
  lastPageRestoreAt: () => null,
  pageUnloadedSince: () => null,
  lastWakeAt: () => null,
  deviceSleptMs: () => 0,
  becameVisibleBetween: () => false,
  whenPageFateKnown: (...[, listener]) => listener(null),
  notePageAnswered: () => undefined,
  onPageLifecycle: () => (): void => undefined,
};

let instance: {
  window: Window;
  document: Document | null;
  lifecycle: PageLifecycle;
} | null = null;

/**
 * The page's lifecycle record. Installed on first use in a browser; every
 * reporter module calls this at import, before adding its own listeners, so
 * the record is current when their handlers run. A replaced global window
 * (tests that stage a fresh page) gets a fresh record bound to it.
 */
export function pageLifecycle(): PageLifecycle {
  const scope = getPageScope();
  if (scope === null) {
    return inertLifecycle;
  }
  if (
    instance === null ||
    instance.window !== scope.window ||
    instance.document !== scope.document
  ) {
    instance = { ...scope, lifecycle: createPageLifecycle(browserEnv()) };
  }
  return instance.lifecycle;
}

pageLifecycle();
