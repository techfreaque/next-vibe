/**
 * Lead retention selection: only components of plain, never-linked visitor
 * leads whose every activity signal is older than 12 months are deleted.
 */
import { describe, expect, it } from "bun:test";

import {
  classifyComponent,
  classifyLead,
  groupLeadComponents,
  type LeadRetentionFacts,
  LeadRetentionVerdict,
  leadRetentionCutoff,
  planDeleteBatches,
} from "./selection";

const NOW = new Date("2026-11-30T00:00:00.000Z");
const CUTOFF = leadRetentionCutoff(NOW);
const OLD = CUTOFF.getTime() - 60_000;
const FRESH = CUTOFF.getTime() + 60_000;

const A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const B = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const C = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";

function facts(overrides: Partial<LeadRetentionFacts> = {}): LeadRetentionFacts {
  return {
    leadId: A,
    guestRecord: true,
    newsletter: false,
    paidCredits: false,
    crm: false,
    published: false,
    lastActivityMs: OLD,
    ...overrides,
  };
}

describe("leadRetentionCutoff", () => {
  it("goes back 12 calendar months", () => {
    expect(CUTOFF.toISOString()).toBe("2025-11-30T00:00:00.000Z");
    expect(
      leadRetentionCutoff(new Date("2026-03-31T12:30:00.000Z")).toISOString(),
    ).toBe("2025-03-31T12:30:00.000Z");
  });

  it("clamps to the end of a shorter target month", () => {
    expect(
      leadRetentionCutoff(new Date("2024-02-29T06:00:00.000Z")).toISOString(),
    ).toBe("2023-02-28T06:00:00.000Z");
    expect(
      leadRetentionCutoff(
        new Date("2026-05-31T00:00:00.000Z"),
        3,
      ).toISOString(),
    ).toBe("2026-02-28T00:00:00.000Z");
  });
});

describe("groupLeadComponents", () => {
  it("collapses roots of one component and spreads the account link", () => {
    const byRoot = groupLeadComponents([
      { root_id: A, lead_id: A, account_linked: false },
      { root_id: A, lead_id: B, account_linked: true },
      { root_id: B, lead_id: B, account_linked: true },
      { root_id: B, lead_id: A, account_linked: false },
      { root_id: C.toUpperCase(), lead_id: C.toUpperCase(), account_linked: false },
    ]);
    const ab = byRoot.get(A);
    expect(ab).toBe(byRoot.get(B));
    expect(ab).toEqual({ members: [A, B], accountLinked: true });
    expect(byRoot.get(C)).toEqual({ members: [C], accountLinked: false });
  });
});

describe("classifyLead", () => {
  it("deletes an old plain visitor", () => {
    expect(classifyLead(facts(), CUTOFF)).toBe(LeadRetentionVerdict.DELETE);
  });

  it("keeps every protected kind of lead", () => {
    expect(classifyLead(undefined, CUTOFF)).toBe(LeadRetentionVerdict.CHANGED);
    expect(classifyLead(facts({ guestRecord: false }), CUTOFF)).toBe(
      LeadRetentionVerdict.NOT_GUEST,
    );
    expect(classifyLead(facts({ newsletter: true }), CUTOFF)).toBe(
      LeadRetentionVerdict.NEWSLETTER,
    );
    expect(classifyLead(facts({ paidCredits: true }), CUTOFF)).toBe(
      LeadRetentionVerdict.PAID_CREDITS,
    );
    expect(classifyLead(facts({ crm: true }), CUTOFF)).toBe(
      LeadRetentionVerdict.CRM,
    );
    expect(classifyLead(facts({ published: true }), CUTOFF)).toBe(
      LeadRetentionVerdict.PUBLISHED,
    );
  });

  it("treats recent, exactly-at-cutoff and unknown activity as recent", () => {
    for (const lastActivityMs of [FRESH, CUTOFF.getTime(), null, Number.NaN]) {
      expect(classifyLead(facts({ lastActivityMs }), CUTOFF)).toBe(
        LeadRetentionVerdict.RECENT_ACTIVITY,
      );
    }
  });
});

describe("classifyComponent", () => {
  const all = new Map([
    [A, facts({ leadId: A })],
    [B, facts({ leadId: B })],
    [C, facts({ leadId: C, lastActivityMs: FRESH })],
  ]);

  it("deletes a component only when every member qualifies", () => {
    expect(
      classifyComponent({ members: [A, B], accountLinked: false }, all, CUTOFF, 10),
    ).toBe(LeadRetentionVerdict.DELETE);
    expect(
      classifyComponent(
        { members: [A, B, C], accountLinked: false },
        all,
        CUTOFF,
        10,
      ),
    ).toBe(LeadRetentionVerdict.RECENT_ACTIVITY);
  });

  it("keeps linked, oversized, empty and partially unknown components", () => {
    expect(
      classifyComponent({ members: [A], accountLinked: true }, all, CUTOFF, 10),
    ).toBe(LeadRetentionVerdict.ACCOUNT_LINKED);
    expect(
      classifyComponent({ members: [A, B], accountLinked: false }, all, CUTOFF, 1),
    ).toBe(LeadRetentionVerdict.COMPONENT_TOO_LARGE);
    expect(
      classifyComponent({ members: [], accountLinked: false }, all, CUTOFF, 10),
    ).toBe(LeadRetentionVerdict.CHANGED);
    expect(
      classifyComponent(
        { members: [A, "dddddddd-dddd-4ddd-8ddd-dddddddddddd"], accountLinked: false },
        all,
        CUTOFF,
        10,
      ),
    ).toBe(LeadRetentionVerdict.CHANGED);
  });
});

describe("planDeleteBatches", () => {
  it("packs components up to the chunk size without splitting them", () => {
    const one = { members: [A], accountLinked: false };
    const two = { members: [B, C], accountLinked: false };
    const batches = planDeleteBatches([one, two, one, one], 2);
    expect(batches.map((batch) => batch.length)).toEqual([1, 1, 2]);
    expect(planDeleteBatches([two], 1)).toEqual([[two]]);
    expect(planDeleteBatches([], 5)).toEqual([]);
  });
});
