/**
 * Cortex Revision Enums
 * Who made a stored change (source) and which tool made it (operation).
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/**
 * Who changed the file: the AI (a tool call in a chat turn, an MCP client),
 * the user in person (web, CLI, app), an AI run nobody was watching (a
 * scheduled task), or a connected instance.
 */
export const {
  enum: CortexRevisionSource,
  options: CortexRevisionSourceOptions,
  Value: CortexRevisionSourceValue,
} = createEnumOptions(scopedTranslation, {
  AI: "enums.source.ai",
  USER: "enums.source.user",
  BACKGROUND: "enums.source.background",
  SYNC: "enums.source.sync",
} as const);

export type CortexRevisionSourceValue = typeof CortexRevisionSourceValue;

export const CortexRevisionSourceDB = [
  CortexRevisionSource.AI,
  CortexRevisionSource.USER,
  CortexRevisionSource.BACKGROUND,
  CortexRevisionSource.SYNC,
] as const;

/**
 * What happened to the file.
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
  CREATE: "enums.operation.create",
  DELETE: "enums.operation.delete",
  MOVE: "enums.operation.move",
  PROTECT: "enums.operation.protect",
  PIN: "enums.operation.pin",
  UNPIN: "enums.operation.unpin",
} as const);

export type CortexRevisionOperationValue = typeof CortexRevisionOperationValue;

export const CortexRevisionOperationDB = [
  CortexRevisionOperation.EDIT,
  CortexRevisionOperation.WRITE,
  CortexRevisionOperation.REVERT,
  CortexRevisionOperation.RESTORE,
  CortexRevisionOperation.CREATE,
  CortexRevisionOperation.DELETE,
  CortexRevisionOperation.MOVE,
  CortexRevisionOperation.PROTECT,
  CortexRevisionOperation.PIN,
  CortexRevisionOperation.UNPIN,
] as const;
