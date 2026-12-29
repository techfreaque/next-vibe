/**
 * Documents enums
 * Files attached to business records (invoices, bills, orders, entries, products, contacts).
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** The kind of business record a file is attached to. */
export const {
  enum: AttachmentRecordType,
  options: AttachmentRecordTypeOptions,
  Value: AttachmentRecordTypeValue,
} = createEnumOptions(scopedTranslation, {
  INVOICE: "enums.recordType.invoice",
  ESTIMATE: "enums.recordType.estimate",
  BILL: "enums.recordType.bill",
  SALES_ORDER: "enums.recordType.salesOrder",
  PURCHASE_ORDER: "enums.recordType.purchaseOrder",
  JOURNAL_ENTRY: "enums.recordType.journalEntry",
  PRODUCT: "enums.recordType.product",
  COMPANY: "enums.recordType.company",
  PRIVATE_COMPANY: "enums.recordType.privateCompany",
  CONTACT: "enums.recordType.contact",
  BANK_STATEMENT_LINE: "enums.recordType.bankStatementLine",
  EXPENSE_REPORT: "enums.recordType.expenseReport",
  VENDOR_CREDIT: "enums.recordType.vendorCredit",
});

// DB enum array for Drizzle (stored values are the enum translation keys)
export const AttachmentRecordTypeDB = [
  AttachmentRecordType.INVOICE,
  AttachmentRecordType.ESTIMATE,
  AttachmentRecordType.BILL,
  AttachmentRecordType.SALES_ORDER,
  AttachmentRecordType.PURCHASE_ORDER,
  AttachmentRecordType.JOURNAL_ENTRY,
  AttachmentRecordType.PRODUCT,
  AttachmentRecordType.COMPANY,
  AttachmentRecordType.PRIVATE_COMPANY,
  AttachmentRecordType.CONTACT,
  AttachmentRecordType.BANK_STATEMENT_LINE,
  AttachmentRecordType.EXPENSE_REPORT,
  AttachmentRecordType.VENDOR_CREDIT,
] as const;

/** Both company file types attach directly to the selected company. */
export function isCompanyFileType(value: string | undefined): boolean {
  return (
    value === AttachmentRecordType.COMPANY ||
    value === AttachmentRecordType.PRIVATE_COMPANY
  );
}
