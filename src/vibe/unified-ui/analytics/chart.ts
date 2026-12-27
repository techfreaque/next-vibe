export type AnalyticsTone =
  | "default"
  | "positive"
  | "negative"
  | "warning"
  | "muted";

/** Series color slot: 1-5 = --chart-N, or a semantic tone. */
export type AnalyticsColor = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | AnalyticsTone;

export interface TimeSeriesChartSeries {
  key: string;
  label: string;
  values: readonly number[];
  color?: AnalyticsColor;
  /**
   * Period total shown in the legend. Default: sum of the buckets. Pass the
   * true value for distinct counts (active users) or null to hide it.
   */
  total?: number | null;
  /** How the legend total aggregates buckets: sum (default), last, avg. */
  aggregate?: "sum" | "last" | "avg";
}

export type TimeSeriesVariant =
  | "line"
  | "area"
  | "bar"
  | "stacked-bar"
  | "stacked-area";

export const chartPalette = [
  { light: "#0069a6", dark: "#64b5f6", dash: undefined },
  { light: "#007d62", dark: "#42d5a5", dash: "6 3" },
  { light: "#00819d", dark: "#63d9ef", dash: "2 3" },
  { light: "#945800", dark: "#ffc366", dash: "8 3 2 3" },
  { light: "#a13778", dark: "#f39bd0", dash: "4 3" },
  { light: "#6750a4", dark: "#bca4ff", dash: "8 4" },
  { light: "#5c6572", dark: "#aab5c5", dash: "1 3" },
  { light: "#bd361d", dark: "#ff806b", dash: "5 2 1 2" },
];

const preferredSlots = new Map([
  ["stripe", 2],
  ["nowpayments", 3],
  ["whop", 4],
  ["gross", 0],
  ["grossrevenueusd", 0],
  ["net", 1],
  ["netrevenueusd", 1],
  ["refunds", 7],
  ["refundsusd", 7],
]);

const semanticSlots = new Map([
  ["positive", 1],
  ["negative", 7],
  ["warning", 3],
  ["muted", 6],
]);

function seriesIdentity(key: string): string {
  return key.toLowerCase().replace(/^enums\.paymentprovider\./, "");
}

function identitySlot(key: string): number {
  let hash = 0;
  for (const character of key) {
    hash = (Math.imul(31, hash) + character.charCodeAt(0)) >>> 0;
  }
  return hash % (chartPalette.length - 1);
}

