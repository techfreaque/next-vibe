/**
 * Payment plan enums. Stored values are the translation keys.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/**
 * Where a bill stands in the payment plan (derived, never stored). Only
 * planned bills count towards the money that still has to go out.
 */
export const { enum: PlanStatus, options: PlanStatusOptions } =
  createEnumOptions(scopedTranslation, {
    PLANNED: "enums.planStatus.planned",
    AWAITING_BANK: "enums.planStatus.awaitingBank",
    HELD: "enums.planStatus.held",
    IN_BATCH: "enums.planStatus.inBatch",
  });
export const PlanStatusDB = [
  PlanStatus.PLANNED,
  PlanStatus.AWAITING_BANK,
  PlanStatus.HELD,
  PlanStatus.IN_BATCH,
] as const;
export type PlanStatusValue = (typeof PlanStatusDB)[number];

/** Why the plan picked this pay date. */
export const { enum: PlanDateSource, options: PlanDateSourceOptions } =
  createEnumOptions(scopedTranslation, {
    DUE_DATE: "enums.dateSource.dueDate",
    DISCOUNT: "enums.dateSource.discount",
    MANUAL: "enums.dateSource.manual",
    BILL_DATE: "enums.dateSource.billDate",
  });
export const PlanDateSourceDB = [
  PlanDateSource.DUE_DATE,
  PlanDateSource.DISCOUNT,
  PlanDateSource.MANUAL,
  PlanDateSource.BILL_DATE,
] as const;
export type PlanDateSourceValue = (typeof PlanDateSourceDB)[number];
