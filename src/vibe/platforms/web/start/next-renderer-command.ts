import { join } from "node:path";

import { NEXT_PROFILE_DIR } from "../../../working-paths";

/** Preload that records the renderer's HTTP listeners for the SIGTERM drain. */
export const RENDERER_LISTENERS_PRELOAD =
  "./src/vibe/platforms/web/start/renderer-listeners.preload.ts";

/** Prime the shared Prism registry before the renderer accepts a request. */
export const RENDERER_PRISM_PRELOAD = "react-syntax-highlighter/dist/esm/prism";

/**
 * Next's CLI entry in the app root's node_modules. `bun run next` would start
 * it through its `#!/usr/bin/env node` shebang on Node; running the file
 * directly keeps the renderer on Bun in a single process (no wrapper to
 * forward signals through).
 *
 * A plain path, never `createRequire(...).resolve("next/dist/bin/next")`:
 * this module is reachable from the route handlers that `next build` bundles,
 * and webpack turns a literal `require.resolve` into a dependency. That pulled
 * Next's whole CLI and build config into the server bundle, including its
 * `require.resolve("next/font/google/target.css")`; next-font-loader then ran
 * on target.css without a font query, `JSON.parse("")` threw inside the build
 * worker as an unhandled rejection and `next build` hung forever.
 */
export function resolveNextBin(cwd: string): string {
  return join(cwd, "node_modules", "next", "dist", "bin", "next");
}

/**
 * Arguments for `bun` to run the production Next.js server on the Bun
 * runtime. `--bun` also makes any `node` script the renderer starts run on
 * Bun. `--cpu-prof` is Bun's profiler: Next's NEXT_CPU_PROF drives Node's
 * inspector, which records next to nothing on Bun.
 */
export function nextRendererArgs(options: {
  nextBin: string;
  port: number;
  loopbackOnly: boolean;
  profile: boolean;
}): string[] {
  return [
    "--bun",
    ...(options.profile
      ? ["--cpu-prof", `--cpu-prof-dir=${NEXT_PROFILE_DIR}`]
      : []),
    "--preload",
    RENDERER_LISTENERS_PRELOAD,
    "--preload",
    RENDERER_PRISM_PRELOAD,
    options.nextBin,
    "start",
    "--port",
    String(options.port),
    ...(options.loopbackOnly ? ["--hostname", "127.0.0.1"] : []),
  ];
}
