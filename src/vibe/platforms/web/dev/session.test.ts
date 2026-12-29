import type { Subprocess } from "bun";
import { afterEach, describe, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const children: Subprocess[] = [];

afterEach(async () => {
  for (const child of children) {
    child.kill("SIGKILL");
  }
  await Promise.all(children.splice(0).map((child) => child.exited));
});

/** A folder with a small server that claims its session like `vibe dev`. */
function checkout(base: string, name: string): string {
  const folder = join(base, name);
  mkdirSync(folder);
  writeFileSync(
    join(folder, "server.ts"),
    `
      import { claimDevSession } from ${JSON.stringify(import.meta.resolve("./session.ts"))};
      const [role, wanted] = process.argv.slice(2);
      const port = await claimDevSession({
        pidFile: ".tmp/." + role + ".pid",
        wantedPort: Number(wanted),
        portsFor: (candidate) => [candidate, candidate + 100],
        onClaim: () => undefined,
        logger: { debug() {}, info() {}, warn() {}, error() {}, vibe() {} },
      });
      if (typeof port === "string") {
        console.log("refused:" + port);
        process.exit(1);
      }
      for (const used of [port, port + 100]) {
        Bun.serve({ port: used, fetch: () => new Response(process.cwd() + ":" + role) });
      }
      console.log("listening:" + port);
    `,
  );
  return folder;
}

async function start(
  folder: string,
  role: string,
  wanted: number,
): Promise<{ child: Subprocess; port: number }> {
  const child = Bun.spawn({
    cmd: [process.execPath, "server.ts", role, String(wanted)],
    cwd: folder,
    env: { PATH: process.env["PATH"], HOME: process.env["HOME"] },
    stdin: "ignore",
    stdout: "pipe",
    stderr: "inherit",
  });
  children.push(child);
  let output = "";
  for await (const chunk of child.stdout.pipeThrough(new TextDecoderStream())) {
    output += chunk;
    const port = /^listening:(\d+)$/mu.exec(output)?.[1];
    if (port) {
      return { child, port: Number(port) };
    }
  }
  expect(output).toBe("a listening server");
  return { child, port: 0 };
}

async function answer(port: number): Promise<string> {
  // oxlint-disable-next-line restricted/no-raw-fetch -- disposable test server
  return (await fetch(`http://127.0.0.1:${port}`)).text();
}

/** A port far from the shared servers, with its internal one free as well. */
function wantedPort(): number {
  const server = Bun.serve({ port: 0, fetch: () => new Response() });
  const port = server.port ?? 0;
  void server.stop(true);
  return Math.min(port, 65_000);
}

describe.skipIf(process.platform !== "linux")("development sessions", () => {
  it("runs beside a server of another folder and replaces only its own", async () => {
    const base = mkdtempSync(join(tmpdir(), "dev-sessions-"));
    const first = checkout(base, "first");
    const second = checkout(base, "second");
    const wanted = wantedPort();

    const atlas = await start(first, "atlas", wanted);
    const beside = await start(second, "atlas", wanted);
    expect(atlas.port).toBe(wanted);
    expect(beside.port).toBeGreaterThan(wanted);
    expect(await answer(atlas.port)).toBe(`${first}:atlas`);
    expect(await answer(beside.port)).toBe(`${second}:atlas`);
    expect(readFileSync(join(second, ".tmp/.atlas.pid"), "utf8")).toBe(
      `${beside.child.pid}\nPORT:${beside.port}`,
    );

    // The other role of the same folder stays, too.
    const hermes = await start(first, "hermes", wanted);
    expect(hermes.port).toBeGreaterThan(beside.port);
    expect(atlas.child.exitCode).toBeNull();

    const replacement = await start(first, "atlas", wanted);
    await atlas.child.exited;
    expect(replacement.port).toBe(wanted);
    expect(await answer(wanted)).toBe(`${first}:atlas`);
    expect(await answer(hermes.port)).toBe(`${first}:hermes`);
    expect(await answer(beside.port)).toBe(`${second}:atlas`);

    replacement.child.kill("SIGTERM");
    await replacement.child.exited;
    expect(await answer(beside.port)).toBe(`${second}:atlas`);
  }, 30_000);
});

it("knows the port a Hermes dev server took in the processes it starts", () => {
  const child = Bun.spawnSync({
    cmd: [
      process.execPath,
      "--eval",
      `process.argv.splice(1, process.argv.length, "vibe-runtime.ts", "--hermes", "dev");
      const env = await import(${JSON.stringify(import.meta.resolve("../../../env/detect.ts"))});
      console.log(env.argvPreviewMode(process.argv), env.localPreviewPort());`,
    ],
    env: { ...process.env, VIBE_DEV_PORT: "3160" },
    stdout: "pipe",
  });
  expect(child.stdout.toString().trim()).toBe("true 3160");
});
