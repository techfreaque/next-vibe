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
  TODO: "enums.taskStatus.todo",
  IN_PROGRESS: "enums.taskStatus.inProgress",
  REVIEW: "enums.taskStatus.review",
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
  ProjectTaskStatus.TODO,
  ProjectTaskStatus.IN_PROGRESS,
  ProjectTaskStatus.REVIEW,
  ProjectTaskStatus.DONE,
  ProjectTaskStatus.CANCELLED,
] as const;
