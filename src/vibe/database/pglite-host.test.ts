/**
 * PGlite host liveness and hand-off against fake hosts (never the real DB).
 *
 * Regression 2026-12-07: a `vibe mcp` process hosted the engine, blocked its
 * event loop in a statement that never returned, ignored SIGTERM, and every
 * CLI DB call timed out against its full accept backlog.
 */

import { spawn, type ChildProcess } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { connect } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { PGlite } from "@electric-sql/pglite";
import { afterEach, describe, expect, it } from "bun:test";
import { Client } from "pg";

import { claimPgliteHostPort } from "./pglite-engine";
import {
  diagnosePgliteHost,
  PGLITE_HOST_STALL_MS,
  readHostHeartbeat,
  reclaimFromNonPreferredHost,
  startHostHeartbeat,
} from "./pglite-host";
import {
  isSomethingListening,
  servePgliteOn,
  stopServingPglite,
  tryClaimPgliteOwnership,
} from "./pglite-server";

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
  const dir = mkdtempSync(join(tmpdir(), "vibe-pglite-host-"));
  dirs.push(dir);
  return dir;
}

/**
 * A fake host: binds a loopback port, writes a heartbeat, then either keeps
 * beating (healthy, exits on SIGUSR2) or freezes its event loop forever with
 * a heartbeat that already stopped (stalled; its SIGTERM handler never runs).
 */
async function startFakeHost(
  stateDir: string,
  mode: "stalled" | "healthy",
  preferred: boolean,
  firstBeatAfterMs = 0,
): Promise<{ child: ChildProcess; port: number }> {
  const script = join(stateDir, `fake-host-${mode}.mjs`);
  writeFileSync(
    script,
    `import { createServer } from "node:net";
     import { writeFileSync } from "node:fs";
     const stateDir = ${JSON.stringify(stateDir)};
     const mode = ${JSON.stringify(mode)};
     const startedAt = Date.now();
     const server = createServer(() => undefined);
     server.listen(0, "127.0.0.1", () => {
       const port = server.address().port;
       const beat = (heartbeatAt) => writeFileSync(
         stateDir + "/pglite-host.json",
         JSON.stringify({ pid: process.pid, port, preferred: ${String(preferred)}, startedAt, heartbeatAt }),
       );
       process.on("SIGTERM", () => undefined);
       process.on("SIGUSR2", () => {
         writeFileSync(stateDir + "/stepped-down", "1");
         server.close();
         process.exit(0);
       });
       if (mode === "stalled") {
         beat(Date.now() - ${String(PGLITE_HOST_STALL_MS * 2)});
         process.stdout.write(String(port) + "\\n");
         // A synchronous statement that never returns.
         setTimeout(() => {
           const cell = new Int32Array(new SharedArrayBuffer(4));
           for (;;) Atomics.wait(cell, 0, 0, 1000);
         }, 50);
       } else {
         setTimeout(() => {
           beat(Date.now());
           setInterval(() => beat(Date.now()), 200);
         }, ${String(firstBeatAfterMs)});
         process.stdout.write(String(port) + "\\n");
       }
     });`,
  );
  const child = spawn(process.execPath, [script], {
    cwd: process.cwd(),
    stdio: ["ignore", "pipe", "inherit"],
  });
  children.push(child);
  const port = await new Promise<number>((resolve, reject) => {
    child.stdout?.once("data", (chunk: Buffer) => {
      resolve(Number(chunk.toString().trim()));
    });
    child.once("exit", (code) => {
      reject(new Error(`fake host exited early: ${String(code)}`));
    });
  });
  // Let the stalled host enter its frozen loop.
  await new Promise((resolve) => {
    setTimeout(resolve, 200);
  });
  return { child, port };
}

/** Does the port answer a startup message within `ms`? */
function answersWithin(port: number, ms: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = connect({ host: "127.0.0.1", port });
    const timer = setTimeout(() => {
      socket.destroy();
      resolve(false);
    }, ms);
    socket.once("connect", () => {
      const startup = Buffer.alloc(8);
      startup.writeInt32BE(8, 0);
      startup.writeInt32BE(80877103, 4);
      socket.write(startup);
    });
    socket.once("data", () => {
      clearTimeout(timer);
      socket.destroy();
      resolve(true);
    });
    socket.once("error", () => {
      clearTimeout(timer);
      resolve(false);
    });
  });
}

function exited(child: ChildProcess): boolean {
  return child.exitCode !== null || child.signalCode !== null;
}

describe("PGlite host heartbeat", () => {
  it("reports no host without a heartbeat and a healthy one while it beats", () => {
    const stateDir = tempDir();
    expect(diagnosePgliteHost(stateDir, 45_000).state).toBe("none");
    const stop = startHostHeartbeat(stateDir, 45_000, true);
    try {
      const beat = readHostHeartbeat(stateDir);
      expect(beat?.pid).toBe(process.pid);
      expect(beat?.preferred).toBe(true);
      expect(diagnosePgliteHost(stateDir, 45_000).state).toBe("healthy");
    } finally {
      stop();
    }
    expect(readHostHeartbeat(stateDir)).toBeUndefined();
  });
});

