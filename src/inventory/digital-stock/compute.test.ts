import { describe, expect, it } from "bun:test";

import { monthKeys, walletMonths, walletStatus } from "./compute";

const d = (iso: string): Date => new Date(iso);

describe("walletMonths", () => {
  it("ties measured months to the counted balance and splits receipts from usage", () => {
    const months = walletMonths({
      yearStart: d("2026-01-01T00:00:00Z"),
      until: d("2026-12-11T12:00:00Z"),
      unitUsd: 1,
      topUpMinUnits: 0.5,
      billedTopUps: [{ at: d("2026-04-15T00:00:00Z"), usd: 10 }],
      // Before the first bill: counted. After it: the bill documents it.
      bankTopUps: [
        { at: d("2026-02-12T00:00:00Z"), usd: 10 },
        { at: d("2026-04-15T00:00:00Z"), usd: 10 },
      ],
      ledgerUsage: [{ at: d("2026-05-01T00:00:00Z"), usd: 4 }],
      snapshots: [
        { at: d("2026-11-08T21:00:00Z"), balance: 12 },
        { at: d("2026-11-08T22:00:00Z"), balance: 11 },
        { at: d("2026-11-30T23:00:00Z"), balance: 21 },
        { at: d("2026-12-01T00:00:00Z"), balance: 20.25 },
        { at: d("2026-12-11T11:00:00Z"), balance: 17.5 },
      ],
    });
    expect(months).toHaveLength(12);
    const feb = months[1];
    expect(feb?.receipts).toBe(10);
    expect(feb?.basis).toBe("estimated");
    const apr = months[3];
    expect(apr?.receipts).toBe(10);
    const may = months[4];
    expect(may?.issues).toBe(-4);
    expect(may?.closing).toBe(16);
    const nov = months[10];
    // 12 counted vs 16 running: one counting adjustment of -4.
    expect(nov?.adjustments).toBe(-4);
    expect(nov?.receipts).toBe(10);
    expect(nov?.issues).toBe(-1);
    expect(nov?.closing).toBe(21);
    expect(nov?.basis).toBe("measured");
    const dec = months[11];
    expect(dec?.opening).toBe(21);
    expect(dec?.issues).toBe(-3.5);
    expect(dec?.closing).toBe(17.5);
  });

  it("splits a top-up and usage in the same hour by the provider's usage count", () => {
    const months = walletMonths({
      yearStart: d("2026-01-01T00:00:00Z"),
      until: d("2026-01-31T00:00:00Z"),
      unitUsd: 1,
      topUpMinUnits: 0.5,
      billedTopUps: [],
      bankTopUps: [],
      ledgerUsage: [],
      snapshots: [
        { at: d("2026-01-02T00:00:00Z"), balance: 5 },
        // +10 bought, 7 used in the same hour: balance only rose by 3.
        { at: d("2026-01-02T01:00:00Z"), balance: 8, spend: 7 },
        { at: d("2026-01-02T02:00:00Z"), balance: 6, spend: 2 },
      ],
    });
    expect(months[0]?.receipts).toBe(10);
    expect(months[0]?.issues).toBe(-9);
    expect(months[0]?.closing).toBe(6);
  });

  it("starts plan-credit wallets at their first reading without money history", () => {
    const months = walletMonths({
      yearStart: d("2026-01-01T00:00:00Z"),
      until: d("2026-03-05T00:00:00Z"),
      unitUsd: null,
      topUpMinUnits: 1,
      billedTopUps: [{ at: d("2026-01-10T00:00:00Z"), usd: 20 }],
      bankTopUps: [],
      ledgerUsage: [{ at: d("2026-01-11T00:00:00Z"), usd: 2 }],
      snapshots: [
        { at: d("2026-02-01T00:00:00Z"), balance: 2000 },
        { at: d("2026-03-01T00:00:00Z"), balance: 1950 },
      ],
    });
    expect(months.map((m) => m.closing)).toEqual([0, 2000, 1950]);
    expect(months[1]?.adjustments).toBe(2000);
  });
});

describe("walletStatus", () => {
  it("reads out, low and ok against the reorder point", () => {
    expect(walletStatus(0, 5)).toBe("out");
    expect(walletStatus(4, 5)).toBe("low");
    expect(walletStatus(9, 5)).toBe("ok");
    expect(walletStatus(null, 5)).toBe("unknown");
  });
});

describe("monthKeys", () => {
  it("lists the months of the window", () => {
    expect(
      monthKeys(d("2026-01-01T00:00:00Z"), d("2026-03-02T00:00:00Z")),
    ).toEqual(["2026-01", "2026-02", "2026-03"]);
  });
});
