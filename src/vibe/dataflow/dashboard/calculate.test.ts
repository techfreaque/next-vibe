import { expect, test } from "bun:test";

import { defaultLocale } from "../../core/i18n/core/config";
import type { SenseResult, SenseUnit } from "../views/contracts/schema";
import { divide, runningTotal } from "./calculate";

type Scalar = Extract<SenseResult, { kind: "scalar" }>;
type Series = Extract<SenseResult, { kind: "series" }>;

const EUR: SenseUnit = {
  kind: "money",
  currency: "EUR",
  precision: 2,
  scale: "minor",
};
const COUNT: SenseUnit = { kind: "count" };
const RANGE = {
  from: "2026-10-01T00:00:00.000Z",
  to: "2027-01-01T00:00:00.000Z",
};

function number(
  value: number,
  unit: SenseUnit,
  more: Partial<Scalar> = {},
): Scalar {
  return {
    kind: "scalar",
    unit,
    current: { value, state: "ready" },
    baseline: null,
    ...more,
  };
}

function line(
  values: Record<string, number | null>,
  unit: SenseUnit,
  total?: number,
): Series {
  return {
    kind: "series",
    granularity: "month",
    range: RANGE,
    lines: [
      {
        key: "all",
        label: "All",
        unit,
        total,
        points: Object.entries(values).map(([month, value]) => ({
          at: `2026-${month}-01T00:00:00.000Z`,
          value,
          state: "ready",
        })),
      },
    ],
  };
}

test("money per order is money, money per money is a share", () => {
  expect(
    divide(number(12_000, EUR), number(4, COUNT), defaultLocale),
  ).toMatchObject({
    unit: { kind: "money", currency: "EUR", scale: "decimal" },
    current: { value: 30 },
  });
  // 30.00 EUR in cents by 120 EUR as a decimal.
  expect(
    divide(
      number(3000, EUR),
      number(120, { ...EUR, scale: "decimal" }),
      defaultLocale,
    ),
  ).toMatchObject({ unit: { kind: "ratio" }, current: { value: 0.25 } });
});

test("a figure that cannot be divided says so instead of showing a number", () => {
  const amount = number(100, EUR);
  for (const divisor of [
    number(0, COUNT),
    number(5, { ...EUR, currency: "USD" }),
    undefined,
  ]) {
    const result = divide(amount, divisor, defaultLocale);
    expect(result).toMatchObject({ current: { value: null } });
    expect(result.note).toBeTruthy();
  }
});

test("the compared period is divided by the divisor of that period", () => {
  const earlier = (value: number): Partial<Scalar> => ({
    range: RANGE,
    baseline: { value, state: "ready" },
  });
  expect(
    divide(
      number(100, COUNT, earlier(60)),
      number(10, COUNT, earlier(5)),
      defaultLocale,
    ),
  ).toMatchObject({ current: { value: 10 }, baseline: { value: 12 } });
  // Without a period the divisor is the same number at any time.
  expect(
    divide(number(100, COUNT, earlier(60)), number(10, COUNT), defaultLocale),
  ).toMatchObject({ baseline: { value: 6 } });
});

test("lines are divided month by month and the period by its totals", () => {
  const result = divide(
    line({ "10": 1000, "11": 3000, "12": 500 }, EUR),
    line({ "10": 2, "11": 3, "12": 0 }, COUNT),
    defaultLocale,
  );
  expect(result.kind === "series" && result.lines[0]).toMatchObject({
    total: 9,
    points: [{ value: 5 }, { value: 10 }, { value: null }],
  });
});

test("a running total keeps its height in a month without a value", () => {
  const [all] = runningTotal(line({ "10": 5, "12": 2 }, COUNT)).lines;
  expect(all?.points.map(({ value }) => value)).toEqual([5, 5, 7]);
  expect(all?.total).toBe(7);
});

test("people counted once per month are not added up", () => {
  const people = line({ "10": 5, "11": 5 }, COUNT, 6);
  expect(runningTotal(people).lines).toEqual(people.lines);
});
