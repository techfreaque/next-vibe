import { expect, it } from "bun:test";

import { scopedTranslation } from "./i18n";
import { reconcileSpend, spendEvidenceCopy } from "./spend-evidence";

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

it("keeps a cent of rounding in the breakdown while showing a covered title", () => {
  const { t } = scopedTranslation.scopedT("en-US");
  const money = (usd: number): string => `$${usd.toFixed(2)}`;
  const evidence = reconcileSpend({ debitUsd: 3, settledUsd: 2.9926 });
  const copy = spendEvidenceCopy(evidence, money, t);
  expect(copy.title).toBe("Provider spend covered by our usage");
  expect(copy.lead).toContain("within receipt rounding");
  expect(copy.detail).toContain("Unexplained: $0.01.");
  const timing = spendEvidenceCopy(
    reconcileSpend({ debitUsd: 3, settledUsd: 2.90, pendingUsd: 0.09 }),
    money,
    t,
  );
  expect(timing.title).toBe("Provider spend with charges still settling");
  expect(timing.lead).toContain("within receipt rounding");
});

it("leads with the unexplained amount beyond rounding and the evidence to check", () => {
  const { t } = scopedTranslation.scopedT("en-US");
  const money = (usd: number): string => `$${usd.toFixed(2)}`;
  const copy = spendEvidenceCopy({
    ...reconcileSpend({ debitUsd: 3, settledUsd: 2.98 }),
    keyCounter: true,
  }, money, t);
  expect(copy.title).toBe("Unexplained provider spend");
  expect(copy.lead).toContain("$0.02 of this debit unexplained");
  expect(copy.lead).toContain("Check this key’s usage on the provider dashboard");
  const unknown = spendEvidenceCopy(
    reconcileSpend({ debitUsd: 0.01, settledUsd: null }),
    money,
    t,
  );
  expect(unknown.title).toBe("Provider spend awaiting verification");
  expect(unknown.lead).toContain("$0.01 remains unverified");
});
