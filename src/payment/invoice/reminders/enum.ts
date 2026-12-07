/**
 * Client-safe enum constants for automated invoice payment reminders.
 */

export const REMINDER_STAGES = [
  "pre_due",
  "stage_1",
  "stage_2",
  "stage_3",
] as const;

export type ReminderStage = (typeof REMINDER_STAGES)[number];

export const REMINDER_DELIVERY_STATUSES = [
  "pending",
  "sent",
  "failed",
  "stopped",
] as const;

export type ReminderDeliveryStatus =
  (typeof REMINDER_DELIVERY_STATUSES)[number];

export const REMINDER_STOP_REASONS = [
  "paid",
  "disputed",
  "excluded",
  "cancelled",
  "no_recipient",
] as const;

export type ReminderStopReason = (typeof REMINDER_STOP_REASONS)[number];

export const REMINDER_HOLD_REASONS = [
  "disputed",
  "excluded",
  "arrangement",
] as const;

export type ReminderHoldReason = (typeof REMINDER_HOLD_REASONS)[number];
