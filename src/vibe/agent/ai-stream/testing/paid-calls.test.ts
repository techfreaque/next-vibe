/**
 * Prod-key spend from tests, 2026-12-26: a folder named on the command line
 * held a browser suite whose recording no longer matched a renamed model, and
 * the run bought a new one without anybody deciding to.
 */
import { afterEach, expect, it, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import {
  E2E_NO_PAID_SCOPE,
  isPaidRequest,
  TEST_PAID_SWITCH,
} from "next-vibe/tooling/testing/paid-calls";

import { agentEnv, resolveUncensoredAiApiKey } from "../../env";
import { createFixtureFetch, isFixtureReplayOnly } from "./fetch-cache";
import { seedFixtureThread } from "./fixture-seed";
import { fixtures } from "./fixtures.db";

const PROVIDER = "https://provider.example.com/v1/chat/completions";
const submit = { method: "POST", body: JSON.stringify({ model: "m" }) };
const switchBefore = process.env[TEST_PAID_SWITCH];
const cleanups: Array<() => Promise<void> | void> = [];

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).toReversed()) {
    await cleanup();
  }
  if (switchBefore === undefined) {
    delete process.env[TEST_PAID_SWITCH];
  } else {
    process.env[TEST_PAID_SWITCH] = switchBefore;
  }
});

function network(): ReturnType<typeof spyOn<typeof globalThis, "fetch">> {
  const spy = spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(() => Promise.resolve(new Response("page")), {
      preconnect: globalThis.fetch.preconnect,
    }),
  );
  cleanups.push(() => spy.mockRestore());
  return spy;
}

async function seededScope(): Promise<string> {
  const scope = `e2e:paid-calls:${crypto.randomUUID()}`;
  await seedFixtureThread(scope, `paid-calls-${crypto.randomUUID()}`, false);
  cleanups.push(async () => {
    await db.delete(fixtures).where(eq(fixtures.threadId, scope));
  });
  return scope;
}

it("fails on a missing recording instead of buying one, and names the switch", async () => {
  delete process.env[TEST_PAID_SWITCH];
  const fixtureScopeId = await seededScope();
  const spy = network();
  const call = createFixtureFetch({
    ...rootlessToolExecutionContext(),
    fixtureScopeId,
  })(PROVIDER, submit);
  await expect(call).rejects.toThrow(TEST_PAID_SWITCH);
  expect(spy).not.toHaveBeenCalled();
});

it("carries the permission to record in the row, for the server that makes the call", async () => {
  process.env[TEST_PAID_SWITCH] = Bun.main;
  const allowed = await seededScope();
  delete process.env[TEST_PAID_SWITCH];
  const refused = await seededScope();
  const prefixOf = async (scope: string): Promise<string | undefined> =>
    (await db.select().from(fixtures).where(eq(fixtures.threadId, scope)))[0]
      ?.prefix;
  expect(await prefixOf(allowed)).toStartWith("record:paid-calls-");
  expect(await prefixOf(refused)).toStartWith("paid-calls-");
});

it("refuses provider calls of a browser suite without recordings but loads public pages", async () => {
  const spy = network();
  const suiteFetch = createFixtureFetch({
    ...rootlessToolExecutionContext(),
    fixtureScopeId: E2E_NO_PAID_SCOPE,
  });
  if (!isFixtureReplayOnly(undefined)) {
    expect((await suiteFetch("https://example.com/")).ok).toBe(true);
    expect(spy).toHaveBeenCalledTimes(1);
  }
  spy.mockClear();
  await expect(suiteFetch(PROVIDER, submit)).rejects.toThrow();
  expect(spy).not.toHaveBeenCalled();
});

it("blocks an authenticated request with a plain provider key before network I/O", async () => {
  delete process.env[TEST_PAID_SWITCH];
  const original = agentEnv.UNCENSORED_AI_API_KEY;
  cleanups.push(() => {
    agentEnv.UNCENSORED_AI_API_KEY = original;
  });
  const syntheticKey = "sk-648fa51a698a4bd88c7fe140ba6d00e5";
  agentEnv.UNCENSORED_AI_API_KEY = syntheticKey;
  const apiKey = resolveUncensoredAiApiKey();
  expect(apiKey).toBe(syntheticKey);

  // A GET would be permitted without the credential. The test fetch guard
  // rejects it before calling the native transport.
  // oxlint-disable-next-line restricted/no-raw-fetch -- the global test guard is under test
  const request = fetch(PROVIDER, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  await expect(request).rejects.toThrow(TEST_PAID_SWITCH);
});

it("tells provider requests from public and local ones", () => {
  const paid = (url: string, method = "GET", headers = {}): boolean =>
    isPaidRequest(new URL(url), method, new Headers(headers));
  expect(paid("https://example.com/page?q=token")).toBe(false);
  expect(paid("http://localhost:3000/api", "POST")).toBe(false);
  expect(paid(PROVIDER, "POST")).toBe(true);
  expect(
    paid("https://search.example.com/web?q=a", "GET", {
      "X-Subscription-Token": "k",
    }),
  ).toBe(true);
  expect(paid("https://scrape.example.com/v1?key=k")).toBe(true);
});
