import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { readReversedDescription } from "../[entryId]/reverse/i18n/entry-description";
import { scopedTranslation } from "./i18n";

type EntryTextT = ReturnType<typeof scopedTranslation.scopedT>["t"];
type EntryTextKey = Exclude<
  Parameters<EntryTextT>[0],
  | "reversalOf"
  | "leftSide"
  | "rightSide"
  | "vatCorrection"
  | "reverseChargeCorrected"
>;

/**
 * Entries that the system books keep their text as `<code>: <reference>` in
 * the ledger, where it never changes. These are the codes.
 */
const CODES: readonly (readonly [RegExp, EntryTextKey])[] = [
  [/^AR invoice reversal: (.+)$/u, "customerInvoiceCancelled"],
  [/^AR invoice: (.+)$/u, "customerInvoice"],
  [/^AR (?:payment|bank receipt): (.+)$/u, "customerPayment"],
  [/^Bank receipt for (.+)$/u, "customerPayment"],
  [/^Stripe payment: (.+)$/u, "onlinePayment"],
  [/^AR credit note: (.+)$/u, "customerCreditNote"],
  [/^Customer advance from invoice (.+)$/u, "customerAdvance"],
  [/^Customer advance applied: (.+)$/u, "customerAdvanceUsed"],
  [/^AP bill: (.+)$/u, "supplierBill"],
  [/^AP (?:bank )?payment:? (.+)$/u, "supplierPayment"],
  [/^Bank payment for (.+)$/u, "supplierPayment"],
  [/^AP credit note: (.+)$/u, "supplierCreditNote"],
  [/^AP credit refund: (.+)$/u, "supplierCreditRefund"],
  [/^Supplier advance applied: (.+)$/u, "supplierAdvanceUsed"],
  [/^Supplier advance: (.+)$/u, "supplierAdvance"],
  [/^Write-off: (.+)$/u, "writeOff"],
  [/^Early-payment discount: (.+)$/u, "earlyDiscount"],
  [/^Corrected invoice: (.+)$/u, "correctedInvoice"],
  [/^No corrected invoice: (.+)$/u, "noCorrectedInvoice"],
  [/^Bank split(?: reconciliation:)? (.+)$/u, "bankSplit"],
  [/^Expense report (.+)$/u, "expenseReport"],
  [/^Expense reimbursement (.+)$/u, "expensePaidBack"],
  [/^Opening balance (.+)$/u, "openingBalance"],
  [/^Opening invoice (.+)$/u, "openingInvoice"],
  [/^Opening bill (.+)$/u, "openingBill"],
  [/^Period-end FX revaluation \((.+)\)$/u, "rateAdjustment"],
  [/^Auto-reversal FX revaluation \((.+)\)$/u, "rateAdjustmentUndone"],
  [/^Stocktake variance (.+)$/u, "stockCount"],
  [/^PAYROLL (.+)$/u, "payroll"],
  [/^(\S+) COGS$/u, "costOfGoods"],
  [/^Mutual offset (.+)$/u, "offset"],
];

/** Corrections that name the text of what they correct. */
const CORRECTIONS = [
  [/^VAT correction: (.+)$/u, "vatCorrection"],
  [/^Reverse charge correction: (.+)$/u, "reverseChargeCorrected"],
] as const;

const RECORD_ID =
  /^(?:[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}|hash:[\da-f]+)$/iu;

/** What an entry is about, in the reader's language. A text a person typed stays as it is. */
export function readableEntryText(
  text: string,
  locale: CountryLanguage,
): string {
  const { t } = scopedTranslation.scopedT(locale);
  if (text === "VAT receivable") {
    return t("vatToReclaim");
  }
  const reversedDescription = readReversedDescription(text);
  if (reversedDescription) {
    return t("reversalOf", {
      description: readableEntryText(reversedDescription, locale),
    });
  }
  for (const [code, key] of CORRECTIONS) {
    const corrected = code.exec(text)?.[1];
    if (corrected) {
      return `${t(key)}: ${readableEntryText(corrected, locale)}`;
    }
  }
  for (const [code, key] of CODES) {
    const reference = code.exec(text)?.[1];
    if (reference) {
      // An id or the key of an imported line tells a reader nothing.
      return RECORD_ID.test(reference) ? t(key) : `${t(key)}: ${reference}`;
    }
  }
  return text;
}
