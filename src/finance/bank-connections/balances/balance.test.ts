import { describe, expect, it } from "bun:test";

import { balanceAmount, pickBankBalance } from "./balance";

describe("bank balance parsing", () => {
  it("normalizes signs and decimals, and refuses what is not an amount", () => {
    expect(balanceAmount("1234.5")).toBe("1234.5000");
    expect(balanceAmount("+20")).toBe("20.0000");
    expect(balanceAmount("-0.01")).toBe("-0.0100");
    expect(balanceAmount("15.00", true)).toBe("-15.0000");
    expect(balanceAmount("-15.00", true)).toBe("-15.0000");
    expect(balanceAmount("0.00", true)).toBe("0.0000");
    expect(balanceAmount("007.10")).toBe("7.1000");
    expect(balanceAmount("1,234.50")).toBeUndefined();
    expect(balanceAmount("1.23456")).toBeUndefined();
    expect(balanceAmount("")).toBeUndefined();
  });

  it("prefers the closing booked balance, then booked so far, then expected", () => {
    const today = "2026-12-11";
    const candidates = [
      { type: "XPCD", day: today, amount: "90.00", currency: "EUR" },
      { type: "ITBD", day: today, amount: "100.00", currency: "EUR" },
      { type: "CLAV", day: today, amount: "5000.00", currency: "EUR" },
      { type: "CLBD", day: "2026-12-10", amount: "80.00", currency: "EUR" },
    ];
    expect(pickBankBalance(candidates, "EUR", today)).toEqual({
      day: "2026-12-10",
      amount: "80.0000",
      currency: "EUR",
      type: "CLBD",
    });
    expect(pickBankBalance(candidates.slice(0, 3), "EUR", today)).toEqual({
      day: today,
      amount: "100.0000",
      currency: "EUR",
      type: "ITBD",
    });
    // Available balances include credit lines: never a booked balance.
    expect(pickBankBalance(candidates.slice(2, 3), "EUR", today)).toBe(
      undefined,
    );
  });

  it("keeps the feed currency, takes the latest day and never dates past today", () => {
    const today = "2026-12-11";
    expect(
      pickBankBalance(
        [
          { type: "CLBD", day: "2026-12-09", amount: "1", currency: "EUR" },
          { type: "CLBD", day: "2026-12-10", amount: "2", currency: "EUR" },
          { type: "CLBD", day: "2026-12-10", amount: "9", currency: "USD" },
        ],
        "EUR",
        today,
      ),
    ).toMatchObject({ day: "2026-12-10", amount: "2.0000" });
    expect(
      pickBankBalance(
        [{ type: "ITBD", day: "2026-12-12", amount: "3", currency: "EUR" }],
        null,
        today,
      ),
    ).toMatchObject({ day: today });
    expect(
      pickBankBalance(
        [{ type: "ITBD", day: null, amount: "3", currency: "EUR" }],
        "EUR",
        today,
      ),
    ).toMatchObject({ day: today });
    expect(
      pickBankBalance(
        [{ type: "CLBD", day: "2026-12-10", amount: "1", currency: "USD" }],
        "EUR",
        today,
      ),
    ).toBeUndefined();
  });
});
