import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";
import { z } from "zod";

import {
  paceReasons,
  pacingOverrideSchema,
  sourcePacingSchema,
} from "../../usage-policy/pacing";
import { scopedTranslation } from "../i18n";

export const { enum: QuotaProvider } = createEnumOptions(scopedTranslation, {
  CLAUDE_CODE: "claude-code",
  CODEX: "codex",
  ANTIGRAVITY_GOOGLE: "antigravity-google",
  ANTIGRAVITY_CLAUDE: "antigravity-claude",
});
export const quotaProviderSchema = z.enum(QuotaProvider);

export const quotaWindowSchema = z.object({
  usedPercent: z.number().min(0).max(100),
  resetsAt: z.string().nullable(),
  targetPercent: z.number().min(0).max(100).nullable(),
});
export type QuotaWindow = z.infer<typeof quotaWindowSchema>;

export const usagePaceReasonSchema = z.enum([
  ...paceReasons,
  "source_weekly_budget",
]);
export type UsagePaceReason = z.infer<typeof usagePaceReasonSchema>;

export const providerPolicySummarySchema = z.object({
  enabled: sourcePacingSchema.shape.enabled,
  reservePercent: sourcePacingSchema.shape.reservePercent,
  effectiveReservePercent: sourcePacingSchema.shape.reservePercent,
  resetDayReservePercent: sourcePacingSchema.shape.resetDayReservePercent,
  burnHours: sourcePacingSchema.shape.burnHours,
  timezone: sourcePacingSchema.shape.timezone,
  maxValuePerRunUsd: sourcePacingSchema.shape.maxValuePerRunUsd,
  weeklyBudgetUsd: sourcePacingSchema.shape.weeklyBudgetUsd,
  override: pacingOverrideSchema.nullable(),
  reason: usagePaceReasonSchema.nullable(),
  eligibleAutonomous: z.boolean(),
  eligibleOwnerInteractive: z.boolean(),
  weeklyCeilingPercent: z.number().min(0).max(100).nullable(),
  fiveHourCeilingPercent: z.number().min(0).max(100).nullable(),
});
export type ProviderPolicySummary = z.infer<typeof providerPolicySummarySchema>;
