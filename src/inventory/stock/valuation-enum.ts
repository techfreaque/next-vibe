/**
 * Stock valuation outcome enums.
 * Why a stock movement was not booked to the general ledger.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";
import { z } from "zod";

import { scopedTranslation } from "../i18n";

export const {
  enum: ValuationSkipReason,
  options: ValuationSkipReasonOptions,
  Value: ValuationSkipReasonValue,
} = createEnumOptions(scopedTranslation, {
  MISSING_ACCOUNTS: "enums.valuationSkipReason.missingAccounts",
  NO_VALUE: "enums.valuationSkipReason.noValue",
  NO_OPEN_PERIOD: "enums.valuationSkipReason.noOpenPeriod",
});

export const ValuationSkipReasonDB = [
  ValuationSkipReason.MISSING_ACCOUNTS,
  ValuationSkipReason.NO_VALUE,
  ValuationSkipReason.NO_OPEN_PERIOD,
] as const;

/** Response shape every stock-moving endpoint returns for its ledger booking. */
export const stockValuationSchema = z.object({
  posted: z.boolean(),
  journalEntryId: z.uuid().nullable(),
  reason: z.enum(ValuationSkipReasonDB).nullable(),
});

export type StockValuation = z.infer<typeof stockValuationSchema>;
