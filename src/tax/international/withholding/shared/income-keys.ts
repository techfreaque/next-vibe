import { WithholdingIncomeType } from "../../enum";
import type { IncomeTypeKey } from "../../shared/calculator";

/** The rule tables of the countries name an income type by its short key. */
export const INCOME_KEYS: Record<
  (typeof WithholdingIncomeType)[keyof typeof WithholdingIncomeType],
  IncomeTypeKey
> = {
  [WithholdingIncomeType.DIVIDENDS]: "DIVIDENDS",
  [WithholdingIncomeType.INTEREST]: "INTEREST",
  [WithholdingIncomeType.ROYALTIES]: "ROYALTIES",
  [WithholdingIncomeType.SERVICES]: "SERVICES",
  [WithholdingIncomeType.OTHER]: "OTHER",
};
