/**
 * Pair rollback for `vibe ops-deploy --mode=rollback`: which nodes go back to
 * which recorded image, and in what order traffic moves. Every step re-reads
 * the pair, so an interrupted rollback continues from what the nodes run now.
 * repository.ts supplies the ha-node-drain.sh steps.
 */

import {
  type AppliedMigrationRow,
  type JournaledMigration,
  matchMigrations,
} from "next-vibe/database/migrate/journal";
import { healthRevisionSchema } from "next-vibe/platforms/web/health/constants";
import { z } from "zod";

export type HaNode = "s1" | "s2";
export const HA_NODES: readonly HaNode[] = ["s1", "s2"];

export interface NodeInspection {
  running: { id: string; revision: string; state: string };
  /** The recorded rollback image. Null when missing or without a revision. */
  rollback: { id: string; revision: string } | null;
  /** This node's own Caddy hands its traffic to the peer (deploy drain). */
  drained: boolean;
  /** Every migration this node's database has applied. Null when unreadable. */
  applied: AppliedMigrationRow[] | null;
}

export type PairInspection = Record<HaNode, NodeInspection | null>;

const imageIdSchema = z.string().regex(/^sha256:[a-f0-9]{64}$/u);

export const rollbackNodeSchema = z.object({
  fromImage: imageIdSchema,
  fromRevision: healthRevisionSchema,
  toImage: imageIdSchema,
});

export type RollbackNodes = Partial<
  Record<HaNode, z.infer<typeof rollbackNodeSchema>>
>;

export type RollbackRefusal =
  | "nodeUnavailable"
  | "noRollbackImage"
  | "rollbackIsRunning"
  | "rollbackAmbiguous";

export type RollbackFailure =
  | "nodeUnavailable"
  | "rollbackChanged"
  | "rollbackFailed";

export type RollbackPlan =
  | { ok: true; revision: string; nodes: RollbackNodes }
  | { ok: false; reason: RollbackRefusal };

const appliedRowsSchema = z.array(
  z.object({ hash: z.string(), createdAt: z.number() }),
);

function parseAppliedRows(json: string | undefined): AppliedMigrationRow[] | null {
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

  const nodes: RollbackNodes = {};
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

function isStopped(state: string): boolean {
  return state === "exited" || state === "dead";
}

/** True while every node runs an image this rollback started from or ends on. */
export function rollbackStillApplies(
  revision: string,
  nodes: RollbackNodes,
  pair: PairInspection,
): boolean {
  return HA_NODES.every((node) => {
    const running = pair[node]?.running;
    const step = nodes[node];
    if (!running) {
      return false;
    }
    return step
      ? running.id === step.fromImage || running.id === step.toImage
      : running.revision === revision;
  });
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

/** One node step per call. False = the step failed and logged why. */
export interface RollbackSteps {
  read: () => Promise<PairInspection>;
  /** Take a serving node out of rotation while its peer serves. */
  drain: (node: HaNode, alreadyDrained: boolean) => Promise<boolean>;
  /** Restored node takes the traffic, the other one leaves rotation. */
  swap: (from: HaNode, to: HaNode) => Promise<boolean>;
  restore: (
    node: HaNode,
    step: z.infer<typeof rollbackNodeSchema>,
  ) => Promise<boolean>;
  /** Put a node that failed before its recreate back into rotation. */
  recover: (node: HaNode) => Promise<void>;
  undrain: (node: HaNode) => Promise<boolean>;
}

/** Null = every planned node runs the target and is back in rotation. */
export async function runRollback(
  revision: string,
  nodes: RollbackNodes,
  steps: RollbackSteps,
): Promise<RollbackFailure | null> {
  const attempted = new Set<HaNode>();
  for (;;) {
    const pair = await steps.read();
    if (!pair.s1 || !pair.s2) {
      return "nodeUnavailable";
    }
    if (!rollbackStillApplies(revision, nodes, pair)) {
      return "rollbackChanged";
    }
    const state = { s1: pair.s1, s2: pair.s2 };
    const onTarget = (node: HaNode): boolean =>
      !isStopped(state[node].running.state) &&
      state[node].running.id ===
        (nodes[node]?.toImage ?? state[node].running.id);
    const pending = HA_NODES.filter((node) => !onTarget(node));
    // A node that serves nobody goes first: the other one keeps the traffic.
    const next =
      pending.find((node) => isStopped(state[node].running.state)) ??
      pending.find((node) => state[node].drained) ??
      pending[0];
    if (!next) {
      break;
    }
    const step = nodes[next];
    if (!step) {
      // The healthy peer stopped after the plan was made.
      return "rollbackChanged";
    }
    if (attempted.has(next)) {
      return "rollbackFailed";
    }
    attempted.add(next);

    const peer = next === "s1" ? "s2" : "s1";
    // Only a peer this rollback restored may be put back by it. Any other
    // drained peer makes the drain preflight refuse.
    const restoredPeerWaits =
      nodes[peer] !== undefined && onTarget(peer) && state[peer].drained;
    if (isStopped(state[next].running.state)) {
      if (restoredPeerWaits && !(await steps.undrain(peer))) {
        return "rollbackFailed";
      }
    } else {
      const moved =
        restoredPeerWaits && !state[next].drained
          ? await steps.swap(peer, next)
          : await steps.drain(next, state[next].drained);
      if (!moved) {
        return "rollbackFailed";
      }
    }
    if (!(await steps.restore(next, step))) {
      // With the peer already on the target, this node stays out of rotation
      // so the pair never serves two builds.
      if (!onTarget(peer) && !state[next].drained) {
        await steps.recover(next);
      }
      return "rollbackFailed";
    }
  }
  for (const node of HA_NODES) {
    if (nodes[node] && !(await steps.undrain(node))) {
      return "rollbackFailed";
    }
  }
  return null;
}
