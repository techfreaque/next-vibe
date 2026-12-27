/**
 * Cortex content diff: the compact, JSON-safe line diff that cortex-edit,
 * cortex-write and cortex-revert return so the tool-call widget can show WHAT
 * changed. Client-safe (schema + types only); the server builds it in
 * ../revert/revisions.ts.
 */

import { z } from "zod";

/** Hunk lines kept in a tool result. The model reads these too, so keep it tight. */
export const CORTEX_DIFF_MAX_LINES = 200;
/** A single diff line longer than this is clipped (minified JSON, base64...). */
export const CORTEX_DIFF_MAX_LINE_CHARS = 400;
/** Unchanged lines shown around each change. */
export const CORTEX_DIFF_CONTEXT_LINES = 2;

export const cortexDiffHunkSchema = z.object({
  oldStart: z.number(),
  oldLines: z.number(),
  newStart: z.number(),
  newLines: z.number(),
  /** Unified-diff lines: "+" added, "-" removed, " " unchanged. */
  lines: z.array(z.string()),
});

export const cortexDiffSchema = z.object({
  /** Lines added across the whole change (not only the kept hunks). */
  added: z.number(),
  /** Lines removed across the whole change. */
  removed: z.number(),
  hunks: z.array(cortexDiffHunkSchema),
  /** True when hunks were cut at CORTEX_DIFF_MAX_LINES. */
  truncated: z.boolean(),
});

export type CortexDiffHunk = z.infer<typeof cortexDiffHunkSchema>;
export type CortexDiff = z.infer<typeof cortexDiffSchema>;

export type CortexDiffLineKind = "add" | "remove" | "context";

export interface CortexDiffRow {
  kind: CortexDiffLineKind | "hunk";
  text: string;
  oldLine: number | null;
  newLine: number | null;
}

/** The same change backwards: what taking it back does to the lines. */
export function reverseCortexDiff(diff: CortexDiff): CortexDiff {
  return {
    ...diff,
    added: diff.removed,
    removed: diff.added,
    hunks: diff.hunks.map((hunk) => {
      const lines: string[] = [];
      let added: string[] = [];
      for (const line of hunk.lines) {
        if (line.startsWith("-")) {
          added.push(`+${line.slice(1)}`);
        } else if (line.startsWith("+")) {
          // Removed lines are shown before the ones that replace them.
          lines.push(`-${line.slice(1)}`);
        } else {
          lines.push(...added, line);
          added = [];
        }
      }
      return {
        oldStart: hunk.newStart,
        oldLines: hunk.newLines,
        newStart: hunk.oldStart,
        newLines: hunk.oldLines,
        lines: [...lines, ...added],
      };
    }),
  };
}

/**
 * Flatten hunks into display rows with old/new line numbers, one "hunk"
 * header row per hunk (git-style `@@ -a,b +c,d @@`).
 */
export function cortexDiffRows(diff: CortexDiff): CortexDiffRow[] {
  const rows: CortexDiffRow[] = [];
  for (const hunk of diff.hunks) {
    rows.push({
      kind: "hunk",
      text: `@@ -${hunk.oldStart},${hunk.oldLines} +${hunk.newStart},${hunk.newLines} @@`,
      oldLine: null,
      newLine: null,
    });
    let oldLine = hunk.oldStart;
    let newLine = hunk.newStart;
    for (const line of hunk.lines) {
      const marker = line.charAt(0);
      const text = line.slice(1);
      if (marker === "+") {
        rows.push({ kind: "add", text, oldLine: null, newLine });
        newLine += 1;
      } else if (marker === "-") {
        rows.push({ kind: "remove", text, oldLine, newLine: null });
        oldLine += 1;
      } else {
        rows.push({ kind: "context", text, oldLine, newLine });
        oldLine += 1;
        newLine += 1;
      }
    }
  }
  return rows;
}
