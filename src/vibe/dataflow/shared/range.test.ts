import { describe, expect, it } from "bun:test";

import { GraphResolution } from "../enum";
import {
  accumulateCumulativeBuckets,
  buildBucketTimestamps,
  fillGaps,
} from "./range";

describe("dataflow range cumulative buckets", () => {
  it("accumulates baseline and sparse daily buckets even when range.from is unaligned", () => {
    const range = {
      from: new Date("2026-12-19T14:12:00.000Z"),
      to: new Date("2026-12-22T14:12:00.000Z"),
    };
    const buckets = buildBucketTimestamps(range, GraphResolution.ONE_DAY);
    expect(buckets).toEqual([
      Date.UTC(2026, 11, 19),
      Date.UTC(2026, 11, 20),
      Date.UTC(2026, 11, 21),
      Date.UTC(2026, 11, 22),
    ]);

    const points = accumulateCumulativeBuckets(
      [
        { bucket: null, cnt: 100 },
        { bucket: "2026-12-19T00:00:00.000Z", cnt: 5 },
        { bucket: "2026-12-21T00:00:00.000Z", cnt: "3" },
        { bucket: new Date("2026-12-22T00:00:00.000Z"), cnt: 2 },
      ],
      buckets,
    );

    expect(
      points.map((p) => ({ ts: p.timestamp.toISOString(), value: p.value })),
    ).toEqual([
      { ts: "2026-12-19T00:00:00.000Z", value: 105 },
      { ts: "2026-12-20T00:00:00.000Z", value: 105 },
      { ts: "2026-12-21T00:00:00.000Z", value: 108 },
      { ts: "2026-12-22T00:00:00.000Z", value: 110 },
    ]);

    // Aligned output stays intact through fillGaps.
    expect(fillGaps(points, range, GraphResolution.ONE_DAY)).toEqual(points);
  });

  it("handles monthly calendar buckets with baseline only", () => {
    const range = {
      from: new Date("2026-01-15T00:00:00.000Z"),
      to: new Date("2026-03-10T00:00:00.000Z"),
    };
    const buckets = buildBucketTimestamps(range, GraphResolution.ONE_MONTH);
    const points = accumulateCumulativeBuckets(
      [{ bucket: null, cnt: 42 }],
      buckets,
    );
    expect(
      points.map((p) => ({ ts: p.timestamp.toISOString(), value: p.value })),
    ).toEqual([
      { ts: "2026-01-01T00:00:00.000Z", value: 42 },
      { ts: "2026-02-01T00:00:00.000Z", value: 42 },
      { ts: "2026-03-01T00:00:00.000Z", value: 42 },
    ]);
  });
});
