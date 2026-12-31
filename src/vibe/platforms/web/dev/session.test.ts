import type { Subprocess } from "bun";
import { afterEach, describe, expect, it } from "bun:test";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { z } from "zod";

import { siteDefinitionFile } from "../../../env/site";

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
  for (const site of ["one", "two"]) {
    const file = join(folder, siteDefinitionFile(site));
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, "");
  }
  writeFileSync(join(folder, ".env"), "DATABASE_URL=file:./chat-data/data.db\n");
  writeFileSync(
    join(folder, "vibe-runtime.ts"),
    `
      // The first import of the real CLI: it must choose the site before any path is read.
      import ${JSON.stringify(import.meta.resolve("../../cli/runtime/cli-bootstrap.ts"))};
      import { claimDevSession } from ${JSON.stringify(import.meta.resolve("./session.ts"))};
      import { devPortFile, sideSitePort } from ${JSON.stringify(import.meta.resolve("../../../env/side-site.ts"))};
      import { sideSite } from ${JSON.stringify(import.meta.resolve("../../../env/site.ts"))};
      import { devPidFileFor, serverOfOtherSite } from ${JSON.stringify(import.meta.resolve("../pid.ts"))};
      const role = process.argv.includes("--hermes") ? "hermes" : "atlas";
      const wanted = process.env.WANTED_PORT;
      const portFile = devPortFile(process.cwd(), role === "hermes");
      const remembered = sideSitePort(portFile);
      const port = await claimDevSession({
        pidFile: devPidFileFor(role === "hermes"),
        portFile,
        wantedPort: sideSite() && remembered > 3003 ? remembered : Number(wanted),
        portsFor: (candidate) => [candidate, candidate + 100],
        onClaim: () => undefined,
        logger: { debug() {}, info() {}, warn() {}, error() {}, vibe() {} },
      });
      if (typeof port === "string") {
        console.log("refused:" + port);
        process.exit(1);
      }
      for (const used of [port, port + 100]) {
        Bun.serve({ port: used, fetch: (request) => new Response(new URL(request.url).pathname === "/main" ? (serverOfOtherSite(role === "hermes") ?? "itself") : [process.cwd(), role, sideSite()].filter(Boolean).join(":")) });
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
  site?: string,
): Promise<{ child: Subprocess; port: number }> {
  const child = Bun.spawn({
    cmd: [
      process.execPath,
      "vibe-runtime.ts",
      ...(role === "hermes" ? ["--hermes"] : []),
      "dev",
      ...(site ? [`--site=${site}`] : []),
    ],
    cwd: folder,
    env: {
      PATH: process.env["PATH"],
      HOME: process.env["HOME"],
      WANTED_PORT: String(wanted),
    },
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

async function answer(port: number, path = ""): Promise<string> {
  // oxlint-disable-next-line restricted/no-raw-fetch -- disposable test server
  return (await fetch(`http://127.0.0.1:${port}${path}`)).text();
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

  it("runs one server per site and replaces only the same site", async () => {
    const folder = checkout(mkdtempSync(join(tmpdir(), "dev-sites-")), "app");
    const wanted = wantedPort();
    const home = await start(folder, "atlas", wanted);
    const one = await start(folder, "atlas", wanted, "one");
    const two = await start(folder, "atlas", wanted, "two");
    expect(home.child.exitCode).toBeNull();
    expect(readFileSync(join(folder, ".tmp/.atlas.pid"), "utf8")).toBe(
      `${home.child.pid}\nPORT:${home.port}`,
    );
    expect(await answer(home.port)).toBe(`${folder}:atlas`);
    expect(await answer(one.port)).toBe(`${folder}:atlas:one`);
    expect(await answer(two.port)).toBe(`${folder}:atlas:two`);

    // The same site again: only its server is replaced, on the same port.
    const oneAgain = await start(folder, "atlas", wanted, "one");
    await one.child.exited;
    expect(oneAgain.port).toBe(one.port);
    expect(await answer(home.port)).toBe(`${folder}:atlas`);
    expect(await answer(two.port)).toBe(`${folder}:atlas:two`);

    // Stopped, the others run on.
    two.child.kill("SIGTERM");
    await two.child.exited;
    expect(await answer(home.port)).toBe(`${folder}:atlas`);
    expect(await answer(oneAgain.port)).toBe(`${folder}:atlas:one`);

    // Its PID file is left behind and now names a process of another site.
    writeFileSync(
      join(folder, ".tmp/sites/two/.atlas.pid"),
      `${oneAgain.child.pid}\nPORT:${two.port}`,
    );
    utimesSync(join(folder, ".tmp/sites/two/.atlas.pid"), 1, 1);
    const twoAgain = await start(folder, "atlas", wanted, "two");
    expect(twoAgain.port).toBe(two.port);
    expect(oneAgain.child.exitCode).toBeNull();
    expect(await answer(oneAgain.port)).toBe(`${folder}:atlas:one`);
  }, 30_000);

  it("lets one server do the shared database work, and another take over", async () => {
    const folder = checkout(mkdtempSync(join(tmpdir(), "dev-main-")), "app");
    const wanted = wantedPort();
    const one = await start(folder, "atlas", wanted, "one");
    expect(await answer(one.port, "/main")).toBe("itself");
    const two = await start(folder, "atlas", wanted, "two");
    expect(await answer(two.port, "/main")).toBe("one");

    const home = await start(folder, "atlas", wanted);
    expect(await answer(home.port, "/main")).toBe("itself");
    expect(await answer(one.port, "/main")).toBe("the home site");
    // Another role has another database.
    const hermes = await start(folder, "hermes", wanted, "one");
    expect(await answer(hermes.port, "/main")).toBe("itself");

    home.child.kill("SIGTERM");
    await home.child.exited;
    two.child.kill("SIGTERM");
    await two.child.exited;
    expect(await answer(one.port, "/main")).toBe("itself");
  }, 30_000);
});

