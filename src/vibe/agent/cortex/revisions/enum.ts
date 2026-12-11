/**
 * Cortex Revision Enums
 * Who made a stored change (source) and which tool made it (operation).
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/**
 * Who changed the file: the AI (a tool call in a chat turn, an MCP client)
 * or the user (web, CLI, app).
 */
export const {
  enum: CortexRevisionSource,
  options: CortexRevisionSourceOptions,
  Value: CortexRevisionSourceValue,
} = createEnumOptions(scopedTranslation, {
  AI: "enums.source.ai",
  USER: "enums.source.user",
} as const);

export type CortexRevisionSourceValue = typeof CortexRevisionSourceValue;

export const CortexRevisionSourceDB = [
  CortexRevisionSource.AI,
  CortexRevisionSource.USER,
] as const;

/**
 * Which cortex tool produced the change.
 */
export const {
  enum: CortexRevisionOperation,
  options: CortexRevisionOperationOptions,
  Value: CortexRevisionOperationValue,
} = createEnumOptions(scopedTranslation, {
  EDIT: "enums.operation.edit",
  WRITE: "enums.operation.write",
  REVERT: "enums.operation.revert",
  RESTORE: "enums.operation.restore",
} as const);

export type CortexRevisionOperationValue = typeof CortexRevisionOperationValue;

export const CortexRevisionOperationDB = [
  CortexRevisionOperation.EDIT,
  CortexRevisionOperation.WRITE,
  CortexRevisionOperation.REVERT,
  CortexRevisionOperation.RESTORE,
] as const;
