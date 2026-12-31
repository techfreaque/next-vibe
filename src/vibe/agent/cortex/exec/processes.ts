/**
 * The processes of a local terminal, so that a stopped command takes its
 * children along: a pseudo terminal only passes Ctrl+C on, and a child may
 * ignore it. Linux only: elsewhere the interrupt and the closed terminal have
 * to do.
 */

import "server-only";

import { readFileSync } from "node:fs";

import {
  endProcesses,
  processIdentity,
  sessionProcesses,
} from "../../ai-stream/providers/native-agent/supervision/process-identity";
import type { SessionEntry } from "./pool";

/** Linux counts the start of a process in hundredths of a second. */
const TICKS_PER_SECOND = 100;

/** The moment in the clock that process start times use. */
export function processClock(): number {
  try {
    const [uptime] = readFileSync("/proc/uptime", "utf8").split(" ");
    return Math.floor(Number(uptime) * TICKS_PER_SECOND);
  } catch {
    return Number.POSITIVE_INFINITY;
  }
}

/** What runs in this terminal and began at `since` or later. */
export function processesSince(session: SessionEntry, since: number): string[] {
  const pid = session.kind === "local" ? session.proc.pid : undefined;
  return pid === undefined
    ? []
    : sessionProcesses(pid).filter(
        (identity) => Number(identity.split(":")[2]) >= since,
      );
}

/** Ends them for good, and the terminal itself when `session` is given. */
export function killProcesses(
  identities: readonly string[],
  session?: SessionEntry,
): void {
  const pid = session?.kind === "local" ? session.proc.pid : undefined;
  void endProcesses([
    ...identities,
    ...(pid === undefined ? [] : [processIdentity(pid)]),
  ]);
}
