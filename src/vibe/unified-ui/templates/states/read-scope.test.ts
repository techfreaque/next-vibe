import { expect, test } from "bun:test";

import { hasInlineReadScope, readToolScope } from "./read-scope";

test("uses the returned accounting scope without filling in a reporting time zone", () => {
  const path = ["chart-of-accounts", "reports", "profit-loss"];
  expect(hasInlineReadScope(path)).toBe(true);
  expect(
    readToolScope(path, {
      reportCompanyName: "Example Books",
      reportCurrency: "EUR",
      fromResponse: "2026-11-01",
      toResponse: "2026-11-30",
    }),
  ).toEqual({
    company: "Example Books",
    currency: "EUR",
    period: { from: "2026-11-01", to: "2026-11-30" },
  });
});

test("uses the inclusive window and only a supplied source watermark", () => {
  const scope = readToolScope(["leads", "analytics", "acquisition"], {
    window: {
      from: "2026-11-23",
      to: "2026-11-29",
      previousFrom: "2026-11-16",
      previousTo: "2026-11-22",
    },
    sense: {
      context: {
        range: { from: "2026-11-23T00:00:00Z", to: "2026-11-30T00:00:00Z" },
        timezone: "UTC",
        granularity: "day",
        comparison: { kind: "none" },
        filters: [],
        sourceVersion: 1,
        coverage: {
          visits: {
            state: "ready",
            watermark: "2026-11-30T00:20:00Z",
            coveredFrom: null,
          },
        },
      },
    },
  });
  expect(scope.period).toEqual({ from: "2026-11-23", to: "2026-11-29" });
  expect(scope.sourceTime).toBe(Date.parse("2026-11-30T00:20:00Z"));
  expect(
    readToolScope(["users", "list"], { updatedAt: "2026-11-30T00:20:00Z" })
      .sourceTime,
  ).toBeUndefined();
});

test("describes a single-day range without shifting the calendar date", () => {
  expect(
    readToolScope(["payment", "analytics", "revenue"], {
      window: { from: "2026-11-01", to: "2026-11-01" },
    }),
  ).toMatchObject({
    currency: "USD",
    timezone: "UTC",
    period: { from: "2026-11-01", to: "2026-11-01" },
  });
});

test("takes the receivables cutoff from the successful response", () => {
  expect(
    readToolScope(["chart-of-accounts", "reports", "receivables-aging"], {
      reportCompanyName: "Example Books",
      reportCurrency: "EUR",
      asOfDateResponse: "2026-11-30T00:00:00.000Z",
    }),
  ).toEqual({
    company: "Example Books",
    currency: "EUR",
    period: { from: undefined, to: "2026-11-30" },
    comparison: undefined,
  });
});
