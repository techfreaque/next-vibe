/**
 * Browser half of dev-transform-recovery.ts, loaded by the dev client entry
 * before the app.
 *
 * A module that failed to compile on a page load leaves its importer
 * unregistered in that tab, so Vite's HMR update for the fix is dropped
 * there. The server announces the fix with FAILED_MODULE_FIXED_EVENT; only a
 * tab whose own latest page-load request for that module failed reloads.
 * Other tabs keep their state.
 */

import { reloadPage } from "next-vibe/ui/lib/location";

import {
  FAILED_MODULE_FIXED_EVENT,
  type FailedModuleFixedPayload,
  HMR_TIMESTAMP_QUERY,
} from "./dev-transform-recovery";

export interface ResourceEntryLike {
  name: string;
  responseStatus?: number;
}

export interface FailedModuleTracker {
  observe: (entry: ResourceEntryLike) => void;
  /** Whether this tab's latest page-load request of any path failed. */
  shouldReload: (paths: string[]) => boolean;
}

export function createFailedModuleTracker(): FailedModuleTracker {
  const failedPaths = new Set<string>();
  return {
    observe(entry): void {
      // Browsers without responseStatus keep Vite's default behavior.
      if (entry.responseStatus === undefined || entry.responseStatus === 0) {
        return;
      }
      let url: URL;
      try {
        url = new URL(entry.name);
      } catch {
        return;
      }
      if (entry.responseStatus < 400) {
        failedPaths.delete(url.pathname);
        return;
      }
      // An HMR re-import keeps the previous module registered, so the
      // regular update applies the fix there.
      if (!HMR_TIMESTAMP_QUERY.test(url.search)) {
        failedPaths.add(url.pathname);
      }
    },
    shouldReload(paths): boolean {
      return paths.some((path) => failedPaths.has(path));
    },
  };
}

if (
  typeof window !== "undefined" &&
  typeof PerformanceObserver !== "undefined" &&
  import.meta.hot
) {
  const tracker = createFailedModuleTracker();
  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntriesByType("resource")) {
      if (entry instanceof PerformanceResourceTiming) {
        tracker.observe(entry);
      }
    }
  });
  observer.observe({ type: "resource", buffered: true });
  // bun-types declares HMR listeners without arguments; Vite passes the
  // event payload as the first one.
  import.meta.hot.on(
    FAILED_MODULE_FIXED_EVENT,
    (...payloads: FailedModuleFixedPayload[]) => {
      if (payloads.some((payload) => tracker.shouldReload(payload.paths))) {
        reloadPage();
      }
    },
  );
}
