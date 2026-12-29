/**
 * AI/ML API end-user blocks, shared across HA nodes. AI/ML API answers 403
 * "requests for this end user ... are blocked until <ISO time>" for the hashed
 * end-user id we send (aimlapi-safety-identifier.ts). A block kept only in
 * one process let the other node send a request that was sure to fail
 * (prod YAsJZxK6li3wvahr, 2026-12-15). The block is a shared expiry key
 * (realtime/shared-expiry-store.ts) under the hashed id, valid until the
 * provider's until-time.
 */

import "server-only";

import {
  createSharedExpiryStore,
  realtimeRedisKv,
  type SharedExpiryKv,
} from "../../../../realtime/shared-expiry-store";

const KEY_PREFIX = "aimlapi:end-user-block:";

/** The key-value calls the block needs (ioredis in production). */
export type EndUserBlockKv = SharedExpiryKv;

export interface EndUserBlockStore {
  /** Epoch ms until which this end user is blocked, or undefined. */
  blockedUntil(endUserId: string, now: number): Promise<number | undefined>;
  record(endUserId: string, until: number, now: number): Promise<void>;
}

export function createEndUserBlockStore(
  kv: () => EndUserBlockKv | undefined,
): EndUserBlockStore {
  const store = createSharedExpiryStore(KEY_PREFIX, kv);
  return {
    blockedUntil: (endUserId, now) => store.until(endUserId, now),
    record: (endUserId, until, now) => store.record(endUserId, until, now),
  };
}

export const aimlapiEndUserBlocks: EndUserBlockStore =
  createEndUserBlockStore(realtimeRedisKv);
