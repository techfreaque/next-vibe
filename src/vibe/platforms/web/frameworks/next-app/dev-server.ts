/**
 * Next.js dev server — the next half of the framework seam.
 *
 * Spawns `next dev` as a child process, rewrites its output to the public
 * port, tracks the child PID in the dev PID file, and owns the
 * profiling-artefact collection (.cpuprofile / Turbopack trace) that only
 * exists for Next. The orchestrator (../../dev/repository.ts) decides
 * ports/proxy/shutdown and reaches the child only through the returned
 * controller. A fork that wants only TanStack drops this directory.
 */

import type { ChildProcess } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

import { appendRawToServerLog } from "../../../../logger/file";
import { createNextjsFormatter } from "../../../../logger/formatters";
import type { EndpointLogger } from "../../../../logger/types";
import { NEXT_DEV_DIR, NEXT_PROFILE_DIR } from "../../../../working-paths";
import { DEV_RENDERER_SESSION_ENV } from "../../dev/constants";
import { resolveStartNodeOptions } from "../../node-options";
import { addPidToFile, removePidFromFile } from "../../pid";

export interface NextDevController {
  /** The currently running child, if any. */
  current: () => ChildProcess | undefined;
}

/**
 * Spawn the Next.js dev server on `internalPort`.
 *
 * `publicPort` is the user-facing (proxy) port; in proxy mode child output has
 * the internal port rewritten to it. `onExit` fires when the child exits for
 * any reason other than an intentional shutdown (`isShuttingDown()` true).
 */
export function startNextDev({
  internalPort,
  publicPort,
  disableProxy,
  profile,
  activePidFile,
  rendererMarker,
  isShuttingDown,
  onExit,
  logger,
}: {
  internalPort: number;
  publicPort: number;
  disableProxy: boolean;
  profile: boolean;
  activePidFile: string;
  rendererMarker: string | undefined;
  isShuttingDown: () => boolean;
  onExit: (code: number | null) => void;
  logger: EndpointLogger;
}): NextDevController {
  let child: ChildProcess | undefined;

  const spawnNext = async (): Promise<void> => {
    if (isShuttingDown()) {
      return;
    }
    const { spawn } = await import("node:child_process");

    // Drop stale reference from previous run to allow GC
    child = undefined;

    if (profile) {
      mkdirSync(NEXT_PROFILE_DIR, { recursive: true });
    }
    const profilingEnv = profile
      ? {
          NEXT_TURBOPACK_TRACING: "1",
          NEXT_CPU_PROF: "1",
          NEXT_CPU_PROF_DIR: resolve(NEXT_PROFILE_DIR),
        }
      : {};

    const nextProcess = spawn(
      "bun",
      ["run", "next", "dev", "--port", String(internalPort)],
      {
        stdio: ["ignore", "pipe", "pipe"],
        env: {
          ...process.env,
          ...profilingEnv,
          [DEV_RENDERER_SESSION_ENV]: rendererMarker,
          // Respect any explicit NODE_OPTIONS --max-old-space-size; otherwise
          // derive a cgroup-aware default (capped at 8192 MB) to force GC before OOM.
          NODE_OPTIONS: resolveStartNodeOptions(process.env.NODE_OPTIONS),
        },
        cwd: process.cwd(),
      },
    );
    child = nextProcess;

    // Track the child in the local PID file for diagnostics and profiling.
    if (nextProcess.pid) {
      addPidToFile(activePidFile, nextProcess.pid);
    }

    const formatNextjs = createNextjsFormatter(internalPort, publicPort);
    if (!disableProxy) {
      const rewritePort = (chunk: Buffer): void => {
        const formatted = formatNextjs(
          chunk.toString().replaceAll(String(internalPort), String(publicPort)),
        );
        process.stdout.write(formatted);
        appendRawToServerLog(formatted);
      };
      nextProcess.stdout?.on("data", rewritePort);
      nextProcess.stderr?.on("data", rewritePort);
    } else {
      nextProcess.stdout?.on("data", (chunk: Buffer) => {
        const formatted = formatNextjs(chunk.toString());
        process.stdout.write(formatted);
        appendRawToServerLog(formatted);
      });
      nextProcess.stderr?.on("data", (chunk: Buffer) => {
        const formatted = formatNextjs(chunk.toString());
        process.stderr.write(formatted);
        appendRawToServerLog(formatted);
      });
    }

    nextProcess.on("exit", (code) => {
      // Remove child PID from PID file immediately on exit
      if (nextProcess.pid) {
        removePidFromFile(activePidFile, nextProcess.pid);
      }
      // Free streams to allow GC
      nextProcess.stdout?.destroy();
      nextProcess.stderr?.destroy();
      child = undefined;

      if (isShuttingDown()) {
        return; // Intentional shutdown
      }

      if (code === 0) {
        logger.info("Next.js exited cleanly");
        onExit(0);
        return;
      }

      process.stderr.write(
        // eslint-disable-next-line i18next/no-literal-string
        `\n❌ Next.js exited (code ${String(code)})\n`,
      );
      onExit(code);
    });
  };

  void spawnNext();

  return {
    current: (): ChildProcess | undefined => child,
  };
}

/**
 * Collect and open Next.js profiling artefacts after a profiled run:
 * the newest .cpuprofile (opened directly — VS Code renders it natively)
 * and the Turbopack trace viewer when a trace exists. Exits the process.
 */
export async function openNextProfiles(): Promise<never> {
  const { default: open } = await import("open");

  // 1. CPU profile → open directly (VS Code opens it natively on ctrl+click)
  const cpuProfiles = existsSync(NEXT_PROFILE_DIR)
    ? (await import("node:fs"))
        .readdirSync(NEXT_PROFILE_DIR)
        .filter((file) => file.endsWith(".cpuprofile"))
    : [];
  if (cpuProfiles.length > 0) {
    const latest = cpuProfiles.toSorted().at(-1)!;
    const latestPath = resolve(NEXT_PROFILE_DIR, latest);
    // eslint-disable-next-line i18next/no-literal-string
    process.stdout.write(`🔥 Opening CPU profile: ${latest}\n`);
    await open(latestPath);
  } else {
    process.stdout.write(
      // eslint-disable-next-line i18next/no-literal-string
      "⚠️  No .cpuprofile found - try running with --profile again\n",
    );
  }

  // 2. Turbopack trace → open trace viewer (user drops file in)
  const tracePath = resolve(
    process.env["NEXT_DIST_DIR"] || NEXT_DEV_DIR,
    "dev",
    "trace-turbopack",
  );
  if (existsSync(tracePath)) {
    // eslint-disable-next-line i18next/no-literal-string
    process.stdout.write(`📊 Opening Turbopack trace viewer\n`);
    await open("https://trace.nextjs.org/");
  }

  // eslint-disable-next-line i18next/no-literal-string
  process.stdout.write("\n✅ Done. Goodbye!\n");
  process.exit(0);
}
