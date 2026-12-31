import "server-only";

import { spawn } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";

const BYTES_PER_GB = 1024 ** 3;

function readText(path: string): string | null {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return null;
  }
}

/**
 * Memory in GB that this process can use: of the machine, or of the container
 * or service around it when that has a lower limit (cgroup v2). Null where the
 * system does not tell, such as macOS and Windows.
 */
export function machineMemoryGb(
  read: (path: string) => string | null = readText,
): { total: number; available: number } | null {
  const meminfo = read("/proc/meminfo") ?? "";
  const [total = 0, free = 0] = ["MemTotal", "MemAvailable"].map(
    (field) =>
      (Number(
        new RegExp(`^${field}:\\s+(\\d+) kB$`, "mu").exec(meminfo)?.[1] ?? 0,
      ) *
        1024) /
      BYTES_PER_GB,
  );
  if (total <= 0) {
    return null;
  }
  const memory = { total, available: free };
  const own = /^0::(.*)$/mu.exec(read("/proc/self/cgroup") ?? "")?.[1] ?? "";
  const names = own.split("/").filter(Boolean);
  for (let depth = names.length; depth >= 0; depth--) {
    const group = ["/sys/fs/cgroup", ...names.slice(0, depth)].join("/");
    const limit = Number(read(`${group}/memory.max`) ?? Number.NaN);
    if (!Number.isFinite(limit)) {
      continue;
    }
    const used = Number(read(`${group}/memory.current`) ?? 0);
    // Like MemAvailable: the system gives this file cache back when needed.
    const cache = Number(
      /^inactive_file (\d+)$/mu.exec(read(`${group}/memory.stat`) ?? "")?.[1] ??
        0,
    );
    memory.total = Math.min(memory.total, limit / BYTES_PER_GB);
    memory.available = Math.min(
      memory.available,
      Math.max(0, limit - used + cache) / BYTES_PER_GB,
    );
  }
  return memory;
}

/** Memory in GB that the processes started by this one hold now (Linux). */
export function childrenMemoryGb(pid: number): number {
  let held = 0;
  for (const thread of readFolder(`/proc/${pid}/task`)) {
    const children = readText(`/proc/${pid}/task/${thread}/children`) ?? "";
    for (const child of children.split(" ").filter(Boolean).map(Number)) {
      const status = readText(`/proc/${child}/status`) ?? "";
      const kilobytes = /^VmRSS:\s+(\d+) kB$/mu.exec(status)?.[1] ?? 0;
      held +=
        (Number(kilobytes) * 1024) / BYTES_PER_GB + childrenMemoryGb(child);
    }
  }
  return held;
}

function readFolder(path: string): string[] {
  try {
    return readdirSync(path);
  } catch {
    return [];
  }
}

/**
 * Locks an open file with `flock` and its options, and says whether it holds
 * the lock. It lasts until this process closes the file. Rejects without the
 * `flock` command.
 */
export function lockOpenFile(fd: number, options: string[]): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const child = spawn("flock", [...options, "3"], {
      stdio: ["ignore", "ignore", "ignore", fd],
    });
    child.on("error", reject);
    child.on("close", (code) => resolve(code === 0));
  });
}
