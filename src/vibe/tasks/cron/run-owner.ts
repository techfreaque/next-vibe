/**
 * Which process holds a RUNNING task row.
 *
 * Prod 2026-12-18 17:21: a node's server process crashed while it held the
 * forum-host ai-run and an escalated tool task. The rows stayed RUNNING
 * until the watchdog's duration limits stopped them 16 and 34 minutes later.
 * Each claim now records `<hostname>|<process identity>`; a booting process
 * stops the rows of its own node whose owning process is gone.
 *
 * HA safety: only rows with this node's hostname are judged. Hostname is the
 * container id in prod, so a peer node or the old container of a rolling
 * deploy is never touched, and within one host/container the pid namespace
 * is shared, so the liveness probe is valid (Atlas, Hermes dev and Hermes
 * prod on one machine probe each other's pids correctly).
 */

import "server-only";

import { hostname } from "node:os";

import {
  isProcessLive,
  processIdentity,
} from "../../agent/ai-stream/providers/native-agent/supervision/process-identity";

const OWNER_SEPARATOR = "|";

const NODE = ((): string => {
  try {
    return hostname();
  } catch {
    return "unknown";
  }
})();

/** The owner value this process writes when it claims a run. */
export const TASK_RUN_OWNER = `${NODE}${OWNER_SEPARATOR}${processIdentity(process.pid)}`;

/** This node's hostname, as written in the owner value. */
export const TASK_RUN_NODE = NODE;

/** Rows whose owner starts with this prefix belong to this node. */
export const TASK_RUN_NODE_PREFIX = `${NODE}${OWNER_SEPARATOR}`;

/**
 * True only when the row is provably orphaned on this node: written by this
 * node, not by this process, and its process is no longer alive.
 */
export function isOrphanedOnThisNode(
  owner: string | null,
  probe: (identity: string) => boolean = isProcessLive,
): boolean {
  if (!owner || owner === TASK_RUN_OWNER) {
    return false;
  }
  if (!owner.startsWith(TASK_RUN_NODE_PREFIX)) {
    return false;
  }
  return !probe(owner.slice(TASK_RUN_NODE_PREFIX.length));
}
