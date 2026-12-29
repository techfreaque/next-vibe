/** The node lock against real flocks in a fixture directory, no SSH. */

import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  statSync,
  utimesSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "bun:test";

import { RolloutLock } from "./rollout-lock";

const script = readFileSync(
  resolve(import.meta.dir, "../../../../scripts/ha-rollout-lock.sh"),
  "utf8",
);
let dir: string;
let sessions: ChildProcess[];

const env = (): NodeJS.ProcessEnv => ({
  ...process.env,
  HA_ROLLOUT_LOCK_DIR: dir,
  // The script counts whole seconds, so 1 can end after a few milliseconds.
  HA_ROLLOUT_STOP_WAIT: "2",
});

function client(tag: string): RolloutLock {
  return new RolloutLock(script, tag, (command) => {
    const child = spawn("sh", ["-c", command], {
      env: env(),
      stdio: ["pipe", "pipe", "inherit"],
    });
    sessions.push(child);
    return child;
  });
}

async function step(lock: RolloutLock, command: string): Promise<string> {
  const run = spawnSync("sh", ["-c", await lock.guard(command)], {
    env: env(),
    encoding: "utf8",
  });
  return run.status === 0 ? run.stdout : `exit ${String(run.status)}`;
}

/** The workstation vanished: no heartbeat reaches the node any more. */
function silenceHolder(): void {
  const old = new Date(Date.now() - 180_000);
  utimesSync(join(dir, "heartbeat"), old, old);
}

async function until(done: () => boolean): Promise<void> {
  while (!done()) {
    await Bun.sleep(10);
  }
}

async function drop(session: ChildProcess | undefined): Promise<void> {
  session?.stdin?.end();
  await until(() => session?.exitCode !== null);
}

