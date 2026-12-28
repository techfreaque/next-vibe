import { expect, it } from "bun:test";

import { reconcileSpend } from "./spend-evidence";

it("allocates only the unpaid portion of the observed debit to receipts and holds", () => {
  expect(reconcileSpend({
    debitUsd: 10,
    settledUsd: 6,
    pendingUsd: 2,
    receiptUsd: 7,
  })).toEqual({
    explainedUsd: 6,
    unexplainedUsd: 2,
    timingUsd: 2,
    ledgerAvailable: true,
  });
  expect(reconcileSpend({
    debitUsd: 2,
    settledUsd: 1.99,
    pendingUsd: 5,
  })).toMatchObject({ explainedUsd: 1.99, unexplainedUsd: 0, timingUsd: 0.01 });
  expect(reconcileSpend({
    debitUsd: 2,
    settledUsd: 4,
  })).toMatchObject({ explainedUsd: 2, unexplainedUsd: 0, timingUsd: 0 });
});

it("preserves an unknown ledger and keeps exact sub-cent receipt differences when requested", () => {
  expect(reconcileSpend({
    debitUsd: 5,
    settledUsd: null,
  })).toMatchObject({ unexplainedUsd: 5, ledgerAvailable: false });
  expect(reconcileSpend({
    debitUsd: 0.0025,
    settledUsd: 0.001,
    receiptUsd: 0.002,
    fractionDigits: 4,
  })).toMatchObject({ explainedUsd: 0.001, unexplainedUsd: 0.0005, timingUsd: 0.001 });
});
