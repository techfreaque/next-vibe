import { describe, expect, it } from "bun:test";

import {
  BARE_ID_WINDOW_MS,
  decideVisitor,
  EXCHANGE_GRACE_MS,
  type NewVisitorReason,
  type VisitorDecision,
  type VisitorEvidence,
  type VisitorFacts,
} from "./visitor-identity";

const leadId = crypto.randomUUID();
const userId = crypto.randomUUID();
const start = new Date("2027-01-10T00:00:00Z");
const during = new Date(start.getTime() + 60_000);
const client = { networkHash: "net-a", browser: "firefox" };
const exchange = { at: during, ...client };

function decide(
  evidence: Partial<VisitorEvidence>,
  facts: Partial<VisitorFacts> | null = {},
  now = during,
  startedAt: Date | null = start,
): VisitorDecision {
  return decideVisitor(
    { pass: null, bareLeadId: null, sessionUserId: null, client, ...evidence },
    facts && {
      passVersion: 1,
      passSeenAt: null,
      linkedUserIds: [],
      hasEmail: false,
      exchange: null,
      ...facts,
    },
    startedAt,
    now,
  );
}

const bare = { bareLeadId: leadId };
const fresh = (
  reason: NewVisitorReason,
  attributionFrom: string | null = leadId,
): VisitorDecision => ({ kind: "new", reason, attributionFrom });

describe("visitor pass", () => {
  it("proves the visitor at any time, until its version ends", () => {
    const pass = { leadId, version: 1 };
    const later = new Date(start.getTime() + 10 * BARE_ID_WINDOW_MS);
    for (const startedAt of [null, start]) {
      expect(decide({ pass }, {}, later, startedAt)).toEqual({
        kind: "proven",
        leadId,
      });
    }
    // Not even with the bare id next to it, and not before the start.
    for (const startedAt of [null, start]) {
      expect(
        decide({ pass, ...bare }, { passVersion: 2 }, during, startedAt),
      ).toEqual(fresh("ended-pass"));
    }
  });
});

describe("bare id", () => {
  it("still works before the start, without earning a pass", () => {
    const before = new Date(start.getTime() - 1);
    for (const facts of [{}, { linkedUserIds: [userId] }, { hasEmail: true }]) {
      expect(decide(bare, facts, during, null)).toEqual({
        kind: "bare",
        leadId,
      });
      expect(decide(bare, facts, before)).toEqual({ kind: "bare", leadId });
    }
  });

  it("becomes a pass for the signed-in account it belongs to", () => {
    const session = { ...bare, sessionUserId: userId };
    const issued: VisitorDecision = { kind: "issue", leadId, reason: "signed-in" };
    const after = new Date(start.getTime() + 2 * BARE_ID_WINDOW_MS);
    expect(decide(session, { linkedUserIds: [userId] })).toEqual(issued);
    expect(decide(session, { linkedUserIds: [userId] }, after)).toEqual(issued);
    for (const facts of [{}, { linkedUserIds: ["somebody-else"] }, null]) {
      expect(decide(session, facts)).toEqual({ kind: "account", userId });
    }
  });

  it("opens nothing of an account or a person we mailed", () => {
    expect(decide(bare, { linkedUserIds: [userId] })).toEqual(
      fresh("account-id"),
    );
    expect(decide(bare, { hasEmail: true })).toEqual(fresh("has-email"));
  });

  it("is exchanged once for a guest without an address", () => {
    expect(decide(bare)).toEqual({ kind: "issue", leadId, reason: "exchange" });
    for (const other of [
      { ...client, networkHash: "net-b" },
      { ...client, browser: "chrome" },
    ]) {
      expect(decide({ ...bare, client: other }, { exchange })).toEqual(
        fresh("already-exchanged"),
      );
    }
  });

  it("allows the same browser to repeat a lost or parallel exchange", () => {
    const again: VisitorDecision = { kind: "issue", leadId, reason: "same-exchange" };
    const nextWeek = new Date(during.getTime() + 7 * 24 * 60 * 60 * 1000);
    expect(decide(bare, { exchange }, nextWeek)).toEqual(again);
    const seen = { exchange, passSeenAt: during };
    const grace = during.getTime() + EXCHANGE_GRACE_MS;
    expect(decide(bare, seen, new Date(grace))).toEqual(again);
    expect(decide(bare, seen, new Date(grace + 1))).toEqual(
      fresh("already-exchanged"),
    );
  });

  it("works on the last day and not on the day after", () => {
    const end = start.getTime() + BARE_ID_WINDOW_MS;
    expect(decide(bare, {}, new Date(end - 1)).kind).toBe("issue");
    expect(decide(bare, {}, new Date(end))).toEqual(fresh("window-ended"));
    expect(decide(bare, { exchange }, new Date(end))).toEqual(
      fresh("window-ended"),
    );
  });

  it("starts a new visitor for an unknown or missing id", () => {
    expect(decide(bare, null)).toEqual(fresh("unknown-id", null));
    expect(decide({}, null)).toEqual(fresh("no-id", null));
  });
});
