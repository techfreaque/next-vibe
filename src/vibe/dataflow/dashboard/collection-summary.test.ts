import { defaultLocale } from "../../core/i18n/core/config";
import { describe, expect, it } from "vitest";

import { collectionSummaryAmounts, collectionSummaryPeriod, collectionSummaryResult } from "./collection-summary";

describe("Sense collection summary", () => {
  it("uses the collection's full-filter total and keeps other amounts page-scoped", () => {
    const rows = [
      { amount: "0.10", open: "0.10", currency: "EUR" },
      { amount: "0.20", open: "0.20", currency: "EUR" },
      { amount: "1.25", open: "0.25", currency: "USD" },
    ];
    expect(collectionSummaryAmounts(rows, 5, [
      { id: "amount", currency: "currency", server: [{ currency: "EUR", amount: "4.30" }] },
      { id: "open", currency: "currency" },
    ])).toEqual({
      scope: "mixed",
      cells: {
        amount: { scope: "all", sums: [{ currency: "EUR", amount: "4.30" }] },
        open: { scope: "page", sums: [{ currency: "EUR", amount: "0.30" }, { currency: "USD", amount: "0.25" }] },
      },
    });
  });

  it("groups money by currency and scope while keeping every metric", () => {
    const result = collectionSummaryResult({
      locale: defaultLocale,
      labels: { gross: "Gross", refunds: "Refunds" },
      amounts: {
        scope: "mixed",
        cells: {
          gross: { scope: "all", sums: [{ amount: "12.34", currency: "EUR" }, { amount: "0.19", currency: "USD" }] },
          refunds: { scope: "page", sums: [{ amount: "0.10", currency: "EUR" }] },
        },
      },
    });
    expect(result.rows.map(({ key, cells }) => [key, cells["sum.gross"], cells["sum.refunds"]])).toEqual([
      ["all:EUR", "12.34", undefined],
      ["all:USD", "0.19", undefined],
      ["page:EUR", undefined, "0.10"],
    ]);
    expect(result.rows.map(({ cells }) => cells.label)).toEqual(["EUR", "USD", "EUR · this page only"]);
  });

  it("puts a lone count beside the amounts of one currency and above those of several", () => {
    const rows = (currencies: string[]) =>
      collectionSummaryResult({
        locale: defaultLocale,
        labels: { gross: "Gross" },
        counts: [{ key: "orders", label: "Orders", value: 21 }],
        amounts: {
          scope: "all",
          cells: {
            gross: {
              scope: "all",
              sums: currencies.map((currency) => ({ amount: "12.34", currency })),
            },
          },
        },
      }).rows.map(({ cells }) => [cells.label, cells["sum.gross"], cells.count]);
    expect(rows(["EUR"])).toEqual([["EUR", "12.34", 21]]);
    expect(rows(["EUR", "USD"])).toEqual([
      ["Orders", undefined, 21],
      ["EUR", "12.34", undefined],
      ["USD", "12.34", undefined],
    ]);
    expect(rows([])).toEqual([["Orders", undefined, 21]]);
  });

  it("dates only the independent block read", () => {
    const range = { from: new Date("2026-12-01T00:00:00.000Z"), to: new Date("2027-01-01T00:00:00.000Z") };
    const figures = ["collectionSummary"];
    expect(collectionSummaryPeriod({ range })).toBeUndefined();
    expect(collectionSummaryPeriod({ range, figures, inheritCollection: true })).toBeUndefined();
    expect(collectionSummaryPeriod({ range, figures })).toEqual(range);
  });
});
