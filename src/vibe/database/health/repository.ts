/**
 * DB Health Check Repository
 * All system health check logic - DB, memory, disk.
 */

import "server-only";

import { existsSync, readFileSync } from "node:fs";
import { readFile, statfs } from "node:fs/promises";
import { freemem, totalmem } from "node:os";
import { join } from "node:path";
import { getHeapStatistics } from "node:v8";

import type { ResponseType } from "../../core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "../../core/route/response.schema";
import { withRouteFailureSource } from "../../logger/security-event";
import type { EndpointLogger } from "../../logger/types";
import type { TasksT } from "../../tasks/i18n";
import { rawPool } from "..";
import { DB_HEALTH_THRESHOLDS as THRESHOLDS } from "./constants";

/**
 * Read /proc/meminfo - works on Linux (Docker). Returns null on other platforms.
 * A direct procfs read (kernel-generated, microseconds), never a child process:
 * the health snapshot calls this every minute on the event loop, and a sync
 * spawn there blocks every WS stream of the process for the spawn's duration.
 */
export function readProcMeminfo(): {
  totalKb: number;
  availableKb: number;
  anonKb: number | null;
  slabUnreclaimableKb: number | null;
  shmemKb: number | null;
  swapUsedKb: number | null;
} | null {
  try {
    const raw = readFileSync("/proc/meminfo", "utf-8");
    const readKb = (field: string): number | null => {
      const value = new RegExp(`^${field}:\\s+(\\d+) kB$`, "m").exec(raw)?.[1];
      return value === undefined ? null : Number(value);
    };
    const total = readKb("MemTotal");
    const available = readKb("MemAvailable");
    if (total === null || total === 0 || available === null) {
      return null;
    }
    const swapTotal = readKb("SwapTotal");
    const swapFree = readKb("SwapFree");
    return {
      totalKb: total,
      availableKb: available,
      anonKb: readKb("AnonPages"),
      slabUnreclaimableKb: readKb("SUnreclaim"),
      shmemKb: readKb("Shmem"),
      swapUsedKb:
        swapTotal === null || swapFree === null ? null : swapTotal - swapFree,
    };
  } catch {
    return null;
  }
}

/** Linux reports resident memory independently of Bun's heap sampler. */
function readProcessRssMb(): number | null {
  try {
    const status = readFileSync("/proc/self/status", "utf-8");
    const kb = /^VmRSS:\s+(\d+) kB$/m.exec(status)?.[1];
    return kb ? Math.round(Number(kb) / 1024) : null;
  } catch {
    return null;
  }
}

export function parseCgroupMemoryStat(
  current: string,
  stat: string,
): {
  currentBytes: number;
  anonBytes: number | null;
  fileBytes: number | null;
  shmemBytes: number | null;
  slabUnreclaimableBytes: number | null;
} | null {
  const rawCurrent = current.trim();
  const currentBytes = Number(rawCurrent);
  if (!/^\d+$/.test(rawCurrent) || !Number.isSafeInteger(currentBytes)) {
    return null;
  }
  const readBytes = (field: string): number | null => {
    const raw = new RegExp(`^${field} (\\d+)$`, "m").exec(stat)?.[1];
    return raw === undefined ? null : Number(raw);
  };
  return {
    currentBytes,
    anonBytes: readBytes("anon"),
    fileBytes: readBytes("file"),
    shmemBytes: readBytes("shmem"),
    slabUnreclaimableBytes: readBytes("slab_unreclaimable"),
  };
}

async function readCgroupMemory(): Promise<
  ReturnType<typeof parseCgroupMemoryStat>
> {
  if (process.platform !== "linux") {
    return null;
  }
  try {
    const membership = await readFile("/proc/self/cgroup", "utf8");
    const relativePath = /^0::\/(.*)$/m.exec(membership)?.[1];
    if (relativePath === undefined || relativePath.split("/").includes("..")) {
      return null;
    }
    const directory = join("/sys/fs/cgroup", relativePath);
    const [current, stat] = await Promise.all([
      readFile(join(directory, "memory.current"), "utf8"),
      readFile(join(directory, "memory.stat"), "utf8"),
    ]);
    return parseCgroupMemoryStat(current, stat);
  } catch {
    // cgroup v2 memory accounting is optional.
    return null;
  }
}

/**
 * Disk usage of /app (or /) in percent, same formula as `df -P`
 * (used / (used + available to non-root), rounded up). Async statfs, no
 * `df` child process blocking the event loop. Null if statfs is unavailable.
 */
async function readDisk(): Promise<{
  usedPct: number;
  freeGb: number;
  totalGb: number;
} | null> {
  try {
    const stats = await statfs(existsSync("/app") ? "/app" : "/");
    const used = stats.blocks - stats.bfree;
    const total = used + stats.bavail;
    const toGb = (blocks: number): number =>
      Math.round((blocks * stats.bsize) / 1024 ** 3);
    return total > 0
      ? {
          usedPct: Math.ceil((used / total) * 100),
          freeGb: toGb(stats.bavail),
          totalGb: toGb(total),
        }
      : null;
  } catch {
    return null;
  }
}

/** "Disk high: 80%; DB response slow: 812ms" -> "Disk high; DB response slow". */
export function warningKinds(warnings: readonly string[]): string {
  return warnings
    .map((warning) => warning.replace(/:\s*\d+(?:\.\d+)?\s*(?:%|ms)$/, ""))
    .join("; ");
}

