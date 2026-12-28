import { readdirSync, readFileSync } from "node:fs";
import { hostname } from "node:os";
import { setTimeout as sleep } from "node:timers/promises";

const bootId = readText("/proc/sys/kernel/random/boot_id") ?? hostname();

function readText(path: string): string | null {
  try {
    return readFileSync(path, "utf8").trim();
  } catch {
    return null;
  }
}

/** State, parent and later fields of a process that has not exited. */
function processStat(pid: number): string[] | null {
  const stat = readText(`/proc/${pid}/stat`);
  const fields = stat?.slice(stat.lastIndexOf(")") + 2).split(" ");
  return fields && fields[0] !== "Z" ? fields : null;
}

function startTime(pid: number): string | null {
  return processStat(pid)?.[19] ?? null;
}

/** Every process below this one, also those that opened their own session. */
export function descendantProcesses(root: number): string[] {
  const children = new Map<number, number[]>();
  let entries: string[];
  try {
    entries = readdirSync("/proc");
  } catch {
    // Without /proc the driver's own process group stop has to do.
    return [];
  }
  for (const pid of entries.map(Number).filter(Number.isSafeInteger)) {
    const parent = Number(processStat(pid)?.[1]);
    children.set(parent, [...(children.get(parent) ?? []), pid]);
  }
  const below = (pid: number): number[] =>
    (children.get(pid) ?? []).flatMap((child) => [child, ...below(child)]);
  return below(root).map(processIdentity);
}

function signalProcesses(
  identities: readonly string[],
  signal: NodeJS.Signals,
): void {
  for (const identity of identities.filter(isProcessLive)) {
    try {
      process.kill(Number(identity.split(":")[1]), signal);
    } catch {
      // It exited in between.
    }
  }
}

/** Returns once none of them runs any more. */
export async function endProcesses(
  identities: readonly string[],
): Promise<void> {
  signalProcesses(identities, "SIGTERM");
  for (let waited = 0; identities.some(isProcessLive); waited += 50) {
    if (waited >= 1000) {
      signalProcesses(identities, "SIGKILL");
    }
    await sleep(50);
  }
}

export function processIdentity(pid: number): string {
  return `${bootId}:${pid}:${startTime(pid) ?? "-"}`;
}

/** Neither an unrecognised identity nor a reused PID counts as live. */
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
