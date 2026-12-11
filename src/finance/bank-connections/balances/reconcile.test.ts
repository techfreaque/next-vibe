import { describe, expect, it } from "bun:test";

import { type DayTotals, reconcileBalances, reconcilePeriod } from "./reconcile";

const none: DayTotals = {
  ledger: new Map(),
  private: new Map(),
  open: new Map(),
  pending: new Map(),
};

describe("bank balance reconciliation", () => {
  it("explains the bank change with booked, private, open and pending movements", () => {
    const period = reconcilePeriod(
      { day: "2026-12-01", amount: "1000.0000" },
      { day: "2026-12-03", amount: "845.5000" },
      {
        // Day 12-01 belongs to the previous period: the opening balance already includes it.
        ledger: new Map([
          ["2026-12-01", "-999.0000"],
          ["2026-12-02", "-100.0000"],
          ["2026-12-03", "20.0000"],
        ]),
        private: new Map([["2026-12-02", { amount: "-49.5000", count: 3 }]]),
        open: new Map([["2026-12-03", "-15.0000"]]),
        pending: new Map([["2026-12-03", "-10.0000"]]),
      },
    );
    expect(period).toEqual({
      after: "2026-12-01",
      through: "2026-12-03",
      openingBalance: "1000.0000",
      closingBalance: "845.5000",
      bankChange: "-154.5000",
      ledgerChange: "-80.0000",
      privateSum: "-49.5000",
      privateCount: 3,
      openLines: "-15.0000",
      pendingReview: "-10.0000",
      difference: "0.0000",
    });
  });

  it("flags a missing booking as the exact difference", () => {
    const period = reconcilePeriod(
      { day: "2026-12-01", amount: "100.00" },
      { day: "2026-12-02", amount: "70.01" },
      { ...none, ledger: new Map([["2026-12-02", "-20.0000"]]) },
    );
    expect(period?.difference).toBe("-9.9900");
  });

  it("refuses periods that do not move forward or have unreadable balances", () => {
    expect(
      reconcilePeriod(
        { day: "2026-12-02", amount: "1" },
        { day: "2026-12-02", amount: "1" },
        none,
      ),
    ).toBeUndefined();
    expect(
      reconcilePeriod(
        { day: "2026-12-01", amount: "1,00" },
        { day: "2026-12-02", amount: "1" },
        none,
      ),
    ).toBeUndefined();
  });

  it("chains neighbouring balances in day order and totals the whole span", () => {
    const totals: DayTotals = {
      ...none,
      ledger: new Map([
        ["2026-12-02", "10.0000"],
        ["2026-12-04", "5.0000"],
      ]),
      private: new Map([["2026-12-03", { amount: "-2.0000", count: 1 }]]),
    };
    const { periods, total } = reconcileBalances(
      [
        { day: "2026-12-04", amount: "113.0000" },
        { day: "2026-12-01", amount: "100.0000" },
        { day: "2026-12-03", amount: "108.0000" },
      ],
      totals,
    );
    expect(periods.map(({ after, through, difference }) => [after, through, difference])).toEqual([
      ["2026-12-01", "2026-12-03", "0.0000"],
      ["2026-12-03", "2026-12-04", "0.0000"],
    ]);
    expect(total).toMatchObject({
      after: "2026-12-01",
      through: "2026-12-04",
      bankChange: "13.0000",
      ledgerChange: "15.0000",
      privateSum: "-2.0000",
      privateCount: 1,
      difference: "0.0000",
    });
    expect(reconcileBalances([{ day: "2026-12-01", amount: "1" }], totals)).toEqual({
      periods: [],
      total: undefined,
    });
  });
});
