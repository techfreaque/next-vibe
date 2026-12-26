import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, it } from "bun:test";

import {
  beginReleaseJournal,
  markReleaseRolled,
  readOpenRollback,
  readReleaseJournal,
  recordReleaseStep,
  releaseJournalPath,
  retireRollback,
  writeRollbackRecord,
} from "./journal";

import { resumesRollback, runningReleaseMatches } from "./repository";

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

it("resumes an open rollback until it is verified or a new rollout replaces it", () => {
  const dir = mkdtempSync(join(tmpdir(), "rollback-"));
  const good = "a".repeat(40);
  const bad = "b".repeat(40);
  const other = "c".repeat(40);
  const record = {
    revision: good,
    startedAt: "2026-12-26T00:00:00.000Z",
    nodes: {
      s2: {
        fromImage: `sha256:${"1".repeat(64)}`,
        fromRevision: bad,
        toImage: `sha256:${"2".repeat(64)}`,
      },
    },
    migrations: null,
  };
  try {
    expect(resumesRollback(readOpenRollback(dir), "HEAD", other)).toBe(false);
    writeRollbackRecord(dir, record);
    const open = readOpenRollback(dir);
    expect(open).toEqual(record);
    expect(resumesRollback(open, "HEAD", other)).toBe(true);
    expect(resumesRollback(open, good, good)).toBe(true);
    expect(resumesRollback(open, bad, bad)).toBe(true);
    expect(resumesRollback(open, other, other)).toBe(false);

    writeRollbackRecord(dir, {
      ...record,
      verifiedAt: "2026-12-26T01:00:00.000Z",
    });
    expect(readOpenRollback(dir)).toBeNull();

    writeRollbackRecord(dir, record);
    // Building beside a rollback keeps it resumable; rolling ends it.
    const releases = join(dir, ".tmp", "ops-deploy");
    writeRollbackRecord(releases, record);
    const forward = releaseJournalPath(dir, other);
    beginReleaseJournal(forward, other, "r2");
    expect(readOpenRollback(releases)).toEqual(record);
    retireRollback(forward);
    expect(readOpenRollback(releases)).toBeNull();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
