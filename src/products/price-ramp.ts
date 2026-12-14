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
 * Step sizes and the target are a money decision: Max approves them before
 * `enabled` turns true.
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
 * Proposal 2026-12-14 (scratchpad/finance/price-ramp-1214.md): +2.5% credit
 * price per week until the markup covers the measured processor, dispute and
 * provider costs at the 30% net margin target. DISABLED until Max approves.
 */
export const PRICE_RAMP: PriceRamp = {
  enabled: false,
  basis:
    "30 days to 2026-12-13: Whop/Stripe processing fees 6.5% and dispute alert fees 3.2% of gross (5.5% assumed); 7-day paid inference cash cost 0.657 cents per credit",
  steps: [
    {
      effectiveFrom: "2026-12-21",
      standardMarkup: 0.643611,
      openrouterMarkup: 0.691944,
    },
    {
      effectiveFrom: "2026-12-28",
      standardMarkup: 0.684702,
      openrouterMarkup: 0.734243,
    },
    {
      effectiveFrom: "2027-01-04",
      standardMarkup: 0.726819,
      openrouterMarkup: 0.777599,
    },
    {
      effectiveFrom: "2027-01-11",
      standardMarkup: 0.768,
      openrouterMarkup: 0.819991,
      paidNetCashPerCreditUsd: 0.008513,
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
