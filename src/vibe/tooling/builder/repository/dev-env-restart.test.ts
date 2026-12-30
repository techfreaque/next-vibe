/**
 * Saving `.env` ended the shared dev server on 2026-12-30: a request in flight
 * was rejected while the old server closed, and the rejection reached the
 * CLI's exit handler. Runs a real Vite server in its own process.
 */

import { mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, expect, it } from "bun:test";

import { isViteEnvRestartNotice } from "./dev-env-restart";

const MODULES = 12;
let dir: string;
let output: string;
let child: Bun.Subprocess<"ignore", "pipe", "pipe">;
let origin: string;

async function collect(stream: ReadableStream<Uint8Array>): Promise<void> {
  const decoder = new TextDecoder();
  for await (const chunk of stream) {
    output += decoder.decode(chunk, { stream: true });
  }
}

async function waitForOutput(text: string): Promise<void> {
  const deadline = Date.now() + 30_000;
  while (!output.includes(text)) {
    if (Date.now() > deadline || child.exitCode !== null) {
      expect(output).toContain(text);
      return;
    }
    await Bun.sleep(50);
  }
}

function saveEnv(content: string): void {
  writeFileSync(join(dir, ".env"), content);
}

const count = (text: string): number => output.split(text).length - 1;

function requestModule(index: number, query: string): Promise<Response> {
  // oxlint-disable-next-line restricted/no-raw-fetch -- the fixture's own server
  return fetch(`${origin}/module-${String(index)}.js?${query}`);
}

/** What the running server answers now. */
async function currentModule(): Promise<string> {
  return (await requestModule(0, "after=1")).text();
}

beforeEach(async () => {
  dir = realpathSync(mkdtempSync(join(tmpdir(), "env-restart-")));
  output = "";
  for (let index = 0; index < MODULES; index++) {
    writeFileSync(
      join(dir, `module-${String(index)}.js`),
      'export const value = "ENV_VALUE";\n',
    );
  }
  saveEnv("FIXTURE_VALUE=one\n");
  child = Bun.spawn(
    [
      process.execPath,
      "--conditions=react-server",
      join(import.meta.dir, "dev-env-restart.fixture.ts"),
    ],
    {
      cwd: dir,
      stdin: "ignore",
      stdout: "pipe",
      stderr: "pipe",
      // Nothing inherited: the shared database address would receive its errors.
      env: {
        PATH: process.env["PATH"],
        HOME: dir,
        NODE_ENV: "development",
        FIXTURE_VALUE: "one",
      },
    },
  );
  void collect(child.stdout);
  void collect(child.stderr);
  await waitForOutput("READY 1");
  origin = `http://127.0.0.1:${/PROXY (\d+)/.exec(output)?.[1] ?? ""}`;
}, 60_000);

afterEach(async () => {
  child.kill("SIGKILL");
  await child.exited;
  rmSync(dir, { recursive: true, force: true });
});

it("answers every request that runs while .env is saved", async () => {
  // Steady traffic: some requests are in flight whenever the old server closes.
  const traffic: Promise<Response>[] = [];
  for (let round = 0; round < 10; round++) {
    for (let index = 0; index < MODULES; index++) {
      traffic.push(requestModule(index, `round=${String(round)}`));
    }
    if (round === 2) {
      saveEnv("FIXTURE_VALUE=two\n");
    }
    await Bun.sleep(250);
  }
  const responses = await Promise.all(traffic);
  expect(responses.map((response) => response.status)).toEqual(
    responses.map(() => 200),
  );
  await waitForOutput("READY 2");
  expect(await currentModule()).toContain("two");
  // Proof that the restart cut requests off and the proxy sent them again.
  expect(output).toContain("RENDERER_RESTART");
  await Bun.sleep(1500);
  expect(count("restarting the dev server")).toBe(1);
  expect(output).not.toContain("Unhandled promise rejection");
  expect(output).not.toContain("Server unreachable");
  expect(child.exitCode).toBeNull();
}, 60_000);

it("restarts once for several quick writes and not without a changed value", async () => {
  saveEnv("# a comment\nFIXTURE_VALUE=one\n");
  await waitForOutput("no value changed: no restart");
  for (const value of ["t", "tw", "two"]) {
    saveEnv(`FIXTURE_VALUE=${value}\n`);
    await Bun.sleep(150);
  }
  await waitForOutput("READY 2");
  await Bun.sleep(2500);
  expect(count("restarting the dev server")).toBe(1);
  expect(await currentModule()).toContain("two");
}, 60_000);

it("picks up a save that falls into the restart", async () => {
  saveEnv("FIXTURE_VALUE=two\n");
  await waitForOutput("changed .env key(s)");
  saveEnv("FIXTURE_VALUE=three\n");
  await waitForOutput("READY 3");
  expect(await currentModule()).toContain("three");
}, 60_000);

it("survives a failed restart, says why and recovers on the next save", async () => {
  saveEnv("FIXTURE_VALUE=one\nFIXTURE_FAIL=yes\n");
  await waitForOutput("could not start again: FIXTURE_FAIL is set");
  expect(child.exitCode).toBeNull();
  saveEnv("FIXTURE_VALUE=two\n");
  await waitForOutput("READY 2");
  expect(await currentModule()).toContain("two");
}, 60_000);

it("reports a stray rejection with its stack and keeps serving", async () => {
  // oxlint-disable-next-line restricted/no-raw-fetch -- the fixture's own server
  await fetch(`${origin}/stray-rejection`);
  await waitForOutput("[Dev] Unhandled promise rejection");
  expect(output).toContain("stray fixture rejection");
  expect(await currentModule()).toContain("one");
  expect(child.exitCode).toBeNull();
}, 60_000);

it("recognises Vite's own restart notice", () => {
  expect(isViteEnvRestartNotice(".env changed, restarting server...")).toBe(
    true,
  );
  expect(
    isViteEnvRestartNotice("vite.config.ts changed, restarting server..."),
  ).toBe(false);
});
