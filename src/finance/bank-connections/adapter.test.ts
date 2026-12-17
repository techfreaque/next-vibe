import { describe, expect, it } from "bun:test";

import { type BankFeedAdapter, collectBankWindow } from "./adapter";

const period = { from: "2026-01-01", to: "2026-01-31" };
const line = {
  transactionId: "fixture-1",
  bookedDate: "2026-01-14",
  amount: "-12.3000",
  currency: "EUR",
};
describe("bank feed windows", () => {
  it("retains the booked and original amounts across pages", async () => {
    const pages: BankFeedAdapter = {
      readPage: async (_window, cursor) =>
        cursor === null
          ? { success: true, data: { rows: [line], next: "page-two" } }
          : {
              success: true,
              data: {
                rows: [
                  {
                    ...line,
                    transactionId: "fixture-2",
                    nativeAmount: "-14.0000",
                    nativeCurrency: "USD",
                  },
                ],
                next: null,
              },
            },
    };
    expect(await collectBankWindow(pages, period)).toEqual({
      success: true,
      data: [
        line,
        {
          ...line,
          transactionId: "fixture-2",
          nativeAmount: "-14.0000",
          nativeCurrency: "USD",
        },
      ],
    });
  });
  it("withholds partial windows on a repeated cursor, malformed date, or expired consent", async () => {
    expect(
      await collectBankWindow(
        {
          readPage: async () => ({
            success: true,
            data: { rows: [line], next: "same" },
          }),
        },
        period,
      ),
    ).toEqual({
      success: false,
      reason: "invalidResponse",
      evidence: { check: "cursor-repeat", page: 1 },
    });
    expect(
      await collectBankWindow(
        {
          readPage: async () => ({
            success: true,
            data: { rows: [{ ...line, bookedDate: "31.01.2026" }], next: null },
          }),
        },
        period,
      ),
    ).toEqual({
      success: false,
      reason: "invalidResponse",
      evidence: { check: "row-date", page: 0, row: 0 },
    });
    expect(
      await collectBankWindow(
        {
          readPage: async (_window, cursor) =>
            cursor === null
              ? { success: true, data: { rows: [line], next: "p2" } }
              : { success: false, reason: "consent" },
        },
        period,
      ),
    ).toEqual({ success: false, reason: "consent" });
  });
});

describe("bookings outside the requested window", () => {
  it("keeps later bookings of a bank that filters by transaction day and drops earlier ones", async () => {
    // C24 2026-12-09: the window 03-27..06-26 returned bookings dated 06-27
    // and 06-29; the whole 92-day window used to fail as incomplete.
    const later = {
      ...line,
      transactionId: "fixture-later",
      bookedDate: "2026-02-02",
    };
    const earlier = {
      ...line,
      transactionId: "fixture-earlier",
      bookedDate: "2025-12-31",
    };
    expect(
      await collectBankWindow(
        {
          readPage: async () => ({
            success: true,
            data: { rows: [earlier, line, later], next: null },
          }),
        },
        period,
      ),
    ).toEqual({ success: true, data: [line, later] });
  });
});

describe("incremental bank windows", () => {
  it("backfills in bounded quarters and revisits recent booking days without crossing the configured start", async () => {
    const { nextBankWindow } = await import("./window");
    expect(nextBankWindow("2024-02-01", undefined, "2024-09-12")).toEqual({
      from: "2024-02-01",
      to: "2024-05-02",
    });
    expect(nextBankWindow("2024-02-01", "2024-02-02", "2024-02-03")).toEqual({
      from: "2024-02-01",
      to: "2024-02-03",
    });
    expect(nextBankWindow("2024-02-01", "2024-05-02", "2024-09-12")).toEqual({
      from: "2024-04-26",
      to: "2024-07-26",
    });
    expect(nextBankWindow("2024-05-01", undefined, "2024-04-12")).toBeNull();
  });
});
