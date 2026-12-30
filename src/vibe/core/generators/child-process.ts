/**
 * Runs the generators in their own process for the dev server.
 *
 * Generators read, render and write thousands of files synchronously. Inside
 * the dev server that stopped its event loop for up to 51 s at a time on
 * 2026-12-26: no page, no module for the SSR worker and no HMR message got
 * through until the run was over.
 */

import "server-only";

import { spawn } from "node:child_process";

import { getProjectRoot } from "@/env/paths";

import type { EndpointLogger } from "../../logger/types";
import { PREFERRED_DB_HOST_ENV } from "../utils/process-shutdown";

export const GENERATOR_ENTRY = "src/vibe/core/generators/repository.ts";

export async function runGeneratorsInChildProcess(options: {
  logger: EndpointLogger;
  only: ReadonlySet<string>;
  /** Regenerate even when the inputs are unchanged. */
  force: boolean;
  signal: AbortSignal;
  /** Vite is already rebuilding the TanStack route tree from route shells. */
  viteOwnsRouteTree: boolean;
  /** Overrides the generator entry point (tests). */
  entry?: string;
}): Promise<boolean> {
  const {
    logger,
    only,
    force,
    signal,
    viteOwnsRouteTree,
    entry = GENERATOR_ENTRY,
  } = options;
  if (signal.aborted) {
    return false;
  }
  const env = { ...process.env };
  // Only the dev server itself may claim the PGlite engine as preferred host.
  delete env[PREFERRED_DB_HOST_ENV];

  const startedAt = performance.now();
  return await new Promise<boolean>((resolve) => {
    const child = spawn(
      process.execPath,
      [
        ...process.execArgv,
        entry,
        `--only=${[...only].join(",")}`,
        ...(force ? [] : ["--cached"]),
        ...(viteOwnsRouteTree ? ["--vite-owns-route-tree"] : []),
      ],
      { cwd: getProjectRoot(), env, stdio: ["ignore", "pipe", "pipe"] },
    );
    const output: string[] = [];
    child.stdout.on("data", (chunk: Buffer) => output.push(chunk.toString()));
    child.stderr.on("data", (chunk: Buffer) => output.push(chunk.toString()));
    const stop = (): void => {
      child.kill();
    };
    signal.addEventListener("abort", stop, { once: true });

    let settled = false;
    const finish = (succeeded: boolean, reason: string): void => {
      if (settled) {
        return;
      }
      settled = true;
      signal.removeEventListener("abort", stop);
      const elapsedMs = Math.round(performance.now() - startedAt);
      if (succeeded) {
        logger.info(`Code generators finished in ${String(elapsedMs)} ms`);
      } else if (!signal.aborted) {
        logger.error("Code generators failed", new Error(reason), {
          elapsedMs,
          output: output.join("").slice(-4000),
        });
      }
      resolve(succeeded);
    };
    child.once("error", (error) => {
      finish(false, error.message);
    });
    child.once("close", (code, killSignal) => {
      finish(
        code === 0,
        `Generator process ended with ${String(killSignal ?? code)}`,
      );
    });
  });
}
