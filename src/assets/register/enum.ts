/**
 * Fixed asset register operations: physical counts and transfers.
 * Stored values are the translation keys; DB columns use text() with these arrays.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** A physical count is open while lines are recorded, approved once reconciled. */
export const { enum: AssetCountStatus, options: AssetCountStatusOptions } =
  createEnumOptions(scopedTranslation, {
    OPEN: "enums.countStatus.open",
    APPROVED: "enums.countStatus.approved",
  });
export const AssetCountStatusDB = [
  AssetCountStatus.OPEN,
  AssetCountStatus.APPROVED,
] as const;

/** What the counter saw for one expected asset (or an item not in the books). */
export const { enum: AssetCountResult, options: AssetCountResultOptions } =
  createEnumOptions(scopedTranslation, {
    PENDING: "enums.countResult.pending",
    FOUND: "enums.countResult.found",
    MOVED: "enums.countResult.moved",
    DAMAGED: "enums.countResult.damaged",
    MISSING: "enums.countResult.missing",
    UNREGISTERED: "enums.countResult.unregistered",
  });
export const AssetCountResultDB = [
  AssetCountResult.PENDING,
  AssetCountResult.FOUND,
  AssetCountResult.MOVED,
  AssetCountResult.DAMAGED,
  AssetCountResult.MISSING,
  AssetCountResult.UNREGISTERED,
] as const;

/** Results a counter can record on an expected asset line. */
export const AssetCountRecordableDB = [
  AssetCountResult.FOUND,
  AssetCountResult.MOVED,
  AssetCountResult.DAMAGED,
  AssetCountResult.MISSING,
] as const;

/** Where a custody change came from. */
export const {
  enum: AssetTransferSource,
  options: AssetTransferSourceOptions,
} = createEnumOptions(scopedTranslation, {
  TRANSFER: "enums.transferSource.transfer",
  COUNT: "enums.transferSource.count",
  EDIT: "enums.transferSource.edit",
});
export const AssetTransferSourceDB = [
  AssetTransferSource.TRANSFER,
  AssetTransferSource.COUNT,
  AssetTransferSource.EDIT,
] as const;

/** Low-value view of one asset against the company threshold. */
export const { enum: LowValueState, options: LowValueStateOptions } =
  createEnumOptions(scopedTranslation, {
    CANDIDATE: "enums.lowValueState.candidate",
    EXPENSED: "enums.lowValueState.expensed",
    CAPITALIZED: "enums.lowValueState.capitalized",
  });
export const LowValueStateDB = [
  LowValueState.CANDIDATE,
  LowValueState.EXPENSED,
  LowValueState.CAPITALIZED,
] as const;
