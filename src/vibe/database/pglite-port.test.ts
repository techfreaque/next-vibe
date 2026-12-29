/** The port of a PGlite database: outside the range of outgoing connections. */
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { PGlite } from "@electric-sql/pglite";
import { afterEach, describe, expect, it } from "bun:test";
import { Client } from "pg";

import { heartbeatPath, startHostHeartbeat } from "./pglite-host";
import { claimWithOldPort, pglitePort } from "./pglite-port";
import {
  isSomethingListening,
  servePgliteOn,
  stopServingPglite,
  tryClaimPgliteOwnership,
} from "./pglite-server";

const dirs: string[] = [];
function stateDir(): string {
  const dir = mkdtempSync(join(tmpdir(), "vibe-pglite-port-"));
  dirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of dirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

async function one(port: number): Promise<number | undefined> {
  const client = new Client({
    host: "127.0.0.1",
    port,
    user: "postgres",
    password: "postgres",
    database: "postgres",
  });
  // The host closes its connections when it stops.
  client.on("error", () => undefined);
  await client.connect();
  const { rows } = await client.query<{ n: number }>("SELECT 1 AS n");
  await client.end();
  return rows[0]?.n;
}

/** A port whose old one no closing connection of this machine holds now. */
async function freePort(): Promise<number> {
  for (let tries = 0; tries < 50; tries++) {
    const port = pglitePort(stateDir());
    const old = await tryClaimPgliteOwnership(port + 20_000);
    if (old) {
      old.release();
      return port;
    }
  }
  return expect.unreachable("no free port");
}

describe("the port of a PGlite database", () => {
  it("is the same every time and below every range of outgoing ports", () => {
    for (let count = 0; count < 500; count++) {
      const dir = `/home/somebody/project-${count}/data.db.pg`;
      const port = pglitePort(dir);
      expect(port).toBe(pglitePort(dir));
      expect(port).toBeGreaterThanOrEqual(20_000);
      expect(port).toBeLessThan(32_768);
    }
  });

  it("stays the old one while a host from before the move is alive", () => {
    const dir = stateDir();
    const port = pglitePort(dir);
    const stop = startHostHeartbeat(dir, port + 20_000, true);
    expect(pglitePort(dir)).toBe(port + 20_000);
    stop();
    expect(pglitePort(dir)).toBe(port);
  });

  it("follows the older host although a dead one left its file in the new folder", () => {
    const older = stateDir();
    const current = stateDir();
    const port = pglitePort(older, current);
    const gone = Bun.spawnSync(["true"]).pid;
    writeFileSync(
      heartbeatPath(current),
      JSON.stringify({
        pid: gone,
        port,
        preferred: true,
        startedAt: Date.now(),
        heartbeatAt: Date.now(),
      }),
    );
    const stop = startHostHeartbeat(older, port + 20_000, false);
    expect(pglitePort(older, current)).toBe(port + 20_000);
    stop();
    expect(pglitePort(older, current)).toBe(port);
  });

  it("answers on both ports from one engine, and frees both", async () => {
    const port = await freePort();
    const claimed = await claimWithOldPort(port);
    if (!claimed) {
      return expect.unreachable("port not claimed");
    }
    const engine = await PGlite.create();
    servePgliteOn(claimed, engine);
    expect(await one(port)).toBe(1);
    expect(await one(port + 20_000)).toBe(1);
    // An older process loses the election there and becomes a client.
    expect(await tryClaimPgliteOwnership(port + 20_000)).toBeNull();
    await stopServingPglite(() => engine.close());
    expect(await isSomethingListening(port)).toBe(false);
    expect(await isSomethingListening(port + 20_000)).toBe(false);
  }, 30_000);

  it("answers on both ports after a takeover on the old one", async () => {
    const port = await freePort();
    const claimed = await claimWithOldPort(port + 20_000);
    expect(claimed).not.toBeNull();
    expect(await isSomethingListening(port)).toBe(true);
    expect(await isSomethingListening(port + 20_000)).toBe(true);
    claimed?.release();
  }, 30_000);

  it("never opens the files next to an older host", async () => {
    const port = await freePort();
    const older = await tryClaimPgliteOwnership(port + 20_000);
    expect(older).not.toBeNull();
    expect(await claimWithOldPort(port)).toBeNull();
    expect(await isSomethingListening(port)).toBe(false);
    older?.release();
  }, 30_000);

  it("starts while a closing connection holds the old port, and takes it later", async () => {
    const port = await freePort();
    let held = true;
    const claimed = await claimWithOldPort(port, (old) =>
      held ? Promise.resolve(null) : tryClaimPgliteOwnership(old),
    );
    if (!claimed) {
      return expect.unreachable("port not claimed");
    }
    const engine = await PGlite.create();
    servePgliteOn(claimed, engine);
    expect(await one(port)).toBe(1);
    expect(await isSomethingListening(port + 20_000)).toBe(false);
    held = false;
    const deadline = Date.now() + 10_000;
    while (
      Date.now() < deadline &&
      !(await isSomethingListening(port + 20_000))
    ) {
      await Bun.sleep(100);
    }
    expect(await one(port + 20_000)).toBe(1);
    await stopServingPglite(() => engine.close());
  }, 30_000);
});
