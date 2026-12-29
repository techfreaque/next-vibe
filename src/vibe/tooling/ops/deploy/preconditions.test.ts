import { expect, it } from "bun:test";

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { commitRefusal, migrationRefusal, waitForMemory } from "./preconditions";

const revision = "f".repeat(40);
const inRelease = "a".repeat(40);
const reverted = "b".repeat(40);
const elsewhere = "c".repeat(40);
const later = "e".repeat(40);

/**
 * `inRelease` and `reverted` are ancestors of the release, `reverted` was taken
 * back. `later` is on the branch after the release, `elsewhere` is not on it.
 */
function git(args: string[]): Promise<string> {
  if (args[0] === "rev-parse") {
    const sha = args.at(-1)?.replace("^{commit}", "") ?? "";
    return /^[a-f]{40}$/u.test(sha)
      ? Promise.resolve(`${sha}\n`)
      : Promise.reject(new Error("unknown revision"));
  }
  if (args[0] === "rev-list") {
    const missing =
      args.includes(elsewhere) ||
      (args.includes(later) && args.includes(`^${revision}`));
    return Promise.resolve(missing ? "missing\n" : "");
  }
  return Promise.resolve(
    args.some((arg) => arg.includes(`commit ${reverted}`)) ? "d\n" : "",
  );
}

it("stops when a required commit is missing or reverted", async () => {
  expect(
    await commitRefusal(git, revision, {
      includes: `${inRelease}, ${reverted} ${elsewhere}`,
    }),
  ).toEqual({ reason: "commitMissing", details: [reverted, elsewhere] });
});

it("stops when a held commit is in the release, not when it was reverted", async () => {
  expect(
    await commitRefusal(git, revision, {
      includes: inRelease,
      excludes: `${reverted},${later}`,
    }),
  ).toBeNull();
  expect(await commitRefusal(git, revision, { excludes: inRelease })).toEqual({
    reason: "heldCommitPresent",
    details: [inRelease],
  });
});

it("names a held commit that is not on the branch, such as an id from before a rewrite", async () => {
  expect(
    await commitRefusal(git, revision, { excludes: `${later} ${elsewhere}` }),
  ).toEqual({ reason: "heldCommitUnknown", details: [elsewhere] });
});

it("rejects a commit it does not know instead of calling it absent", async () => {
  let failed = false;
  await commitRefusal(git, revision, { excludes: "typo" }).catch(() => {
    failed = true;
  });
  expect(failed).toBe(true);
});

it("compares the release's migrations with the live database", () => {
  const [first, second] = [1, 2].map((day) => ({
    tag: `2027010${day}_step`,
    hash: `hash${day}`,
    folderMillis: Date.UTC(2027, 0, day),
    sql: [],
  }));
  const applied = [{ hash: "hash1", createdAt: Date.UTC(2027, 0, 1) }];
  if (!first || !second) {
    return;
  }
  expect(migrationRefusal([first, second], applied, 1)).toBeNull();
  expect(migrationRefusal([first, second], applied, 0)).toEqual({
    reason: "migrationsUnexpected",
    details: ["20270102_step"],
  });
  expect(migrationRefusal([second], applied, 1)).toEqual({
    reason: "migrationsMissing",
    details: ["2027-01-01T00:00:00.000Z"],
  });
});

it("waits until enough memory is available", async () => {
  const free = [10, 10, 20, 40];
  await waitForMemory(
    createEndpointLogger(false, defaultLocale),
    new AbortController().signal,
    38,
    () => free.shift() ?? 0,
    1,
  );
  expect(free).toEqual([]);
});
