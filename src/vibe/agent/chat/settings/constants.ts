import { z } from "zod";

export const DEFAULT_TURN_STEP_LIMIT = 50;
export const MIN_TURN_STEP_LIMIT = 5;
export const MAX_TURN_STEP_LIMIT = 500;
export const turnStepLimitSchema = z
  .number()
  .int()
  .min(MIN_TURN_STEP_LIMIT)
  .max(MAX_TURN_STEP_LIMIT);

/**
 * Credits one turn may spend before the loop pauses (same Continue as the
 * step limit). 0 = no limit. The person opts in through Settings.
 */
export const DEFAULT_TURN_CREDIT_LIMIT = 0;
export const MAX_TURN_CREDIT_LIMIT = 100_000;
export const turnCreditLimitSchema = z
  .number()
  .int()
  .min(0)
  .max(MAX_TURN_CREDIT_LIMIT);

/** Account-wide credit limit per UTC calendar month. 0 = no limit. */
export const DEFAULT_MONTHLY_CREDIT_LIMIT = 0;
export const monthlyCreditLimitSchema = z.int32().min(0);

export const CHAT_SETTINGS_GET_ALIAS = "chat-settings" as const;
export const CHAT_SETTINGS_UPDATE_ALIAS = "chat-settings-update" as const;