describe("PGlite host hand-off", () => {
  it("detects a frozen non-preferred host, stops it and lets the port be claimed", async () => {
    const stateDir = tempDir();
    const { child, port } = await startFakeHost(stateDir, "stalled", false);

    // The kernel accepts the TCP connection, but the frozen host never answers.
    expect(await answersWithin(port, 500)).toBe(false);
    const diagnosis = diagnosePgliteHost(stateDir, port);
    expect(diagnosis.state).toBe("stalled");

    const result = await reclaimFromNonPreferredHost(stateDir, port, 500);
    expect(result.action).toBe("stopped-stalled-host");
    await new Promise((resolve) => {
      setTimeout(resolve, 100);
    });
    expect(exited(child)).toBe(true);
    expect(readHostHeartbeat(stateDir)).toBeUndefined();

    const claimed = await tryClaimPgliteOwnership(port);
    expect(claimed).not.toBeNull();
    claimed?.release();
  }, 20_000);

  it("asks a healthy non-preferred host to step down instead of stopping it", async () => {
    const stateDir = tempDir();
    const { child, port } = await startFakeHost(stateDir, "healthy", false);
    const result = await reclaimFromNonPreferredHost(stateDir, port, 500);
    expect(result.action).toBe("requested-step-down");
    await new Promise<void>((resolve) => {
      if (exited(child)) {
        resolve();
      } else {
        child.once("exit", () => resolve());
      }
    });
    const claimed = await tryClaimPgliteOwnership(port);
    expect(claimed).not.toBeNull();
    claimed?.release();
  }, 20_000);

  it("asks a host that keeps its heartbeat in the older folder, on either port", async () => {
    const current = tempDir();
    const older = tempDir();
    for (const asked of [0, -20_000]) {
      const { child, port } = await startFakeHost(older, "healthy", false);
      const result = await reclaimFromNonPreferredHost(
        current,
        port + asked,
        500,
        older,
      );
      expect(result).toEqual({
        action: "requested-step-down",
        pid: child.pid ?? -1,
      });
      if (child.exitCode === null && child.signalCode === null) {
        await new Promise((resolve) => {
          child.once("exit", resolve);
        });
      }
    }
  }, 20_000);

  it("waits for a host that still opens the database, then takes over", async () => {
    const stateDir = tempDir();
    const { port } = await startFakeHost(
      stateDir,
      "healthy",
      false,
      1500,
    );
    expect(diagnosePgliteHost(stateDir, port).state).toBe("none");
    const { claimed, tookOver } = await claimPgliteHostPort(
      port,
      stateDir,
      true,
    );
    expect(claimed).not.toBeNull();
    expect(tookOver).toBe(true);
    expect(existsSync(join(stateDir, "stepped-down"))).toBe(true);
        claimed?.release();
  }, 20_000);

  it("never touches a preferred host, even a stalled one", async () => {
    const stateDir = tempDir();
    const { child, port } = await startFakeHost(stateDir, "stalled", true);
    const result = await reclaimFromNonPreferredHost(stateDir, port, 500);
    expect(result.action).toBe("none");
    expect(exited(child)).toBe(false);
  }, 20_000);
});

describe("PGlite host step-down", () => {
  it("finishes the open transaction, closes the engine and frees the port", async () => {
    const probe = await startFakeHost(tempDir(), "healthy", false);
    const port = probe.port;
    probe.child.kill("SIGKILL");
    await new Promise((resolve) => {
      setTimeout(resolve, 200);
    });

    const claimed = await tryClaimPgliteOwnership(port);
    expect(claimed).not.toBeNull();
    if (!claimed) {
      return;
    }
    const pg = new PGlite();
    await pg.waitReady;
    servePgliteOn(claimed, pg);
    const client = new Client({ host: "127.0.0.1", port, user: "postgres" });
    await client.connect();
    client.on("error", () => undefined);
    await client.query("CREATE TABLE t (n int)");
    await client.query("BEGIN");
    await client.query("INSERT INTO t VALUES (1)");

    let engineClosed = false;
    const stepDown = stopServingPglite(async () => {
      await pg.exec("CHECKPOINT");
      await pg.close();
      engineClosed = true;
    });
    // The open transaction still commits before the engine closes.
    await client.query("COMMIT");
    await stepDown;
    expect(engineClosed).toBe(true);
    expect(pg.closed).toBe(true);
    expect(await isSomethingListening(port)).toBe(false);
    await expect(client.query("SELECT 1")).rejects.toThrow();
  }, 30_000);
});
