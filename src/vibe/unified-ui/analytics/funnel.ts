export interface FunnelShare {
  /** Of the first step. Nothing where the step is larger than the first. */
  ofFirst: number | null;
  /** Of the step before. Nothing where the step is larger than that one. */
  ofPrevious: number | null;
  /** Length of the bar, 0 to 1: the largest step fills it. */
  bar: number;
}

const part = (value: number, whole: number | undefined): number | null =>
  whole !== undefined && whole > 0 && value <= whole ? value / whole : null;

/**
 * A step can be larger than the one before when people enter further down.
 * Then it is no part of it, and "309 % of previous step" would be nonsense.
 */
export function funnelShares(
  steps: readonly { value: number }[],
): FunnelShare[] {
  const largest = Math.max(0, ...steps.map(({ value }) => value));
  return steps.map(({ value }, index) => ({
    ofFirst: part(value, steps[0]?.value),
    ofPrevious: index > 0 ? part(value, steps[index - 1]?.value) : null,
    bar: part(value, largest) ?? 0,
  }));
}
