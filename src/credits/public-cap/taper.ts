import type { PublicCapPacing } from "./constants";

/**
 * Most one free request may cost right now, or null while the pool is below
 * the taper start (only the hard "cost > what is left" clamp applies then).
 */
export function taperRequestCeiling(
  capAmount: number,
  spendToday: number,
  settings: Pick<
    PublicCapPacing,
    "taperStartPercent" | "taperRequestPercent" | "taperMinCredits"
  >,
): number | null {
  if (
    !(capAmount > 0) ||
    spendToday < capAmount * (settings.taperStartPercent / 100)
  ) {
    return null;
  }
  const poolLeft = Math.max(0, capAmount - spendToday);
  return Math.max(
    settings.taperMinCredits,
    poolLeft * (settings.taperRequestPercent / 100),
  );
}
