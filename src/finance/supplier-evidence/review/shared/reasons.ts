import type { SupplierReviewTranslationKey } from "../i18n";

const REASON_KEYS: Readonly<Record<string, SupplierReviewTranslationKey>> = {
  missing_supplier_name: "reasons.missing_supplier_name",
  missing_document_number: "reasons.missing_document_number",
  missing_issue_date: "reasons.missing_issue_date",
  missing_total_amount: "reasons.missing_total_amount",
  missing_currency: "reasons.missing_currency",
  missing_lines: "reasons.missing_lines",
  line_sum_mismatch: "reasons.line_sum_mismatch",
  tax_total_mismatch: "reasons.tax_total_mismatch",
  payable_total_mismatch: "reasons.payable_total_mismatch",
  tax_subtotal_mismatch: "reasons.tax_subtotal_mismatch",
  line_price_mismatch: "reasons.line_price_mismatch",
  buyer_vat_mismatch: "reasons.buyer_vat_mismatch",
  unresolved_supplier: "reasons.unresolved_supplier",
  possible_duplicate: "reasons.possible_duplicate",
  low_extraction_confidence: "reasons.low_extraction_confidence",
  invalid_date: "reasons.invalid_date",
  invalid_amount: "reasons.invalid_amount",
};

/** What a person should look at in a document, in their own language. */
export function reasonTexts(
  reasons: readonly string[],
  t: (key: SupplierReviewTranslationKey) => string,
): string[] {
  return reasons.map((reason) => {
    const key = REASON_KEYS[reason];
    return key ? t(key) : reason;
  });
}
