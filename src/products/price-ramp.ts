/**
 * Gradual price ramp for the credit markup.
 *
 * Prices are code: the markups and the net cash per paid credit live as
 * literals in ./constants.ts, and the public model changelog is generated from
 * the git history of that file (model-changelog/extract.ts). A ramp step is
 * therefore one small commit that rewrites those literals, so every step gets
 * its own dated "repriced" changelog entry and nothing changes between steps.
 *
 * `scripts/price-ramp-step.ts` applies the next due step: it refuses while
 * the ramp is disabled, applies at most one step per run, never before the
 * step's date, never twice, and stops at the last step (the target).
 * Step sizes and the target are a money decision (Max approved 2026-12-14).
 */

export interface PriceRampStep {
  /** UTC day (YYYY-MM-DD) from which this step may be applied. */
  readonly effectiveFrom: string;
  /** STANDARD_MARKUP_PERCENTAGE after this step. */
  readonly standardMarkup: number;
  /** OPENROUTER_MARKUP_PERCENTAGE after this step. */
  readonly openrouterMarkup: number;
  /**
   * PAID_NET_CASH_PER_CREDIT_USD after this step. Set only on the step that
   * reaches the measured value (the margin guard test uses it).
   */
  readonly paidNetCashPerCreditUsd?: number;
}

export interface PriceRamp {
  readonly enabled: boolean;
  /** Why the ramp exists and where its numbers come from. */
  readonly basis: string;
  /** Ordered by date; markups never decrease. The last step is the target. */
  readonly steps: readonly PriceRampStep[];
}

export interface CurrentPriceFactors {
  readonly standardMarkup: number;
  readonly openrouterMarkup: number;
  readonly paidNetCashPerCreditUsd: number;
}

/**
 * Approved 2026-12-14: up to +4% credit price per Monday after the December
 * 21 adjustment. The target covers processing fees,
 * alert fees and the provider cost of credits spent before an alert refund
 * at the 30% net margin on paid credits.
 */
export const PRICE_RAMP: PriceRamp = {
  enabled: true,
  basis:
    "Measured processor, dispute and provider costs exceed the haircut the current markup assumes; target restores the 30% net margin on paid credits",
  steps: [
    {
      effectiveFrom: "2026-12-21",
      standardMarkup: 0.697851,
      openrouterMarkup: 0.716704,
    },
    {
      effectiveFrom: "2026-12-28",
      // 4% above the 1.697851x standard factor approved on December 21.
      standardMarkup: 0.765765,
      openrouterMarkup: 0.785372,
    },
    {
      effectiveFrom: "2027-01-04",
      // Round the minimum multiplier up to six decimals. The binding
      // paid-delivery case is in provider-margin.test.ts: $1.0478942
      // delivered plus $0.190470 absorbed, with a 1.12 route factor.
      standardMarkup: 0.791482,
      openrouterMarkup: 0.841196,
      paidNetCashPerCreditUsd: 0.008414,
    },
  ],
};

export type RampStepDecision =
  | { readonly kind: "disabled" }
  | { readonly kind: "invalid"; readonly reason: string }
  | { readonly kind: "atTarget" }
  | { readonly kind: "notDue"; readonly next: PriceRampStep }
  | {
      readonly kind: "apply";
      readonly step: PriceRampStep;
      readonly index: number;
    };

const EPSILON = 1e-9;

function reached(current: CurrentPriceFactors, step: PriceRampStep): boolean {
  return (
    current.standardMarkup >= step.standardMarkup - EPSILON &&
    current.openrouterMarkup >= step.openrouterMarkup - EPSILON
  );
}

/** Steps must be dated, ordered and non-decreasing; a ramp never cuts prices. */
export function validatePriceRamp(ramp: PriceRamp): string | null {
  let previous: PriceRampStep | undefined;
  for (const step of ramp.steps) {
    if (!/^\d{4}-\d{2}-\d{2}$/u.test(step.effectiveFrom)) {
      return `invalid date ${step.effectiveFrom}`;
    }
    if (
      previous &&
      (step.effectiveFrom <= previous.effectiveFrom ||
        step.standardMarkup < previous.standardMarkup ||
        step.openrouterMarkup < previous.openrouterMarkup)
    ) {
      return `step ${step.effectiveFrom} is not after and above the one before`;
    }
    previous = step;
  }
  return null;
}

/**
 * The one step to apply today: the first step the current factors have not
 * reached, provided its date has come. Later steps wait for later runs.
 */
export function nextRampStep(
  ramp: PriceRamp,
  current: CurrentPriceFactors,
  todayUtc: string,
): RampStepDecision {
  if (!ramp.enabled) {
    return { kind: "disabled" };
  }
  const invalid = validatePriceRamp(ramp);
  if (invalid) {
    return { kind: "invalid", reason: invalid };
  }
  const index = ramp.steps.findIndex((step) => !reached(current, step));
  const step = ramp.steps[index];
  if (!step) {
    return { kind: "atTarget" };
  }
  if (step.effectiveFrom > todayUtc) {
    return { kind: "notDue", next: step };
  }
  return { kind: "apply", step, index };
}

const LITERALS = {
  standardMarkup: "STANDARD_MARKUP_PERCENTAGE",
  openrouterMarkup: "OPENROUTER_MARKUP_PERCENTAGE",
  paidNetCashPerCreditUsd: "PAID_NET_CASH_PER_CREDIT_USD",
} as const;

function literalPattern(name: string): RegExp {
  return new RegExp(`(export const ${name} = )(\\d+(?:\\.\\d+)?)(;)`, "u");
}

/** Current factors as written in constants.ts; null when a literal is missing. */
export function readPriceFactors(
  constantsSource: string,
): CurrentPriceFactors | null {
  const read = (name: string): number | null => {
    const match = literalPattern(name).exec(constantsSource);
    return match?.[2] ? Number(match[2]) : null;
  };
  const standardMarkup = read(LITERALS.standardMarkup);
  const openrouterMarkup = read(LITERALS.openrouterMarkup);
  const paidNetCashPerCreditUsd = read(LITERALS.paidNetCashPerCreditUsd);
  return standardMarkup === null ||
    openrouterMarkup === null ||
    paidNetCashPerCreditUsd === null
    ? null
    : { standardMarkup, openrouterMarkup, paidNetCashPerCreditUsd };
}

/** constants.ts with the step's literals written in; null when one is missing. */
export function applyRampStep(
  constantsSource: string,
  step: PriceRampStep,
): string | null {
  const values: [string, number | undefined][] = [
    [LITERALS.standardMarkup, step.standardMarkup],
    [LITERALS.openrouterMarkup, step.openrouterMarkup],
    [LITERALS.paidNetCashPerCreditUsd, step.paidNetCashPerCreditUsd],
  ];
  let next = constantsSource;
  for (const [name, value] of values) {
    if (value === undefined) {
      continue;
    }
    const pattern = literalPattern(name);
    if (!pattern.test(next)) {
      return null;
    }
    next = next.replace(pattern, `$1${String(value)}$3`);
  }
  return next;
}
