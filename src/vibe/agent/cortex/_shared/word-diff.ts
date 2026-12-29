import { diffWordsWithSpace } from "diff";

import type { CortexDiffRow } from "./content-diff";

/** A piece of a line, and whether only this side has it. */
export interface WordPart {
  text: string;
  changed: boolean;
}

/** Less in common, and the two lines are two sentences and not one edit. */
const SAME_LINE_FROM = 0.45;

/** So many added lines are compared with a removed one. A rewritten file stays fast. */
const LINES_AHEAD = 12;

interface LinePair {
  /** How much of both lines is the same, 0 to 1. */
  alike: number;
  old: WordPart[];
  now: WordPart[];
}

function linePair(before: string, after: string): LinePair {
  const parts = diffWordsWithSpace(before, after);
  const kept = parts
    .filter(({ added, removed }) => !added && !removed)
    .reduce((sum, { value }) => sum + value.trim().length, 0);
  return {
    alike: (2 * kept) / Math.max(before.length + after.length, 1),
    old: parts
      .filter(({ added }) => !added)
      .map(({ value, removed }) => ({ text: value, changed: removed })),
    now: parts
      .filter(({ removed }) => !removed)
      .map(({ value, added }) => ({ text: value, changed: added })),
  };
}

/**
 * The changed words of each row, by its index. In a run of removed lines and
 * the added lines right after it, each removed line belongs to the added one it
 * is most like, in the same order. One that is like none is gone as a whole.
 */
export function wordParts(
  rows: readonly Pick<CortexDiffRow, "kind" | "text">[],
): Map<number, WordPart[]> {
  const parts = new Map<number, WordPart[]>();
  let at = 0;
  while (at < rows.length) {
    const from = at;
    while (rows[at]?.kind === "remove") {
      at += 1;
    }
    const added = at;
    while (rows[at]?.kind === "add") {
      at += 1;
    }
    let next = added;
    for (const [offset, before] of rows.slice(from, added).entries()) {
      let best: (LinePair & { index: number }) | null = null;
      for (const [ahead, after] of rows
        .slice(next, Math.min(at, next + LINES_AHEAD))
        .entries()) {
        const pair = linePair(before.text, after.text);
        if (pair.alike >= SAME_LINE_FROM && pair.alike > (best?.alike ?? 0)) {
          best = { ...pair, index: next + ahead };
        }
      }
      parts.set(
        from + offset,
        best?.old ?? [{ text: before.text, changed: true }],
      );
      if (best) {
        parts.set(best.index, best.now);
        next = best.index + 1;
      }
    }
    at = Math.max(at, from + 1);
  }
  return parts;
}
