"use client";

/**
 * TabIdentitySync — mounted once per tab (RootProviders). When another tab of
 * this browser signs up, logs in or logs out (see tab-sync.ts), this tab
 * switches to the new identity without a reload:
 *
 *   1. Replace the WS socket. Its identity was fixed by the cookies at upgrade
 *      time, so the new identity's user channels would be denied on it. Active
 *      channels resubscribe on the new socket.
 *   2. Re-run the route's loaders (router.refresh): the page's `user` prop
 *      comes from the server session, so every widget re-renders as the new
 *      identity and useEndpointSubscription moves to the new user channels
 *      (the old subscriptions are released by their effect cleanups, so there
 *      is still exactly one subscription per cache key). Background tabs defer
 *      router.refresh() until visibilitychange: mobile Safari/Brave/WebView
 *      aborts in-flight RSC fetches in hidden tabs within ~15-20 ms, turning a
 *      single signup into a burst of cancelled /threads/incognito/new?_rsc=
 *      requests when a user has multiple tabs open.
 *   3. Mark every cached query stale right away (widgets that remount for the
 *      new identity fetch fresh data), and refetch the still-mounted ones
 *      (credits, sidebar lists...) only once the old identity's widgets are
 *      gone: when the tab is next shown, or shortly after the refresh settled
 *      if it is visible. Refetching earlier made the old identity's widgets
 *      fetch private data as a guest (403s).
 */

import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { useRouter } from "next-vibe/ui/hooks/use-navigation";
import { addDocumentListener, getVisibilityState } from "next-vibe/ui/lib/dom";
import { useEffect, useLayoutEffect, useRef, useTransition } from "react";

import {
  onGuestSocketIdentityChange,
  reconnectForIdentityChange,
} from "../../realtime/client/client";
import { queryClient } from "../../unified-ui/hooks/store";
import { onAuthChangeInOtherTab } from "./tab-sync";

/** Several announcements in a burst (signup then auto-login) switch once. */
const SWITCH_DEBOUNCE_MS = 150;
/** Visible tab: let the re-rendered route settle before refetching. */
const VISIBLE_REFETCH_DELAY_MS = 1_500;
const GUEST_IDENTITY_REFRESH_COOLDOWN_MS = 5_000;

function refetchActiveQueries(): void {
  void queryClient.refetchQueries({ type: "active", stale: true });
}

export interface TabRefreshSchedulerDeps {
  debounceMs: number;
  isVisible: () => boolean;
  onVisibilityChange: (handler: () => void) => () => void;
  onReplaceSocket: () => void;
  onInvalidateCache: () => void;
  onRefreshRoute: () => void;
}

export interface TabRefreshScheduler {
  queue: (replaceSocket: boolean) => void;
  dispose: () => void;
}

/**
 * Coalesces identity-change refreshes and defers route reloads (`router.refresh`)
 * for background tabs until they become visible again. Socket replacement and
 * cache invalidation still run right away so a logged-out background tab drops
 * its old-identity socket and stale cache immediately.
 */
export function createTabRefreshScheduler(
  deps: TabRefreshSchedulerDeps,
): TabRefreshScheduler {
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;
  let replaceSocket = false;
  let needsRouteRefresh = false;
  let stopVisibilityWait: (() => void) | null = null;

  const clearVisibilityWait = (): void => {
    if (stopVisibilityWait) {
      stopVisibilityWait();
      stopVisibilityWait = null;
    }
  };

  const ensureVisibilityWait = (): void => {
    if (stopVisibilityWait) {
      return;
    }
    stopVisibilityWait = deps.onVisibilityChange(() => {
      if (!deps.isVisible()) {
        return;
      }
      clearVisibilityWait();
      // If another auth event is still debouncing, let flush() run both the
      // socket swap and route refresh together once the debounce expires.
      if (debounceTimer !== null || !needsRouteRefresh) {
        return;
      }
      needsRouteRefresh = false;
      deps.onRefreshRoute();
    });
  };

  const flush = (): void => {
    debounceTimer = null;
    if (replaceSocket) {
      replaceSocket = false;
      deps.onReplaceSocket();
    }
    deps.onInvalidateCache();
    if (deps.isVisible()) {
      clearVisibilityWait();
      needsRouteRefresh = false;
      deps.onRefreshRoute();
      return;
    }
    needsRouteRefresh = true;
    ensureVisibilityWait();
  };

  return {
    queue: (shouldReplaceSocket: boolean): void => {
      replaceSocket ||= shouldReplaceSocket;
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }
      debounceTimer = setTimeout(flush, deps.debounceMs);
    },
    dispose: (): void => {
      if (debounceTimer) {
        clearTimeout(debounceTimer);
        debounceTimer = null;
      }
      clearVisibilityWait();
      replaceSocket = false;
      needsRouteRefresh = false;
    },
  };
}

export function TabIdentitySync(): null {
  const logger = useLogger();
  const router = useRouter();
  const [isRefreshing, startRefresh] = useTransition();
  const awaitingRefresh = useRef(false);
  const lastGuestRefresh = useRef<number | null>(null);
  // The TanStack shim returns a fresh object per render; keep the listener
  // registered once and call the latest router.
  const routerRef = useRef(router);
  useLayoutEffect(() => {
    routerRef.current = router;
  });

  useEffect(() => {
    const scheduler = createTabRefreshScheduler({
      debounceMs: SWITCH_DEBOUNCE_MS,
      isVisible: () => getVisibilityState() === "visible",
      onVisibilityChange: (handler) =>
        addDocumentListener("visibilitychange", handler),
      onReplaceSocket: () => {
        reconnectForIdentityChange(logger);
      },
      onInvalidateCache: () => {
        void queryClient.invalidateQueries({ refetchType: "none" });
      },
      onRefreshRoute: () => {
        awaitingRefresh.current = true;
        startRefresh(async () => {
          // TanStack's refresh resolves once the loaders re-ran; Next's runs
          // inside this transition.
          await Promise.resolve(routerRef.current.refresh());
        });
      },
    });
    const stopTabSync = onAuthChangeInOtherTab((kind) => {
      logger.info("[TabIdentitySync] Identity changed in another tab", {
        kind,
      });
      scheduler.queue(true);
    });
    const stopSocketSync = onGuestSocketIdentityChange(() => {
      const now = Date.now();
      if (
        lastGuestRefresh.current !== null &&
        now - lastGuestRefresh.current < GUEST_IDENTITY_REFRESH_COOLDOWN_MS
      ) {
        return;
      }
      lastGuestRefresh.current = now;
      // This socket already uses the new cookie. The loader will rebuild the
      // channel names from that cookie, and the subscription effect will rebind.
      scheduler.queue(false);
    });
    return (): void => {
      scheduler.dispose();
      stopTabSync();
      stopSocketSync();
    };
  }, [logger]);

  useEffect(() => {
    if (isRefreshing || !awaitingRefresh.current) {
      return undefined;
    }
    awaitingRefresh.current = false;
    if (getVisibilityState() === "visible") {
      const timer = setTimeout(refetchActiveQueries, VISIBLE_REFETCH_DELAY_MS);
      return (): void => {
        clearTimeout(timer);
      };
    }
    // Background tab (the usual case: the user acted in another tab): refetch
    // when they come back to this one.
    const stop = addDocumentListener("visibilitychange", () => {
      if (getVisibilityState() === "visible") {
        stop();
        refetchActiveQueries();
      }
    });
    return stop;
  }, [isRefreshing]);

  return null;
}
