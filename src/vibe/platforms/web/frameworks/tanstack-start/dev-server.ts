/**
 * TanStack Start dev server — the tanstack half of the framework seam.
 *
 * Starts the Nitro SSR dev server in-process via viteCompiler
 * (@tanstack/react-start plugin + nitro on Vite). Everything
 * tanstack-specific about `vibe dev` lives here; the orchestrator
 * (../../dev/repository.ts) only decides ports and proxy ordering.
 * A fork that wants only TanStack ships this directory and drops
 * ../next-app (web/frameworks/next-app) with no change to the orchestration contract.
 */

import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

import { getSiteGeneratedDir } from "../../../../core/project-paths";
import type { EndpointLogger } from "../../../../logger/types";
import type { DevPulseDispatch } from "../../../../tasks/pulse/dev-dispatch";

export interface TanstackDevHandle {
  port: number;
  /** Announce readiness after the public listener is available. */
  reportReady: () => void;
  isSsrPriming: () => boolean;
  /** Close the current Vite server (tracks restarts via the internal ref). */
  close: () => Promise<void>;
  dispatchPulse: DevPulseDispatch;
}

/**
 * Start the TanStack/Vite dev server on `internalPort`.
 *
 * `hmrPublicPort` is the public (proxy) port the browser's HMR client should
 * dial; pass undefined in direct mode (VIBE_DISABLE_PROXY) so Vite serves HMR
 * on its own port. Exits the process on unrecoverable startup failure, same
 * as the previous inline implementation.
 */
export async function startTanstackDev({
  internalPort,
  hmrPublicPort,
  watchSources = true,
  signal,
  logger,
}: {
  internalPort: number;
  hmrPublicPort: number | undefined;
  /** false: no file watcher, no HMR; code changes need a restart. */
  watchSources?: boolean;
  signal?: AbortSignal;
  logger: EndpointLogger;
}): Promise<TanstackDevHandle> {
  const { viteCompiler } =
    await import("../../../../tooling/builder/repository/vite-compiler");
  const { ViteBuildTypeEnum } =
    await import("../../../../tooling/builder/enum");
  const { configLoader } =
    await import("../../../../tooling/builder/repository/config-loader");
  const { scopedTranslation: builderScopedTranslation } =
    await import("../../../../tooling/builder/i18n");
  const { defaultLocale } = await import("../../../../core/i18n/core/config");
  const { t: builderT } = builderScopedTranslation.scopedT(defaultLocale);
  const configResult = await configLoader.load(
    "build.config.ts",
    undefined,
    [],
    logger,
    builderT,
  );
  if (!configResult.success) {
    logger.error("Failed to load build.config.ts for TanStack Start");
    process.exit(1);
  }
  const tanstackEntry = configResult.data.filesToCompile?.find(
    (f) => f.type === ViteBuildTypeEnum.TANSTACK_START,
  );
  if (!tanstackEntry) {
    logger.error("No tanstack-start entry found in build.config.ts");
    process.exit(1);
  }
  // Ensure the routes directory exists before the TanStack router-generator
  // plugin scans it - it will throw ENOENT if the folder is missing.
  const routesDir = join(
    process.cwd(),
    `${getSiteGeneratedDir()}/app-tanstack/routes`,
  );
  if (!existsSync(routesDir)) {
    mkdirSync(routesDir, { recursive: true });
  }

  // Mutable ref so the restart plugin can update the close fn after each
  // restart. The caller's shutdown handler always closes the CURRENT server.
  const lifecycleRef: {
    close?: () => Promise<void>;
    isSsrPriming?: () => boolean;
    dispatchPulse?: DevPulseDispatch;
    shutdownSignal?: AbortSignal;
    beginRestart?: () => () => void;
  } = { shutdownSignal: signal };
  const devResult = await viteCompiler.startTanstackDevServer(
    tanstackEntry,
    internalPort,
    hmrPublicPort,
    lifecycleRef,
    false,
    watchSources,
  );
  if (!devResult.success) {
    logger.error(devResult.message ?? "TanStack Start dev server failed");
    process.exit(1);
  }
  if (hmrPublicPort !== undefined) {
    const { beginRendererRestart } =
      await import("../../../../realtime/server/http-proxy");
    lifecycleRef.beginRestart = beginRendererRestart;
  }

  return {
    port: devResult.port,
    reportReady: devResult.reportReady,
    isSsrPriming: (): boolean => lifecycleRef.isSsrPriming?.() === true,
    close: (): Promise<void> => lifecycleRef.close?.() ?? Promise.resolve(),
    dispatchPulse: (input) =>
      lifecycleRef.dispatchPulse?.(input) ??
      Promise.reject(
        new Error("The TanStack process scheduler renderer is unavailable"),
      ),
  };
}
