/**
 * At-least-once delivery guard for inbound tool-execute-requests, shared by
 * every node of the instance.
 *
 * The reverse-ws hub can deliver one request to several lingering connector
 * sockets (reconnect churn), and a peer that reconnects to the OTHER HA node
 * redelivers there. Each delivery would run the tool again: a second charge
 * or a second side effect. The guard used to be a Set in this process, so a
 * delivery on the other node ran (Gate 3 sweep, 2026-12-19).
 *
 * One claim per receiving account + peer callId, in Redis (SET NX) when the
 * instance runs its realtime layer on Redis, else in this process:
 * - claim: the first delivery runs; a duplicate on any node is skipped while
 *   the call runs (bounded by RUNNING_MS, the longest an execution holds it).
 * - settle: the call finished; a late redelivery within SETTLED_MS is still a
 *   duplicate. Fixture ids repeat on purpose across test runs, so in
 *   development and test the claim is dropped at once instead.
 * - release: nothing ran (the receiving user could not be resolved).
 */

import "server-only";

import {
  createSharedExpiryStore,
  realtimeRedisKv,
  type SharedExpiryKv,
} from "../../realtime/shared-expiry-store";
import { fixtureIdsAllowed } from "./task-id";

const RUNNING_MS = 6 * 60 * 60 * 1000;
const SETTLED_MS = 10 * 60 * 1000;

export interface IncomingCallClaims {
  /** True for the delivery that should run, false for a duplicate. */
  claim(localUserId: string, callId: string): Promise<boolean>;
  settle(localUserId: string, callId: string): Promise<void>;
  release(localUserId: string, callId: string): Promise<void>;
}

/**
 * Keyed by account too: callIds are peer-chosen, so a bare callId let one
 * account's peer squat another account's id and suppress its delivery.
 */
function key(localUserId: string, callId: string): string {
  return `${localUserId}:${callId}`;
}

export function createIncomingCallClaims(
  kv: () => SharedExpiryKv | undefined,
  options: { keepSettled: () => boolean } = {
    keepSettled: () => !fixtureIdsAllowed(),
  },
): IncomingCallClaims {
  const store = createSharedExpiryStore("execute-tool:incoming-call:", kv);
  return {
    claim: (localUserId, callId) => {
      const now = Date.now();
      return store.claim(key(localUserId, callId), now + RUNNING_MS, now);
    },
    settle: async (localUserId, callId) => {
      if (!options.keepSettled()) {
        await store.forget(key(localUserId, callId));
        return;
      }
      const now = Date.now();
      await store.record(key(localUserId, callId), now + SETTLED_MS, now);
    },
    release: (localUserId, callId) => store.forget(key(localUserId, callId)),
  };
}

export const incomingCallClaims: IncomingCallClaims =
  createIncomingCallClaims(realtimeRedisKv);
