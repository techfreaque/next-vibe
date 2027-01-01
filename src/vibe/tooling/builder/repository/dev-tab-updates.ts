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
 * - a changed definition reloads the tabs that use its endpoint, or the moment
 *   they first do (unified-ui/_shared/endpoint-in-use.ts),
 * - the error overlay opens where the broken module was requested.
 */

import { Methods } from "next-vibe/core/definition/enums";
import { getDocumentBody } from "next-vibe/ui/lib/dom";
import { reloadPage } from "next-vibe/ui/lib/location";
import type { EndpointIdentity } from "next-vibe/unified-ui/_shared/endpoint-in-use";
import type { ErrorPayload } from "vite";
import { z } from "zod";

import { isHotUpdate } from "./dev-module-versions";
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

const endpointsSchema = z.record(
  z.string(),
  z.object({ method: z.enum(Methods), path: z.array(z.string()).readonly() }),
);

/** What a definition.ts exports. */
const definitionModuleSchema = z.strictObject({ default: endpointsSchema });

declare global {
  var __vibeDefinitionChanged:
    | ((definition: z.input<typeof definitionModuleSchema>) => void)
    | undefined;
}

export interface EndpointUse {
  /** Returns whether the tab needs a fresh page for it. */
  use: (endpoint: EndpointIdentity) => boolean;
  changed: (definition: z.input<typeof definitionModuleSchema>) => boolean;
}

function endpointKey({ method, path }: EndpointIdentity): string {
  return `${method} ${path.join("/")}`;
}

/**
 * Many pages load definitions they never show, for caches and links. Such a
 * tab keeps its state until it opens the changed endpoint.
 */
export function createEndpointUse(): EndpointUse {
  const used = new Set<string>();
  const outdated = new Set<string>();
  return {
    use(endpoint): boolean {
      const key = endpointKey(endpoint);
      used.add(key);
      return outdated.has(key);
    },
    changed(definition): boolean {
      // Other exports can be in use anywhere.
      const parsed = definitionModuleSchema.safeParse({ ...definition });
      if (!parsed.success) {
        return true;
      }
      const keys = Object.values(parsed.data.default).map(endpointKey);
      for (const key of keys) {
        outdated.add(key);
      }
      return keys.some((key) => used.has(key));
    },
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
  const endpoints = createEndpointUse();
  globalThis.__vibeEndpointInUse = (endpoint): void => {
    if (endpoints.use(endpoint)) {
      reloadPage();
    }
  };
  globalThis.__vibeDefinitionChanged = (definition): void => {
    if (endpoints.changed(definition)) {
      reloadPage();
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
