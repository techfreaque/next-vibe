/**
 * Next.js client instrumentation - runs before any app code and before
 * hydration. Only for things that must exist before the first module loads.
 * TanStack mirror: src/generated/app-tanstack/client-bootstrap.ts
 */

import {
  installChunkLoadRetry,
  type WebpackChunkRuntime,
} from "./vibe/logger/chunk-load-retry";
import { recordNavigationStart } from "./vibe/logger/navigation-data";
import { installDomMutationGuard } from "./vibe/ui/web/lib/dom-mutation-guard";
import { installPolyfills } from "./vibe/ui/web/lib/polyfills";
import { reloadWhenTraversedBeforeHydration } from "./vibe/ui/web/lib/reload-missed-traversal";

// webpack's module-scope runtime. The TanStack (Vite) build has none: native
// ES module imports cache a failed fetch, so it has no chunk retry.
declare const __webpack_require__: WebpackChunkRuntime | undefined;

installPolyfills();
installDomMutationGuard();
reloadWhenTraversedBeforeHydration();
// Before hydration, so Flight preloads and lazy imports all get the retry.
if (
  typeof __webpack_require__ !== "undefined" &&
  typeof __webpack_require__.e === "function"
) {
  installChunkLoadRetry(__webpack_require__);
}

/** Next calls this when a page change begins, before it asks for the data. */
export function onRouterTransitionStart(url: string, type: string): void {
  recordNavigationStart(url, type);
}
