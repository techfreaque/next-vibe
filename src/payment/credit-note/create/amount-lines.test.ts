import { expect, test } from "vitest";

import { calculateInvoiceLine } from "@/payment/invoice/line/shared/amounts";
import { LINE_SETTLEMENT_V1 } from "@/tax/line-settlement";

import { creditForCorrectedPrice, creditLinesForAmount } from "./amount-lines";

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

test("a replacement unit price credits the decrease after both lines are rounded", () => {
  const settlement = LINE_SETTLEMENT_V1;
  const cards = calculateInvoiceLine({ quantity: 1, unitPrice: 20, taxRate: 0.19 }, settlement);
  expect(creditForCorrectedPrice(cards, 12, settlement)).toEqual({
    unitPrice: 8,
    lineTotal: 9.52,
    taxAmount: 1.52,
  });
  const rounded = calculateInvoiceLine({ quantity: 1, unitPrice: 0.03, taxRate: 0.19 }, settlement);
  expect(creditForCorrectedPrice(rounded, 0.02, settlement)).toEqual({
    unitPrice: 0.01,
    lineTotal: 0.02,
    taxAmount: 0.01,
  });
  for (const price of [undefined, -1, 20, 21, Number.NaN]) {
    expect(creditForCorrectedPrice(cards, price, settlement)).toBeUndefined();
  }
});
