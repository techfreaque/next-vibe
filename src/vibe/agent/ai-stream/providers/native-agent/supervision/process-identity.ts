import { readdirSync, readFileSync } from "node:fs";
import { hostname } from "node:os";
import { setTimeout as sleep } from "node:timers/promises";

const kernelBootId = readText("/proc/sys/kernel/random/boot_id");
const bootId = kernelBootId ?? hostname();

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

interface ProcessTable {
  children: Map<number, number[]>;
  sessions: Map<number, number>;
}

/** Empty without /proc: the driver's own process group stop has to do there. */
function processTable(): ProcessTable {
  const children = new Map<number, number[]>();
  const sessions = new Map<number, number>();
  let entries: string[];
  try {
    entries = readdirSync("/proc");
  } catch {
    return { children, sessions };
  }
  for (const pid of entries.map(Number).filter(Number.isSafeInteger)) {
    const stat = processStat(pid);
    if (stat) {
      const parent = Number(stat[1]);
      children.set(parent, [...(children.get(parent) ?? []), pid]);
      sessions.set(pid, Number(stat[3]));
    }
  }
  return { children, sessions };
}

function below({ children }: ProcessTable, root: number): number[] {
  const found: number[] = [];
  const open = [root];
  for (let pid = open.pop(); pid !== undefined; pid = open.pop()) {
    const own = children.get(pid) ?? [];
    found.push(...own);
    open.push(...own);
  }
  return found;
}

/** Every process below this one, also those that opened their own session. */
export function descendantProcesses(root: number): string[] {
  return below(processTable(), root).map(processIdentity);
}

/**
 * Like `descendantProcesses` for a process that leads its own session, with
 * those whose parent has already exited: they keep the session they began in.
 */
export function sessionProcesses(leader: number): string[] {
  const table = processTable();
  const members = new Set(below(table, leader));
  const own = new Set([leader]);
  for (const pid of members) {
    own.add(table.sessions.get(pid) ?? leader);
  }
  for (const [pid, session] of table.sessions) {
    if (own.has(session) && pid !== leader) {
      members.add(pid);
    }
  }
  return [...members].map(processIdentity);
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

/**
 * Neither an unrecognised identity nor a reused PID counts as live. Where the
 * kernel tells start times, one without had exited before it was read. Only
 * elsewhere the PID has to do.
 */
export function isProcessLive(identity: string): boolean {
  const [boot, rawPid, started] = identity.split(":");
  const pid = Number(rawPid);
  if (boot !== bootId || !Number.isSafeInteger(pid) || pid <= 0) {
    return false;
  }
  if (started !== "-" || kernelBootId) {
    return !!started && startTime(pid) === started;
  }
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error instanceof Error && "code" in error && error.code === "EPERM";
  }
}
