import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const {
  enum: RecordMethod,
  options: RecordMethodOptions,
  Value: RecordMethodValue,
} = createEnumOptions(scopedTranslation, {
  ACTUAL: "methods.actual",
  FLAT_RATE: "methods.flatRate",
});

export const RecordMethodDB = [
  RecordMethod.ACTUAL,
  RecordMethod.FLAT_RATE,
] as const;

export const {
  enum: RecordClass,
  options: RecordClassOptions,
  Value: RecordClassValue,
} = createEnumOptions(scopedTranslation, {
  TAXABLE_INCOME: "classes.taxableIncome",
  OTHER_INCOME: "classes.otherIncome",
  DEDUCTIBLE: "classes.deductible",
  NON_DEDUCTIBLE: "classes.nonDeductible",
  PAID_CONTRIBUTION: "classes.paidContribution",
});

export const RecordClassDB = [
  RecordClass.TAXABLE_INCOME,
  RecordClass.OTHER_INCOME,
  RecordClass.DEDUCTIBLE,
  RecordClass.NON_DEDUCTIBLE,
  RecordClass.PAID_CONTRIBUTION,
] as const;
