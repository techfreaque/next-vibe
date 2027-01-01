import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  symlinkSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import type { Subprocess } from "bun";
import { afterEach, describe, expect, it } from "bun:test";
import { z } from "zod";

import { siteDefinitionFile } from "../../../env/site";

const children: Subprocess[] = [];
const BOX = ["unshare", "-Urmnpf", "--kill-child", "--mount-proc"];
const hasBoxes =
  process.platform === "linux" &&
  Bun.spawnSync({ cmd: [...BOX, "true"], stdout: "ignore", stderr: "ignore" })
    .exitCode === 0;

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
  writeFileSync(
    join(folder, ".env"),
    "DATABASE_URL=file:./chat-data/data.db\n",
  );
  writeFileSync(
    join(folder, "vibe-runtime.ts"),
    `
      // The first import of the real CLI: it must choose the site before any path is read.
      import ${JSON.stringify(import.meta.resolve("../../cli/runtime/cli-bootstrap.ts"))};
      import { claimDevSession } from ${JSON.stringify(import.meta.resolve("./session.ts"))};
      import { sideSite } from ${JSON.stringify(import.meta.resolve("../../../env/site.ts"))};
      import { devPidFileFor, serverOfOtherSite } from ${JSON.stringify(import.meta.resolve("../pid.ts"))};
      const role = process.argv.includes("--hermes") ? "hermes" : "atlas";
      const explicit = process.argv.find((arg) => arg.startsWith("--port="));
      const port = await claimDevSession({
        id: { role: role === "hermes" ? "Hermes" : "Atlas", site: process.env.VIBE_SITE },
        pidFile: devPidFileFor(role === "hermes"),
        explicitPort: explicit && Number(explicit.slice(7)),
        defaultPort: Number(process.env.DEFAULT_PORT),
        portsFor: (candidate) => [candidate, candidate + 100],
        onClaim: () => undefined,
        logger: { debug() {}, info() {}, warn() {}, error() {}, vibe: (line) => console.log(line) },
      });
      if (typeof port === "string") {
        console.log("refused:" + port);
        process.exit(1);
      }
      for (const used of [port, port + 100]) {
        Bun.serve({ port: used, fetch: (request) => new Response(new URL(request.url).pathname === "/main" ? (serverOfOtherSite(role === "hermes") ?? "itself") : [process.cwd(), role, sideSite()].filter(Boolean).join(":")) });
      }
      // The first process of a box gets no default signal handling.
      process.on("SIGTERM", () => process.exit(0));
      console.log("listening:" + port);
    `,
  );
  return folder;
}

