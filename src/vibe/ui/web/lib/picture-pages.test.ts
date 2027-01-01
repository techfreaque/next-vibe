import { describe, expect, it } from "bun:test";

import { splitIntoPages } from "./picture-pages";

const PADDING = 10;
/** Smaller text leaves room for more of it. */
const tallest = (shrink: number): number => 1000 / shrink / shrink;
const split = (heights: number[]): ReturnType<typeof splitIntoPages> =>
  splitIntoPages(heights, PADDING, tallest);

describe("splitIntoPages", () => {
  it("makes one picture of what fits exactly", () => {
    expect(split([490, 490])).toEqual([{ start: 0, end: 2, shrink: 1 }]);
  });

  it("goes on in the next picture, with every part once and in order", () => {
    const heights = Array.from({ length: 300 }, (...[, index]) => (index % 7) * 60 + 20);
    const pages = split(heights);
    expect(pages.flatMap(({ start, end }) => heights.slice(start, end))).toEqual(
      heights,
    );
    for (const { start, end, shrink } of pages) {
      const height = heights.slice(start, end).reduce((sum, part) => sum + part, 0);
      expect(shrink).toBe(1);
      expect(height + PADDING * 2).toBeLessThanOrEqual(1000);
    }
  });

  it("gives a part that is too tall its own picture, whole", () => {
    const [before, tall, after] = split([100, 3000, 100]);
    expect(before).toEqual({ start: 0, end: 1, shrink: 1 });
    expect(after).toEqual({ start: 2, end: 3, shrink: 1 });
    expect(tall).toMatchObject({ start: 1, end: 2 });
    expect(tall.shrink).toBeLessThan(1);
    expect(tallest(tall.shrink)).toBeGreaterThanOrEqual(3000 + PADDING * 2);
  });
});
