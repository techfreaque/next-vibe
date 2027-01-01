/** Missing numbers of a range, for "Is every number there?". */

export interface NumberedRecord {
  sequence: number;
  /** YYYY-MM-DD */
  day: string;
}

/**
 * Numbers that no record has, between the first and the last one. A gap
 * belongs to the day of the record before it.
 */
export function missingNumbers(
  records: readonly NumberedRecord[],
  range: { from: string; to: string },
): number[] {
  const sorted = records.toSorted(
    (left, right) => left.sequence - right.sequence,
  );
  return sorted.flatMap((record, index) => {
    const next = sorted[index + 1];
    if (
      !next ||
      next.sequence - record.sequence < 2 ||
      record.day < range.from ||
      record.day > range.to
    ) {
      return [];
    }
    // A jump this wide is a new range, not thousands of lost documents.
    const length = Math.min(next.sequence - record.sequence - 1, 1000);
    return [...Array.from({ length }).keys()].map(
      (step) => record.sequence + step + 1,
    );
  });
}

/** Numbers used more than once. */
export function repeatedNumbers(records: readonly NumberedRecord[]): number[] {
  const seen = new Set<number>();
  const repeated = new Set<number>();
  for (const { sequence } of records) {
    (seen.has(sequence) ? repeated : seen).add(sequence);
  }
  return [...repeated].toSorted((left, right) => left - right);
}
