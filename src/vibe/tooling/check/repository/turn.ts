import "server-only";

import {
  closeSync,
  mkdirSync,
  openSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

import { lockOpenFile, machineMemoryGb } from "../../../core/utils/machine";

/** One check of a large project takes about 4 GB. */
const MEMORY_PER_CHECK_GB = 24;
const FREE_SHARE = 0.1;
/** A machine that is always this full must still get its result. */
const MEMORY_WAIT_MS = 600_000;

const PAUSE_FILE = "check-pause";

/** Lets new checks of the whole project wait. Returns how to end that. */
export function pauseChecks(root: string): () => void {
  const folder = join(root, ".tmp");
  const path = join(folder, PAUSE_FILE);
  mkdirSync(folder, { recursive: true });
  writeFileSync(path, String(process.pid));
  return () => rmSync(path, { force: true });
}

/** A pause ends with the process that asked for it. */
function checksPaused(folder: string): boolean {
  try {
    process.kill(Number(readFileSync(join(folder, PAUSE_FILE), "utf8")), 0);
    return true;
  } catch {
    return false;
  }
}

export interface TurnDeps {
  memory: () => { total: number; available: number } | null;
  pollMs: number;
  memoryWaitMs: number;
}

/**
 * Waits until this machine has room for one more check of the project: first
 * come, first served. A check of the whole project never runs beside a release
 * check or an image build. A check of named files has one place beside them,
 * two when the memory for both is free. Returns how to give the place back.
 */
export async function takeCheckTurn(
  root: string,
  wholeProject: boolean,
  signal: AbortSignal,
  onWait: (reason: string) => void,
  {
    memory = machineMemoryGb,
    pollMs = 2000,
    memoryWaitMs = MEMORY_WAIT_MS,
  }: Partial<TurnDeps> = {},
): Promise<() => void> {
  const folder = join(root, ".tmp");
  mkdirSync(folder, { recursive: true });
  const places = Math.max(
    1,
    Math.floor((memory()?.total ?? 0) / MEMORY_PER_CHECK_GB),
  );
  let told = "";
  const wait = async (reason: string): Promise<void> => {
    if (reason !== told) {
      onWait(reason);
      told = reason;
    }
    await delay(pollMs, undefined, { signal });
  };
  const started = Date.now();
  let queue: number | undefined;
  try {
    for (;;) {
      const paused = checksPaused(folder);
      if (paused && wholeProject) {
        // Outside the queue, so that checks of named files pass it.
        if (queue !== undefined) {
          closeSync(queue);
          queue = undefined;
        }
        await wait("a release check or image build is running");
        continue;
      }
      if (queue === undefined) {
        queue = openSync(join(folder, "check-queue.lock"), "a");
        if (!(await lockOpenFile(queue, ["-n"], signal))) {
          onWait("other checks are ahead");
          await lockOpenFile(queue, [], signal);
          continue;
        }
      }
      const free = memory();
      if (
        free &&
        free.available < free.total * FREE_SHARE &&
        Date.now() - started < memoryWaitMs
      ) {
        await wait(`only ${Math.floor(free.available)} GB of memory are free`);
        continue;
      }
      const beside = (free?.available ?? 0) >= MEMORY_PER_CHECK_GB ? 2 : 1;
      const open = paused ? Math.min(places, beside) : places;
      for (let place = 1; place <= open; place++) {
        const fd = openSync(join(folder, `check-place-${place}.lock`), "a");
        if (await lockOpenFile(fd, ["-n"], signal)) {
          return () => closeSync(fd);
        }
        closeSync(fd);
      }
      await wait(
        open === 1
          ? "another check is running"
          : `${open} other checks are running`,
      );
    }
  } catch (error) {
    // Without the flock command nobody can take turns. An aborted check ends itself.
    if (
      signal.aborted ||
      (error instanceof Error && "code" in error && error.code === "ENOENT")
    ) {
      return () => undefined;
    }
    return Promise.reject(error);
  } finally {
    if (queue !== undefined) {
      closeSync(queue);
    }
  }
}
