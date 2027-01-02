/**
 * Projects enums
 * Projects, tasks and timesheets.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const {
  enum: ProjectStatus,
  options: ProjectStatusOptions,
  Value: ProjectStatusValue,
} = createEnumOptions(scopedTranslation, {
  ACTIVE: "enums.projectStatus.active",
  ON_HOLD: "enums.projectStatus.onHold",
  DONE: "enums.projectStatus.done",
  CANCELLED: "enums.projectStatus.cancelled",
});

/** How a project's time is billed to the customer. */
export const {
  enum: ProjectBillingMode,
  options: ProjectBillingModeOptions,
  Value: ProjectBillingModeValue,
} = createEnumOptions(scopedTranslation, {
  NON_BILLABLE: "enums.billingMode.nonBillable",
  TIME_AND_MATERIALS: "enums.billingMode.timeAndMaterials",
  FIXED_PRICE: "enums.billingMode.fixedPrice",
});

export const {
  enum: ProjectTaskStatus,
  options: ProjectTaskStatusOptions,
  Value: ProjectTaskStatusValue,
} = createEnumOptions(scopedTranslation, {
  BACKLOG: "enums.taskStatus.backlog",
  TODO: "enums.taskStatus.todo",
  IN_PROGRESS: "enums.taskStatus.inProgress",
  REVIEW: "enums.taskStatus.review",
  WAITING_DEPLOY: "enums.taskStatus.waitingDeploy",
  WAITING_DECISION: "enums.taskStatus.waitingDecision",
  DONE: "enums.taskStatus.done",
  CANCELLED: "enums.taskStatus.cancelled",
});

// DB enum arrays for Drizzle (stored values are the enum translation keys)
export const ProjectStatusDB = [
  ProjectStatus.ACTIVE,
  ProjectStatus.ON_HOLD,
  ProjectStatus.DONE,
  ProjectStatus.CANCELLED,
] as const;
export const ProjectBillingModeDB = [
  ProjectBillingMode.NON_BILLABLE,
  ProjectBillingMode.TIME_AND_MATERIALS,
  ProjectBillingMode.FIXED_PRICE,
] as const;
export const ProjectTaskStatusDB = [
  ProjectTaskStatus.BACKLOG,
  ProjectTaskStatus.TODO,
  ProjectTaskStatus.IN_PROGRESS,
  ProjectTaskStatus.REVIEW,
  ProjectTaskStatus.WAITING_DEPLOY,
  ProjectTaskStatus.WAITING_DECISION,
  ProjectTaskStatus.DONE,
  ProjectTaskStatus.CANCELLED,
] as const;

/** Statuses that still need work or an answer (everything but done and cancelled). */
export const ProjectTaskOpenStatuses = [
  ProjectTaskStatus.BACKLOG,
  ProjectTaskStatus.TODO,
  ProjectTaskStatus.IN_PROGRESS,
  ProjectTaskStatus.REVIEW,
  ProjectTaskStatus.WAITING_DEPLOY,
  ProjectTaskStatus.WAITING_DECISION,
] as const;

/** What a line in a task's activity log records. */
export const {
  enum: TaskActivityKind,
  options: TaskActivityKindOptions,
  Value: TaskActivityKindValue,
} = createEnumOptions(scopedTranslation, {
  CREATED: "enums.activityKind.created",
  COMMENT: "enums.activityKind.comment",
  STATUS: "enums.activityKind.status",
  UPDATED: "enums.activityKind.updated",
});
export const TaskActivityKindDB = [
  TaskActivityKind.CREATED,
  TaskActivityKind.COMMENT,
  TaskActivityKind.STATUS,
  TaskActivityKind.UPDATED,
] as const;

/**
 * Task inbox: NEW_FROM_PEOPLE keeps tasks whose latest person activity
 * (created, edited or commented in the app, not by an agent) is newer than
 * the latest agent reply, so agents see what people asked for.
 */
export const {
  enum: TaskInbox,
  options: TaskInboxOptions,
  Value: TaskInboxValue,
} = createEnumOptions(scopedTranslation, {
  ALL: "enums.inbox.all",
  NEW_FROM_PEOPLE: "enums.inbox.newFromPeople",
  OPEN: "enums.inbox.open",
  OVERDUE: "enums.inbox.overdue",
});
export const TaskInboxDB = [
  TaskInbox.ALL,
  TaskInbox.NEW_FROM_PEOPLE,
  TaskInbox.OPEN,
  TaskInbox.OVERDUE,
] as const;

