/**
 * Idempotency for incognito sends. Incognito messages are never stored, so the
 * stored-message check that makes a resent send safe cannot see them. The
 * browser sends an incognito send again, unchanged, when its upload died on
 * the wire (prod a_YdKZQAtIFQSIjI: 1 MB form-data POSTs, "Load failed"). If
 * the first copy did arrive, this claim answers the copy as accepted instead
 * of starting a second run (and a second charge).
 *
 * Process-local on purpose: a resend goes to the same edge-selected node in
 * practice, and a miss only costs the run the lost response already paid for.
 */

import { DefaultFolderId } from "../../../../core/execution-context";

/** Longer than any upload plus the client's wait for the admission proof. */
const CLAIM_TTL_MS = 10 * 60 * 1000;
const MAX_CLAIMS = 5000;

const claims = new Map<string, number>();

function prune(now: number): void {
  for (const [key, claimedAt] of claims) {
    if (now - claimedAt <= CLAIM_TTL_MS && claims.size <= MAX_CLAIMS) {
      break;
    }
    claims.delete(key);
  }
}

/**
 * Claims an incognito send. Returns true when this userMessageId was already
 * claimed by the same owner (a duplicate copy), false for the first copy and
 * for every request that is not an incognito send.
 */
export function isDuplicateIncognitoSend(
  data: {
    operation?: string | null;
    rootFolderId?: string | null;
    threadId?: string | null;
    userMessageId?: string | null;
  },
  ownerKey: string,
  now: number = Date.now(),
): boolean {
  if (
    data.operation !== "send" ||
    data.rootFolderId !== DefaultFolderId.INCOGNITO ||
    !data.threadId ||
    !data.userMessageId
  ) {
    return false;
  }
  prune(now);
  const key = `${ownerKey}:${data.threadId}:${data.userMessageId}`;
  const claimedAt = claims.get(key);
  if (claimedAt !== undefined && now - claimedAt <= CLAIM_TTL_MS) {
    return true;
  }
  claims.set(key, now);
  return false;
}

export function resetIncognitoSendClaimsForTest(): void {
  claims.clear();
}
