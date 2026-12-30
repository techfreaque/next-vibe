import { describe, expect, test } from "bun:test";

import {
  collectResourceBulkActions,
  type ResourceBulkResult,
  type ResourceRowBulkAction,
  runResourceBulkAction,
} from "./bulk-actions";
import {
  resourceFooterTotals,
  type ResourceSumValue,
  sumResourceColumn,
  sumResourceDecimals,
  toResourceDecimal,
} from "./list-totals";

describe("list footer totals", () => {
  test("adds decimals exactly, with signs and mixed precision", () => {
    expect(sumResourceDecimals(["0.1", "0.2"])).toBe("0.3");
    expect(sumResourceDecimals(["1178.1", "-200.05", "3"])).toBe("981.05");
    expect(sumResourceDecimals(["-0.5", "0.25"])).toBe("-0.25");
    expect(sumResourceDecimals([])).toBe("0");
    expect(sumResourceDecimals(["999999999999999999.99", "0.01"])).toBe(
      "1000000000000000000.00",
    );
  });

  test("reads numbers and decimal strings, skips everything else", () => {
    expect(toResourceDecimal(12.5)).toBe("12.5");
    expect(toResourceDecimal(-0)).toBe("0");
    expect(toResourceDecimal(" 40.00 ")).toBe("40.00");
    expect(toResourceDecimal(Number.NaN)).toBeUndefined();
    expect(toResourceDecimal(1e21)).toBeUndefined();
    expect(toResourceDecimal("12,5")).toBeUndefined();
    expect(toResourceDecimal(null)).toBeUndefined();
    expect(toResourceDecimal(true)).toBeUndefined();
  });

  test("never mixes currencies; plain numbers come first", () => {
    expect(
      sumResourceColumn([
        { amount: "10.00", currency: "USD" },
        { amount: "2", currency: "EUR" },
        undefined,
        { amount: "5.5", currency: "EUR" },
        { amount: "1" },
      ]),
    ).toEqual([
      { amount: "1" },
      { amount: "7.5", currency: "EUR" },
      { amount: "10.00", currency: "USD" },
    ]);
  });

  const rows: {
    key: string;
    sums: Record<string, ResourceSumValue>;
  }[] = [
    { key: "a", sums: { amount: { amount: "10", currency: "EUR" } } },
    { key: "b", sums: { amount: { amount: "5", currency: "EUR" } } },
    { key: "c", sums: {} },
  ];

  test("server totals win over the page; the rest is labelled as page", () => {
    const totals = resourceFooterTotals({
      columns: [
        { id: "amount", server: [{ amount: "900.00", currency: "EUR" }] },
        { id: "due" },
      ],
      rows,
      selected: new Set(),
      complete: false,
    });
    expect(totals?.scope).toBe("mixed");
    expect(totals?.cells.amount).toEqual({
      sums: [{ amount: "900.00", currency: "EUR" }],
      scope: "all",
    });
    expect(totals?.cells.due).toEqual({ sums: [], scope: "page" });
  });

  test("a selection-only sum appears only after choosing a row", () => {
    const example = {
      columns: [{ id: "amount", selectionOnly: true as const }],
      rows,
      complete: true,
    };
    expect(resourceFooterTotals({ ...example, selected: new Set() }))
      .toBeUndefined();
    expect(resourceFooterTotals({ ...example, selected: new Set(["b"]) })?.cells.amount)
      .toEqual({ sums: [{ amount: "5", currency: "EUR" }], scope: "selection" });
  });

  test("a complete population totals every record; a selection only itself", () => {
    expect(
      resourceFooterTotals({
        columns: [{ id: "amount" }],
        rows,
        selected: new Set(),
        complete: true,
      }),
    ).toEqual({
      scope: "all",
      cells: {
        amount: { sums: [{ amount: "15", currency: "EUR" }], scope: "all" },
      },
    });
    expect(
      resourceFooterTotals({
        columns: [
          { id: "amount", server: [{ amount: "900.00", currency: "EUR" }] },
        ],
        rows,
        selected: new Set(["b", "c"]),
        complete: false,
      }),
    ).toEqual({
      scope: "selection",
      cells: {
        amount: {
          sums: [{ amount: "5", currency: "EUR" }],
          scope: "selection",
        },
      },
    });
    expect(
      resourceFooterTotals({
        columns: [],
        rows,
        selected: new Set(),
        complete: false,
      }),
    ).toBeUndefined();
  });
});

describe("bulk actions", () => {
  const action = (
    id: string,
    result: ResourceBulkResult,
    calls: string[],
    key: string,
  ): ResourceRowBulkAction => ({
    id,
    label: id.toUpperCase(),
    run: async () => {
      calls.push(`${id}:${key}`);
      return result;
    },
  });

  test("collects each action once with the rows that offer it", () => {
    const calls: string[] = [];
    const rows = [
      { key: "1", bulk: [action("confirm", { ok: true }, calls, "1")] },
      {
        key: "2",
        bulk: [
          action("cancel", { ok: true }, calls, "2"),
          action("confirm", { ok: true }, calls, "2"),
        ],
      },
      { key: "3" },
    ];
    const actions = collectResourceBulkActions(rows);
    expect(actions.map(({ id, label }) => [id, label])).toEqual([
      ["confirm", "CONFIRM"],
      ["cancel", "CANCEL"],
    ]);
    expect(actions[0]?.rows.map(({ row }) => row.key)).toEqual(["1", "2"]);
    expect(actions[1]?.rows.map(({ row }) => row.key)).toEqual(["2"]);
  });

  test("runs one record after another, keeps failures and stops on request", async () => {
    const calls: string[] = [];
    const items = ["1", "2", "3"].map((key) => ({
      row: key,
      run: action(
        "confirm",
        key === "2" ? { ok: false, reason: "Already confirmed" } : { ok: true },
        calls,
        key,
      ).run,
    }));
    const steps: number[] = [];
    const outcomes = await runResourceBulkAction(
      items,
      (done) => steps.push(done.length),
      () => false,
    );
    expect(calls).toEqual(["confirm:1", "confirm:2", "confirm:3"]);
    expect(steps).toEqual([1, 2, 3]);
    expect(outcomes.map(({ row, result }) => [row, result.ok])).toEqual([
      ["1", true],
      ["2", false],
      ["3", true],
    ]);
    expect(outcomes[1]?.result).toEqual({
      ok: false,
      reason: "Already confirmed",
    });

    const stopped = await runResourceBulkAction(
      items,
      () => undefined,
      () => calls.length >= 4,
    );
    expect(stopped).toHaveLength(1);
  });
});
