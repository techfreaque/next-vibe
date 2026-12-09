import { createRequire } from "node:module";
import { join } from "node:path";

/** Preload that records the renderer's HTTP listeners for the SIGTERM drain. */
export const RENDERER_LISTENERS_PRELOAD =
  "./src/vibe/platforms/web/start/renderer-listeners.preload.ts";

/**
 * Next's CLI entry, resolved from the app root. `bun run next` would start it
 * through its `#!/usr/bin/env node` shebang on Node; running the file directly
 * keeps the renderer on Bun in a single process (no wrapper to forward
 * signals through).
 */
export function resolveNextBin(cwd: string): string {
  return createRequire(join(cwd, "package.json")).resolve("next/dist/bin/next");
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
    ...(options.profile ? ["--cpu-prof"] : []),
    "--preload",
    RENDERER_LISTENERS_PRELOAD,
    options.nextBin,
    "start",
    "--port",
    String(options.port),
    ...(options.loopbackOnly ? ["--hostname", "127.0.0.1"] : []),
  ];
}
