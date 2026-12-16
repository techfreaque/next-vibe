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
