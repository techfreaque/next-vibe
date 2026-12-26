/**
 * Idempotency for incognito sends. Incognito messages are never stored, so the
 * stored-message check that makes a resent send safe cannot see them. The
 * browser sends an incognito send again, unchanged, when its upload died on
 * the wire (prod a_YdKZQAtIFQSIjI: 1 MB form-data POSTs, "Load failed"). If
 * the first copy did arrive, this claim answers the copy as accepted instead
 * of starting a second run (and a second charge).
 *
 * The claim is shared across HA nodes through Redis (SET NX with a TTL) when
 * the instance runs its realtime layer on Redis; a resend can land on the
 * other node. Without Redis, or while Redis is unreachable, the claim falls
 * back to this process.
 */

import "server-only";

import { DefaultFolderId } from "../../../../core/execution-context";
import {
  createSharedExpiryStore,
  realtimeRedisKv,
  type SharedExpiryStore,
} from "../../../../realtime/shared-expiry-store";
import {
  INCOGNITO_SEND_CLAIM_TTL_MS,
  storesUserMessage,
} from "../../stream/constants";

const KEY_PREFIX = "ai-stream:incognito-send:";

/** Claims a key once across all nodes; false when it already exists. */
export interface SendClaimStore {
  claim(key: string, ttlMs: number): Promise<boolean>;
}

// The shared expiry store (realtime/shared-expiry-store.ts): SET NX in Redis
// across nodes, this process's copy without Redis or while it is down.
function createDefaultStore(): SharedExpiryStore {
  return createSharedExpiryStore(KEY_PREFIX, realtimeRedisKv);
}

let sharedClaims = createDefaultStore();

const defaultStore: SendClaimStore = {
  claim(key, ttlMs) {
    const now = Date.now();
    return sharedClaims.claim(key, now + ttlMs, now);
  },
};

/**
 * Claims an incognito send. Resolves true when this userMessageId was already
 * claimed by the same owner on any node (a duplicate copy), false for the
 * first copy and for every request that is not an incognito send.
 */
export async function isDuplicateIncognitoSend(
  data: {
    operation?: string | null;
    rootFolderId?: string | null;
    threadId?: string | null;
    userMessageId?: string | null;
  },
  ownerKey: string,
  store: SendClaimStore = defaultStore,
): Promise<boolean> {
  if (
    !storesUserMessage(data.operation) ||
    data.rootFolderId !== DefaultFolderId.INCOGNITO ||
    !data.threadId ||
    !data.userMessageId
  ) {
    return false;
  }
  const key = `${ownerKey}:${data.threadId}:${data.userMessageId}`;
  return !(await store.claim(key, INCOGNITO_SEND_CLAIM_TTL_MS));
}

export function resetIncognitoSendClaimsForTest(): void {
  sharedClaims = createDefaultStore();
}
