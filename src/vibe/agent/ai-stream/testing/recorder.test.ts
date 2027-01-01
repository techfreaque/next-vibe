/**
 * Who may add a recording, proven with a fake provider: the network is a spy,
 * so nothing is bought although the switch is set.
 */
import { afterEach, beforeEach, expect, it, spyOn } from "bun:test";

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

import { eq } from "drizzle-orm";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import {
  TEST_PAID_SWITCH,
  testPaidCallsAllowed,
} from "next-vibe/tooling/testing/paid-calls";

import { cacheDir, createFixtureFetch } from "./fetch-cache";
import { seedFixtureThread } from "./fixture-seed";
import { fixtures } from "./fixtures.db";

const PROVIDER = "https://provider.example.com/v1/images";
const OWN_FILE = relative(process.cwd(), Bun.main);
const OUTSIDE = join(process.cwd(), ".tmp/trial/trial.test.ts");
const ENV = [TEST_PAID_SWITCH, "VIBE_FIXTURE_REPLAY_ONLY"] as const;
const before = ENV.map((name) => process.env[name]);
const cleanups: Array<() => Promise<void> | void> = [];

beforeEach(() => {
  for (const name of ENV) {
    delete process.env[name];
  }
});

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).toReversed()) {
    await cleanup();
  }
  for (const [index, name] of ENV.entries()) {
    if (before[index] === undefined) {
      delete process.env[name];
    } else {
      process.env[name] = before[index];
    }
  }
});

/** The provider: answers with its call number. */
function provider(): { calls: () => number } {
  let calls = 0;
  const spy = spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(
      () => Promise.resolve(Response.json({ answer: (calls += 1) })),
      { preconnect: globalThis.fetch.preconnect },
    ),
  );
  cleanups.push(() => spy.mockRestore());
  return { calls: () => calls };
}

function newFolder(): { name: string; files: () => string[] } {
  const name = `recorder-test-${crypto.randomUUID().slice(0, 8)}`;
  const path = cacheDir(name);
  cleanups.push(async () => {
    if (existsSync(path)) {
      await Bun.spawn(["find", path, "-delete"]).exited;
    }
  });
  return {
    name,
    files: () => (existsSync(path) ? readdirSync(path).toSorted() : []),
  };
}

/** Seed a run like any test does, and make its first call. */
async function firstCall(folder: string, value?: string): Promise<number> {
  if (value === undefined) {
    delete process.env[TEST_PAID_SWITCH];
  } else {
    process.env[TEST_PAID_SWITCH] = value;
  }
  const fixtureScopeId = `e2e:recorder:${crypto.randomUUID()}`;
  await seedFixtureThread(fixtureScopeId, folder, false);
  cleanups.push(async () => {
    await db.delete(fixtures).where(eq(fixtures.threadId, fixtureScopeId));
  });
  const response = await createFixtureFetch({
    ...rootlessToolExecutionContext(),
    fixtureScopeId,
  })(PROVIDER, { method: "POST", body: "{}" });
  const body: { answer: number } = await response.json();
  return body.answer;
}

it("replays only by default: a missing recording fails, nothing is called or written", async () => {
  const folder = newFolder();
  const network = provider();
  await expect(firstCall(folder.name)).rejects.toThrow(TEST_PAID_SWITCH);
  expect(network.calls()).toBe(0);
  expect(folder.files()).toEqual([]);
});

it("records what is missing for the named file and writes over nothing", async () => {
  const folder = newFolder();
  const network = provider();
  expect(await firstCall(folder.name, OWN_FILE)).toBe(1);
  expect(folder.files()).toHaveLength(2);
  const [request = "", response = ""] = folder.files();
  const read = (file: string): string =>
    readFileSync(join(cacheDir(folder.name), file), "utf-8");
  const recordedRequest = read(request);

  expect(await firstCall(folder.name, OWN_FILE)).toBe(1);
  expect(await firstCall(folder.name)).toBe(1);
  expect(network.calls()).toBe(1);

  // The answer removed by hand: recorded again, the request file stays.
  await Bun.spawn(["find", join(cacheDir(folder.name), response), "-delete"])
    .exited;
  expect(await firstCall(folder.name, OWN_FILE)).toBe(2);
  expect(read(request)).toBe(recordedRequest);
});

it("stays shut for every file but the named one", async () => {
  const folder = newFolder();
  const network = provider();
  await expect(
    firstCall(folder.name, "src/other.test.ts"),
  ).rejects.toThrow("cache miss");
  expect(network.calls()).toBe(0);
  expect(folder.files()).toEqual([]);
});

it("refuses 1 and any path outside src/, with the reason", async () => {
  const folder = newFolder();
  const network = provider();
  await expect(firstCall(folder.name, "1")).rejects.toThrow(
    "no longer accepted",
  );
  await expect(firstCall(folder.name, OUTSIDE)).rejects.toThrow(
    "no file under src/",
  );
  expect(() => testPaidCallsAllowed(OUTSIDE, OUTSIDE)).toThrow(
    "never calls a provider",
  );
  expect(testPaidCallsAllowed(OUTSIDE, OWN_FILE)).toBe(false);
  expect(network.calls()).toBe(0);
});
