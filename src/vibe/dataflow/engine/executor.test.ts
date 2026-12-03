import { describe, expect, it } from "bun:test";

import type { WidgetData } from "../../core/utils/json";
import { parseDataPointsYielding } from "./executor";

describe("parseDataPointsYielding", () => {
  it("parses valid datapoints, drops invalid items, and yields macrotask turns between slices", async () => {
    const raw: WidgetData[] = [];
    const baseMs = Date.UTC(2026, 11, 1, 0, 0, 0);
    for (let i = 0; i < 650; i++) {
      raw.push(
        i % 50 === 0
          ? { invalid: true }
          : {
              timestamp: new Date(baseMs + i * 60_000).toISOString(),
              value: i,
            },
      );
    }

    let timerTicks = 0;
    const ticker = setInterval(() => {
      timerTicks++;
    }, 0);
    try {
      const parsed = await parseDataPointsYielding(raw, 100);
      expect(parsed).toHaveLength(650 - 13);
      expect(parsed[0]).toEqual({
        timestamp: new Date(baseMs + 60_000),
        value: 1,
      });
      expect(parsed[parsed.length - 1]).toEqual({
        timestamp: new Date(baseMs + 649 * 60_000),
        value: 649,
      });
      expect(timerTicks).toBeGreaterThan(0);
    } finally {
      clearInterval(ticker);
    }
  });
});
