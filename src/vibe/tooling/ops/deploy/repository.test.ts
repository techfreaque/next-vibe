import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, it } from "bun:test";

import {
  beginReleaseJournal,
  markReleaseRolled,
  readReleaseJournal,
  recordReleaseStep,
  releaseJournalPath,
} from "./journal";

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

it("records a direct image-push release so resume can find it", () => {
  const dir = mkdtempSync(join(tmpdir(), "journal-"));
  try {
    const revision = "0123456789abcdef0123456789abcdef01234567";
    const path = releaseJournalPath(dir, revision);
    expect(readReleaseJournal(path)).toBeNull();
    beginReleaseJournal(path, revision, "r1");
    recordReleaseStep(path, "built");
    recordReleaseStep(path, "s1Deployed");
    recordReleaseStep(path, "built");
    // A second begin (resume) keeps the recorded steps.
    const again = beginReleaseJournal(path, revision, "r1");
    expect(again.steps).toEqual(["built", "s1Deployed"]);
    expect(again.tag).toBe("r1");
    expect(again.rolledAt).toBeUndefined();
    markReleaseRolled(path);
    expect(readReleaseJournal(path)?.rolledAt).toBeDefined();
    expect(readReleaseJournal(path)?.steps).toEqual(["built", "s1Deployed"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
