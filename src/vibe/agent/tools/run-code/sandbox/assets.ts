import "server-only";

/**
 * Python sandbox assets for this process.
 *
 * The Pyodide runtime (interpreter + stdlib, ~14 MB) ships as the `pyodide`
 * npm dependency. The package wheels (~20 MB) are baked into the prod image
 * at `.pyodide-packages/<version>/` (Dockerfile stage `run-code-packages`);
 * a production server only verifies them and never downloads. Dev and tests
 * fetch missing wheels once (see packages.ts). The sandbox itself never
 * touches the network: it only reads this directory, and its lock file lists
 * only what is there, so importing any other package fails cleanly with
 * ModuleNotFoundError.
 */
import { existsSync } from "node:fs";
import { realpath } from "node:fs/promises";
import { join } from "node:path";

import { coreEnv } from "next-vibe/core/env";
import { parseError } from "next-vibe/core/utils/parse-error";
import { Environment } from "next-vibe/env/env-util";
import type { EndpointLogger } from "next-vibe/logger/types";

import { preparePackages, pyodideDirectory } from "./packages";

export interface SandboxAssets {
  /** node_modules/pyodide: interpreter, stdlib, runtime JS. */
  pyodideDir: string;
  /** Verified wheels + the trimmed lock file the sandbox loads from. */
  cacheDir: string;
  /** The runner script started under the permission model. */
  runnerPath: string;
  version: string;
}

export function runnerScriptPath(): string {
  return join(
    process.cwd(),
    "src",
    "vibe",
    "agent",
    "tools",
    "run-code",
    "sandbox",
    "runner.ts",
  );
}

export type SandboxAssetsResult =
  | { ok: true; assets: SandboxAssets }
  | { ok: false; reason: string };

async function prepareAssets(
  logger: EndpointLogger,
): Promise<SandboxAssetsResult> {
  const root = process.cwd();
  const startedAt = performance.now();
  const prepared = await preparePackages({
    root,
    // Servers run what the image baked; only dev and tests fetch wheels.
    allowDownload: coreEnv.NODE_ENV !== Environment.PRODUCTION,
  });
  if (!prepared.ok) {
    return prepared;
  }
  // Node's permission-checked module loader can deny traversal of a symlink
  // above an allowed directory. Start with the same canonical paths we grant
  // to Node so it only needs the asset directories and the runner file.
  const [pyodideDir, cacheDir, runnerPath] = await Promise.all([
    realpath(pyodideDirectory(root)),
    realpath(prepared.cacheDir),
    realpath(runnerScriptPath()),
  ]);
  if (prepared.downloaded > 0) {
    logger.info("[RunCode] Sandbox packages downloaded", {
      downloaded: prepared.downloaded,
      elapsedMs: Math.round(performance.now() - startedAt),
    });
  }
  return {
    ok: true,
    assets: {
      pyodideDir,
      cacheDir,
      runnerPath,
      version: prepared.version,
    },
  };
}

declare global {
  var __vibeRunCodeAssets: Promise<SandboxAssetsResult> | undefined;
}

/**
 * Verified sandbox assets, prepared once per process. A failed preparation
 * (CDN down, checksum mismatch) is not kept: the next run retries.
 */
export async function ensureSandboxAssets(
  logger: EndpointLogger,
): Promise<SandboxAssetsResult> {
  const existing = globalThis.__vibeRunCodeAssets;
  if (existing) {
    const known = await existing;
    // Prepared once per process, but only while the files are still there
    // (a moved package directory made every spawn fail with ENOENT).
    if (!known.ok || existsSync(join(known.assets.cacheDir, "lock.json"))) {
      return known;
    }
    globalThis.__vibeRunCodeAssets = undefined;
  }
  const preparing = prepareAssets(logger).catch(
    (error: Error): SandboxAssetsResult => ({
      ok: false,
      reason: parseError(error).message,
    }),
  );
  globalThis.__vibeRunCodeAssets = preparing;
  const result = await preparing;
  if (!result.ok) {
    globalThis.__vibeRunCodeAssets = undefined;
    logger.error("[RunCode] Sandbox packages could not be prepared", {
      reason: result.reason,
    });
  }
  return result;
}
