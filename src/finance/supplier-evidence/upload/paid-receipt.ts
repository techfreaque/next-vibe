import { extractSupplierDocument } from "@/messenger/system-mailbox/bills/parser";

import { parseEvidenceAmount } from "../rules";
import type { InvoiceFacts } from "./bank-match";

/** Match explicit payment confirmation to the document fields used for booking. */
export function confirmsPaidReceipt(
  pdf: { text: string; incomplete: boolean } | null,
  facts: InvoiceFacts & { reference: string | null },
): boolean {
  if (!pdf || pdf.incomplete || !facts.reference) {
    return false;
  }
  const extraction = extractSupplierDocument([pdf.text]);
  const parsedReceipt = extraction.document ?? extraction.receipt;
  if (
    !parsedReceipt ||
    parsedReceipt.reference.toUpperCase() !==
      facts.reference.trim().toUpperCase() ||
    parsedReceipt.date !== facts.date ||
    parsedReceipt.currency !== facts.currency ||
    parseEvidenceAmount(parsedReceipt.grossAmount) !==
      Math.round(facts.gross * 10_000)
  ) {
    return false;
  }
  const lines = pdf.text.split(/\r?\n/).map((line) => line.trim());
  if (
    lines.some((line, index) => {
      const balance =
        /^(?:amount due|balance due|outstanding balance)(?:\s*[:-]\s*|\s+|$)(.*)$/i.exec(
          line,
        );
      return (
        /^(?:(?:payment\s+)?status\s*[:-]?\s*)?(?:unpaid|partially paid|payment pending|past due|overdue|refunded)\b/i.test(
          line,
        ) ||
        (balance && /[1-9]/.test(balance[1] || lines[index + 1] || ""))
      );
    })
  ) {
    return false;
  }
  // Labels alone (including "Receipt" and "Amount paid") can also occur on
  // unpaid or partially paid documents. Require an explicit paid status.
  return lines.some((line) =>
    /^(?:(?:payment\s+)?status\s*[:-]?\s*)?(?:paid|paid in full)$/i.test(line),
  );
}
