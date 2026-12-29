/**
 * The dev server hosts PGlite on a worker thread (pglite-host-worker.ts).
 *
 * Regression 2026-12-18: hosted on the dev server's busy main thread, every
 * statement of a transaction waited for whatever that thread ran: queries
 * flipped between 0.2 ms and 25-45 ms and DB-heavy tests hit bun's 5 s limit.
 * Each case runs a real host process on its own temp data directory (never
 * the shared dev database) whose main thread is kept busy on purpose.
 */

import { spawn, type ChildProcess } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { PGlite } from "@electric-sql/pglite";
import { afterEach, describe, expect, it } from "bun:test";
import { Client } from "pg";

import { readHostHeartbeat, startHostHeartbeat } from "./pglite-host";
import { pgliteStatePath } from "./pglite-location";
import { pglitePort } from "./pglite-port";
import {
  isSomethingListening,
  servePgliteOn,
  stopServingPglite,
  tryClaimPgliteOwnership,
} from "./pglite-server";

const CLIENT_MODULE = resolve(import.meta.dir, "client.ts");

const dirs: string[] = [];
const children: ChildProcess[] = [];

afterEach(() => {
  for (const child of children.splice(0)) {
    child.kill("SIGKILL");
  }
  for (const dir of dirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), "vibe-pglite-worker-"));
  dirs.push(dir, stateDirOf(dir));
  return dir;
}

/** Where a process of this checkout keeps the state of the database in `dir`. */
function stateDirOf(dir: string): string {
  return pgliteStatePath(join(dir, "data.db"), process.cwd());
}

interface Host {
  child: ChildProcess;
  port: number;
  stateDir: string;
  /** Next line the host printed that starts with `prefix` (logs skipped). */
  waitForLine: (prefix: string) => Promise<string>;
}

/**
 * A dev-like host: preferred, loads client.ts, then blocks its main thread
 * in 25 ms chunks with allocation churn (Vite transforms, SSR, GC). SIGHUP
 * kills the host thread without a step-down and queries again.
 */
async function startHost(
  preferred: boolean,
  dir = tempDir(),
): Promise<Host> {
  const dataDir = join(dir, "data.db");
  const script = join(dir, "host.ts");
  writeFileSync(
    script,
    `const { pgliteReady, pool } = await import(${JSON.stringify(CLIENT_MODULE)});
     const error = await pgliteReady;
     if (error) { console.error(String(error)); process.exit(1); }
     await pool.query("SELECT 1");
     const keep = [];
     setInterval(() => {
       const end = performance.now() + 25;
       while (performance.now() < end) {
         keep.push({ a: new Array(64).fill(Math.random()) });
         if (keep.length > 100000) keep.length = 0;
       }
     }, 5);
     process.on("SIGHUP", async () => {
       await globalThis.__vibePgliteWorkerHost?.worker.terminate();
       try {
         const { rows } = await pool.query("SELECT 41 + 1 AS n");
         console.log("recovered " + String(rows[0].n) + " " + String(!!globalThis.__vibePgliteWorkerHost));
       } catch (e) {
         console.log("recovery failed " + String(e));
       }
     });
     console.log("ready");`,
  );
  const child = spawn(process.execPath, [script], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      DATABASE_URL: `file://${dataDir}`,
      VIBE_PGLITE_PREFERRED_HOST: preferred ? "1" : "",
    },
    stdio: ["ignore", "pipe", "inherit"],
  });
  children.push(child);
  const lines: string[] = [];
  const waiters: ((line: string) => void)[] = [];
  let buffer = "";
  child.stdout?.on("data", (chunk: Buffer) => {
    buffer += chunk.toString();
    const parts = buffer.split("\n");
    buffer = parts.pop() ?? "";
    for (const line of parts) {
      const waiter = waiters.shift();
      if (waiter) {
        waiter(line);
      } else {
        lines.push(line);
      }
    }
  });
  const nextLine = (): Promise<string> => {
    const queued = lines.shift();
    if (queued !== undefined) {
      return Promise.resolve(queued);
    }
    return new Promise((resolveLine, reject) => {
      waiters.push(resolveLine);
      child.once("exit", (code) => {
        reject(new Error(`host exited: ${String(code)}`));
      });
    });
  };
  const waitForLine = async (prefix: string): Promise<string> => {
    for (;;) {
      // eslint-disable-next-line no-await-in-loop -- reading lines in order
      const line = await nextLine();
      if (line.startsWith(prefix)) {
        return line;
      }
    }
  };
  await waitForLine("ready");
  const stateDir = stateDirOf(dir);
  const heartbeat = readHostHeartbeat(stateDir);
  if (!heartbeat) {
    throw new Error("host wrote no heartbeat");
  }
  return { child, port: heartbeat.port, stateDir, waitForLine };
}

