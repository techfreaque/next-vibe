/**
 * Audit controls: deterministic detector tests on synthetic facts (no real
 * suppliers, IBANs or companies). The scan and review endpoints run the same
 * detectors over facts loaded from the ledger and AP bills.
 */

import { describe, expect, it } from "bun:test";

import {
  buildFingerprint,
  detectMarginAndRatioAnomalies,
  detectSupplierIbanChanges,
  detectSuspiciousSupplierPayments,
  detectUnpublishedSupplierIbans,
  detectUnrecordedLiabilities,
  detectUnusualJournalEntries,
  type JournalEntryFact,
  type RatioSnapshot,
  type SupplierBillFact,
} from "./detectors";
import { resolveAuditControlProfile } from "./profile";

const profile = resolveAuditControlProfile("SK");
const companyId = "11111111-1111-4111-8111-111111111111";

function ctx(): {
  companyId: string;
  periodFrom: string;
  periodTo: string;
  currency: string;
  profile: NonNullable<ReturnType<typeof resolveAuditControlProfile>>;
} {
  if (!profile) {
    expect(profile).toBeDefined();
    return ctx();
  }
  return {
    companyId,
    periodFrom: "2026-01-01",
    periodTo: "2026-01-31",
    currency: "EUR",
    profile,
  };
}

function bill(overrides: Partial<SupplierBillFact>): SupplierBillFact {
  return {
    id: crypto.randomUUID(),
    supplierName: "Example Supplies Ltd",
    supplierTaxId: "XX0000000001",
    billNumber: "B-1",
    issueDate: "2026-01-10",
    recordedAt: "2026-01-10T09:00:00.000Z",
    postedDate: "2026-01-10",
    status: "APPROVED",
    currency: "EUR",
    total: 1200,
    iban: "XX00 0000 0000 0000 0001",
    ...overrides,
  };
}

function snapshot(overrides: Partial<RatioSnapshot>): RatioSnapshot {
  return {
    grossMargin: 0.4,
    operatingMargin: 0.2,
    netMargin: 0.15,
    quickRatio: 1.5,
    currentRatio: 2,
    cashRatio: 0.5,
    debtRatio: 0.4,
    equityRatio: 0.6,
    assetTurnover: 1,
    totalEquity: 50_000,
    ...overrides,
  };
}

describe("audit control profile", () => {
  it("has draft profiles for configured countries only", () => {
    expect(profile?.isDraft).toBe(true);
    expect(resolveAuditControlProfile("ZZ")).toBeUndefined();
  });
});

describe("unusual journal entries", () => {
  it("flags a manual weekend entry with a large round amount", () => {
    const entry: JournalEntryFact = {
      id: "e1",
      entryNumber: "JE-2026-0001",
      // 2026-01-10 is a Saturday.
      date: "2026-01-10",
      sourceType: "MANUAL",
      isReversal: false,
      lines: [
        {
          accountId: "a-exp",
          accountCode: "518",
          accountName: "Services",
          accountType: "EXPENSE",
          side: "DEBIT",
          amount: 10_000,
        },
        {
          accountId: "a-bank",
          accountCode: "221",
          accountName: "Bank",
          accountType: "ASSET",
          side: "CREDIT",
          amount: 10_000,
        },
      ],
    };
    const found = detectUnusualJournalEntries({
      ...ctx(),
      entries: [entry, { ...entry, id: "e2", sourceType: "AP_BILL" }],
      history: new Map(),
    });
    expect(found).toHaveLength(1);
    expect(found[0]?.ruleCode).toBe("UNUSUAL_JOURNAL_ENTRY");
    expect(found[0]?.evidence.subKinds).toEqual(
      expect.arrayContaining(["WEEKEND_POSTING", "ROUND_AMOUNT"]),
    );
    expect(found[0]?.evidence.dayOfWeek).toBe("SATURDAY");
  });

  it("ignores an ordinary weekday entry", () => {
    const found = detectUnusualJournalEntries({
      ...ctx(),
      entries: [
        {
          id: "e3",
          entryNumber: "JE-2026-0002",
          date: "2026-01-14",
          sourceType: "MANUAL",
          isReversal: false,
          lines: [
            {
              accountId: "a-exp",
              accountCode: "518",
              accountName: "Services",
              accountType: "EXPENSE",
              side: "DEBIT",
              amount: 123.45,
            },
            {
              accountId: "a-bank",
              accountCode: "221",
              accountName: "Bank",
              accountType: "ASSET",
              side: "CREDIT",
              amount: 123.45,
            },
          ],
        },
      ],
      history: new Map(),
    });
    expect(found).toHaveLength(0);
  });
});