function byIdentity(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function prepareChartSeries(
  series: readonly TimeSeriesChartSeries[],
  bucketCount: number,
  otherLabel: string,
): (TimeSeriesChartSeries & { slot: number })[] {
  const active = series
    .map((item) => {
      const values = item.values.slice(0, bucketCount);
      const volume = values.reduce((sum, value) => sum + Math.abs(value), 0);
      const identity = seriesIdentity(item.key);
      const fixed = preferredSlots.get(identity);
      const semantic = semanticSlots.get(String(item.color));
      return {
        item,
        volume,
        identity,
        priority: fixed !== undefined ? 0 : semantic !== undefined ? 1 : 2,
        preferred: fixed ?? semantic ?? identitySlot(identity),
        slot: -1,
      };
    })
    .filter(({ volume }) => volume > 0);

  if (active.length > chartPalette.length) {
    const ranked = active.toSorted(
      (a, b) => b.volume - a.volume || byIdentity(a.identity, b.identity),
    );
    const kept = new Set(ranked.slice(0, chartPalette.length - 1));
    const remainder = active.filter((entry) => !kept.has(entry));
    const aggregate = remainder[0].item.aggregate;
    const values = [...Array.from({ length: bucketCount }).keys()].map(
      (index) =>
        remainder.reduce((sum, { item }) => sum + (item.values[index] ?? 0), 0),
    );
    let key = "__other";
    const keys = new Set(series.map((item) => item.key));
    while (keys.has(key)) {
      key += "_";
    }
    const keptInOrder = active.filter((entry) => kept.has(entry));
    active.length = 0;
    active.push(...keptInOrder, {
      item: {
        key,
        label: otherLabel,
        values,
        aggregate: remainder.every(({ item }) => item.aggregate === aggregate)
          ? aggregate
          : undefined,
      },
      volume: 0,
      identity: key,
      priority: 1,
      preferred: 6,
      slot: -1,
    });
  }

  const ordered = active.toSorted(
    (a, b) => a.priority - b.priority || byIdentity(a.identity, b.identity),
  );
  const available = new Set(chartPalette.keys());
  // Allocate exact matches first so fallback slots can't displace another preference.
  for (const entry of ordered) {
    if (available.delete(entry.preferred)) {
      entry.slot = entry.preferred;
    }
  }
  for (const entry of ordered) {
    if (entry.slot < 0) {
      const slot = available.values().next().value ?? 0;
      available.delete(slot);
      entry.slot = slot;
    }
  }
  return active.map(({ item, slot }) => ({ ...item, slot }));
}

export function chartScale(
  min: number,
  max: number,
  integer = false,
): {
  ticks: number[];
  y: (value: number) => number;
} {
  const low = Math.min(0, min);
  const high = Math.max(0, max);
  if (low === high) {
    return { ticks: [0], y: () => 50 };
  }
  const raw = high / 4 - low / 4;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const factor = raw / magnitude;
  const step = Math.max(
    integer ? 1 : 0,
    magnitude * (factor > 5 ? 10 : factor > 2 ? 5 : factor > 1 ? 2 : 1),
  );
  const first = Math.floor(low / step);
  const last = Math.ceil(high / step);
  const ticks = [...Array.from({ length: last - first + 1 }).keys()].map(
    (index) => Number(((first + index) * step).toPrecision(12)),
  );
  const minTick = ticks[0];
  const maxTick = ticks[ticks.length - 1];
  return {
    ticks,
    y: (value) => ((maxTick - value) / (maxTick - minTick)) * 100,
  };
}

interface PlotBand {
  base: number;
  end: number;
  value: number;
  positiveBase: number;
  negativeBase: number;
}

export function barPlacement(
  bucket: number,
  series: number,
  visibleCount: number,
  stacked: boolean,
): { x: number; width: number } {
  const groupWidth = 0.78;
  const width = stacked ? groupWidth : groupWidth / visibleCount;
  return {
    x: bucket + (1 - groupWidth) / 2 + (stacked ? 0 : series * width),
    width,
  };
}

export function barGeometry(
  y: (value: number) => number,
  base: number,
  end: number,
): { y: number; height: number } {
  const start = y(base);
  const stop = y(end);
  return { y: Math.min(start, stop), height: Math.abs(start - stop) };
}

export function seriesPlot(
  series: readonly { values: readonly number[] }[],
  count: number,
  variant: TimeSeriesVariant,
  integer: boolean,
): {
  scale: ReturnType<typeof chartScale>;
  totals: number[];
  bands: PlotBand[][];
} {
  const stacked = variant === "stacked-bar" || variant === "stacked-area";
  const positive = Array.from({ length: count }, () => 0);
  const negative = [...positive];
  const totals = [...positive];
  const indices = [...totals.keys()];
  let min = 0;
  let max = 0;
  const bands = series.map(({ values }) =>
    indices.map((index) => {
      const value = values[index] ?? 0;
      const side = value < 0 ? negative : positive;
      const positiveBase = stacked ? positive[index] : 0;
      const negativeBase = stacked ? negative[index] : 0;
      const base = value < 0 ? negativeBase : positiveBase;
      const end = base + value;
      side[index] = end;
      totals[index] += value;
      min = Math.min(min, end);
      max = Math.max(max, end);
      return { base, end, value, positiveBase, negativeBase };
    }),
  );
  return { scale: chartScale(min, max, integer), totals, bands };
}

export function plotLine(
  values: readonly number[],
  y: (value: number) => number,
): string {
  if (values.length === 1) {
    return `0.32,${y(values[0])} 0.68,${y(values[0])}`;
  }
  return values.map((value, index) => `${index + 0.5},${y(value)}`).join(" ");
}

/** Split stacked areas by sign, interpolating the point where a series crosses zero. */
export function plotAreas(
  band: readonly PlotBand[],
  y: (value: number) => number,
  stacked: boolean,
): { fill: string; top: string }[] {
  if (!stacked || band.length < 2) {
    const top = plotLine(
      band.map(({ end }) => end),
      y,
    );
    const baseline = plotLine(
      band.map(({ base }) => base),
      y,
    )
      .split(" ")
      .toReversed()
      .join(" ");
    return [{ fill: `${top} ${baseline}`, top }];
  }

  return [1, -1].flatMap((direction) => {
    const areas: { fill: string; top: string }[] = [];
    let top: string[] = [];
    let base: string[] = [];
    const baseline = (point: PlotBand): number =>
      direction === 1 ? point.positiveBase : point.negativeBase;
    const add = (x: number, start: number, value: number): void => {
      top.push(`${x},${y(start + value)}`);
      base.push(`${x},${y(start)}`);
    };
    const close = (): void => {
      const line = top.join(" ");
      areas.push({ fill: `${line} ${base.toReversed().join(" ")}`, top: line });
      top = [];
      base = [];
    };

    for (const [index, point] of band.entries()) {
      if (point.value * direction <= 0) {
        continue;
      }
      const previous = band[index - 1];
      if (previous && previous.value * direction <= 0) {
        const fraction = previous.value / (previous.value - point.value);
        add(
          index - 0.5 + fraction,
          baseline(previous) +
            fraction * (baseline(point) - baseline(previous)),
          0,
        );
      }
      add(index + 0.5, baseline(point), point.value);
      const next = band[index + 1];
      if (next && next.value * direction <= 0) {
        const fraction = point.value / (point.value - next.value);
        add(
          index + 0.5 + fraction,
          baseline(point) + fraction * (baseline(next) - baseline(point)),
          0,
        );
        close();
      }
    }
    if (top.length > 0) {
      close();
    }
    return areas;
  });
}

export function sparklinePlot(values: readonly number[]): {
  points: string;
  zero: number;
} {
  const { y } = chartScale(Math.min(0, ...values), Math.max(0, ...values));
  return {
    points: values
      .map(
        (value, index) =>
          `${(index / Math.max(1, values.length - 1)) * 100},${2 + y(value) * 0.26}`,
      )
      .join(" "),
    zero: 2 + y(0) * 0.26,
  };
}
