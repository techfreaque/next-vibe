/**
 * Why a turn is free that left the person no answer, no media and no finished
 * work (ai-stream/repository/loop/finalize.ts). `nothing-delivered`: it came
 * back empty, failed or timed out. `provider-refusal`: the provider's content
 * filter ended it, kept apart to see which host refuses often.
 */
export const CHARGE_WAIVERS = [
  "nothing-delivered",
  "provider-refusal",
] as const;
export type ChargeWaiver = (typeof CHARGE_WAIVERS)[number];
