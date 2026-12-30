/** What a recurring invoice can be set to. Stored values stay the short codes. */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const RECURRING_FREQUENCIES = [
  "MONTHLY",
  "QUARTERLY",
  "YEARLY",
] as const;
export type RecurringFrequency = (typeof RECURRING_FREQUENCIES)[number];

export const recurringFrequencyOptions = [
  { value: "MONTHLY", label: "recurring.frequency.MONTHLY" as const },
  { value: "QUARTERLY", label: "recurring.frequency.QUARTERLY" as const },
  { value: "YEARLY", label: "recurring.frequency.YEARLY" as const },
];

/** How far the invoice goes on its own once its date has come. */
export const RECURRING_DELIVERIES = [
  "DRAFT",
  "ISSUE",
  "ISSUE_AND_EMAIL",
] as const;
export type RecurringDelivery = (typeof RECURRING_DELIVERIES)[number];

export const recurringDeliveryOptions = [
  { value: "DRAFT", label: "recurring.delivery.DRAFT" as const },
  { value: "ISSUE", label: "recurring.delivery.ISSUE" as const },
  {
    value: "ISSUE_AND_EMAIL",
    label: "recurring.delivery.ISSUE_AND_EMAIL" as const,
  },
];

/** The current state of a recurring payment, derived from its source. */
export const { enum: RecurringStatus, options: RecurringStatusOptions } =
  createEnumOptions(scopedTranslation, {
    ACTIVE: "enums.status.active",
    PAUSED: "enums.status.paused",
    ENDED: "enums.status.ended",
    OVERDUE: "enums.status.overdue",
    ENDING: "enums.status.ending",
  });
export const RecurringStatusDB = [
  RecurringStatus.ACTIVE,
  RecurringStatus.PAUSED,
  RecurringStatus.ENDED,
] as const;
export type RecurringStatusValue = (typeof RecurringStatusDB)[number];
export const RecurringListStatusDB = [
  ...RecurringStatusDB,
  RecurringStatus.OVERDUE,
  RecurringStatus.ENDING,
] as const;
export type RecurringListStatusValue = (typeof RecurringListStatusDB)[number];
