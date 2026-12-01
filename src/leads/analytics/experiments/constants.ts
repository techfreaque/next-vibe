export const EXPERIMENTS_REPORT_ALIAS = "experiments-report" as const;

/** UTC deployment timestamp of commit 886b9c2213 via r1128m (4582e87588). */
export const DEFAULT_EXPERIMENTS_STARTED_AT = "2026-11-28T01:19:00Z" as const;

/** pricing-guest-signup-v1 ended 2026-12-01 (KILLED); kept so the report still shows its history. */
export const GROWTH_EXPERIMENT_IDS = [
  "model-starter-v1",
  "pricing-guest-signup-v1",
] as const;

export type GrowthExperimentId = (typeof GROWTH_EXPERIMENT_IDS)[number];