it("gives a side site its own files and server, and the shared database, from the first import on", () => {
  const folder = checkout(mkdtempSync(join(tmpdir(), "dev-paths-")), "app");
  const module = (path: string): string =>
    JSON.stringify(import.meta.resolve(path));
  writeFileSync(
    join(folder, "vibe-runtime.ts"),
    `
      import ${module("../../cli/runtime/cli-bootstrap.ts")};
      import * as paths from ${module("../../../working-paths.ts")};
      import * as pids from ${module("../pid.ts")};
      import { resolveEffectiveDatabaseUrl } from ${module("../../../database/effective-url.ts")};
      import { loggerEnv } from ${module("../../../logger/env.ts")};
      import { DRAIN_DIR } from ${module("../drain.ts")};
      import { getNextAppDir, getSiteGeneratedDir } from ${module("../../../../env/paths.ts")};
      const pathValues = { ...paths, IS_IMAGE_LAYOUT: "", LEGACY_CLI_SESSION_PATH: "", LEGACY_ATLAS_DB: "", LEGACY_HERMES_DB: "" };
      const files = [
        ...Object.values(pathValues),
        ...Object.values(pids).filter((value) => typeof value === "string"),
        DRAIN_DIR,
        loggerEnv.VIBE_LOG_PATH,
        getNextAppDir(),
        getSiteGeneratedDir(),
        resolveEffectiveDatabaseUrl(process.env.DATABASE_URL),
      ].filter(Boolean);
      console.log(JSON.stringify(files));
      process.exit(0);
    `,
  );
  const files = (...args: string[]): string[] => {
    const child = Bun.spawnSync({
      cmd: [process.execPath, "vibe-runtime.ts", "dev", ...args],
      cwd: folder,
      env: { PATH: process.env["PATH"], HOME: process.env["HOME"] },
      stdout: "pipe",
    });
    return z
      .array(z.string())
      .parse(JSON.parse(child.stdout.toString().trim().split("\n").at(-1) ?? ""));
  };
  const home = files();
  const side = files("--site=two");
  expect(home).toContain(".tmp/.atlas.pid");
  expect(home.filter((file) => file.includes("sites/"))).toEqual([]);
  expect(side).toContain(".tmp/sites/two/.atlas.pid");
  expect(
    new Set(side.filter((file) => !file.includes("/sites/two"))),
  ).toEqual(
    new Set(home.filter((file) => /chat-data|^\.tmp$|pglite$/.test(file))),
  );
  expect(side).toHaveLength(home.length);
}, 20_000);

it("never touches the PID file of another site", async () => {
  const { foreignPidFileReason } = await import("../pid");
  expect(foreignPidFileReason(".tmp/.atlas.pid")).toBeUndefined();
  expect(foreignPidFileReason(".tmp/sites/two/.atlas.pid")).toContain(
    "another site",
  );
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