/** Per-statement latency (ms) of `count` statements inside one transaction. */
async function transactionLatencies(
  port: number,
  count: number,
): Promise<number[]> {
  const client = new Client({
    host: "127.0.0.1",
    port,
    user: "postgres",
    password: "postgres",
    database: "postgres",
  });
  await client.connect();
  const latencies: number[] = [];
  try {
    await client.query("BEGIN");
    for (let i = 0; i < count; i++) {
      const startedAt = performance.now();
      // eslint-disable-next-line no-await-in-loop -- sequential statements of one transaction are the measurement
      await client.query("SELECT $1::int + 1 AS n", [i]);
      latencies.push(performance.now() - startedAt);
    }
    await client.query("ROLLBACK");
  } finally {
    await client.end();
  }
  return latencies.toSorted((a, b) => a - b);
}

describe("PGlite worker-thread host", () => {
  it("answers in-transaction statements while the main thread is busy", async () => {
    const host = await startHost(true);
    const heartbeat = readHostHeartbeat(host.stateDir);
    expect(heartbeat?.pid).toBe(host.child.pid);
    expect(heartbeat?.preferred).toBe(true);

    const latencies = await transactionLatencies(host.port, 100);
    const median = latencies[50] ?? Infinity;
    const slow = latencies.filter((ms) => ms > 20).length;
    // On the busy main thread each statement waited ~25 ms.
    expect(median).toBeLessThan(5);
    expect(slow).toBeLessThan(5);
  }, 60_000);

  it("keeps a busy non-preferred host on its main thread (the old path)", async () => {
    const host = await startHost(false);
    const latencies = await transactionLatencies(host.port, 20);
    // Documents what the worker fixes: every statement waits for the loop.
    expect(latencies[10] ?? 0).toBeGreaterThan(10);
  }, 60_000);

  it("re-elects a fresh host thread after the worker dies", async () => {
    const host = await startHost(true);
    host.child.kill("SIGHUP");
    expect(await host.waitForLine("recover")).toBe("recovered 42 true");
    const heartbeat = readHostHeartbeat(host.stateDir);
    expect(heartbeat?.pid).toBe(host.child.pid);
    const latencies = await transactionLatencies(host.port, 20);
    expect(latencies[10] ?? Infinity).toBeLessThan(5);
  }, 60_000);

  it("finds an older host that took over on the other port", async () => {
    const dir = tempDir();
    const older = join(dir, "data.db.pg");
    const port = pglitePort(older, stateDirOf(dir));
    const engine = await PGlite.create();
    const first = await tryClaimPgliteOwnership(port);
    if (!first) {
      return expect.unreachable("port not claimed");
    }
    servePgliteOn(first, engine);
    const stopFirst = startHostHeartbeat(stateDirOf(dir), port, false);
    const client = await startHost(false, dir);
    expect(client.port).toBe(port);

    const second = await tryClaimPgliteOwnership(port + 20_000);
    if (!second) {
      return expect.unreachable("old port not claimed");
    }
    const stopSecond = startHostHeartbeat(older, port + 20_000, false);
    await stopServingPglite(() => Promise.resolve());
    stopFirst();
    servePgliteOn(second, engine);
    // A query on the connection that just closed fails by itself: let the
    // client drop it, so that the next one has to connect.
    await Bun.sleep(1000);
    client.child.kill("SIGHUP");
    expect(await client.waitForLine("recover")).toBe("recovered 42 false");
    stopSecond();
    await stopServingPglite(() => engine.close());
  }, 60_000);

  it("steps down on SIGUSR2: closes the engine and frees the port", async () => {
    const host = await startHost(true);
    host.child.kill("SIGUSR2");
    const deadline = Date.now() + 15_000;
    while (
      Date.now() < deadline &&
      (await isSomethingListening(host.port)) // eslint-disable-line no-await-in-loop -- polling one port
    ) {
      // eslint-disable-next-line no-await-in-loop -- polling one port
      await new Promise((resolveWait) => {
        setTimeout(resolveWait, 100);
      });
    }
    expect(await isSomethingListening(host.port)).toBe(false);
    expect(existsSync(join(host.stateDir, "pglite-host.json"))).toBe(false);
  }, 60_000);
});