describe("supplier bills", () => {
  it("flags a changed bank account against the earlier approved bill", () => {
    const found = detectSupplierIbanChanges({
      ...ctx(),
      bills: [
        bill({ id: "b1", issueDate: "2025-12-05", billNumber: "B-0" }),
        bill({
          id: "b2",
          issueDate: "2026-01-12",
          billNumber: "B-2",
          iban: "XX00 0000 0000 0000 0999",
        }),
      ],
    });
    expect(found).toHaveLength(1);
    expect(found[0]?.entityId).toBe("b2");
    expect(found[0]?.severity).toBe("HIGH");
  });

  it("flags split bills below the approval limit and same-amount repeats", () => {
    const found = detectSuspiciousSupplierPayments({
      ...ctx(),
      bills: [
        bill({ id: "s1", issueDate: "2026-01-05", total: 3000, billNumber: "S-1" }),
        bill({ id: "s2", issueDate: "2026-01-06", total: 3000, billNumber: "S-2" }),
      ],
    });
    const summaries = found.map((finding) => finding.summary);
    expect(summaries).toContain(
      "findings.SUSPICIOUS_SUPPLIER_PAYMENT.summarySplit",
    );
    expect(summaries).toContain(
      "findings.SUSPICIOUS_SUPPLIER_PAYMENT.summaryDuplicate",
    );
  });

  it("flags a bill dated in the period but recorded after it", () => {
    const found = detectUnrecordedLiabilities({
      ...ctx(),
      bills: [
        bill({
          id: "u1",
          issueDate: "2026-01-28",
          recordedAt: "2026-02-08T10:00:00.000Z",
          postedDate: "2026-02-08",
          total: 800,
        }),
      ],
      bankLines: [],
    });
    expect(found).toHaveLength(1);
    expect(found[0]?.ruleCode).toBe("UNRECORDED_LIABILITY");
  });
});

describe("unpublished supplier bank accounts", () => {
  const published = new Map([
    [
      "v1",
      {
        ibans: ["XX000000000000000001"],
        checkedOn: "2026-01-02",
        partnerIban: null,
      },
    ],
    [
      "v2",
      {
        ibans: ["XX0000000000000000000002"],
        checkedOn: "2026-01-02",
        partnerIban: "XX00 0000 0000 0000 0000 0777",
      },
    ],
  ]);

  it("flags a bill paying an account outside the published list", () => {
    const found = detectUnpublishedSupplierIbans({
      ...ctx(),
      publishedAccounts: published,
      bills: [
        bill({ id: "p1", vendorId: "v1" }),
        bill({ id: "p2", vendorId: "v1", iban: "XX00 0000 0000 0000 0000 0999" }),
        bill({ id: "p3", vendorId: "v2", iban: null }),
        bill({ id: "p4", vendorId: "v3", iban: "XX00 0000 0000 0000 0000 0999" }),
        bill({
          id: "p5",
          vendorId: "v1",
          status: "DRAFT",
          iban: "XX00 0000 0000 0000 0000 0999",
        }),
        bill({
          id: "p6",
          vendorId: "v1",
          issueDate: "2025-12-20",
          iban: "XX00 0000 0000 0000 0000 0999",
        }),
      ],
    });
    expect(found.map((finding) => finding.entityId)).toEqual(["p2", "p3"]);
    expect(found[0]?.ruleCode).toBe("UNPUBLISHED_SUPPLIER_IBAN");
    expect(found[0]?.severity).toBe("HIGH");
    expect(found[0]?.evidence.newIban).toBe("XX0000000000000000000999");
    expect(found[0]?.evidence.verifiedOn).toBe("2026-01-02");
    // The contact's own account is used when the bill names none.
    expect(found[1]?.evidence.newIban).toBe("XX0000000000000000000777");
  });
});

describe("margins and ratios", () => {
  it("flags a margin drop, a weak quick ratio and a ratio jump", () => {
    const found = detectMarginAndRatioAnomalies({
      ...ctx(),
      current: snapshot({ grossMargin: 0.2, quickRatio: 0.6, cashRatio: 0.1 }),
      prior: snapshot({}),
      accountDeltas: [],
    });
    const rules = new Set(found.map((finding) => finding.ruleCode));
    expect(rules.has("MARGIN_DETERIORATION")).toBe(true);
    expect(rules.has("FINANCIAL_WEAKNESS")).toBe(true);
    expect(rules.has("RATIO_ANOMALY")).toBe(true);
  });

  it("stays quiet for a healthy, stable company", () => {
    const found = detectMarginAndRatioAnomalies({
      ...ctx(),
      current: snapshot({}),
      prior: snapshot({}),
      accountDeltas: [],
    });
    expect(found).toHaveLength(0);
  });
});

describe("fingerprints", () => {
  it("are stable per company, rule, period and entity", () => {
    const a = buildFingerprint(companyId, "SUPPLIER_IBAN_CHANGE", "ENTITY", "b2");
    expect(buildFingerprint(companyId, "SUPPLIER_IBAN_CHANGE", "ENTITY", "b2")).toBe(a);
    expect(buildFingerprint(companyId, "SUPPLIER_IBAN_CHANGE", "ENTITY", "b3")).not.toBe(a);
  });
});
