"use client";

/**
 * Visibility-aware online listener for TanStack Query's global `onlineManager`.
 *
 * By default TanStack Query calls `onlineManager.setOnline(true)` at t = 0ms
 * on every `window` "online" event — including hidden background tabs. When a
 * laptop wakes from sleep or switches networks, every background tab launches
 * parallel `refetchOnReconnect` GETs into an unready OS network stack, failing
 * in ~75ms with `visibilityAtStart: "hidden"` and stalling in hidden-tab wait.
 *
 * This listener is event-driven like TanStack's own default (it never trusts
 * `navigator.onLine` at startup, which some WebViews report wrongly):
 *  - propagates "offline" immediately,
 *  - holds the "online" transition while the tab is hidden and resumes it once
 *    the tab becomes visible,
 *  - applies a short settle beat (250ms, matching the WS client wake settle)
 *    before notifying queries so OS routing/TLS is ready on the first attempt.
 */

import { onlineManager } from "@tanstack/react-query";
import { platform } from "next-vibe/core/env-client";
import {
  addDocumentListener,
  addWindowListener,
  getVisibilityState,
} from "next-vibe/ui/lib/dom";
import { useSyncExternalStore } from "react";

export const ONLINE_RECONNECT_SETTLE_MS = 250;

export interface VisibilityAwareOnlineEnv {
  addOnlineListener: (handler: () => void) => () => void;
  addOfflineListener: (handler: () => void) => () => void;
  addVisibilityListener: (handler: () => void) => () => void;
  getVisibilityState: () => DocumentVisibilityState;
  /** Schedule a timer and return a cancel function. */
  scheduleTimer: (callback: () => void, delayMs: number) => () => void;
  settleMs?: number;
}

/** Whether this device reaches the network, for parts that say so. */
export function useIsOnline(): boolean {
  return useSyncExternalStore(
    (changed) => onlineManager.subscribe(changed),
    () => onlineManager.isOnline(),
    () => true,
  );
}

/**
 * Work that is done now or not at all. Offline it does not start. A read that
 * would wait for the connection ends when that is lost (`signal`), so that no
 * write follows later that nobody expects any more.
 */
export async function whileConnected<T>(
  work: (signal: AbortSignal) => Promise<T>,
  refused: () => T,
): Promise<T> {
  if (!onlineManager.isOnline()) {
    return refused();
  }
  const lost = new AbortController();
  const stop = onlineManager.subscribe((online) => {
    if (!online) {
      lost.abort();
    }
  });
  try {
    return await work(lost.signal);
  } finally {
    stop();
  }
}

declare global {
  var __vibeOnlineManagerInstalled: boolean | undefined;
}

function createBrowserEnv(): VisibilityAwareOnlineEnv {
  return {
    addOnlineListener: (handler) => addWindowListener("online", handler),
    addOfflineListener: (handler) => addWindowListener("offline", handler),
    addVisibilityListener: (handler) =>
      addDocumentListener("visibilitychange", handler),
    getVisibilityState,
    scheduleTimer: (callback, delayMs) => {
      const id = setTimeout(callback, delayMs);
      return () => clearTimeout(id);
    },
    settleMs: ONLINE_RECONNECT_SETTLE_MS,
  };
}

/**
 * Factory for `onlineManager.setEventListener(...)`.
 * Pure over its injected `env` so unit tests can drive events deterministically.
 */
export function createVisibilityAwareOnlineListener(
  env?: VisibilityAwareOnlineEnv,
): (setOnline: (online: boolean) => void) => () => void {
  return (setOnline) => {
    if (!env && !platform.isBrowser) {
      return () => undefined;
    }
    const runtime = env ?? createBrowserEnv();
    const settleMs = runtime.settleMs ?? ONLINE_RECONNECT_SETTLE_MS;

    let pendingOnline = false;
    let cancelSettleTimer: (() => void) | null = null;

    const cancelTimer = (): void => {
      if (cancelSettleTimer !== null) {
        cancelSettleTimer();
        cancelSettleTimer = null;
      }
    };

    const scheduleOnline = (): void => {
      cancelTimer();
      pendingOnline = true;
      if (runtime.getVisibilityState() === "hidden") {
        return;
      }
      cancelSettleTimer = runtime.scheduleTimer(() => {
        cancelSettleTimer = null;
        if (!pendingOnline) {
          return;
        }
        if (runtime.getVisibilityState() === "hidden") {
          return;
        }
        pendingOnline = false;
        setOnline(true);
      }, settleMs);
    };

    const removeOffline = runtime.addOfflineListener(() => {
      cancelTimer();
      pendingOnline = false;
      setOnline(false);
    });

    const removeOnline = runtime.addOnlineListener(() => {
      scheduleOnline();
    });

    const removeVisibility = runtime.addVisibilityListener(() => {
      if (runtime.getVisibilityState() === "hidden") {
        // Pause any in-flight settle timer while keeping pendingOnline armed
        // so returning to this tab later completes the reconnect cleanly.
        cancelTimer();
        return;
      }
      if (pendingOnline) {
        scheduleOnline();
      }
    });

    return () => {
      cancelTimer();
      pendingOnline = false;
      removeOffline();
      removeOnline();
      removeVisibility();
    };
  };
}

/**
 * Install the visibility-aware online listener on TanStack Query's global
 * `onlineManager` once per browser session (HMR-safe).
 */
export function installVisibilityAwareOnlineManager(): void {
  if (!platform.isBrowser || globalThis.__vibeOnlineManagerInstalled) {
    return;
  }
  globalThis.__vibeOnlineManagerInstalled = true;
  onlineManager.setEventListener(createVisibilityAwareOnlineListener());
}
