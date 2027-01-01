/** One picture of a row. */
export interface PicturePage {
  /** The parts it holds, from `start` up to, not including, `end`. */
  start: number;
  end: number;
  /** Smaller than 1 when one part alone is taller than a picture can be. */
  shrink: number;
}

/**
 * Spreads parts over as few pictures as their order allows. A part is never cut:
 * one that is too tall alone gets a picture of its own with smaller text.
 * `tallest` says how high a picture may be when its text is that much smaller.
 */
export function splitIntoPages(
  heights: readonly number[],
  padding: number,
  tallest: (shrink: number) => number,
): PicturePage[] {
  const room = tallest(1) - padding * 2;
  const pages: PicturePage[] = [];
  let used = 0;
  for (const [index, height] of heights.entries()) {
    const last = pages.at(-1);
    if (last && used + height <= room) {
      last.end = index + 1;
      used += height;
      continue;
    }
    let shrink = 1;
    while (height > tallest(shrink) - padding * 2) {
      shrink *= 0.9;
    }
    pages.push({ start: index, end: index + 1, shrink });
    used = height;
  }
  return pages;
}