/** Task priority; stored as 0 normal, 1 high, 2 urgent. */
export const {
  enum: TaskPriority,
  options: TaskPriorityOptions,
  Value: TaskPriorityValue,
} = createEnumOptions(scopedTranslation, {
  NORMAL: "enums.taskPriority.normal",
  HIGH: "enums.taskPriority.high",
  URGENT: "enums.taskPriority.urgent",
});
export const TaskPriorityDB = [
  TaskPriority.NORMAL,
  TaskPriority.HIGH,
  TaskPriority.URGENT,
] as const;
const PRIORITY_ORDER = TaskPriorityDB;
export function priorityToNumber(priority: typeof TaskPriorityValue): number {
  return PRIORITY_ORDER.indexOf(priority);
}
export function priorityFromNumber(value: number): typeof TaskPriorityValue {
  return PRIORITY_ORDER[Math.max(0, Math.min(2, value))] ?? TaskPriority.NORMAL;
}

/** Whose records a list shows. */
export const {
  enum: ProjectsScope,
  options: ProjectsScopeOptions,
  Value: ProjectsScopeValue,
} = createEnumOptions(scopedTranslation, {
  ALL: "enums.scope.all",
  MINE: "enums.scope.mine",
});
export const ProjectsScopeDB = [ProjectsScope.ALL, ProjectsScope.MINE] as const;

/** Date range of a timesheet list. */
export const {
  enum: TimesheetPeriod,
  options: TimesheetPeriodOptions,
  Value: TimesheetPeriodValue,
} = createEnumOptions(scopedTranslation, {
  ALL: "enums.period.all",
  THIS_WEEK: "enums.period.thisWeek",
  LAST_WEEK: "enums.period.lastWeek",
  THIS_MONTH: "enums.period.thisMonth",
});
export const TimesheetPeriodDB = [
  TimesheetPeriod.ALL,
  TimesheetPeriod.THIS_WEEK,
  TimesheetPeriod.LAST_WEEK,
  TimesheetPeriod.THIS_MONTH,
] as const;

/** Billing state of a timesheet entry. */
export const {
  enum: TimesheetBillingState,
  options: TimesheetBillingStateOptions,
  Value: TimesheetBillingStateValue,
} = createEnumOptions(scopedTranslation, {
  TO_INVOICE: "enums.billingState.toInvoice",
  INVOICED: "enums.billingState.invoiced",
  NON_BILLABLE: "enums.billingState.nonBillable",
});
export const TimesheetBillingStateDB = [
  TimesheetBillingState.TO_INVOICE,
  TimesheetBillingState.INVOICED,
  TimesheetBillingState.NON_BILLABLE,
] as const;

/** How invoice lines are grouped when hours are billed. */
export const {
  enum: InvoiceGrouping,
  options: InvoiceGroupingOptions,
  Value: InvoiceGroupingValue,
} = createEnumOptions(scopedTranslation, {
  PER_TASK: "enums.invoiceGrouping.perTask",
  PER_EMPLOYEE: "enums.invoiceGrouping.perEmployee",
});
export const InvoiceGroupingDB = [
  InvoiceGrouping.PER_TASK,
  InvoiceGrouping.PER_EMPLOYEE,
] as const;

/** What a project invoice bills: logged hours or a fixed price milestone. */
export const {
  enum: ProjectInvoiceMode,
  options: ProjectInvoiceModeOptions,
  Value: ProjectInvoiceModeValue,
} = createEnumOptions(scopedTranslation, {
  HOURS: "enums.invoiceMode.hours",
  MILESTONE: "enums.invoiceMode.milestone",
});
export const ProjectInvoiceModeDB = [
  ProjectInvoiceMode.HOURS,
  ProjectInvoiceMode.MILESTONE,
] as const;

/** Why somebody may not be able to do a planned job. */
export const {
  enum: PlanClash,
  options: PlanClashOptions,
  Value: PlanClashValue,
} = createEnumOptions(scopedTranslation, {
  LEAVE: "enums.planClash.leave",
  LEAVE_ASKED: "enums.planClash.leaveAsked",
  HOLIDAY: "enums.planClash.holiday",
  NOT_SCHEDULED: "enums.planClash.notScheduled",
  TRIP: "enums.planClash.trip",
  DOUBLE_BOOKED: "enums.planClash.doubleBooked",
});
export const PlanClashDB = [
  PlanClash.LEAVE,
  PlanClash.LEAVE_ASKED,
  PlanClash.HOLIDAY,
  PlanClash.NOT_SCHEDULED,
  PlanClash.TRIP,
  PlanClash.DOUBLE_BOOKED,
] as const;
