import "server-only";

import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";

/** Memory of this machine in GB, or null where the system does not tell. */
export function machineMemoryGb(): { total: number; available: number } | null {
  let meminfo: string;
  try {
    meminfo = readFileSync("/proc/meminfo", "utf8");
  } catch {
    return null;
  }
  const [total = 0, available = 0] = ["MemTotal", "MemAvailable"].map(
    (field) =>
      Number(
        new RegExp(`^${field}:\\s+(\\d+) kB$`, "mu").exec(meminfo)?.[1] ?? 0,
      ) /
      1024 ** 2,
  );
  return total > 0 ? { total, available } : null;
}

/**
 * Locks an open file with `flock` and its options, and says whether it holds
 * the lock. It lasts until this process closes the file. Rejects without the
 * `flock` command.
 */
export function lockOpenFile(
  fd: number,
  options: string[],
  signal?: AbortSignal,
): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const child = spawn("flock", [...options, "3"], {
      stdio: ["ignore", "ignore", "ignore", fd],
      signal,
    });
    child.on("error", reject);
    child.on("close", (code) => resolve(code === 0));
  });
}
