/**
 * Cost behaviour enums. Stored values are translation keys.
 *
 * An account's cost behaviour (variable, fixed, left out) and cost class
 * (direct, indirect) live on account_nodes; null means the suggestion from
 * the account subtype applies.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const {
  enum: CostBehavior,
  options: CostBehaviorOptions,
  Value: CostBehaviorValue,
} = createEnumOptions(scopedTranslation, {
  VARIABLE: "enums.costBehavior.variable",
  FIXED: "enums.costBehavior.fixed",
  EXCLUDED: "enums.costBehavior.excluded",
});
export const CostBehaviorDB = [
  CostBehavior.VARIABLE,
  CostBehavior.FIXED,
  CostBehavior.EXCLUDED,
] as const;

export const {
  enum: CostClass,
  options: CostClassOptions,
  Value: CostClassValue,
} = createEnumOptions(scopedTranslation, {
  DIRECT: "enums.costClass.direct",
  INDIRECT: "enums.costClass.indirect",
});
export const CostClassDB = [CostClass.DIRECT, CostClass.INDIRECT] as const;

/** Form choice: AUTOMATIC clears the stored value (suggestion applies). */
export const { enum: CostBehaviorChoice, options: CostBehaviorChoiceOptions } =
  createEnumOptions(scopedTranslation, {
    AUTOMATIC: "enums.choice.automatic",
    VARIABLE: "enums.costBehavior.variable",
    FIXED: "enums.costBehavior.fixed",
    EXCLUDED: "enums.costBehavior.excluded",
  });
export const CostBehaviorChoiceDB = [
  CostBehaviorChoice.AUTOMATIC,
  CostBehaviorChoice.VARIABLE,
  CostBehaviorChoice.FIXED,
  CostBehaviorChoice.EXCLUDED,
] as const;

export const { enum: CostClassChoice, options: CostClassChoiceOptions } =
  createEnumOptions(scopedTranslation, {
    AUTOMATIC: "enums.choice.automatic",
    DIRECT: "enums.costClass.direct",
    INDIRECT: "enums.costClass.indirect",
  });
export const CostClassChoiceDB = [
  CostClassChoice.AUTOMATIC,
  CostClassChoice.DIRECT,
  CostClassChoice.INDIRECT,
] as const;

/** Where an account lands in the break-even report. */
export const { enum: BreakEvenRole, options: BreakEvenRoleOptions } =
  createEnumOptions(scopedTranslation, {
    REVENUE: "enums.role.revenue",
    VARIABLE: "enums.costBehavior.variable",
    FIXED: "enums.costBehavior.fixed",
    EXCLUDED: "enums.costBehavior.excluded",
  });
export const BreakEvenRoleDB = [
  BreakEvenRole.REVENUE,
  BreakEvenRole.VARIABLE,
  BreakEvenRole.FIXED,
  BreakEvenRole.EXCLUDED,
] as const;

export const { enum: BreakEvenStatus, options: BreakEvenStatusOptions } =
  createEnumOptions(scopedTranslation, {
    REACHED: "enums.status.reached",
    NOT_REACHED: "enums.status.notReached",
    NO_CONTRIBUTION: "enums.status.noContribution",
    NO_REVENUE: "enums.status.noRevenue",
  });
export const BreakEvenStatusDB = [
  BreakEvenStatus.REACHED,
  BreakEvenStatus.NOT_REACHED,
  BreakEvenStatus.NO_CONTRIBUTION,
  BreakEvenStatus.NO_REVENUE,
] as const;
