import { describe, expect, it } from "bun:test";

import { firstDayStep, readFirstDayProgress, type FirstDayProgress } from "./progress";

describe("first day progress", () => {
  it("resumes at the first unfinished job after reopening", () => {
    const company = { id: crypto.randomUUID(), name: "Test Shop", country: "DE" };
    const bank = { amount: 125.5, date: "2026-12-30" };
    const stock = [{ id: crypto.randomUUID(), name: "Soap", quantity: 12, taxRate: 0.19 }];
    const steps: readonly FirstDayProgress[] = [
      {},
      { company },
      { company, appsSaved: true, bank, stock },
      { company, appsSaved: true, bank, stock, stockConfirmed: true, invoiceId: crypto.randomUUID() },
      { company, appsSaved: true, bank, stock, stockConfirmed: true, invoiceId: crypto.randomUUID(), issued: true },
    ];
    expect(steps.map((step) => firstDayStep(readFirstDayProgress(JSON.stringify(step))))).toEqual([0, 1, 2, 3, 4]);
  });

  it("starts at the beginning when stored data is damaged", () => {
    expect(readFirstDayProgress("{broken")).toEqual({});
    expect(readFirstDayProgress('{"company":{"id":"invalid"}}')).toEqual({});
  });
});
