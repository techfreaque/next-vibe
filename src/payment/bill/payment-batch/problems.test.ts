import { describe, expect, test } from "bun:test";

import {
  isBankingDay,
  nextBankingDay,
  previousBankingDay,
} from "../../payment-terms/banking-day";
import { scopedTranslation } from "./i18n";
import {
  PAYMENT_PROBLEMS,
  PAYMENT_SOLUTION_KEYS,
  PAYMENT_SOLUTIONS,
  PAYMENT_WARNINGS,
  payDayWarnings,
  paymentProblemText,
  type PaymentWarningFacts,
  isSettled,
  paymentWarnings,
} from "./problems";

const fine: PaymentWarningFacts = {
  amountCents: 10_000,
  openCents: 10_000,
  dueDate: "2027-01-15",
  discount: null,
  keepsDiscount: false,
  confirmedShared: null,
  duplicate: null,
};
const on = (
  payDay: string,
  today = "2027-01-04",
): Parameters<typeof paymentWarnings>[1] => ({
  payDay,
  today,
  currency: "EUR",
});
const discount = { cents: 200, until: "2027-01-12" };

test("banks rest on weekends and on the holidays of the euro payment system", () => {
  const closed = [
    "2027-01-01",
    "2027-01-02",
    "2027-03-26",
    "2027-03-29",
    "2026-05-01",
    "2029-12-26",
  ];
  expect(closed.filter((day) => isBankingDay(day))).toEqual([]);
  expect(isBankingDay("2027-01-04")).toBe(true);
  // A US bank works on Good Friday.
  expect(isBankingDay("2027-03-26", "USD")).toBe(true);
  expect(nextBankingDay("2027-03-26")).toBe("2027-03-30");
  expect(previousBankingDay("2027-03-29")).toBe("2027-03-25");
});

describe("what a careful bookkeeper says about a payment", () => {
  test("nothing, when it is complete and in time", () => {
    expect(paymentWarnings(fine, on("2027-01-15"))).toEqual([]);
    expect(payDayWarnings(on("2027-01-15"))).toEqual([]);
    // Due on a Saturday: Monday is still in time.
    expect(
      paymentWarnings({ ...fine, dueDate: "2027-01-16" }, on("2027-01-18")),
    ).toEqual([]);
  });

  test("late: the run pays after the due day, and which day would be right", () => {
    expect(paymentWarnings(fine, on("2027-01-31"))).toEqual([
      { kind: "late", due: "2027-01-15", day: "2027-02-01", payBy: "2027-01-15" },
    ]);
    // Already late, but today is better than next month.
    expect(
      paymentWarnings({ ...fine, dueDate: "2026-12-10" }, on("2027-01-31")),
    ).toMatchObject([{ kind: "late", payBy: "2027-01-04" }]);
  });

  test("overdue: no pay day can be in time any more", () => {
    const [found] = paymentWarnings(
      { ...fine, dueDate: "2026-12-10" },
      on("2027-01-04"),
    );
    expect(found).toMatchObject({ kind: "overdue", due: "2026-12-10" });
    expect(found?.payBy).toBeUndefined();
  });

  test("discount: missed by the day, lost for good, or left unused", () => {
    const withDiscount = { ...fine, discount };
    expect(paymentWarnings(withDiscount, on("2027-01-14"))).toEqual([
      {
        kind: "discountMissed",
        discount: "2.00",
        until: "2027-01-12",
        payBy: "2027-01-12",
      },
    ]);
    expect(
      paymentWarnings(withDiscount, on("2027-01-14", "2027-01-13")),
    ).toMatchObject([{ kind: "discountLost" }]);
    expect(paymentWarnings(withDiscount, on("2027-01-12"))).toMatchObject([
      { kind: "discountUnused" },
    ]);
    expect(
      paymentWarnings(
        { ...withDiscount, amountCents: 9_800, keepsDiscount: true },
        on("2027-01-12"),
      ),
    ).toEqual([]);
  });

  test("a part payment, a possible repeat and a shared account", () => {
    const names = ["Papierwerk"];
    expect(
      paymentWarnings(
        {
          ...fine,
          amountCents: 4_000,
          duplicate: { otherBillId: "b", otherBill: "R-1" },
          confirmedShared: { names },
        },
        on("2027-01-15"),
      ),
    ).toEqual([
      { kind: "partOnly", amount: "40.00", open: "100.00" },
      { kind: "duplicate", otherBillId: "b", otherBill: "R-1" },
      { kind: "sharedConfirmed", names },
    ]);
  });

  test("a warning somebody called right keeps who and when and is settled", () => {
    const [part] = paymentWarnings(
      {
        ...fine,
        amountCents: 4_000,
        accepted: {
          partOnly: { confirmedBy: "Anna", confirmedOn: "2027-01-10" },
        },
      },
      on("2027-01-15"),
    );
    expect(part).toMatchObject({
      kind: "partOnly",
      accepted: true,
      confirmedBy: "Anna",
      confirmedOn: "2027-01-10",
    });
    expect(part && isSettled(part)).toBe(true);
    expect(isSettled({ kind: "sharedConfirmed", names: ["A"] })).toBe(false);
  });

  test("a pay day that is over or on which banks rest", () => {
    expect(payDayWarnings(on("2027-01-01", "2027-01-01"))).toEqual([
      { kind: "bankClosed", day: "2027-01-01", payBy: "2027-01-04" },
    ]);
    expect(payDayWarnings(on("2026-12-30", "2027-01-01"))).toEqual([
      { kind: "dayOver", day: "2026-12-30", payBy: "2027-01-04" },
    ]);
  });
});

test("every reason has a sentence and a button in every language", () => {
  const kinds = [...PAYMENT_PROBLEMS, ...PAYMENT_WARNINGS];
  for (const locale of ["de-DE", "en-US", "pl-PL"] as const) {
    const { t } = scopedTranslation.scopedT(locale);
    for (const kind of kinds) {
      const text = paymentProblemText({ kind }, "EUR", locale);
      expect(text.length).toBeGreaterThan(3);
      expect(text).not.toContain("problems.");
      expect(t(PAYMENT_SOLUTION_KEYS[PAYMENT_SOLUTIONS[kind]])).toMatch(/\w/);
    }
  }
});
