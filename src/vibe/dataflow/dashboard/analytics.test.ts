/** Periods and comparisons of sources built on an analytics report. */
import { describe, expect, it, setSystemTime } from "bun:test";

import {
  AnalyticsGranularity,
  AnalyticsRange,
} from "../../unified-ui/analytics/enum";
import {
  analyticsLink,
  analyticsSourceWindow,
  comparedFigure,
  linesFigure,
} from "./analytics";

const december = {
  from: new Date("2026-12-01T00:00:00.000Z"),
  to: new Date("2027-01-01T00:00:00.000Z"),
};
const days = (dates: (Date | null)[]): (string | undefined)[] =>
  dates.map((date) => date?.toISOString().slice(0, 10));

describe("sources built on an analytics report", () => {
  it("compares a running month with as many days before it", () => {
    setSystemTime(new Date("2026-12-10T12:00:00.000Z"));
    const win = analyticsSourceWindow({ range: december });
    setSystemTime();
    expect(days([win.from, win.to, win.previousFrom, win.previousTo])).toEqual([
      "2026-12-01",
      "2026-12-11",
      "2026-11-21",
      "2026-12-01",
    ]);
    expect(win.buckets).toHaveLength(10);
  });

  it("has nothing to compare since the first record", () => {
    const win = analyticsSourceWindow({
      range: december,
      compare: false,
      granularity: AnalyticsGranularity.MONTH,
    });
    expect(win.previousFrom).toBeNull();
    expect(days([win.from])).toEqual(["2026-12-01"]);
    expect(analyticsLink(win)("report").data).toEqual({
      granularity: AnalyticsGranularity.AUTO,
      range: AnalyticsRange.ALL_TIME,
    });
  });

  it("opens the report for the days of the figure", () => {
    const win = analyticsSourceWindow({
      range: { from: december.from, to: new Date("2026-12-08T00:00:00.000Z") },
    });
    expect(analyticsLink(win)("report", { code: "A" }, "Open")).toEqual({
      tool: "report",
      label: "Open",
      data: {
        granularity: AnalyticsGranularity.AUTO,
        range: AnalyticsRange.CUSTOM,
        from: "2026-12-01",
        to: "2026-12-07",
        code: "A",
      },
    });
  });

  it("tells an unknown number from zero", () => {
    const unit = { kind: "count" } as const;
    expect(comparedFigure({ value: null }, unit)).toMatchObject({
      current: { value: null, state: "missing" },
      baseline: null,
    });
    expect(comparedFigure({ value: 0, previous: 0 }, unit)).toMatchObject({
      current: { value: 0, state: "ready" },
      baseline: { value: 0, state: "ready" },
    });
  });

  it("gives every bucket of a line a value, from the first recorded one on", () => {
    const { lines } = linesFigure(
      {
        from: new Date("2026-12-01T12:00:00Z"),
        bucket: "day",
        buckets: ["2026-11-30", "2026-12-01", "2026-12-02"],
      },
      [{ key: "a", label: "A", unit: { kind: "count" }, values: [0, 3] }],
    );
    expect(lines[0]?.points.map(({ at, value }) => [at, value])).toEqual([
      ["2026-12-01T00:00:00.000Z", 3],
      ["2026-12-02T00:00:00.000Z", 0],
    ]);
  });
});
