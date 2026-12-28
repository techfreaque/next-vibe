import "server-only";

import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

import {
  type AppliedMigrationRow,
  type JournaledMigration,
  matchMigrations,
} from "next-vibe/database/migrate/match";
import type { EndpointLogger } from "next-vibe/logger/types";

import { imagePushEnv } from "../../image-push/env";
import type { HaDeployConfig } from "../../image-push/ha-config";
import { ImagePushRepository } from "../../image-push/repository";
import { execOpsCommand } from "../source-reader";

/** Why a rollout may not start, with what it concerns. */
export type RolloutRefusal = {
  reason:
    | "held"
    | "commitMissing"
    | "heldCommitPresent"
    | "migrationsMissing"
    | "migrationsUnexpected"
    | "nodeUnavailable";
  details: string[];
};

/** The owner's stop: while this file exists nothing rolls out. */
export function releaseHold(root: string): RolloutRefusal | null {
  const hold = imagePushEnv.VIBE_OPS_DEPLOY_HOLD;
  const path = hold && resolve(root, hold);
  return path && existsSync(path)
    ? { reason: "held", details: [readFileSync(path, "utf8").trim()] }
    : null;
}

/** Commits as typed: separated by commas or spaces. */
function commitList(value: string | undefined): string[] {
  return (value ?? "").split(/[\s,]+/u).filter(Boolean);
}

export type GitCommand = (args: string[]) => Promise<string>;

/** Checks which commits the release contains. A reverted commit counts as absent. */
export async function commitRefusal(
  git: GitCommand,
  revision: string,
  expected: { includes?: string; excludes?: string },
): Promise<RolloutRefusal | null> {
  async function contains(commit: string): Promise<boolean> {
    // An unknown commit rejects here: a typing error must not pass as "absent".
    const sha = (
      await git([
        "rev-parse",
        "--verify",
        "--end-of-options",
        `${commit}^{commit}`,
      ])
    ).trim();
    const missing = await git([
      "rev-list",
      "--max-count=1",
      sha,
      `^${revision}`,
    ]);
    if (missing.trim()) {
      return false;
    }
    const reverts = await git([
      "log",
      "--max-count=1",
      "--format=%H",
      "--fixed-strings",
      `--grep=This reverts commit ${sha}`,
      `${sha}..${revision}`,
    ]);
    return !reverts.trim();
  }
  const included = commitList(expected.includes);
  const excluded = commitList(expected.excludes);
  const present = new Set<string>();
  for (const commit of [...included, ...excluded]) {
    if (await contains(commit)) {
      present.add(commit);
    }
  }
  const missing = included.filter((commit) => !present.has(commit));
  if (missing.length > 0) {
    return { reason: "commitMissing", details: missing };
  }
  const held = excluded.filter((commit) => present.has(commit));
  return held.length > 0
    ? { reason: "heldCommitPresent", details: held }
    : null;
}

/** Compares the release's migrations with what the live database has applied. */
export function migrationRefusal(
  release: JournaledMigration[],
  applied: AppliedMigrationRow[],
  expectedNew: number,
): RolloutRefusal | null {
  const { missing, unknown } = matchMigrations(release, applied);
  if (unknown.length > 0) {
    return {
      reason: "migrationsMissing",
      details: unknown.map(({ createdAt }) =>
        new Date(createdAt).toISOString(),
      ),
    };
  }
  return missing.length === expectedNew
    ? null
    : {
        reason: "migrationsUnexpected",
        details: missing.map(({ tag }) => tag),
      };
}

export async function rolloutRefusal(
  params: {
    root: string;
    stateDir: string;
    config: HaDeployConfig;
    revision: string;
    includes?: string;
    excludes?: string;
    newMigrations: number;
  },
  signal: AbortSignal,
): Promise<RolloutRefusal | null> {
  const { root, revision } = params;
  const early =
    releaseHold(root) ??
    (await commitRefusal(
      async (args) =>
        (await execOpsCommand("git", args, { cwd: root, signal })).stdout,
      revision,
      params,
    ));
  if (early) {
    return early;
  }
  const scripts = mkdtempSync(join(params.stateDir, "preflight-"));
  try {
    if (!ImagePushRepository.exportHaScripts("HEAD", scripts)) {
      return { reason: "nodeUnavailable", details: [] };
    }
    const pair = await ImagePushRepository.inspectPair(params.config, scripts);
    // Both nodes read the same database, one of them replicated.
    const applied = pair.s1?.applied ?? pair.s2?.applied;
    const release = ImagePushRepository.releaseMigrations(
      revision,
      join(scripts, "release"),
    );
    return applied && release
      ? migrationRefusal(release, applied, params.newMigrations)
      : { reason: "nodeUnavailable", details: [] };
  } finally {
    rmSync(scripts, { recursive: true, force: true });
  }
}

export function availableMemoryGb(): number {
  const kilobytes = /^MemAvailable:\s+(\d+) kB$/mu.exec(
    readFileSync("/proc/meminfo", "utf8"),
  )?.[1];
  return Number(kilobytes) / 1024 ** 2;
}

/** The build shares this machine with dev servers and databases: start it with room. */
export async function waitForMemory(
  logger: EndpointLogger,
  signal: AbortSignal,
  needed = imagePushEnv.VIBE_OPS_DEPLOY_FREE_MEMORY_GB,
  available: () => number = availableMemoryGb,
  pollMs = 30_000,
): Promise<void> {
  if (!needed) {
    return;
  }
  for (let waited = false; available() < needed; waited = true) {
    if (!waited) {
      logger.info("Release waits for free memory", {
        neededGb: needed,
        availableGb: Math.floor(available()),
      });
    }
    await delay(pollMs, undefined, { signal });
  }
}

/** Tells other local jobs that a release runs. Returns how to take that back. */
export function announceRelease(root: string): () => void {
  const file = imagePushEnv.VIBE_OPS_DEPLOY_RUNNING;
  if (!file) {
    return () => undefined;
  }
  const path = resolve(root, file);
  writeFileSync(path, `${process.pid}\n`);
  return () => {
    if (
      existsSync(path) &&
      readFileSync(path, "utf8").trim() === String(process.pid)
    ) {
      rmSync(path);
    }
  };
}
