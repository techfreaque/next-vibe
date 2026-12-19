/**
 * A bounded breakdown of an operational outcome count. The hourly outcome
 * table stores names and counts only (no request or user data), so a
 * breakdown is part of the name: `<outcome> [busy: ai-stream+media-playing]`.
 *
 * Only outcomes listed here take a breakdown, and only from a fixed enum,
 * deduplicated and in enum order: at most 2^4 = 16 keys per outcome. Anything
 * else is dropped on the client and rejected again on the server.
 *
 * First use: the stale-tab reload outcomes (stale-build.ts) name what kept a
 * tab from reloading itself (page-busy.ts), so the counts show whether the
 * busy guard holds tabs back and why.
 */

import {
  OperationalOutcome,
  type OperationalOutcomeName,
} from "./operational-outcomes";
import { PAGE_BUSY_REASONS, type PageBusyReason } from "./page-busy";

/** Metadata key a reporter sets on the outcome's first metadata object. */
export const OUTCOME_DIMENSION_KEY = "outcomeDimension";

const BUSY_PREFIX = "busy: ";
const NONE = "none";

const BUSY_DIMENSION_OUTCOMES: ReadonlySet<string> = new Set<string>([
  OperationalOutcome.STALE_TAB_RELOADED,
  OperationalOutcome.STALE_TAB_UPDATE_PROMPTED,
]);

export type DimensionedOutcomeKey = `${OperationalOutcomeName} [${string}]`;

function isBusyReason(value: string): value is PageBusyReason {
  return PAGE_BUSY_REASONS.some((reason) => reason === value);
}

/** `busy: none` or `busy: a+b`, enum values only, in enum order. */
export function busyDimension(reasons: readonly string[]): string {
  const present = PAGE_BUSY_REASONS.filter((reason) =>
    reasons.includes(reason),
  );
  return `${BUSY_PREFIX}${present.length === 0 ? NONE : present.join("+")}`;
}

/** The dimension exactly as busyDimension writes it, else null. */
function canonicalBusyDimension(dimension: string): string | null {
  if (!dimension.startsWith(BUSY_PREFIX)) {
    return null;
  }
  const body = dimension.slice(BUSY_PREFIX.length);
  if (body === NONE) {
    return dimension;
  }
  const parts = body.split("+");
  if (parts.length > PAGE_BUSY_REASONS.length || !parts.every(isBusyReason)) {
    return null;
  }
  const canonical = busyDimension(parts);
  return canonical === dimension ? canonical : null;
}

/** The counter key for an outcome with a breakdown; null when not allowed. */
export function dimensionedOutcomeKey(
  outcome: OperationalOutcomeName,
  dimension: string,
): DimensionedOutcomeKey | null {
  if (!BUSY_DIMENSION_OUTCOMES.has(outcome)) {
    return null;
  }
  const canonical = canonicalBusyDimension(dimension);
  return canonical === null ? null : `${outcome} [${canonical}]`;
}

/**
 * A key a client sent: accepted only when it is exactly what
 * dimensionedOutcomeKey builds for an allowed outcome.
 */
export function parseDimensionedOutcome(
  key: string,
  isOutcome: (name: string) => name is OperationalOutcomeName,
): DimensionedOutcomeKey | null {
  const open = key.lastIndexOf(" [");
  if (open < 0 || !key.endsWith("]")) {
    return null;
  }
  const outcome = key.slice(0, open);
  if (!isOutcome(outcome)) {
    return null;
  }
  const built = dimensionedOutcomeKey(outcome, key.slice(open + 2, -1));
  return built === key ? built : null;
}
