import "server-only";

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import type { z } from "zod";

import { releaseJournalSchema, rollbackRecordSchema } from "./schema";

export type ReleaseJournal = z.infer<typeof releaseJournalSchema>;
export type ReleaseStep = NonNullable<ReleaseJournal["steps"]>[number];

export type RollbackRecord = z.infer<typeof rollbackRecordSchema>;

/** One record per commit, shared by `ops-deploy` and `image-push`. */
export function releaseJournalPath(root: string, revision: string): string {
  return join(root, ".tmp", "ops-deploy", `${revision}.json`);
}

export function readReleaseJournal(path: string): ReleaseJournal | null {
  try {
    return releaseJournalSchema.parse(JSON.parse(readFileSync(path, "utf8")));
  } catch {
    return null;
  }
}

function writeRecord(
  path: string,
  record: ReleaseJournal | RollbackRecord,
): void {
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const pending = `${path}.${process.pid}.pending`;
  writeFileSync(pending, JSON.stringify(record), { mode: 0o600 });
  renameSync(pending, path);
}

export function writeReleaseJournal(
  path: string,
  journal: ReleaseJournal,
): void {
  writeRecord(path, journal);
}

/** The rollback record sits beside the release journals of `directory`. */
function rollbackRecordPath(directory: string): string {
  return join(directory, "rollback.json");
}

/** The rollback that still has to finish or be verified, if any. */
export function readOpenRollback(directory: string): RollbackRecord | null {
  let raw: string;
  try {
    raw = readFileSync(rollbackRecordPath(directory), "utf8");
  } catch {
    return null;
  }
  const record = rollbackRecordSchema.parse(JSON.parse(raw));
  return record.verifiedAt || record.supersededAt ? null : record;
}

export function writeRollbackRecord(
  directory: string,
  record: RollbackRecord,
): void {
  writeRecord(rollbackRecordPath(directory), record);
}

/**
 * A forward rollout that starts changing nodes replaces what the rollback
 * left: resuming it later would undo the new release.
 */
export function retireRollback(journalPath: string): void {
  const directory = dirname(journalPath);
  const rollback = readOpenRollback(directory);
  if (rollback) {
    writeRollbackRecord(directory, {
      ...rollback,
      supersededAt: new Date().toISOString(),
    });
  }
}

/** Creates the record on first use, so a direct image-push is resumable too. */
export function beginReleaseJournal(
  path: string,
  revision: string,
  tag: string | undefined,
): ReleaseJournal {
  const existing = readReleaseJournal(path);
  if (existing && existing.revision === revision) {
    return existing;
  }
  const journal: ReleaseJournal = {
    revision,
    ...(tag ? { tag } : {}),
    startedAt: new Date().toISOString(),
  };
  writeReleaseJournal(path, journal);
  return journal;
}

export function recordReleaseStep(path: string, step: ReleaseStep): void {
  const journal = readReleaseJournal(path);
  if (!journal) {
    return;
  }
  const steps = new Set(journal.steps ?? []);
  steps.add(step);
  writeReleaseJournal(path, { ...journal, steps: [...steps] });
}

export function markReleaseRolled(path: string): void {
  const journal = readReleaseJournal(path);
  if (journal) {
    writeReleaseJournal(path, {
      ...journal,
      rolledAt: new Date().toISOString(),
    });
  }
}

/** Reconcile the checkpoint after both nodes are independently verified. */
export function markReleaseVerified(
  journal: ReleaseJournal,
  verifiedAt: string,
): ReleaseJournal {
  return {
    ...journal,
    rolledAt: journal.rolledAt ?? verifiedAt,
    verifiedAt,
  };
}
