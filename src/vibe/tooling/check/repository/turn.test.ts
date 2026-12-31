import {
  mkdtempSync,
  readdirSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "bun:test";

import { machineMemoryGb } from "../../../core/utils/machine";
import { takeCheckTurn, type TurnDeps } from "./turn";

describe("the turn of a check", () => {
  let root = "";
  let waits: string[] = [];
  let ends: (() => void)[] = [];

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "vibe-turn-"));
    waits = [];
    ends = [];
  });
  afterEach(() => {
    for (const end of ends) {
      end();
    }
    rmSync(root, { recursive: true, force: true });
  });

  /** A machine whose running checks have not taken any memory yet. */
  const machine = (
    total: number,
    available: number,
    deps: Partial<TurnDeps> = {},
  ): ((wholeProject?: boolean, signal?: AbortSignal) => Promise<() => void>) => {
    return async (wholeProject = false, signal = new AbortController().signal) => {
      const end = await takeCheckTurn(
        root,
        wholeProject,
        signal,
        (reason) => waits.push(reason),
        {
          memory: () => ({ total, available }),
          heldGb: () => 0,
          pollMs: 5,
          ...deps,
        },
      );
      ends.push(end);
      return end;
    };
  };
  const waited = async (count: number): Promise<void> => {
    while (waits.length < count) {
      await Bun.sleep(2);
    }
  };

  it("starts the only check on 8 GB, however little is free", async () => {
    const take = machine(8, 1);
    const first = await take(true);
    expect(waits).toEqual([]);
    const second = take();
    await waited(1);
    expect(waits).toEqual(["0 GB free, about 8 needed, 1 check running"]);
    first();
    await second;
  });

  it("starts a second check on 16 GB only once there is room", async () => {
    let available = 13;
    const take = machine(16, 13, {
      memory: () => ({ total: 16, available }),
    });
    await take();
    const second = take();
    await waited(1);
    expect(waits).toEqual(["6 GB free, about 9 needed, 1 check running"]);
    available = 16;
    await second;
  });

  it("starts checks on 96 GB until their needs fill it", async () => {
    const take = machine(96, 38);
    await take();
    await take(true);
    await take();
    expect(waits).toEqual([]);
    const fourth = take();
    await waited(1);
    expect(waits[0]).toBe("16 GB free, about 17 needed, 3 checks running");
    ends[0]?.();
    await fourth;
  });

  it("does not count memory twice that a running check has taken", async () => {
    const take = machine(96, 20, { heldGb: () => 6.5 });
    await take();
    await take();
    expect(waits).toEqual([]);
  });

  it("goes by the limit of a container", async () => {
    const files: Record<string, string> = {
      "/proc/meminfo": "MemTotal: 100663296 kB\nMemAvailable: 83886080 kB\n",
      "/proc/self/cgroup": "0::/\n",
      "/sys/fs/cgroup/memory.max": String(4 * 1024 ** 3),
      "/sys/fs/cgroup/memory.current": String(3 * 1024 ** 3),
      "/sys/fs/cgroup/memory.stat": `anon 1\ninactive_file ${1024 ** 3}\n`,
    };
    const memory = machineMemoryGb((path) => files[path] ?? null);
    expect(memory).toEqual({ total: 4, available: 2 });
    const take = machine(0, 0, { memory: () => memory });
    const first = await take();
    const second = take();
    await waited(1);
    first();
    await second;
    files["/sys/fs/cgroup/memory.max"] = "max\n";
    expect(machineMemoryGb((path) => files[path] ?? null)).toEqual({
      total: 96,
      available: 80,
    });
  });

  it("never waits where the memory is unknown", async () => {
    expect(machineMemoryGb(() => null)).toBeNull();
    const take = machine(0, 0, { memory: () => null });
    await take();
    await take(true);
    await take();
    expect(waits).toEqual([]);
  });

  it("lets those who wait go in the order they asked", async () => {
    const take = machine(8, 6);
    const order: number[] = [];
    const first = await take();
    const second = take().then((end) => {
      order.push(2);
      return end;
    });
    await waited(1);
    const third = take().then((end) => {
      order.push(3);
      return end;
    });
    await waited(2);
    expect(waits[1]).toContain("1 check running, 1 waiting before it");
    first();
    (await second)();
    await third;
    expect(order).toEqual([2, 3]);
  });

  it("forgets a check that died or hangs, running or waiting", async () => {
    const take = machine(8, 1, { silentMs: 500 });
    await take();
    const folder = join(root, ".tmp", "checks");
    // Both fall silent at the same moment, however long the writing took.
    const lastSign = new Date();
    for (const running of [true, false]) {
      const file = join(folder, `dead-${running}.json`);
      writeFileSync(
        file,
        JSON.stringify({ pid: 1, asked: 1, running, needGb: 7 }),
      );
      utimesSync(file, lastSign, lastSign);
    }
    ends[0]?.();
    await take();
    expect(waits).toHaveLength(1);
    expect(readdirSync(folder)).toHaveLength(1);
  });

  it("stops to wait when the check is cancelled", async () => {
    const take = machine(8, 1);
    await take();
    const cancel = new AbortController();
    const second = take(false, cancel.signal);
    await waited(1);
    cancel.abort();
    await second;
    expect(readdirSync(join(root, ".tmp", "checks"))).toHaveLength(1);
  });
});
