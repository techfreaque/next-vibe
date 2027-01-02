/**
 * What tool calls did, in countable words ("3 files changed, 2 searches").
 *
 * A definition says it for one call through `resultSummary`. A display that
 * folds several calls adds them up here and never needs to know a tool. The
 * words live in the display's own texts, one per kind.
 */

/** Everything a call can count, in the order a summary names it. */
export const RESULT_SUMMARY_KINDS = [
  "filesChecked",
  "findings",
  "filesChanged",
  "deleted",
  "moved",
  "images",
  "videos",
  "tracks",
  "filesRead",
  "pagesRead",
  "searches",
  "codeRuns",
] as const;

export type ResultSummaryKind = (typeof RESULT_SUMMARY_KINDS)[number];

/**
 * A number adds up over calls. Names (a path, an address) count each thing
 * once, however many calls touched it.
 */
export type ResultSummary = Partial<
  Record<ResultSummaryKind, number | readonly (string | undefined)[]>
>;

/** A summary on its way to a page. */
export type ResultCounts = { [K in ResultSummaryKind]?: number | string[] };

/** A file a tool call left behind. */
export interface ResultFile {
  path: string;
  /** Hands over the file itself. */
  downloadUrl?: string;
}

/** A file a tool call was asked for and did not leave behind. */
export interface UnsavedFile {
  path: string;
  /** Left out: the error of the call says it. */
  reason?: string;
}

/** One count per kind over all calls. Kinds that come to nothing are left out. */
export function mergeResultSummaries(
  summaries: readonly (ResultSummary | undefined)[],
): { kind: ResultSummaryKind; count: number }[] {
  return RESULT_SUMMARY_KINDS.flatMap((kind) => {
    let count = 0;
    const names = new Set<string>();
    for (const summary of summaries) {
      const value = summary?.[kind];
      if (typeof value === "number") {
        count += value;
      } else if (value) {
        for (const name of value) {
          if (name) {
            names.add(name);
          }
        }
      }
    }
    const total = count + names.size;
    return total > 0 ? [{ kind, count: total }] : [];
  });
}
