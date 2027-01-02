import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";
import { z } from "zod";

import { scopedTranslation } from "../../../../ai-providers/i18n";
import {
  paceReasons,
  pacingOverrideSchema,
  sourcePacingSchema,
} from "../../../../usage-policy/pacing";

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
  /** The window reset after the last reading: 0% until the provider is asked again. */
  resetUnmeasured: z.boolean().optional(),
});
export type QuotaWindow = z.infer<typeof quotaWindowSchema>;

/** Why the last live quota probe of a provider produced no current snapshot. */
export const quotaProbeFailureSchema = z.enum([
  "binary-unavailable",
  "binary-override-invalid",
  "command-aborted",
  "command-timed-out",
  "command-failed",
  "report-empty",
  "report-unusable",
]);
export type QuotaProbeFailureReason = z.infer<typeof quotaProbeFailureSchema>;

export const quotaProbeErrorSchema = z.object({
  reason: quotaProbeFailureSchema,
  commandCode: z.union([z.number(), z.string()]).nullable(),
  /** The CLI's own explanation (last stderr lines), when it gave one. */
  detail: z.string().nullable(),
  /** ISO time of the failed probe. */
  at: z.string(),
});
export type QuotaProbeError = z.infer<typeof quotaProbeErrorSchema>;

export const usagePaceReasonSchema = z.enum([
  ...paceReasons,
  "source_weekly_budget",
]);
export type UsagePaceReason = z.infer<typeof usagePaceReasonSchema>;

export const providerPolicySummarySchema = z.object({
  enabled: sourcePacingSchema.shape.enabled,
  reservePercent: z.number().min(0).max(100),
  effectiveReservePercent: z.number().min(0).max(100),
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
/** One Claude sign-in of the pool behind the `claude-code` provider. */
export const claudeAccountUsageSchema = z.object({
  id: z.string(),
  email: z.string().nullable(),
  signedIn: z.boolean(),
  /** The account the next run uses. */
  next: z.boolean(),
  weekly: quotaWindowSchema.nullable(),
  fiveHour: quotaWindowSchema.nullable(),
  capturedAt: z.string().nullable(),
  stale: z.boolean(),
  probeError: quotaProbeErrorSchema.nullable(),
  /** Why unattended runs skip the account right now. */
  reason: usagePaceReasonSchema.nullable(),
});
export type ClaudeAccountUsage = z.infer<typeof claudeAccountUsageSchema>;

export type ProviderPolicySummary = z.infer<typeof providerPolicySummarySchema>;
