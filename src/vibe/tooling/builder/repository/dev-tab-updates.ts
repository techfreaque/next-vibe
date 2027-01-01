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
 * - a changed definition reaches the open page without a reload
 *   (dev-live-definitions.ts),
 * - the error overlay opens where the broken module was requested,
 * - every reload is reported to the server log (dev-tab-reload.ts).
 */

import { getDocumentBody } from "next-vibe/ui/lib/dom";
import {
  getCurrentOrigin,
  getCurrentPathname,
  reloadPage,
} from "next-vibe/ui/lib/location";
import type { ErrorPayload, Update, UpdatePayload } from "vite";

import { CHUNK_LOAD_ERROR_MESSAGE } from "../../../logger/chunk-reload-policy";
import { createLiveDefinitions } from "./dev-live-definitions";
import { isHotUpdate } from "./dev-module-versions";
import {
  modulePath,
  type ReloadScope,
  SCOPED_ERROR_EVENT,
  SCOPED_RELOAD_EVENT,
  type ScopedErrorPayload,
  tabReloadChain,
} from "./dev-reload-scope";
import {
  describeCaller,
  describeChain,
  TAB_RELOAD_EVENT,
  type TabReload,
  tabReloadSchema,
} from "./dev-tab-reload";
import {
  FAILED_MODULE_FIXED_EVENT,
  type FailedModuleFixedPayload,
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
      if (!isHotUpdate(url.search)) {
        failedPaths.add(path);
      }
    },
    hasRequested: (path) => requested.has(path),
    isBroken: (paths) => paths.some((path) => broken.has(path)),
    failedOnPageLoad: (paths) => paths.some((path) => failedPaths.has(path)),
  };
}

/**
 * Why an update inside an import cycle needs a fresh page, or null. Vite
 * reloads for any failure there, also for a file that is half written and has
 * its next version a second later: then the page keeps the code it has.
 */
export async function cycleFailure(
  { acceptedPath, timestamp }: Pick<Update, "acceptedPath" | "timestamp">,
  load: (url: string) => Promise<void>,
): Promise<string | null> {
  const [path = "", query] = acceptedPath.split("?");
  try {
    // The address Vite just imported, so the answer is the same.
    await load(`${path}?t=${String(timestamp)}${query ? `&${query}` : ""}`);
    return null;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return CHUNK_LOAD_ERROR_MESSAGE.test(message)
      ? null
      : `${path.slice(1)} changed and cannot start again within its import cycle: ${message}`;
  }
}

function closeErrorOverlays(): void {
  for (const overlay of getDocumentBody().querySelectorAll(
    "vite-error-overlay",
  )) {
    overlay.remove();
  }
}

function showErrorOverlay(err: ErrorPayload["err"]): void {
  // Vite's own element, which its client defines.
  const Overlay = customElements.get("vite-error-overlay");
  if (!Overlay) {
    return;
  }
  closeErrorOverlays();
  getDocumentBody().append(new Overlay(err));
}

type HotChannel = NonNullable<ImportMeta["hot"]>;

/** bun-types leaves out the sending half of Vite's channel. */
function canSend(channel: HotChannel): channel is HotChannel & {
  send: (event: string, reload: TabReload) => void;
} {
  return "send" in channel && typeof channel.send === "function";
}

/** Returns how this tab reloads from now on: with a reason. */
function reportReloads(hot: HotChannel): (reason: string) => void {
  // Browsers without the Navigation API reload as well, only unreported.
  if (!("navigation" in globalThis)) {
    return () => reloadPage();
  }
  const reported = tabReloadSchema.safeParse(
    navigation.currentEntry?.getState(),
  );
  if (reported.success && canSend(hot)) {
    hot.send(TAB_RELOAD_EVENT, reported.data);
    navigation.updateCurrentEntry({ state: null });
  }
  let reason: string | undefined;
  navigation.addEventListener("navigate", (event) => {
    if (event.navigationType === "reload") {
      const state: TabReload = {
        path: getCurrentPathname(),
        reason:
          reason ??
          describeCaller(new Error("reload").stack, getCurrentOrigin()),
      };
      navigation.updateCurrentEntry({ state });
    }
  });
  hot.on("vite:ws:disconnect", () => {
    reason = "the dev server went away and came back";
  });
  hot.on("vite:beforeFullReload", () => {
    reason = "the dev server told all tabs to reload";
  });
  return (why) => {
    reason ??= why;
    reloadPage();
  };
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
  const reloadTab = reportReloads(import.meta.hot);
  const definitions = createLiveDefinitions();
  globalThis.__vibeLiveEndpoints = definitions;
  globalThis.__vibeDefinitionLoaded = definitions.loaded;
  // A dev server started before 2027-01-01 15:30 still calls this for a changed
  // definition and reloads the tab without it. Goes with its next restart.
  Object.assign(globalThis, { __vibeDefinitionChanged: () => undefined });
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
    for (const scope of scopes) {
      const chain = tabReloadChain(scope, tab.hasRequested);
      if (chain) {
        reloadTab(describeChain(chain));
      }
    }
  });
  // Vite reloads a tab whose first update finds an overlay, because its own
  // overlay then means a failed page load. Here the list above decides that.
  const inCycles: Update[] = [];
  import.meta.hot.on("vite:beforeUpdate", (...payloads: UpdatePayload[]) => {
    closeErrorOverlays();
    for (const update of payloads.flatMap(({ updates }) => updates)) {
      if (update.isWithinCircularImport) {
        update.isWithinCircularImport = false;
        inCycles.push(update);
      }
    }
  });
  import.meta.hot.on("vite:afterUpdate", () => {
    for (const update of inCycles.splice(0)) {
      if (tab.hasRequested(modulePath(update.acceptedPath))) {
        void cycleFailure(update, async (url) => {
          // Vite adds a query to an address without an origin.
          await import(/* @vite-ignore */ `${getCurrentOrigin()}${url}`);
        }).then((reason) => reason && reloadTab(reason));
      }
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
      for (const { paths } of payloads) {
        if (tab.failedOnPageLoad(paths)) {
          reloadTab(
            `${paths.join(", ")} compiles again and this page load failed on it`,
          );
        }
      }
    },
  );
}
