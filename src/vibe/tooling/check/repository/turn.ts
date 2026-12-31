import "server-only";

import {
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

import { z } from "zod";

import { childrenMemoryGb, machineMemoryGb } from "../../../core/utils/machine";

/**
 * Peak of one check of this repository, measured 2026-12-31: 6.5 GB for a few
 * files and 7.9 GB for all. The type check reads the project either way and
 * reaches its peak only at the end.
 */
const NEED_GB = { files: 7, project: 8 };
/** Stays free for everything else on the machine. */
const RESERVE_SHARE = 0.1;
/** A check that is dead or hangs stops counting after this time. */
const SILENT_MS = 15_000;

const entrySchema = z.object({
  pid: z.number(),
  asked: z.number(),
  running: z.boolean(),
  needGb: z.number(),
});
type Entry = z.infer<typeof entrySchema> & { id: string };

export interface TurnDeps {
  memory: () => { total: number; available: number } | null;
  /** What a running check has taken of its need. */
  heldGb: (pid: number) => number;
  pollMs: number;
  silentMs: number;
}

let started = 0;

/** The checks that gave a sign of life lately. Clears away the others. */
function readEntries(folder: string, silentMs: number): Entry[] {
  return readdirSync(folder)
    .filter((name) => name.endsWith(".json"))
    .flatMap((name) => {
      const path = join(folder, name);
      try {
        if (Date.now() - statSync(path).mtimeMs > silentMs) {
          rmSync(path, { force: true });
          return [];
        }
        const entry = entrySchema.parse(JSON.parse(readFileSync(path, "utf8")));
        return [{ ...entry, id: name }];
      } catch {
        // It ended between the two reads.
        return [];
      }
    });
}

/**
 * Starts a check at once, unless another one runs and the free memory is too
 * small for one more. Then it looks again every second, and whoever asked first
 * goes first. Where the system does not tell its memory, no check waits.
 * Returns how to end the turn.
 */
export async function takeCheckTurn(
  root: string,
  wholeProject: boolean,
  signal: AbortSignal,
  onWait: (reason: string) => void,
  {
    memory = machineMemoryGb,
    heldGb = childrenMemoryGb,
    pollMs = 1000,
    silentMs = SILENT_MS,
  }: Partial<TurnDeps> = {},
): Promise<() => void> {
  const folder = join(root, ".tmp", "checks");
  const entry: Entry = {
    id: `${process.pid}-${++started}.json`,
    pid: process.pid,
    asked: Date.now(),
    running: false,
    needGb: wholeProject ? NEED_GB.project : NEED_GB.files,
  };
  const path = join(folder, entry.id);
  // Renamed into place, so that nobody reads half an entry.
  const sayAlive = (): void => {
    try {
      writeFileSync(`${path}.new`, JSON.stringify(entry));
      renameSync(`${path}.new`, path);
    } catch {
      // Without a place to write, the check runs and the others cannot see it.
    }
  };
  let heartbeat: ReturnType<typeof setInterval> | undefined;
  const end = (): void => {
    clearInterval(heartbeat);
    rmSync(path, { force: true });
  };
  try {
    mkdirSync(folder, { recursive: true });
    sayAlive();
    heartbeat = setInterval(sayAlive, Math.min(1000, silentMs / 3));
    for (let told = ""; ;) {
      const now = memory();
      const others = readEntries(folder, silentMs).filter(
        ({ id }) => id !== entry.id,
      );
      const running = others.filter((other) => other.running);
      const ahead = others.filter(
        (other) =>
          !other.running &&
          (other.asked - entry.asked || other.id.localeCompare(entry.id)) < 0,
      );
      if (!now || running.length + ahead.length === 0) {
        break;
      }
      // What the checks before this one will still take is not free.
      const promised = [
        ...running.map(({ pid, needGb }) => Math.max(0, needGb - heldGb(pid))),
        ...ahead.map(({ needGb }) => needGb),
      ].reduce((sum, gb) => sum + gb, 0);
      const free = Math.max(0, now.available - promised);
      const needed = entry.needGb + now.total * RESERVE_SHARE;
      if (free >= needed) {
        break;
      }
      const checks = [
        `${running.length} ${running.length === 1 ? "check" : "checks"} running`,
        ...(ahead.length > 0 ? [`${ahead.length} waiting before it`] : []),
      ].join(", ");
      if (checks !== told) {
        onWait(
          `${Math.floor(free)} GB free, about ${Math.ceil(needed)} needed, ${checks}`,
        );
        told = checks;
      }
      await delay(pollMs, undefined, { signal });
    }
    entry.running = true;
    sayAlive();
    return end;
  } catch {
    // Cancelled, or no folder to write to: there is nothing to wait for.
    end();
    return () => undefined;
  }
}
