import type { ChildProcess } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { Duplex } from "node:stream";
import { setTimeout as sleep } from "node:timers/promises";

import { expect } from "bun:test";

import { NativeRunJournal } from "../supervision/journal";
import { isProcessLive } from "../supervision/process-identity";
import {
  NATIVE_TEST_LIFETIME_FD,
  registerNativeTestLifetime,
} from "../supervision/test-lifetime";

const SHUTDOWN_GRACE_MS = 3_000;
const FORCED_EXIT_GRACE_MS = 1_000;

/** Close the parent pipe even when a test skips its normal stream cancellation. */
export function trackNativeTestWorkers(root: string): () => Promise<void> {
  const alive = new Set<ChildProcess>();
  const track = (child: ChildProcess): void => {
    alive.add(child);
    child.stdin?.on("error", () => undefined);
    child.once("close", () => alive.delete(child));
  };
  registerNativeTestLifetime(root, { stdin: "pipe", track });
  return async () => {
    const deadline = Date.now() + SHUTDOWN_GRACE_MS;
    while (alive.size && Date.now() < deadline) {
      for (const child of alive) {
        if (child.stdin && !child.stdin.writableEnded) {
          child.stdin.end();
        }
      }
      await sleep(20);
    }
    const survivors = [...alive];
    for (const child of survivors) {
      if (child.exitCode === null && child.signalCode === null) {
        child.kill("SIGKILL");
      }
    }
    if (survivors.length) {
      await waitForExit(() => alive.size > 0, FORCED_EXIT_GRACE_MS);
    }
    expect(survivors.map(({ pid }) => pid)).toEqual([]);
  };
}

async function waitForExit(
  stillRunning: () => boolean,
  graceMs: number,
): Promise<void> {
  const deadline = Date.now() + graceMs;
  while (stillRunning() && Date.now() < deadline) {
    await sleep(20);
  }
}

/** Pass a lifetime pipe through a launcher that the test intentionally kills. */
export function holdNativeTestLifetime(child: ChildProcess): () => void {
  const pipe = child.stdio[NATIVE_TEST_LIFETIME_FD];
  if (!(pipe instanceof Duplex)) {
    expect(pipe).toBeInstanceOf(Duplex);
    return () => undefined;
  }
  pipe.on("error", () => undefined);
  return () => {
    pipe.end();
  };
}

/** Reap and report escapees using only journals under this test's private root. */
export async function assertNativeTestWorkersExited(
  root: string,
): Promise<void> {
  const supervision = join(root, "supervision");
  if (!existsSync(supervision)) {
    return;
  }
  const runningWorkers = (): Array<{ pid: number; identity: string }> =>
    readdirSync(supervision, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .flatMap(({ name }) => {
        const dir = join(supervision, name);
        const journal = NativeRunJournal.open({
          dir,
          database: join(dir, "run.sqlite"),
          launch: join(dir, "launch.json"),
          log: join(dir, "worker.log"),
          socket: "",
        });
        const identity = journal?.workerProcess();
        const pid = journal?.workerPid();
        journal?.close();
        return pid && identity && isProcessLive(identity)
          ? [{ pid, identity }]
          : [];
      });
  await waitForExit(() => runningWorkers().length > 0, SHUTDOWN_GRACE_MS);
  const survivors = runningWorkers();
  for (const { pid, identity } of survivors) {
    if (isProcessLive(identity)) {
      try {
        process.kill(pid, "SIGKILL");
      } catch {
        // The worker can exit between the identity probe and the signal.
      }
    }
  }
  if (survivors.length) {
    await waitForExit(() => runningWorkers().length > 0, FORCED_EXIT_GRACE_MS);
  }
  expect(survivors.map(({ pid }) => pid)).toEqual([]);
}