export class DbHealthRepository {
  static async check(
    t: TasksT,
    logger: EndpointLogger,
    probe: () => Promise<void> = async () => {
      await rawPool.query("SELECT 1");
    },
  ): Promise<
    ResponseType<{
      healthy: boolean;
      status: "ok" | "warning" | "critical";
      dbResponseMs: number;
      memoryUsedPct: number;
      heapUsedMb: number;
      rssMb: number;
      diskUsedPct: number | null;
      uptimeHours: number;
      warnings: string[];
    }>
  > {
    const warnings: string[] = [];
    let status: "ok" | "warning" | "critical" = "ok";

    // --- DB check ---
    const dbStart = Date.now();
    try {
      await probe();
    } catch (error) {
      // Unreachable DB is a genuine failure (distinct from merely slow).
      return fail({
        message: t("dbHealth.post.errors.systemAlert", {
          status: "critical",
          warnings: `DB unreachable: ${error instanceof Error ? error.message : String(error)}`,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    const dbResponseMs = Date.now() - dbStart;

    if (dbResponseMs >= THRESHOLDS.dbCriticalMs) {
      status = "critical";
      warnings.push(`DB response critical: ${dbResponseMs}ms`);
    } else if (dbResponseMs >= THRESHOLDS.dbWarnMs) {
      status = "warning";
      warnings.push(`DB response slow: ${dbResponseMs}ms`);
    }

    // --- Memory check ---
    // Bun's process.memoryUsage() can throw "Failed to get memory usage"
    // (2026-11-16 20:23: it failed the whole db-health task). Report it as a
    // warning and keep checking DB/disk instead.
    const nodeMem = ((): { heapUsed: number; rss: number } | null => {
      try {
        return process.memoryUsage();
      } catch (error) {
        warnings.push(
          `Process memory unavailable: ${error instanceof Error ? error.message : String(error)}`,
        );
        if (status === "ok") {
          status = "warning";
        }
        return null;
      }
    })();
    const heapUsedBytes =
      nodeMem?.heapUsed ??
      ((): number | null => {
        try {
          return getHeapStatistics().used_heap_size;
        } catch {
          return null;
        }
      })();
    const heapUsedMb = Math.round((heapUsedBytes ?? 0) / 1024 / 1024);
    const procRssMb = nodeMem ? null : readProcessRssMb();
    const rssMb = nodeMem
      ? Math.round(nodeMem.rss / 1024 / 1024)
      : (procRssMb ?? 0);

    const procMem = readProcMeminfo();
    const memoryUsedPct = procMem
      ? Math.round(
          ((procMem.totalKb - procMem.availableKb) / procMem.totalKb) * 100,
        )
      : ((): number => {
          const total = totalmem();
          const free = freemem();
          return total > 0 ? Math.round(((total - free) / total) * 100) : 0;
        })();

    if (memoryUsedPct >= THRESHOLDS.memCriticalPct) {
      status = "critical";
      warnings.push(`Memory critical: ${memoryUsedPct}%`);
    } else if (memoryUsedPct >= THRESHOLDS.memWarnPct) {
      if (status === "ok") {
        status = "warning";
      }
      warnings.push(`Memory high: ${memoryUsedPct}%`);
    }

    // --- Disk check ---
    const disk = await readDisk();
    const diskUsedPct = disk?.usedPct ?? null;

    if (diskUsedPct !== null) {
      if (diskUsedPct >= THRESHOLDS.diskCriticalPct) {
        status = "critical";
        warnings.push(`Disk critical: ${diskUsedPct}%`);
      } else if (diskUsedPct >= THRESHOLDS.diskWarnPct) {
        if (status === "ok") {
          status = "warning";
        }
        warnings.push(`Disk high: ${diskUsedPct}%`);
      }
    }

    const uptimeHours = Math.round(process.uptime() / 3600);

    const result = {
      healthy: status !== "critical",
      status,
      dbResponseMs,
      memoryUsedPct,
      heapUsedMb,
      rssMb,
      diskUsedPct,
      uptimeHours,
      warnings,
    };

    // Only "critical" fails the task. "warning" (slow-but-alive DB, high
    // memory/disk) is a degraded-but-healthy result: success with warnings.
    if (warnings.length > 0) {
      // One row per condition: the measured values live in the metadata, not
      // the message (prod 12-11 15:59/16:05: one 80% disk condition on one
      // node became two rows because the message and metrics differed).
      const evidence = {
        dbResponseMs,
        memoryUsedPct,
        processMemoryAvailable: nodeMem !== null,
        heapSource: nodeMem
          ? "runtime"
          : heapUsedBytes === null
            ? "unavailable"
            : "heap-statistics",
        rssSource: nodeMem
          ? "runtime"
          : procRssMb !== null
            ? "procfs"
            : "unavailable",
        rssMb,
        heapUsedMb,
        hostMemorySource: procMem ? "procfs" : "node-os",
        hostMemory: procMem,
        // RSS covers only this process, while procfs memory covers the host.
        // The cgroup sample also includes the sibling renderer and its cache.
        cgroupMemory:
          memoryUsedPct >= THRESHOLDS.memWarnPct
            ? await readCgroupMemory()
            : null,
        diskUsedPct,
        // Free and total size in GB show how much space a cleanup must win
        // back (prod 5afa553f 12-11 18:40: 80% during a rolling deploy, both
        // hosts at 34-43% after it).
        diskFreeGb: disk?.freeGb ?? null,
        diskTotalGb: disk?.totalGb ?? null,
        uptimeHours,
        bunVersion: process.versions.bun,
        nodeVersion: process.versions.node,
      };
      if (status === "critical") {
        return withRouteFailureSource(
          fail({
            message: t("dbHealth.post.errors.systemAlert", {
              status,
              warnings: warnings.join("; "),
            }),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          }),
          "handler-result",
          "db-health-critical",
          evidence,
        );
      }
      logger.warn(`[DbHealth] ${status}: ${warningKinds(warnings)}`, evidence);
    }

    return success(result);
  }
}
