import type { GraphDataPayload } from "../../graph/types";
import type { SenseInterval, SenseResult } from "../contracts/schema";

/** Projects authorized legacy points without filling uncovered intervals with zero. */
export function senseSeriesFromLegacyPoints(
  points: GraphDataPayload["series"][number]["points"],
  range: SenseInterval,
): Extract<SenseResult, { kind: "series" }> {
  const from = Date.parse(range.from);
  const to = Date.parse(range.to);
  const byTime = new Map<number, number>();
  for (const point of points) {
    const time = point.timestamp.getTime();
    if (time >= from && time < to && Number.isFinite(point.value)) {
      byTime.set(time, point.value);
    }
  }
  return {
    kind: "series",
    truncated: byTime.size > 1500,
    points: [...byTime]
      .toSorted(([left], [right]) => left - right)
      .slice(0, 1500)
      .map(([time, value]) => ({
        at: new Date(time).toISOString(),
        value,
        state: "ready",
      })),
  };
}
