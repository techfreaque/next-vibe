/**
 * One order of steps for everything that changes the app image on both HA
 * nodes: a release, its resume and a rollback. repository.ts supplies the
 * ha-node-drain.sh steps.
 */

import { healthRevisionSchema } from "next-vibe/platforms/web/health/constants";
import { z } from "zod";

import type { AppliedMigrationRow } from "../../database/migrate/match";

export type HaNode = "s1" | "s2";
export const HA_NODES: readonly HaNode[] = ["s1", "s2"];

export interface NodeInspection {
  running: { id: string; revision: string; state: string };
  /** The recorded rollback image. Null when missing or without a revision. */
  rollback: { id: string; revision: string } | null;
  /** This node's own Caddy hands its traffic to the peer (deploy drain). */
  drained: boolean;
  /** Nodes this box keeps out of its DNS zone (`drain.<node>`). */
  zoneDrains: HaNode[];
  /** Every migration this node's database has applied. Null when unreadable. */
  applied: AppliedMigrationRow[] | null;
}

export type PairInspection = Record<HaNode, NodeInspection | null>;

export const imageIdSchema = z.string().regex(/^sha256:[a-f0-9]{64}$/u);

export const rollNodeSchema = z.object({
  fromImage: imageIdSchema,
  fromRevision: healthRevisionSchema,
  toImage: imageIdSchema,
});

export type RollNodes = Partial<Record<HaNode, z.infer<typeof rollNodeSchema>>>;

/** Why a pair roll stopped. The steps log their own causes. */
export type PairRollFailure = "nodeUnavailable" | "changed" | "stepFailed";

export function isStopped(state: string): boolean {
  return state === "exited" || state === "dead";
}

/**
 * True while any part of the drain is left: the node's own Caddy flag or its
 * DNS drain on either box. A stop between two steps leaves only some of them.
 */
function outOfRotation(
  node: HaNode,
  pair: Record<HaNode, NodeInspection>,
): boolean {
  return (
    pair[node].drained ||
    HA_NODES.some((box) => pair[box].zoneDrains.includes(node))
  );
}

function releaseStep(
  { running }: NodeInspection,
  toImage: string,
): z.infer<typeof rollNodeSchema> {
  return {
    fromImage: running.id,
    fromRevision: running.revision,
    toImage,
  };
}

/**
 * A release covers both nodes, also one that already runs the image: an
 * interrupted roll may have left it out of rotation. Null = unreadable.
 */
export function planRelease(
  { s1, s2 }: PairInspection,
  images: Record<HaNode, string>,
): RollNodes | null {
  return s1 && s2
    ? { s1: releaseStep(s1, images.s1), s2: releaseStep(s2, images.s2) }
    : null;
}

/** True while every node runs an image this roll started from or ends on. */
export function rollStillApplies(
  revision: string,
  nodes: RollNodes,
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

/** One node step per call. False = the step failed and logged why. */
export interface PairRollSteps {
  read: () => Promise<PairInspection>;
  /** Take a serving node out of rotation while its peer serves. */
  drain: (node: HaNode, alreadyDrained: boolean) => Promise<boolean>;
  /** The rolled node takes the traffic, the other one leaves rotation. */
  swap: (from: HaNode, to: HaNode) => Promise<boolean>;
  restore: (
    node: HaNode,
    step: z.infer<typeof rollNodeSchema>,
  ) => Promise<boolean>;
  /** Put a node that failed before its recreate back into rotation. */
  recover: (node: HaNode) => Promise<void>;
  undrain: (node: HaNode) => Promise<boolean>;
}

/**
 * Asks before a node leaves rotation. After a refused swap the rolled node
 * serves again beside its peer, so an outage of one of them stays harmless.
 */
export function guardDrains(
  steps: Pick<PairRollSteps, "drain" | "swap" | "undrain">,
  mayDrain: () => Promise<boolean>,
): Pick<PairRollSteps, "drain" | "swap"> {
  return {
    drain: async (node, alreadyDrained) =>
      (await mayDrain()) && (await steps.drain(node, alreadyDrained)),
    swap: async (from, to) => {
      if (await mayDrain()) {
        return await steps.swap(from, to);
      }
      await steps.undrain(from);
      return false;
    },
  };
}

/**
 * Rolls the planned nodes one at a time. Every round reads both nodes again,
 * so it starts wherever an interrupted run stopped: a node on its target image
 * is left alone, and one that is out of rotation is finished first.
 * Null = every planned node runs the target and is back in rotation.
 */
export async function runPairRoll(
  revision: string,
  nodes: RollNodes,
  steps: PairRollSteps,
): Promise<PairRollFailure | null> {
  const attempted = new Set<HaNode>();
  for (;;) {
    const pair = await steps.read();
    if (!pair.s1 || !pair.s2) {
      return "nodeUnavailable";
    }
    if (!rollStillApplies(revision, nodes, pair)) {
      return "changed";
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
      pending.find((node) => outOfRotation(node, state)) ??
      pending[0];
    if (!next) {
      // A node that already serves its own traffic needs no step.
      for (const node of HA_NODES) {
        if (
          nodes[node] &&
          outOfRotation(node, state) &&
          !(await steps.undrain(node))
        ) {
          return "stepFailed";
        }
      }
      return null;
    }
    const step = nodes[next];
    if (!step) {
      // The healthy peer stopped after the plan was made.
      return "changed";
    }
    if (attempted.has(next)) {
      return "stepFailed";
    }
    attempted.add(next);

    const peer = next === "s1" ? "s2" : "s1";
    const drained = outOfRotation(next, state);
    // Only a peer this roll covers may be put back by it. Any other drained
    // peer makes the drain preflight refuse.
    const rolledPeerWaits =
      nodes[peer] !== undefined && onTarget(peer) && outOfRotation(peer, state);
    if (isStopped(state[next].running.state)) {
      if (rolledPeerWaits && !(await steps.undrain(peer))) {
        return "stepFailed";
      }
    } else {
      // The swap also settles a pair whose earlier swap stopped half way,
      // with each box still holding the other node's drain.
      const moved = rolledPeerWaits
        ? await steps.swap(peer, next)
        : await steps.drain(next, drained);
      if (!moved) {
        return "stepFailed";
      }
    }
    if (!(await steps.restore(next, step))) {
      // With the peer already on the target, this node stays out of rotation
      // so the pair never serves two builds.
      if (!onTarget(peer) && !drained) {
        await steps.recover(next);
      }
      return "stepFailed";
    }
  }
}
