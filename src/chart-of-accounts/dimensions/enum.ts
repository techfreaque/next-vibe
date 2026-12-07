/**
 * Client-safe enum constants for accounting dimensions (cost centres, projects, departments).
 */

export const DIMENSION_TYPES = [
  "COST_CENTRE",
  "PROJECT",
  "DEPARTMENT",
] as const;

export type DimensionType = (typeof DIMENSION_TYPES)[number];

export const DIMENSION_ASSIGNMENT_SOURCES = ["MANUAL", "RULE"] as const;

export type DimensionAssignmentSource =
  (typeof DIMENSION_ASSIGNMENT_SOURCES)[number];

export const DIMENSION_MANAGE_ACTIONS = [
  "CREATE_DIMENSION",
  "UPDATE_DIMENSION",
  "DEACTIVATE_DIMENSION",
  "CREATE_RULE",
  "UPDATE_RULE",
  "DELETE_RULE",
] as const;

export type DimensionManageAction = (typeof DIMENSION_MANAGE_ACTIONS)[number];

export const DIMENSION_ALLOCATE_MODES = ["ALLOCATE", "AUTO_ASSIGN"] as const;

export type DimensionAllocateMode = (typeof DIMENSION_ALLOCATE_MODES)[number];
