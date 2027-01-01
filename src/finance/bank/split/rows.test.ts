import { expect, test } from "bun:test";

import { amountFor, emptyRow, firstRows, restOf, splitGap } from "./rows";

const BILL = "00000000-0000-4000-8000-000000000001";
const OTHER = "00000000-0000-4000-8000-000000000002";
const paper = (
  id: string,
  documentType: "bill" | "invoice",
  openAmount: string,
  reasons: ("amount" | "counterparty" | "date")[],
): {
  id: string;
  documentType: "bill" | "invoice";
  documentNumber: string;
  counterpartyName: string;
  openAmount: string;
  currency: string;
  reasons: ("amount" | "counterparty" | "date")[];
} => ({
  id,
  documentType,
  documentNumber: id.slice(-1),
  counterpartyName: "",
  openAmount,
  currency: "EUR",
  reasons,
});
const line = (
  amount: string,
  documentCandidates: ReturnType<typeof paper>[],
): Parameters<typeof firstRows>[0] => ({
  statementLine: {
    id: BILL,
    transactionId: "1",
    bookedDate: "2027-01-01",
    amount,
    currency: "EUR",
  },
  documentCandidates,
});

test("the suggested bill goes along with the amount it has open", () => {
  const payment = line("-59.5000", [
    paper(BILL, "bill", "35.7000", ["counterparty"]),
  ]);
  const rows = firstRows(payment, undefined);
  expect(rows).toMatchObject([
    { targetType: "bill", targetId: BILL, amount: "-35.7" },
  ]);
  expect(splitGap(payment, rows)).toEqual({ reason: "rest", amount: 23.8 });
  expect(restOf(payment, rows)).toBe(-23.8);
});

test("the bill somebody chose wins over the suggestion", () => {
  const payment = line("-59.5000", [
    paper(BILL, "bill", "35.7000", ["counterparty"]),
    paper(OTHER, "bill", "80.0000", ["date"]),
  ]);
  const rows = firstRows(payment, [
    { targetType: "bill", targetId: OTHER, amount: "" },
  ]);
  // More open than was paid: the payment is the limit.
  expect(rows).toMatchObject([{ targetId: OTHER, amount: "-59.5" }]);
  expect(splitGap(payment, rows)).toBeUndefined();
});

test("outgoing money starts with a supplier bill, incoming with an invoice", () => {
  const near = [paper(BILL, "bill", "35.7000", ["date"])];
  expect(firstRows(line("-10.0000", near), undefined)).toMatchObject([
    { targetType: "bill", targetId: "", amount: "" },
  ]);
  expect(emptyRow(line("10.0000", []), 4).targetType).toBe("invoice");
  expect(emptyRow(line("10.0000", []), 4).amount).toBe("4");
});

test("says what stops saving", () => {
  const payment = line("-10.0000", []);
  const row = emptyRow(payment);
  expect(splitGap(payment, [row])).toEqual({ reason: "target" });
  const chosen = { ...row, targetId: BILL };
  expect(splitGap(payment, [chosen])).toEqual({ reason: "amount" });
  expect(splitGap(payment, [{ ...chosen, amount: "-12" }])).toEqual({
    reason: "tooMuch",
    amount: 2,
  });
  expect(amountFor(payment, "account", OTHER, -3)).toBe("-3");
});
