/**
 * CRM enums
 * A company's sales pipeline: opportunities, stages, activities.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const {
  enum: OpportunityStatus,
  options: OpportunityStatusOptions,
  Value: OpportunityStatusValue,
} = createEnumOptions(scopedTranslation, {
  OPEN: "enums.opportunityStatus.open",
  WON: "enums.opportunityStatus.won",
  LOST: "enums.opportunityStatus.lost",
});

export const {
  enum: CrmActivityKind,
  options: CrmActivityKindOptions,
  Value: CrmActivityKindValue,
} = createEnumOptions(scopedTranslation, {
  CALL: "enums.activityKind.call",
  EMAIL: "enums.activityKind.email",
  MEETING: "enums.activityKind.meeting",
  TODO: "enums.activityKind.todo",
});

/** Due-date filter for the activity list (not stored). */
export const {
  enum: CrmActivityDue,
  options: CrmActivityDueOptions,
  Value: CrmActivityDueValue,
} = createEnumOptions(scopedTranslation, {
  OVERDUE: "enums.activityDue.overdue",
  TODAY: "enums.activityDue.today",
  WEEK: "enums.activityDue.week",
});

// DB enum arrays for Drizzle (stored values are the enum translation keys)
export const OpportunityStatusDB = [
  OpportunityStatus.OPEN,
  OpportunityStatus.WON,
  OpportunityStatus.LOST,
] as const;
export const CrmActivityKindDB = [
  CrmActivityKind.CALL,
  CrmActivityKind.EMAIL,
  CrmActivityKind.MEETING,
  CrmActivityKind.TODO,
] as const;
export const CrmActivityDueDB = [
  CrmActivityDue.OVERDUE,
  CrmActivityDue.TODAY,
  CrmActivityDue.WEEK,
] as const;
