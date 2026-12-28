import { diffWordsWithSpace } from "diff";

import type { CortexDiffRow } from "./content-diff";

/** A piece of a line, and whether only this side has it. */
export interface WordPart {
  text: string;
  changed: boolean;
}

/** Less in common, and the two lines are two sentences and not one edit. */
const SAME_LINE_FROM = 0.4;

function linePair(before: string, after: string): [WordPart[], WordPart[]] {
  const parts = diffWordsWithSpace(before, after);
  const kept = parts
    .filter(({ added, removed }) => !added && !removed)
    .reduce((sum, { value }) => sum + value.trim().length, 0);
  if (kept < SAME_LINE_FROM * Math.max(before.length, after.length)) {
    return [
      [{ text: before, changed: true }],
      [{ text: after, changed: true }],
    ];
  }
  return [
    parts
      .filter(({ added }) => !added)
      .map(({ value, removed }) => ({ text: value, changed: removed })),
    parts
      .filter(({ removed }) => !removed)
      .map(({ value, added }) => ({ text: value, changed: added })),
  ];
}

/**
 * The changed words of each row, by its index. A run of removed lines and the
 * added lines right after it are the same lines, before and after.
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
    for (let pair = 0; pair < Math.min(added - from, at - added); pair += 1) {
      const before = rows[from + pair];
      const after = rows[added + pair];
      if (before && after) {
        const [old, now] = linePair(before.text, after.text);
        parts.set(from + pair, old);
        parts.set(added + pair, now);
      }
    }
    at = Math.max(at, from + 1);
  }
  return parts;
}
