/**
 * Sales commission enums. Values are translation keys.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** When a sale earns commission: once invoiced, or once paid. */
export const {
  enum: CommissionBasis,
  options: CommissionBasisOptions,
  Value: CommissionBasisValue,
} = createEnumOptions(scopedTranslation, {
  INVOICED: "enums.basis.invoiced",
  PAID: "enums.basis.paid",
});
export const CommissionBasisDB = [
  CommissionBasis.INVOICED,
  CommissionBasis.PAID,
] as const;
export type CommissionBasisType = typeof CommissionBasisValue;

/** Where the salesperson of an invoice came from. */
export const {
  enum: AttributionSource,
  options: AttributionSourceOptions,
  Value: AttributionSourceValue,
} = createEnumOptions(scopedTranslation, {
  OPPORTUNITY: "enums.source.opportunity",
  SALES_ORDER: "enums.source.salesOrder",
  NONE: "enums.source.none",
});
export const AttributionSourceDB = [
  AttributionSource.OPPORTUNITY,
  AttributionSource.SALES_ORDER,
  AttributionSource.NONE,
] as const;
export type AttributionSourceType = typeof AttributionSourceValue;

/** Plan form choice: REMOVE deletes the stored plan. */
export const { enum: PlanAction, options: PlanActionOptions } =
  createEnumOptions(scopedTranslation, {
    SAVE: "enums.action.save",
    REMOVE: "enums.action.remove",
  });
export const PlanActionDB = [PlanAction.SAVE, PlanAction.REMOVE] as const;