async function start(
  folder: string,
  role: string,
  defaultPort: number,
  site?: string,
  { args = [], box = false }: { args?: string[]; box?: boolean } = {},
): Promise<{ child: Subprocess; port: number; output: string }> {
  const server = [
    process.execPath,
    "vibe-runtime.ts",
    ...(role === "hermes" ? ["--hermes"] : []),
    "dev",
    ...(site ? [`--site=${site}`] : []),
    ...args,
  ];
  const child = Bun.spawn({
    // A box has its own users, processes, network and `.tmp`.
    cmd: box
      ? [
          ...BOX,
          "sh",
          "-c",
          'mkdir -p .tmp ../box && mount --bind ../box .tmp && ip link set lo up; exec "$@"',
          "sh",
          ...server,
        ]
      : server,
    cwd: folder,
    env: {
      PATH: process.env["PATH"],
      HOME: process.env["HOME"],
      DEFAULT_PORT: String(defaultPort),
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
      return { child, port: Number(port), output };
    }
  }
  return { child, port: 0, output };
}

async function answer(port: number, path = ""): Promise<string> {
  // oxlint-disable-next-line restricted/no-raw-fetch -- disposable test server
  return (await fetch(`http://127.0.0.1:${port}${path}`)).text();
}

let nextBase = 20_000 + (process.pid % 50) * 200;

/** A base far from the shared servers and below the ports clients get. */
function wantedPort(): number {
  nextBase += 200;
  return nextBase;
}

describe.skipIf(process.platform !== "linux")("development sessions", () => {
  it("runs beside a server of another folder and replaces only its own", async () => {
    const base = mkdtempSync(join(tmpdir(), "dev-sessions-"));
    const first = checkout(base, "first");
    const second = checkout(base, "second");
    // Like the export of a release: its packages are those of the first folder.
    mkdirSync(join(first, "node_modules"));
    symlinkSync(join(first, "node_modules"), join(second, "node_modules"));
    const wanted = wantedPort();

    const atlas = await start(first, "atlas", wanted);
    const beside = await start(second, "atlas", wanted);
    expect(atlas.port).toBe(wanted);
    expect(beside.port).toBe(wanted + 10);
    expect(beside.output).toContain(
      `http://localhost:${wanted + 10}. Not ${wanted}: `,
    );
    expect(beside.output).toContain(
      `${first} (PID ${atlas.child.pid}) uses it`,
    );
    expect(await answer(atlas.port)).toBe(`${first}:atlas`);
    expect(await answer(beside.port)).toBe(`${second}:atlas`);
    expect(readFileSync(join(second, ".tmp/.atlas.pid"), "utf8")).toBe(
      `${beside.child.pid}\nPORT:${beside.port}`,
    );

    // The other role of the same folder stays, too.
    const hermes = await start(first, "hermes", wanted);
    expect(hermes.port).toBe(wanted + 20);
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

  it("never runs the same role and site twice, whatever --port says", async () => {
    const folder = checkout(mkdtempSync(join(tmpdir(), "dev-twice-")), "app");
    const wanted = wantedPort();
    const first = await start(folder, "atlas", wanted);
    const second = await start(folder, "atlas", wanted, undefined, {
      args: [`--port=${wanted + 7}`],
    });
    await first.child.exited;
    expect(second.port).toBe(wanted + 7);
    // Without --port it goes back to its default.
    const third = await start(folder, "atlas", wanted);
    await second.child.exited;
    expect(third.port).toBe(wanted);
  }, 30_000);

  it("steps over a foreign program and names it", async () => {
    const folder = checkout(mkdtempSync(join(tmpdir(), "dev-foreign-")), "app");
    const wanted = wantedPort();
    // The inner port alone is reason enough.
    const foreign = Bun.serve({
      port: wanted + 100,
      fetch: () => new Response(),
    });
    try {
      const atlas = await start(folder, "atlas", wanted);
      expect(atlas.port).toBe(wanted + 10);
      expect(atlas.output).toContain(
        `(PID ${process.pid}) uses its inner port ${wanted + 100}`,
      );
    } finally {
      await foreign.stop(true);
    }
  }, 30_000);

  it.skipIf(!hasBoxes)(
    "sees a server through the walls of a box",
    async () => {
      const folder = checkout(mkdtempSync(join(tmpdir(), "dev-box-")), "app");
      const wanted = wantedPort();
      const outside = await start(folder, "atlas", wanted);
      // The box cannot end it, and does not start beside it.
      const refused = await start(folder, "atlas", wanted, undefined, {
        box: true,
      });
      expect(refused.port).toBe(0);
      expect(refused.output).toContain(
        `Atlas of the site unbottled already runs in this folder (PID ${outside.child.pid}, port ${wanted})`,
      );
      expect(await answer(wanted)).toBe(`${folder}:atlas`);
      // Another site may run in there, and a start outside replaces that one.
      const inside = await start(folder, "atlas", wanted, "one", { box: true });
      expect(inside.port).toBe(wanted);
      const replacement = await start(folder, "atlas", wanted, "one");
      await inside.child.exited;
      expect(replacement.port).toBe(wanted + 10);
      expect(await answer(replacement.port)).toBe(`${folder}:atlas:one`);
    },
    40_000,
  );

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

/** A module of this checkout as the import text of a written script. */
function importText(path: string): string {
  return JSON.stringify(import.meta.resolve(path));
}

it("gives a side site its own files and server, and the shared database, from the first import on", () => {
  const folder = checkout(mkdtempSync(join(tmpdir(), "dev-paths-")), "app");
  writeFileSync(
    join(folder, "vibe-runtime.ts"),
    `
      import ${importText("../../cli/runtime/cli-bootstrap.ts")};
      import * as paths from ${importText("../../../working-paths.ts")};
      import * as pids from ${importText("../pid.ts")};
      import { resolveEffectiveDatabaseUrl } from ${importText("../../../database/effective-url.ts")};
      import { loggerEnv } from ${importText("../../../logger/env.ts")};
      import { DRAIN_DIR } from ${importText("../drain.ts")};
      import { getNextAppDir, getSiteGeneratedDir } from ${importText("../../../../env/paths.ts")};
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
      .parse(
        JSON.parse(child.stdout.toString().trim().split("\n").at(-1) ?? ""),
      );
  };
  const home = files();
  const side = files("--site=two");
  expect(home).toContain(".tmp/.atlas.pid");
  expect(home.filter((file) => file.includes("sites/"))).toEqual([]);
  expect(side).toContain(".tmp/sites/two/.atlas.pid");
  expect(home).toContain("src/generated");
  expect(side).toContain("src/generated/sites/two");
  expect(new Set(side.filter((file) => !file.includes("/two")))).toEqual(
    new Set(home.filter((file) => /chat-data|^\.tmp$|pglite$/.test(file))),
  );
  expect(side).toHaveLength(home.length);
}, 120_000);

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
