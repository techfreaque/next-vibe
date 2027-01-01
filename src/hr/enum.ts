/**
 * HR enums
 * Employees, departments and time off.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const {
  enum: EmploymentType,
  options: EmploymentTypeOptions,
  Value: EmploymentTypeValue,
} = createEnumOptions(scopedTranslation, {
  FULL_TIME: "enums.employmentType.fullTime",
  PART_TIME: "enums.employmentType.partTime",
  CONTRACTOR: "enums.employmentType.contractor",
  INTERN: "enums.employmentType.intern",
});

export const { enum: WorkWeekday, options: WorkWeekdayOptions } =
  createEnumOptions(scopedTranslation, {
    MONDAY: "enums.workWeekday.monday",
    TUESDAY: "enums.workWeekday.tuesday",
    WEDNESDAY: "enums.workWeekday.wednesday",
    THURSDAY: "enums.workWeekday.thursday",
    FRIDAY: "enums.workWeekday.friday",
    SATURDAY: "enums.workWeekday.saturday",
    SUNDAY: "enums.workWeekday.sunday",
  });

export const WorkWeekdayDB = [
  WorkWeekday.MONDAY,
  WorkWeekday.TUESDAY,
  WorkWeekday.WEDNESDAY,
  WorkWeekday.THURSDAY,
  WorkWeekday.FRIDAY,
  WorkWeekday.SATURDAY,
  WorkWeekday.SUNDAY,
] as const;
export type WorkWeekdayCode = (typeof WorkWeekdayDB)[number];

/** Whether a time off type is counted in days or hours. */
export const {
  enum: TimeOffUnit,
  options: TimeOffUnitOptions,
  Value: TimeOffUnitValue,
} = createEnumOptions(scopedTranslation, {
  DAYS: "enums.timeOffUnit.days",
  HOURS: "enums.timeOffUnit.hours",
});

export const {
  enum: TimeOffRequestStatus,
  options: TimeOffRequestStatusOptions,
  Value: TimeOffRequestStatusValue,
} = createEnumOptions(scopedTranslation, {
  DRAFT: "enums.timeOffStatus.draft",
  SUBMITTED: "enums.timeOffStatus.submitted",
  APPROVED: "enums.timeOffStatus.approved",
  REFUSED: "enums.timeOffStatus.refused",
  CANCELLED: "enums.timeOffStatus.cancelled",
});

// DB enum arrays for Drizzle (stored values are the enum translation keys)
export const EmploymentTypeDB = [
  EmploymentType.FULL_TIME,
  EmploymentType.PART_TIME,
  EmploymentType.CONTRACTOR,
  EmploymentType.INTERN,
] as const;
export const TimeOffUnitDB = [TimeOffUnit.DAYS, TimeOffUnit.HOURS] as const;
export const TimeOffRequestStatusDB = [
  TimeOffRequestStatus.DRAFT,
  TimeOffRequestStatus.SUBMITTED,
  TimeOffRequestStatus.APPROVED,
  TimeOffRequestStatus.REFUSED,
  TimeOffRequestStatus.CANCELLED,
] as const;

/** List filter: active, archived or every record. */
export const {
  enum: HrStatusFilter,
  options: HrStatusFilterOptions,
  Value: HrStatusFilterValue,
} = createEnumOptions(scopedTranslation, {
  ACTIVE: "enums.statusFilter.active",
  ARCHIVED: "enums.statusFilter.archived",
  ALL: "enums.statusFilter.all",
});

/** Time off list scope: every request, my own, or the ones I can decide. */
export const {
  enum: TimeOffRequestScope,
  options: TimeOffRequestScopeOptions,
  Value: TimeOffRequestScopeValue,
} = createEnumOptions(scopedTranslation, {
  ALL: "enums.requestScope.all",
  MINE: "enums.requestScope.mine",
  TO_APPROVE: "enums.requestScope.toApprove",
});

/** What a day of the team view says about one person. */
export const {
  enum: TeamDayState,
  options: TeamDayStateOptions,
  Value: TeamDayStateValue,
} = createEnumOptions(scopedTranslation, {
  THERE: "enums.teamDay.there",
  AWAY: "enums.teamDay.away",
  TRIP: "enums.teamDay.trip",
  REQUESTED: "enums.teamDay.requested",
  HOLIDAY: "enums.teamDay.holiday",
  FREE: "enums.teamDay.free",
});
export const TeamDayStateDB = [
  TeamDayState.THERE,
  TeamDayState.AWAY,
  TeamDayState.TRIP,
  TeamDayState.REQUESTED,
  TeamDayState.HOLIDAY,
  TeamDayState.FREE,
] as const;

export const HrStatusFilterDB = [
  HrStatusFilter.ACTIVE,
  HrStatusFilter.ARCHIVED,
  HrStatusFilter.ALL,
] as const;
export const TimeOffRequestScopeDB = [
  TimeOffRequestScope.ALL,
  TimeOffRequestScope.MINE,
  TimeOffRequestScope.TO_APPROVE,
] as const;
