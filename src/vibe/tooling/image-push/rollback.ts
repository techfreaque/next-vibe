/**
 * Pair rollback for `vibe ops-deploy --mode=rollback`: which nodes go back to
 * which recorded image. pair-roll.ts moves the traffic, exactly as it does for
 * a release.
 */

import {
  type AppliedMigrationRow,
  type JournaledMigration,
  matchMigrations,
} from "next-vibe/database/migrate/match";
import { healthRevisionSchema } from "next-vibe/platforms/web/health/constants";
import { z } from "zod";

import {
  HA_NODES,
  type HaNode,
  imageIdSchema,
  isStopped,
  type NodeInspection,
  type PairInspection,
  type PairRollFailure,
  type RollNodes,
} from "./pair-roll";

/** Runs on a node; `--inspect` only reads. */
export const ROLLBACK_SCRIPT = "scripts/ha-rollback-app.sh";

export type RollbackRefusal =
  | "nodeUnavailable"
  | "noRollbackImage"
  | "rollbackIsRunning"
  | "rollbackAmbiguous";

export type RollbackFailure =
  | "nodeUnavailable"
  | "rollbackChanged"
  | "rollbackFailed";

/** The pair roll's outcome in the words of a rollback report. */
export const ROLLBACK_FAILURES: Record<PairRollFailure, RollbackFailure> = {
  nodeUnavailable: "nodeUnavailable",
  changed: "rollbackChanged",
  stepFailed: "rollbackFailed",
};

export type RollbackPlan =
  | { ok: true; revision: string; nodes: RollNodes }
  | { ok: false; reason: RollbackRefusal };

const appliedRowsSchema = z.array(
  z.object({ hash: z.string(), createdAt: z.number() }),
);

function parseAppliedRows(
  json: string | undefined,
): AppliedMigrationRow[] | null {
  try {
    return appliedRowsSchema.parse(JSON.parse(json ?? ""));
  } catch {
    return null;
  }
}

/** Parses `ha-rollback-app.sh --inspect`. */
export function parseNodeInspection(stdout: string): NodeInspection | null {
  const rows = new Map(
    stdout
      .trim()
      .split("\n")
      .map((line): [string, string[]] => {
        const [key = "", ...values] = line.split("\t");
        return [key, values];
      }),
  );
  const [id, revision, state] = rows.get("running") ?? [];
  const [rollbackId, rollbackRevision] = rows.get("rollback") ?? [];
  const [drained] = rows.get("drained") ?? [];
  const [applied] = rows.get("applied") ?? [];
  const [zoneDrains = ""] = rows.get("zoneDrains") ?? [];
  if (
    !state ||
    !rollbackId ||
    !drained ||
    !imageIdSchema.safeParse(id).success ||
    !healthRevisionSchema.safeParse(revision).success
  ) {
    return null;
  }
  return {
    running: { id: id ?? "", revision: revision ?? "", state },
    rollback:
      rollbackRevision &&
      imageIdSchema.safeParse(rollbackId).success &&
      healthRevisionSchema.safeParse(rollbackRevision).success
        ? { id: rollbackId, revision: rollbackRevision }
        : null,
    drained: drained === "yes",
    zoneDrains: HA_NODES.filter((node): node is HaNode =>
      zoneDrains.split(" ").includes(node),
    ),
    applied: parseAppliedRows(applied),
  };
}

/**
 * Picks the release both nodes can end on. With one bad node, that is the
 * release its peer already runs. `requested` names the release explicitly.
 */
export function planRollback(
  pair: PairInspection,
  requested?: string,
): RollbackPlan {
  const { s1, s2 } = pair;
  if (!s1 || !s2) {
    return { ok: false, reason: "nodeUnavailable" };
  }
  let revision = requested;
  if (!revision && s1.running.revision === s2.running.revision) {
    if (!s1.rollback || !s2.rollback) {
      return { ok: false, reason: "noRollbackImage" };
    }
    if (
      s1.rollback.revision === s1.running.revision ||
      s2.rollback.revision === s2.running.revision
    ) {
      return { ok: false, reason: "rollbackIsRunning" };
    }
    if (s1.rollback.revision !== s2.rollback.revision) {
      return { ok: false, reason: "rollbackAmbiguous" };
    }
    revision = s1.rollback.revision;
  }
  if (!revision) {
    const s1ToPeer = s1.rollback?.revision === s2.running.revision;
    const s2ToPeer = s2.rollback?.revision === s1.running.revision;
    if (s1ToPeer === s2ToPeer) {
      return {
        ok: false,
        reason:
          s1.rollback || s2.rollback ? "rollbackAmbiguous" : "noRollbackImage",
      };
    }
    revision = s1ToPeer ? s2.running.revision : s1.running.revision;
  }

  const nodes: RollNodes = {};
  for (const node of HA_NODES) {
    const { running, rollback } = node === "s1" ? s1 : s2;
    const from = { fromImage: running.id, fromRevision: running.revision };
    if (running.revision === revision) {
      // A stopped app on the target release only needs its recreate.
      if (isStopped(running.state)) {
        nodes[node] = { ...from, toImage: running.id };
      }
      continue;
    }
    if (!rollback) {
      return { ok: false, reason: "noRollbackImage" };
    }
    if (rollback.revision !== revision) {
      return { ok: false, reason: "rollbackAmbiguous" };
    }
    nodes[node] = { ...from, toImage: rollback.id };
  }
  return nodes.s1 || nodes.s2
    ? { ok: true, revision, nodes }
    : { ok: false, reason: "rollbackIsRunning" };
}

/**
 * Migrations the database has applied that the target release does not know,
 * matched by identity like the migrator does: a late one can be older than the
 * target's newest. Rows no newer release names are listed by their date.
 * Null = could not be determined.
 */
export function migrationsSince(
  target: JournaledMigration[] | null,
  newer: (JournaledMigration[] | null)[],
  applied: AppliedMigrationRow[] | null,
): string[] | null {
  if (!target || !applied) {
    return null;
  }
  let { unknown } = matchMigrations(target, applied);
  const tags: string[] = [];
  for (const release of newer) {
    const match = matchMigrations(release ?? [], unknown);
    const missing = new Set(match.missing);
    tags.push(
      ...(release ?? [])
        .filter((migration) => !missing.has(migration))
        .map(({ tag }) => tag),
    );
    ({ unknown } = match);
  }
  return [
    ...tags,
    ...unknown.map(({ createdAt }) => new Date(createdAt).toISOString()),
  ];
}
