export const FAILED_ANSWERS_ALIAS = "ai-failed-answers";

/** What ends a failure. The first two end by themselves and are no work. */
export const ADVICES = [
  "passed",
  "wait",
  /** The account at the provider: balance, key, limits. */
  "account",
  /** Another subscription account for the coding agent. */
  "agentAccount",
  "otherModel",
  /** Something is wrong with this installation. */
  "errorLog",
] as const;
export type Advice = (typeof ADVICES)[number];

/** Stands for a model or provider that was not stored with the failure. */
export const NOT_RECORDED = "not-recorded";

/** Who can do something about a failed answer. */
export const FAILURES = [
  /** A provider refused the account of this installation. */
  "account",
  "error",
  /** A provider refused the content under its own rules. */
  "refused",
] as const;
export type Failure = (typeof FAILURES)[number];
