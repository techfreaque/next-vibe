import type { z } from "zod";

import type { matchReasonSchema } from "./schemas";

export type MatchReason = z.infer<typeof matchReasonSchema>;

/**
 * A date close by says nothing on its own: only what shares the amount, the
 * reference or the name counts as a suggestion.
 */
export function fitsLine(reasons: readonly MatchReason[]): boolean {
  return reasons.some((reason) => reason !== "date");
}
