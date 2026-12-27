/**
 * Decides who a visitor is. A visitor pass or a login proves it; the bare
 * lead id of older cookies does not. For a limited time a bare id can still
 * become a pass, under the rules below. Pure: the caller loads the facts.
 */

import type { VisitorPass } from "./visitor-pass";

/** Bare ids can become a pass for this long after the start. */
export const BARE_ID_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

/** Requests already under way when the pass first came back. */
export const EXCHANGE_GRACE_MS = 2 * 60 * 1000;

/** Coarse and hashed: tells one browser's retry from somebody else. */
export interface VisitorClient {
  networkHash: string;
  browser: string;
}

export interface VisitorFacts {
  /** Raised to end every pass issued before. */
  passVersion: number;
  /** When a pass of this visitor first came back from a browser. */
  passSeenAt: Date | null;
  linkedUserIds: readonly string[];
  /** Mails sent to this address carried the lead id. */
  hasEmail: boolean;
  /** The one exchange of the bare id for a pass. */
  exchange: ({ at: Date } & VisitorClient) | null;
}

export interface VisitorEvidence {
  /** Signature already checked (readVisitorPass). */
  pass: VisitorPass | null;
  /** Lead id from a cookie that proves nothing. */
  bareLeadId: string | null;
  /** Account of a verified session. */
  sessionUserId: string | null;
  client: VisitorClient;
}

export type NewVisitorReason =
  | "no-id"
  | "unknown-id"
  | "account-id"
  | "has-email"
  | "already-exchanged"
  | "window-ended"
  | "ended-pass";

export type VisitorDecision =
  /** The pass is valid: nothing to set. */
  | { kind: "proven"; leadId: string }
  /** Before the start a bare id still works. It never earns a pass by that. */
  | { kind: "bare"; leadId: string }
  /** Proven by login or by the one exchange: set a pass. */
  | {
      kind: "issue";
      leadId: string;
      reason: "signed-in" | "exchange" | "same-exchange";
    }
  /** The login decides; the account's own lead gets the pass. */
  | { kind: "account"; userId: string }
  | {
      kind: "new";
      reason: NewVisitorReason;
      /** Sign-up source and referral carry over from here, nothing else. */
      attributionFrom: string | null;
    };

/** End of the exchange window, computed: nobody has to remember it. */
export function bareIdWindowEnd(startedAt: Date): Date {
  return new Date(startedAt.getTime() + BARE_ID_WINDOW_MS);
}

function isSameExchange(
  facts: VisitorFacts,
  client: VisitorClient,
  now: Date,
): boolean {
  return (
    facts.exchange !== null &&
    facts.exchange.networkHash === client.networkHash &&
    facts.exchange.browser === client.browser &&
    (facts.passSeenAt === null ||
      now.getTime() <= facts.passSeenAt.getTime() + EXCHANGE_GRACE_MS)
  );
}

/**
 * @param facts of the lead the evidence names (the pass's lead when there is
 *   a pass, else the bare id's), null when no such lead exists
 * @param startedAt when bare ids stopped being enough, null = not yet
 */
export function decideVisitor(
  evidence: VisitorEvidence,
  facts: VisitorFacts | null,
  startedAt: Date | null,
  now: Date,
): VisitorDecision {
  const { pass, bareLeadId, sessionUserId, client } = evidence;

  if (pass && facts && pass.version === facts.passVersion) {
    return { kind: "proven", leadId: pass.leadId };
  }
  if (sessionUserId !== null) {
    return !pass && bareLeadId && facts?.linkedUserIds.includes(sessionUserId)
      ? { kind: "issue", leadId: bareLeadId, reason: "signed-in" }
      : { kind: "account", userId: sessionUserId };
  }
  const fresh = (reason: NewVisitorReason): VisitorDecision => ({
    kind: "new",
    reason,
    attributionFrom: facts ? (pass?.leadId ?? bareLeadId) : null,
  });
  // An ended pass never falls back to the bare id sent next to it.
  if (pass) {
    return fresh(facts ? "ended-pass" : "unknown-id");
  }
  if (!bareLeadId) {
    return fresh("no-id");
  }
  if (!facts) {
    return fresh("unknown-id");
  }
  if (startedAt === null || now < startedAt) {
    return { kind: "bare", leadId: bareLeadId };
  }
  if (now >= bareIdWindowEnd(startedAt)) {
    return fresh("window-ended");
  }
  if (facts.linkedUserIds.length > 0) {
    return fresh("account-id");
  }
  if (facts.hasEmail) {
    return fresh("has-email");
  }
  if (facts.exchange === null) {
    return { kind: "issue", leadId: bareLeadId, reason: "exchange" };
  }
  return isSameExchange(facts, client, now)
    ? { kind: "issue", leadId: bareLeadId, reason: "same-exchange" }
    : fresh("already-exchanged");
}
