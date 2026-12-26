import "server-only";

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import type { z } from "zod";

import { releaseJournalSchema } from "./schema";

export type ReleaseJournal = z.infer<typeof releaseJournalSchema>;
export type ReleaseStep = NonNullable<ReleaseJournal["steps"]>[number];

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

export function writeReleaseJournal(
  path: string,
  journal: ReleaseJournal,
): void {
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const pending = `${path}.${process.pid}.pending`;
  writeFileSync(pending, JSON.stringify(journal), { mode: 0o600 });
  renameSync(pending, path);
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
