/**
 * Next.js client instrumentation - runs before any app code and before
 * hydration. Only for things that must exist before the first module loads.
 * TanStack mirror: src/generated/app-tanstack/client-bootstrap.ts
 */

import {
  installChunkLoadRetry,
  type WebpackChunkRuntime,
} from "./vibe/logger/chunk-load-retry";
import { installArrayPolyfills } from "./vibe/ui/web/lib/array-polyfills";
import { installDomMutationGuard } from "./vibe/ui/web/lib/dom-mutation-guard";

// webpack's module-scope runtime. The TanStack (Vite) build has none: native
// ES module imports cache a failed fetch, so it has no chunk retry.
declare const __webpack_require__: WebpackChunkRuntime | undefined;

installArrayPolyfills();
installDomMutationGuard();
// Before hydration, so Flight preloads and lazy imports all get the retry.
if (
  typeof __webpack_require__ !== "undefined" &&
  typeof __webpack_require__.e === "function"
) {
  installChunkLoadRetry(__webpack_require__);
}
