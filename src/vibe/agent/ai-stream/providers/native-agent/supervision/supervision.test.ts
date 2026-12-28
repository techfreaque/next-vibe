import { afterAll, afterEach, beforeAll, describe, expect, it } from "bun:test";
import { spawn, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";

import {
  controlNativeWorker,
  followNativeWorker,
  type NativeWorkerTarget,
  startNativeWorker,
} from "./client";
import { NativeRunJournal } from "./journal";
import { nativeSupervisionPaths } from "./paths";
import { isProcessLive, processIdentity } from "./process-identity";
import type { NativeControl, NativeLaunch, NativeRunRecord } from "./protocol";
import {
  assertNativeTestWorkersExited,
  holdNativeTestLifetime,
} from "../tests/worker-lifetime.fixture";

const root = mkdtempSync(join(tmpdir(), "vibe-native-supervision-test-"));
const bin = join(root, "bin");
const originalPath = process.env.PATH;
const testPaths: string[] = [];
const launchers = new Set<() => Promise<void>>();
const launcherFile = join(import.meta.dirname, "launcher.fixture.ts");

beforeAll(() => {
  mkdirSync(bin);
  symlinkSync(
    join(import.meta.dirname, "claude-stdio.fixture.ts"),
    join(bin, "worker.ts"),
  );
  const worker = join(bin, "worker.ts");
  writeFileSync(
    join(bin, "claude"),
    `#!/bin/sh\nexec "${process.execPath}" --no-env-file "${worker}" "$@"\n`,
    { mode: 0o700 },
  );
  process.env.PATH = `${bin}:${originalPath ?? ""}`;
});

afterEach(async () => {
  const owned = [...launchers];
  launchers.clear();
  await Promise.all(owned.map((close) => close()));
  await assertNativeTestWorkersExited(root);
});

afterAll(() => {
  process.env.PATH = originalPath;
  for (const socket of testPaths) {
    if (existsSync(socket)) {
      unlinkSync(socket);
    }
  }
  spawnSync("find", [root, "-depth", "-delete"]);
});

function setup(): { target: NativeWorkerTarget; launch: NativeLaunch } {
  const threadId = crypto.randomUUID();
  const work = join(root, threadId);
  mkdirSync(work);
  writeFileSync(join(work, "system.md"), "Synthetic local test.", {
    mode: 0o600,
  });
  const target: NativeWorkerTarget = {
    workspaceRoot: root,
    key: {
      ownerKey: crypto.randomUUID(),
      threadId,
      runId: crypto.randomUUID(),
      attempt: 0,
    },
  };
  const path = nativeSupervisionPaths(root, target.key);
  if (path) {
    testPaths.push(path.socket);
  }
  return {
    target,
    launch: {
      cli: "claude",
      model: "synthetic",
      prompt: "Hold for a benign message.",
      workspace: work,
      runDir: work,
      gateway: false,
      sessionId: crypto.randomUUID(),
      resume: false,
      budgetUsd: null,
      scratch: true,
    },
  };
}

async function startDetachedLauncher(
  target: NativeWorkerTarget,
  launch: NativeLaunch,
): Promise<{ cursor: number; stop: () => Promise<void> }> {
  const launchProcess = spawn(
    process.execPath,
    [
      "--no-env-file",
      launcherFile,
      target.workspaceRoot,
      JSON.stringify(target.key),
      JSON.stringify(launch),
    ],
    { stdio: ["ignore", "pipe", "inherit", "pipe"] },
  );
  const first = Promise.withResolvers<number>();
  const closed = Promise.withResolvers<void>();
  launchProcess.once("exit", () => {
    first.resolve(0);
    closed.resolve();
  });
  launchProcess.once("error", () => {
    first.resolve(0);
    closed.resolve();
  });
  const closeLifetime = holdNativeTestLifetime(launchProcess);
  const stop = async (): Promise<void> => {
    if (launchProcess.exitCode === null && launchProcess.signalCode === null) {
      launchProcess.kill("SIGKILL");
    }
    await closed.promise;
  };
  launchers.add(async () => {
    closeLifetime();
    await stop();
  });
  if (launchProcess.stdout) {
    const stdout = createInterface({ input: launchProcess.stdout });
    stdout.once("line", (line) => first.resolve(Number(line)));
  } else {
    first.resolve(0);
  }
  return {
    cursor: await first.promise,
    stop,
  };
}

function collect(
  target: NativeWorkerTarget,
  after = 0,
): Promise<NativeRunRecord[]> {
  const records: NativeRunRecord[] = [];
  return followNativeWorker(target, {
    after,
    onRecord: (record) => {
      records.push(record);
    },
  }).then((status) => {
    expect(status).toBe("settled");
    return records;
  });
}

describe("detached native supervisor", () => {
  it("stops a holding worker that the test leaves behind after launcher exit", async () => {
    const { target, launch } = setup();
    const owner = await startDetachedLauncher(target, launch);
    await owner.stop();
    expect(owner.cursor).toBeGreaterThan(0);
    const paths = nativeSupervisionPaths(root, target.key);
    const journal = paths && NativeRunJournal.open(paths);
    const identity = journal?.workerProcess();
    journal?.close();
    expect(identity && isProcessLive(identity)).toBe(true);
    // The test teardown closes the only remaining lifetime handle.
  });

  it("reattaches after owner process SIGKILL, deduplicates steer and replays after finalization", async () => {
    const { target, launch } = setup();
    const owner = await startDetachedLauncher(target, launch);
    await owner.stop();
    expect(owner.cursor).toBeGreaterThan(0);

    const otherOwner = {
      ...target,
      key: { ...target.key, ownerKey: crypto.randomUUID() },
    };
    const otherRun = {
      ...target,
      key: { ...target.key, runId: crypto.randomUUID() },
    };
    const command: NativeControl = {
      type: "steer",
      requestId: crypto.randomUUID(),
      text: "STEER_OK",
    };
    expect(await controlNativeWorker(otherOwner, command)).toBe("unavailable");
    expect(await controlNativeWorker(otherRun, command)).toBe("unavailable");
    expect(await startNativeWorker(target, launch)).toBe("existing");

    const online = collect(target, owner.cursor);
    expect(
      await Promise.all([
        controlNativeWorker(target, command),
        controlNativeWorker(target, command),
      ]),
    ).toEqual(["accepted", "accepted"]);
    const tail = await online;
    expect(tail.at(-1)?.entry).toMatchObject({
      type: "settled",
      status: "completed",
    });
    expect(tail.filter(({ entry }) => entry.type === "steered")).toHaveLength(
      1,
    );
    expect(readFileSync(join(launch.workspace, "controls.log"), "utf8")).toBe(
      "STEER_OK\n",
    );
    expect(await collect(target, owner.cursor)).toEqual(tail);
    const replay = await collect(target);
    expect(replay.map(({ sequence }) => sequence)).toEqual(
      [...replay.keys()].map((index) => index + 1),
    );
    expect(
      replay.filter(({ entry }) => entry.type === "turn-end"),
    ).toHaveLength(1);
    expect(replay.filter(({ entry }) => entry.type === "settled")).toHaveLength(
      1,
    );
    expect(await controlNativeWorker(target, command)).toBe("accepted");
    expect(
      await controlNativeWorker(target, { ...command, text: "DIFFERENT" }),
    ).toBe("conflict");
    expect(
      await controlNativeWorker(target, {
        ...command,
        requestId: crypto.randomUUID(),
      }),
    ).toBe("not-running");
  });

  it("drains final usage after local interrupt when the owner exited", async () => {
    const { target, launch } = setup();
    const owner = await startDetachedLauncher(target, launch);
    await owner.stop();
    expect(owner.cursor).toBeGreaterThan(0);
    const interrupt: NativeControl = {
      type: "interrupt",
      requestId: crypto.randomUUID(),
    };
    const settled = collect(target, owner.cursor);

    expect(await controlNativeWorker(target, interrupt)).toBe("accepted");
    const tail = await settled;
    expect(tail.map(({ entry }) => entry)).toContainEqual({
      type: "usage",
      scope: "turn",
      usage: {
        inputTokens: 17,
        outputTokens: 3,
        cacheReadTokens: 0,
        cacheWriteTokens: 0,
      },
    });
    expect(tail.at(-1)?.entry).toMatchObject({
      type: "settled",
      status: "interrupted",
    });
    expect(await controlNativeWorker(target, interrupt)).toBe("accepted");
    expect(readFileSync(join(launch.workspace, "controls.log"), "utf8")).toBe(
      "interrupt\n",
    );
  });

  it("answers a message that arrives as the turn ends in the same run", async () => {
    const { target, launch } = setup();
    expect(await startNativeWorker(target, launch)).toBe("ready");
    const online = collect(target);
    expect(
      await controlNativeWorker(target, {
        type: "steer",
        requestId: crypto.randomUUID(),
        text: "TOO_LATE",
      }),
    ).toBe("accepted");
    const entries = (await online).map(({ entry }) => entry);
    expect(entries.filter(({ type }) => type === "turn-end")).toEqual([
      expect.objectContaining({
        status: "completed",
        finalText: "SECOND_ANSWER",
      }),
    ]);
    // Both answers are paid for.
    expect(entries.findLast(({ type }) => type === "usage")).toMatchObject({
      scope: "turn",
      usage: { inputTokens: 34, outputTokens: 6 },
    });
  });

  it("follows the turn that a finished background command starts", async () => {
    const { target, launch } = setup();
    const prompt = "Work in the background. Finish it.";
    expect(await startNativeWorker(target, { ...launch, prompt })).toBe(
      "ready",
    );
    const entries = (await collect(target)).map(({ entry }) => entry);
    expect(entries.filter(({ type }) => type === "turn-end")).toEqual([
      expect.objectContaining({ status: "completed", finalText: "ALL_DONE" }),
    ]);
  });

  it("interrupts an agent that waits for its background command", async () => {
    const { target, launch } = setup();
    const prompt = "Work in the background.";
    expect(await startNativeWorker(target, { ...launch, prompt })).toBe(
      "ready",
    );
    const waiting = Promise.withResolvers<void>();
    const online = followNativeWorker(target, {
      after: 0,
      onRecord: ({ entry }) => {
        if (entry.type === "usage") {
          waiting.resolve();
        }
      },
    });
    await waiting.promise;
    expect(
      await controlNativeWorker(target, {
        type: "interrupt",
        requestId: crypto.randomUUID(),
      }),
    ).toBe("accepted");
    expect(await online).toBe("settled");
    expect((await collect(target)).at(-1)?.entry).toMatchObject({
      type: "settled",
      status: "interrupted",
    });
  });

  for (const [cli, prompt] of [
    ["a CLI", "Leave a detached command."],
    ["a CLI that ignores it", "Leave a detached command. Ignore every stop."],
  ] as const) {
    it(`confirms an interrupt of ${cli} only when nothing of the turn runs`, async () => {
      const { target, launch } = setup();
      expect(await startNativeWorker(target, { ...launch, prompt })).toBe(
        "ready",
      );
      const online = collect(target);
      const pidFile = join(launch.workspace, "command-pid");
      while (!existsSync(pidFile) || !readFileSync(pidFile, "utf8")) {
        await Bun.sleep(25);
      }
      const command = processIdentity(Number(readFileSync(pidFile, "utf8")));
      expect(isProcessLive(command)).toBe(true);
      expect(
        await controlNativeWorker(target, {
          type: "interrupt",
          requestId: crypto.randomUUID(),
        }),
      ).toBe("accepted");
      expect(isProcessLive(command)).toBe(false);
      expect((await online).at(-1)?.entry).toMatchObject({
        type: "settled",
        status: "interrupted",
      });
    }, 30_000);
  }

  it("repairs a dead worker's EOF exactly once across competing followers", async () => {
    const { target, launch } = setup();
    const owner = await startDetachedLauncher(target, launch);
    await owner.stop();
    expect(owner.cursor).toBeGreaterThan(0);
    const paths = nativeSupervisionPaths(root, target.key);
    const journal = paths && NativeRunJournal.open(paths);
    const pid = journal?.workerPid();
    journal?.close();
    expect(pid).toBeGreaterThan(0);
    if (!pid) {
      return;
    }
    const first = collect(target, owner.cursor);
    const second = collect(target, owner.cursor);
    process.kill(pid, "SIGKILL");
    const [a, b] = await Promise.all([first, second]);
    expect(a).toEqual(b);
    expect(a.filter(({ entry }) => entry.type === "turn-end")).toHaveLength(1);
    expect(a.filter(({ entry }) => entry.type === "settled")).toHaveLength(1);
    expect(a.at(-1)?.entry).toMatchObject({ type: "settled", status: "lost" });
  });
});
