/** Arithmetic between and along figures. Safe in the browser and on the server. */

import type { CountryLanguage } from "../../core/i18n/core/config";
import type { AnalyticsBucket } from "../../unified-ui/analytics/enum";
import { bucketKey, listBuckets } from "../../unified-ui/analytics/window";
import type { SenseResult, SenseUnit } from "../views/contracts/schema";
import { scopedTranslation } from "./i18n";
import { unitValue } from "./unit-value";

type Scalar = Extract<SenseResult, { kind: "scalar" }>;
type Series = Extract<SenseResult, { kind: "series" }>;
type Line = Series["lines"][number];
type Measurement = Scalar["current"];

const PLAIN: SenseUnit = { kind: "count" };

const isMoney = (
  unit: SenseUnit,
): unit is Extract<SenseUnit, { kind: "money" }> => unit.kind === "money";

/** Whether values of this line may be added: shares, times and stocks may not. */
export function addsUp({ unit, total, points }: Line): boolean {
  if (unit.kind === "ratio" || unit.kind === "duration") {
    return false;
  }
  if (total === undefined || total === null) {
    return true;
  }
  const sum = sumOf(points);
  return Math.abs(sum - total) <= Math.max(Math.abs(sum) * 1e-6, 0.01);
}

export function sumOf(points: Line["points"]): number {
  return points.reduce((sum, { value }) => sum + Number(value ?? 0), 0);
}

/** Every bucket of the period. A source may leave out those without a value. */
function bucketsOf({ range, lines, granularity }: Series): string[] | null {
  if (granularity === "hour") {
    return null;
  }
  const times = lines.flatMap(({ points }) =>
    points.map(({ at }) => Date.parse(at)),
  );
  if (times.length === 0) {
    return null;
  }
  return listBuckets(
    new Date(range?.from ?? Math.min(...times)),
    new Date(range?.to ?? Math.max(...times) + 1),
    granularity,
  );
}

/** Each point becomes the sum of all points up to it. */
export function runningTotal(result: Series): Series {
  const buckets = bucketsOf(result);
  const granularity: AnalyticsBucket =
    result.granularity === "hour" ? "day" : result.granularity;
  return {
    ...result,
    lines: result.lines.map((line) => {
      if (!addsUp(line)) {
        return line;
      }
      const values = new Map(
        line.points.map((point) => [
          buckets ? bucketKey(new Date(point.at), granularity) : point.at,
          point,
        ]),
      );
      let sum = 0;
      const points = (buckets ?? [...values.keys()]).map((key) => {
        const point = values.get(key);
        sum += Number(point?.value ?? 0);
        return {
          at: point?.at ?? `${key}T00:00:00.000Z`,
          value: sum,
          state: point?.state ?? ("ready" as const),
        };
      });
      return { ...line, total: sum, points };
    }),
  };
}

/** What comes out when a value is divided. Nothing for two currencies. */
function quotientUnit(of: SenseUnit, by: SenseUnit): SenseUnit | null {
  if (isMoney(of) && isMoney(by)) {
    return of.currency === by.currency ? { kind: "ratio" } : null;
  }
  if (of.kind === by.kind) {
    return { kind: "ratio" };
  }
  if (by.kind !== "count") {
    return PLAIN;
  }
  return isMoney(of)
    ? { ...of, scale: "decimal" }
    : of.kind === "duration"
      ? { kind: "duration", scale: "ms" }
      : of;
}

function quotient(
  value: Measurement["value"] | undefined,
  of: SenseUnit,
  divisor: Measurement["value"] | undefined,
  by: SenseUnit,
): Measurement {
  const top = unitValue(value, of);
  const bottom = unitValue(divisor, by);
  return top === null || !bottom
    ? { value: null, state: "missing" }
    : { value: top / bottom, state: "ready" };
}

/** One figure per another, or an empty one that says why it cannot be. */
export function divide(
  result: SenseResult,
  divisor: SenseResult | undefined,
  locale: CountryLanguage,
): SenseResult {
  const { t } = scopedTranslation.scopedT(locale);
  if (result.kind === "scalar") {
    return divideNumbers(
      result,
      divisor?.kind === "scalar" ? divisor : undefined,
      t,
    );
  }
  if (result.kind === "series") {
    return divideLines(
      result,
      divisor?.kind === "series" ? divisor : undefined,
      t,
    );
  }
  return result;
}

type Translate = ReturnType<typeof scopedTranslation.scopedT>["t"];

function divideNumbers(
  { more, unit: own, note, ...dividend }: Scalar,
  divisor: Scalar | undefined,
  t: Translate,
): Scalar {
  // The course of the first figure says nothing about the quotient.
  const result = { ...dividend, trend: undefined };
  const of = own ?? PLAIN;
  const by = divisor?.unit ?? PLAIN;
  const unit = quotientUnit(of, by);
  const empty = (reason: string): Scalar => ({
    ...result,
    current: { value: null, state: "missing" },
    baseline: null,
    note: reason,
  });
  if (!divisor) {
    return empty(t("view.divide.missing"));
  }
  if (!unit) {
    return empty(t("view.divide.currencies"));
  }
  if (Number(divisor.current.value) === 0) {
    return empty(t("view.divide.zero"));
  }
  // Without a period the divisor is the same number at any time.
  const earlier = divisor.range ? divisor.baseline : divisor.current;
  const parts = [
    note,
    more?.length && isMoney(of)
      ? t("view.divide.lead", { currency: of.currency })
      : undefined,
    divisor.more?.length && isMoney(by)
      ? t("view.divide.lead", { currency: by.currency })
      : undefined,
  ].filter(Boolean);
  return {
    ...result,
    unit,
    current: quotient(result.current.value, of, divisor.current.value, by),
    baseline: result.baseline
      ? quotient(result.baseline.value, of, earlier?.value, by)
      : null,
    note: [...new Set(parts)].join(" · ") || undefined,
  };
}

function divideLines(
  result: Series,
  divisor: Series | undefined,
  t: Translate,
): Series {
  const empty = (note: string): Series => ({ ...result, lines: [], note });
  if (!divisor || divisor.lines.length === 0) {
    return empty(t("view.divide.missing"));
  }
  const [single, ...others] = divisor.lines;
  const { granularity } = result;
  if (divisor.granularity !== granularity) {
    return empty(t("view.divide.lines"));
  }
  const keyOf = (at: string): string =>
    granularity === "hour" ? at : bucketKey(new Date(at), granularity);
  const lines: Line[] = [];
  for (const line of result.lines) {
    const other =
      others.length === 0
        ? single
        : divisor.lines.find(({ key }) => key === line.key);
    if (!other) {
      return empty(t("view.divide.lines"));
    }
    const unit = quotientUnit(line.unit, other.unit);
    if (!unit) {
      return empty(t("view.divide.currencies"));
    }
    const values = new Map(
      other.points.map(({ at, value }) => [keyOf(at), value]),
    );
    // The quotients of the buckets do not add up to the one of the period.
    const whole = quotient(
      line.total ?? sumOf(line.points),
      line.unit,
      other.total ?? sumOf(other.points),
      other.unit,
    );
    lines.push({
      key: line.key,
      label: line.label,
      unit,
      total: whole.value === null ? null : Number(whole.value),
      points: line.points.map(({ at, value }) => ({
        at,
        ...quotient(value, line.unit, values.get(keyOf(at)), other.unit),
      })),
    });
  }
  return { ...result, lines };
}
