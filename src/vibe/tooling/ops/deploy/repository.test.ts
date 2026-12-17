import { expect, it } from "bun:test";

import { runningReleaseMatches } from "./repository";

it("requires both running nodes to match the requested release", () => {
  const revision = "0123456789abcdef0123456789abcdef01234567";
  const running = { revision, startedAt: "2026-12-17T00:00:00.000Z" };
  expect(runningReleaseMatches(revision, { s1: running, s2: running })).toBe(true);
  expect(runningReleaseMatches(revision, { s1: running, s2: null })).toBe(false);
  expect(runningReleaseMatches(revision, {
    s1: running,
    s2: { ...running, revision: "abcdef0123456789abcdef0123456789abcdef01" },
  })).toBe(false);
});
