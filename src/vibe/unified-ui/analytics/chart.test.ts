import { describe, expect, it } from "bun:test";

import {
  barGeometry,
  barPlacement,
  chartPalette,
  chartScale,
  plotAreas,
  prepareChartSeries,
  seriesPlot,
  sparklinePlot,
} from "./chart";
import { signedSparkline, sparkline } from "./format";

describe("signed chart geometry", () => {
  it("uses the top edge as zero for refunds alone", () => {
    const { ticks, y } = chartScale(-6_261.39, 0);
    expect(ticks.at(0)).toBeLessThanOrEqual(-6_261.39);
    expect(ticks.at(-1)).toBe(0);
    expect(barGeometry(y, 0, -6_261.39)).toEqual({ y: 0, height: y(-6_261.39) });
    expect(y(-6_261.39)).toBeGreaterThan(0);
  });

  it("gives both signs their own stack, including when their total cancels", () => {
    const { scale: { y, ticks }, bands, totals } = seriesPlot(
      [{ values: [5] }, { values: [-3] }, { values: [2] }, { values: [-4] }],
      1, "stacked-bar", true,
    );
    expect(ticks).toContain(0);
    expect(totals).toEqual([0]);
    expect(bands.map(([segment]) => [segment.base, segment.end])).toEqual([
      [0, 5], [0, -3], [5, 7], [-3, -7],
    ]);
    const gain = barGeometry(y, 0, 5);
    const loss = barGeometry(y, 0, -3);
    expect(gain.y).toBeLessThan(y(0));
    expect(loss.y).toBe(y(0));
    expect(loss.height).toBeGreaterThan(0);
  });

  it("gives zero values a finite baseline and no bar height", () => {
    const { ticks, y } = chartScale(0, 0);
    expect(ticks).toEqual([0]);
    expect(barGeometry(y, 0, 0)).toEqual({ y: 50, height: 0 });
  });

  it("draws single buckets and fractional values on either side", () => {
    for (const value of [-0.015, 0.015]) {
      const { scale: { y }, bands } = seriesPlot([{ values: [value] }], 1, "line", false);
      expect(barGeometry(y, 0, value).height).toBeGreaterThan(0);
      expect(plotAreas(bands[0], y, false)[0].top.split(" ")).toHaveLength(2);
      expect(barPlacement(0, 0, 1, false).x).toBeGreaterThan(0);
    }
  });

  it("splits a stacked area at the sign change over independent bases", () => {
    const { scale: { y }, bands } = seriesPlot(
      [{ values: [8, 8] }, { values: [-5, -5] }, { values: [2, -2] }],
      2, "stacked-area", false,
    );
    const [above, below] = plotAreas(bands[2], y, true);
    expect(above.top).toBe(`0.5,${y(10)} 1,${y(8)}`);
    expect(below.top).toBe(`1,${y(-5)} 1.5,${y(-7)}`);
  });

  it("keeps all-negative sparklines visible on web and CLI", () => {
    expect(sparklinePlot([-20, -8]).zero).toBe(2);
    expect(new Set(sparkline([-20, -8])).size).toBe(2);
    expect(signedSparkline([-20, 8], 40, chartScale(-20, 10))).toEqual({
      above: " ▇", zero: "──", below: "█ ",
    });
  });
});

describe("chart series presentation", () => {
  const prepare = (keys: readonly string[]): ReturnType<typeof prepareChartSeries> =>
    prepareChartSeries(keys.map((key) => ({ key, label: key, values: [1] })), 1, "Other");

  it("keeps processor identities stable across enum keys, subsets and ordering", () => {
    const ordered = prepare(["stripe", "nowpayments", "whop"]);
    const filtered = prepare(["enums.paymentProvider.whop", "enums.paymentProvider.stripe"]);
    expect(ordered.map(({ slot }) => slot)).toEqual([2, 3, 4]);
    expect(filtered.map(({ slot }) => slot)).toEqual([4, 2]);
  });

  it("resolves duplicate caller hints, prioritizes refunds and hides zero-only entries", () => {
    const rendered = prepareChartSeries([
      { key: "net", label: "Net", values: [12], color: "positive" },
      { key: "stripe", label: "Stripe", values: [0] },
      { key: "refunds", label: "Refunds", values: [-8], color: "negative" },
      { key: "gross", label: "Gross", values: [20], color: "positive" },
      { key: "fees", label: "Fees", values: [-1], color: "negative" },
    ], 1, "Other");
    expect(rendered.map(({ key }) => key)).toEqual(["net", "refunds", "gross", "fees"]);
    expect(rendered.find(({ key }) => key === "refunds")?.slot).toBe(7);
    expect(new Set(rendered.map(({ slot }) => slot)).size).toBe(4);
  });

  it("groups the smallest series and preserves the per-period sum", () => {
    const keys = ["direct", "search", "youtube", "reddit", "tiktok", "newsletter",
      "referral", "discord", "github", "email"];
    const rendered = prepareChartSeries(keys.map((key, index) => ({
      key, label: key, values: [index + 1, -(index + 1)],
    })), 2, "Other");
    expect(rendered).toHaveLength(chartPalette.length);
    expect(rendered.at(-1)?.label).toBe("Other");
    expect(rendered.at(-1)?.values).toEqual([6, -6]);
    expect(rendered.reduce((sum, { values }) => sum + values[0], 0)).toBe(55);
    expect(new Set(rendered.map(({ slot }) => slot)).size).toBe(chartPalette.length);
  });
});
