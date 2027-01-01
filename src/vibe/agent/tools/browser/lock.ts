/**
 * One process at a time works on the shared browser's start or its windows.
 *
 * No "server-only" and no app env here: the native agent worker imports this.
 */

import {
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

import {
  isProcessLive,
  processIdentity,
} from "../../ai-stream/providers/native-agent/supervision/process-identity";

const MAX_WAIT_MS = 30_000;

/** Null: another process held the lock all the time. */
export async function whileLocked<T>(
  lock: string,
  work: () => Promise<T>,
): Promise<T | null> {
  mkdirSync(dirname(lock), { recursive: true });
  const giveUpAt = Date.now() + MAX_WAIT_MS;
  while (Date.now() < giveUpAt) {
    try {
      writeFileSync(lock, processIdentity(process.pid), { flag: "wx" });
    } catch {
      if (!removeIfAbandoned(lock)) {
        await sleep(100);
      }
      continue;
    }
    try {
      return await work();
    } finally {
      rmSync(lock, { force: true });
    }
  }
  return null;
}

function removeIfAbandoned(lock: string): boolean {
  const taken = `${lock}.${process.pid}`;
  try {
    const holder = readFileSync(lock, "utf8");
    // Empty for a moment: its owner is about to write its name.
    const isHeld = holder
      ? isProcessLive(holder)
      : Date.now() - statSync(lock).mtimeMs < 5000;
    if (isHeld) {
      return false;
    }
    // Taken away before it is read again: another process may have removed the
    // abandoned lock in between and hold a new one under the same name.
    renameSync(lock, taken);
    const removed = readFileSync(taken, "utf8");
    if (removed === holder) {
      rmSync(taken, { force: true });
      return true;
    }
    renameSync(taken, lock);
  } catch {
    // Released in between.
  }
  return false;
}
