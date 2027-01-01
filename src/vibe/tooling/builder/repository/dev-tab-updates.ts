/**
 * Browser half of the development updates, loaded by the dev client entry
 * before the app.
 *
 * It knows which modules this tab has requested and whether they arrived, so
 * a message from the server touches only the tabs it concerns:
 * - a changed module nothing accepts reloads the tabs that run it
 *   (dev-reload-scope.ts),
 * - a module that compiles again reloads the tabs whose page load failed on
 *   it: its importer never registered there, so Vite's update is dropped
 *   (dev-transform-recovery.ts),
 * - the error overlay opens where the broken module was requested.
 */

import { getDocumentBody } from "next-vibe/ui/lib/dom";
import { reloadPage } from "next-vibe/ui/lib/location";
import type { ErrorPayload } from "vite";

import {
  type ReloadScope,
  SCOPED_ERROR_EVENT,
  SCOPED_RELOAD_EVENT,
  type ScopedErrorPayload,
  tabNeedsReload,
} from "./dev-reload-scope";
import {
  FAILED_MODULE_FIXED_EVENT,
  type FailedModuleFixedPayload,
  HMR_TIMESTAMP_QUERY,
} from "./dev-transform-recovery";

export interface ResourceEntryLike {
  name: string;
  responseStatus?: number;
}

export interface TabModules {
  observe: (entry: ResourceEntryLike) => void;
  /** Whether this tab requested the module, whatever came back. */
  hasRequested: (path: string) => boolean;
  /** Whether the latest request of any path failed. */
  isBroken: (paths: string[]) => boolean;
  /** The same, without HMR requests: those keep the previous module. */
  failedOnPageLoad: (paths: string[]) => boolean;
}

export function createTabModules(): TabModules {
  const requested = new Set<string>();
  const broken = new Set<string>();
  const failedPaths = new Set<string>();
  return {
    observe(entry): void {
      let url: URL;
      try {
        url = new URL(entry.name);
      } catch {
        return;
      }
      // Module URLs on the server are not encoded, e.g. `[locale]`.
      const path = decodeURI(url.pathname);
      requested.add(path);
      // Browsers without responseStatus keep Vite's default behavior.
      if (entry.responseStatus === undefined || entry.responseStatus === 0) {
        return;
      }
      if (entry.responseStatus < 400) {
        broken.delete(path);
        failedPaths.delete(path);
        return;
      }
      broken.add(path);
      if (!HMR_TIMESTAMP_QUERY.test(url.search)) {
        failedPaths.add(path);
      }
    },
    hasRequested: (path) => requested.has(path),
    isBroken: (paths) => paths.some((path) => broken.has(path)),
    failedOnPageLoad: (paths) => paths.some((path) => failedPaths.has(path)),
  };
}

function showErrorOverlay(err: ErrorPayload["err"]): void {
  // Vite's own element, which its client defines.
  const Overlay = customElements.get("vite-error-overlay");
  if (!Overlay) {
    return;
  }
  for (const overlay of getDocumentBody().querySelectorAll(
    "vite-error-overlay",
  )) {
    overlay.remove();
  }
  getDocumentBody().append(new Overlay(err));
}

if (
  typeof window !== "undefined" &&
  typeof PerformanceObserver !== "undefined" &&
  import.meta.hot
) {
  const tab = createTabModules();
  // The server reports an error before the browser sees the failed response.
  const errors = new Map<string, ScopedErrorPayload>();
  const showErrors = (): void => {
    for (const [path, payload] of errors) {
      if (tab.isBroken([path])) {
        for (const reported of payload.paths) {
          errors.delete(reported);
        }
        showErrorOverlay(payload.err);
      }
    }
  };
  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntriesByType("resource")) {
      if (entry instanceof PerformanceResourceTiming) {
        tab.observe(entry);
      }
    }
    showErrors();
  });
  observer.observe({ type: "resource", buffered: true });
  // bun-types declares HMR listeners without arguments; Vite passes the
  // event payload as the first one.
  import.meta.hot.on(SCOPED_RELOAD_EVENT, (...scopes: ReloadScope[]) => {
    if (scopes.some((scope) => tabNeedsReload(scope, tab.hasRequested))) {
      reloadPage();
    }
  });
  import.meta.hot.on(
    SCOPED_ERROR_EVENT,
    (...payloads: ScopedErrorPayload[]) => {
      for (const payload of payloads) {
        for (const path of payload.paths) {
          errors.set(path, payload);
        }
      }
      showErrors();
    },
  );
  import.meta.hot.on(
    FAILED_MODULE_FIXED_EVENT,
    (...payloads: FailedModuleFixedPayload[]) => {
      if (payloads.some((payload) => tab.failedOnPageLoad(payload.paths))) {
        reloadPage();
      }
    },
  );
}
