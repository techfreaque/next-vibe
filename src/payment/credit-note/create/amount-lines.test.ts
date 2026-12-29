import { expect, test } from "vitest";

import { calculateInvoiceLine } from "@/payment/invoice/line/shared/amounts";
import { LINE_SETTLEMENT_V1 } from "@/tax/line-settlement";

import { creditLinesForAmount } from "./amount-lines";

const gross = (lines: ReturnType<typeof creditLinesForAmount>): number =>
  Math.round(
    lines.reduce(
      (sum, line) =>
        sum +
        calculateInvoiceLine(
          { ...line, taxRate: line.taxRate / 100 },
          LINE_SETTLEMENT_V1,
        ).lineTotal *
          100,
      0,
    ),
  );

test("every amount is credited to the cent, at each VAT rate of the invoice", () => {
  for (const lines of [
    [{ taxRate: 0.19, lineTotal: 119 }],
    [
      { taxRate: 0.19, lineTotal: 119 },
      { taxRate: 0.07, lineTotal: 53.5 },
      { taxRate: 0, lineTotal: 10 },
    ],
  ]) {
    for (let cents = 1; cents <= 1500; cents++) {
      const credit = creditLinesForAmount(
        cents / 100,
        { lines, lineSettlement: LINE_SETTLEMENT_V1 },
        "Price correction",
      );
      expect(gross(credit)).toBe(cents);
    }
  }
});

test("one VAT rate needs one line", () => {
  expect(
    creditLinesForAmount(
      11.9,
      {
        lines: [
          { taxRate: 0.19, lineTotal: 100 },
          { taxRate: 0.19, lineTotal: 19 },
        ],
      },
      "Price correction",
    ),
  ).toEqual([
    {
      description: "Price correction",
      quantity: 1,
      unitPrice: 10,
      taxRate: 19,
    },
  ]);
});
