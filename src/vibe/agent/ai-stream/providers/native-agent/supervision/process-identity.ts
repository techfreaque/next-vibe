import { readFileSync } from "node:fs";
import { hostname } from "node:os";

const bootId = readText("/proc/sys/kernel/random/boot_id") ?? hostname();

function readText(path: string): string | null {
  try {
    return readFileSync(path, "utf8").trim();
  } catch {
    return null;
  }
}

function startTime(pid: number): string | null {
  const stat = readText(`/proc/${pid}/stat`);
  if (!stat) {
    return null;
  }
  const fields = stat.slice(stat.lastIndexOf(")") + 2).split(" ");
  return fields[0] === "Z" ? null : (fields[19] ?? null);
}

export function processIdentity(pid: number): string {
  return `${bootId}:${pid}:${startTime(pid) ?? "-"}`;
}

/** Probe only. Neither an unrecognised identity nor a reused PID is signalled. */
export function isProcessLive(identity: string): boolean {
  const [boot, rawPid, started] = identity.split(":");
  const pid = Number(rawPid);
  if (boot !== bootId || !Number.isSafeInteger(pid) || pid <= 0) {
    return false;
  }
  if (started !== "-") {
    return !!started && startTime(pid) === started;
  }
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error instanceof Error && "code" in error && error.code === "EPERM";
  }
}