describe("rollout lock", () => {
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "rollout-lock-"));
    sessions = [];
  });
  afterEach(() => {
    for (const session of sessions) {
      session.kill();
    }
    spawnSync("find", [dir, "-depth", "-delete"]);
  });

  it("refuses a second rollout by name and frees the node on release", async () => {
    const first = client("r1 it's");
    const second = client("rollback");
    expect(await first.acquire(false)).toEqual({ ok: true });
    const refused = await second.acquire(false);
    expect(refused).toMatchObject({ ok: false, reason: "held" });
    expect(!refused.ok && refused.holder).toMatch(
      /owner=\S+@\S+:\d+ tag=r1 it's started=\d{4}-\S+Z heartbeat=\d+s ago/u,
    );
    expect(await step(first, "printf 'it'\\''s fine'")).toBe("it's fine");
    await first.release();
    expect(await second.acquire(false)).toEqual({ ok: true });
  });

  it("frees the node when the client process dies", async () => {
    expect(await client("r1").acquire(false)).toEqual({ ok: true });
    await drop(sessions[0]);
    expect(await client("r2").acquire(false)).toEqual({ ok: true });
  });

  it("stays busy while a step outlives its client", async () => {
    const first = client("r1");
    await first.acquire(false);
    const orphan = spawn(
      "sh",
      [
        "-c",
        await first.guard(
          `touch ${dir}/started; while [ ! -e ${dir}/finish ]; do sleep 0.02; done`,
        ),
      ],
      { env: env(), stdio: "ignore" },
    );
    await until(() => existsSync(join(dir, "started")));
    await drop(sessions[0]);
    expect(await client("r2").acquire(false)).toMatchObject({ reason: "step" });
    // The refused attempt must not cost the live rollout its lock.
    expect(await step(first, "echo on")).toBe("on\n");
    spawnSync("touch", [join(dir, "finish")]);
    await until(() => orphan.exitCode !== null);
    await drop(sessions.at(-1));
    expect(await client("r2").acquire(false)).toEqual({ ok: true });
  });

  it("reconnects a dropped session unless another rollout ran in between", async () => {
    const first = client("r1");
    await first.acquire(false);
    await drop(sessions[0]);
    expect(await step(first, "echo again")).toBe("again\n");
    expect(await client("r2").acquire(false)).toMatchObject({ reason: "held" });

    await drop(sessions[1]);
    const second = client("r2");
    expect(await second.acquire(false)).toEqual({ ok: true });
    expect(await step(first, "echo stale")).toBe("exit 75");
    await second.release();
    expect(await step(first, "echo stale")).toBe("exit 75");
  });

  it("takes over only a silent holder and fences its later steps", async () => {
    const first = client("r1");
    await first.acquire(false);
    expect(await client("r2").acquire(true)).toMatchObject({ reason: "alive" });
    silenceHolder();
    expect(await client("r2").acquire(false)).toMatchObject({ reason: "held" });
    const second = client("r2");
    expect(await second.acquire(true)).toEqual({ ok: true });
    expect(await step(first, "echo stale")).toBe("exit 75");
    expect(await step(second, "echo new")).toBe("new\n");
  });

  it("refuses the takeover while a step of the silent holder runs", async () => {
    const first = client("r1");
    await first.acquire(false);
    const running = spawn(
      "sh",
      [
        "-c",
        await first.guard(
          `touch ${dir}/started; while [ ! -e ${dir}/finish ]; do sleep 0.02; done`,
        ),
      ],
      { env: env(), stdio: "ignore" },
    );
    await until(() => existsSync(join(dir, "started")));
    silenceHolder();
    expect(await client("r2").acquire(true)).toMatchObject({ reason: "step" });
    spawnSync("touch", [join(dir, "finish")]);
    await until(() => running.exitCode !== null);
    expect(await client("r2").acquire(true)).toEqual({ ok: true });
  });

  /** A step that only waits, as the drains of ha-node-drain.sh do. */
  async function waiting(lock: RolloutLock): Promise<ChildProcess> {
    const child = spawn(
      "sh",
      [
        "-c",
        await lock.guard(
          `: scripts/ha-node-drain.sh soft-drain; touch ${dir}/started; while [ -e "$HA_ROLLOUT_STEP" ]; do sleep 0.02; done; touch ${dir}/restored`,
        ),
      ],
      { env: env(), stdio: "ignore" },
    );
    await until(() => existsSync(join(dir, "started")));
    return child;
  }

  it("ends a waiting step on a stop and still runs the steps that recover", async () => {
    const first = client("r1");
    await first.acquire(false);
    const child = await waiting(first);
    await first.stop();
    await until(() => child.exitCode !== null);
    expect(existsSync(join(dir, "restored"))).toBe(true);
    expect(await step(first, "echo recovered")).toBe("recovered\n");
    await first.release();
    const second = client("r2");
    expect(await second.acquire(false)).toEqual({ ok: true });
    expect(await step(second, "echo new")).toBe("new\n");
  });

  it("names the step a dead client left behind and ends it on a takeover", async () => {
    const first = client("r1");
    await first.acquire(false);
    const child = await waiting(first);
    await drop(sessions[0]);
    const refused = await client("r2").acquire(false);
    expect(refused).toMatchObject({ ok: false, reason: "step" });
    expect(!refused.ok && refused.holder).toMatch(
      /step=ha-node-drain\.sh soft-drain since \d{4}-\S+Z$/u,
    );
    expect(child.exitCode).toBeNull();
    expect(await client("r2").acquire(true)).toEqual({ ok: true });
    await until(() => child.exitCode !== null);
    expect(existsSync(join(dir, "restored"))).toBe(true);
  });

  it("keeps the login umask for steps and only its own files private", async () => {
    const lock = client("r1");
    await lock.acquire(false);
    const work = join(dir, "work");
    const mode = (path: string): string =>
      (statSync(path).mode & 0o777).toString(8);
    for (const [umask, folder, file] of [
      ["022", "755", "644"],
      ["027", "750", "640"],
    ]) {
      const release = join(work, umask, "releases");
      const run = spawnSync(
        "sh",
        [
          "-c",
          `umask ${umask}; ${await lock.guard(`mkdir -p ${release} && touch ${release}/app.js`)}`,
        ],
        { env: env() },
      );
      expect(run.status).toBe(0);
      expect(mode(release)).toBe(folder);
      expect(mode(join(release, "app.js"))).toBe(file);
    }
    const own = readdirSync(dir).filter((name) => name !== "work");
    expect(own.toSorted()).toEqual([
      "heartbeat",
      "holder",
      "rollout.lock",
      expect.stringMatching(/^step\.\d+$/u),
      expect.stringMatching(/^step\.\d+$/u),
      "steps.lock",
    ]);
    expect(own.map((name) => mode(join(dir, name)))).toEqual(
      own.map(() => "600"),
    );
  });

  it("reports a node that cannot lock as unreachable", async () => {
    const lock = new RolloutLock(script, "r1", () =>
      spawn("sh", ["-c", "exit 255"], { stdio: ["pipe", "pipe", "inherit"] }),
    );
    expect(await lock.acquire(false)).toMatchObject({ reason: "unreachable" });
  });
});
