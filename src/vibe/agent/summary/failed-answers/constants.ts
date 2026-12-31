export const FAILED_ANSWERS_ALIAS = "ai-failed-answers";

/** Who can do something about a failed answer. */
export const FAILURES = [
  /** A provider refused the account of this installation. */
  "account",
  "error",
  /** A provider refused the content under its own rules. */
  "refused",
] as const;
export type Failure = (typeof FAILURES)[number];
