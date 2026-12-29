import { describe, expect, it } from "vitest";

import {
  advanceRecurringDate,
  recurringTotalCents,
  upcomingRecurringDate,
} from "./schedule-math";

describe("Dates of a recurring invoice", () => {
  it("takes the last day of a short month", () => {
    expect(advanceRecurringDate("2026-01-31", "MONTHLY")).toBe("2026-02-28");
    expect(advanceRecurringDate("2028-01-31", "MONTHLY")).toBe("2028-02-29");
    expect(advanceRecurringDate("2026-11-30", "QUARTERLY")).toBe("2027-02-28");
    expect(advanceRecurringDate("2024-02-29", "YEARLY")).toBe("2025-02-28");
  });

  it("returns to the 31st after a short month", () => {
    expect(advanceRecurringDate("2026-02-28", "MONTHLY", 31)).toBe(
      "2026-03-31",
    );
  });

  it("skips what passed during a pause and keeps the day", () => {
    const schedule = {
      nextRunDate: "2026-01-31",
      frequency: "MONTHLY",
      anchorDay: 31,
    } as const;
    expect(upcomingRecurringDate(schedule, "2026-04-02")).toBe("2026-04-30");
    expect(upcomingRecurringDate(schedule, "2026-01-31")).toBe("2026-01-31");
  });

  it("adds up in cents", () => {
    expect(
      recurringTotalCents([
        { quantity: 3, unitPrice: 19.99, taxRate: 0.19 },
        { quantity: 1, unitPrice: 100, taxRate: 0 },
      ]),
    ).toBe(17_136);
  });
});
