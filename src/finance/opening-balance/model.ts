import { z } from "zod";

/** Upper bound for one pasted CSV or JSON table (about 20k rows). */
export const MAX_TABLE_CHARS = 2_000_000;
export const MAX_TABLE_ROWS = 20_000;
export const MAX_REASON_CHARS = 500;

export const OpeningItemTypes = ["INVOICE", "BILL"] as const;
export type OpeningItemType = (typeof OpeningItemTypes)[number];

/** Row-level and import-level problems. Each code is a key under `issues.`. */
export const OpeningIssues = [
  "amount",
  "unknownAccount",
  "notPostable",
  "emptyTrialBalance",
  "unbalanced",
  "itemType",
  "itemFields",
  "itemDate",
  "itemCurrency",
  "itemRate",
  "itemDuplicate",
  "itemExists",
  "itemAccount",
  "itemAccountRequired",
  "receivableMismatch",
  "payableMismatch",
  "reasonRequired",
  "noReceivableAccount",
  "noPayableAccount",
  "noOpenPeriod",
  "alreadyImported",
] as const;
export type OpeningIssue = (typeof OpeningIssues)[number];
export const openingIssueSchema = z.enum(OpeningIssues);

export const accountRowSchema = z.object({
  row: z.number().int(),
  accountCode: z.string(),
  accountId: z.uuid().nullable(),
  accountName: z.string().nullable(),
  debit: z.number(),
  credit: z.number(),
  issue: openingIssueSchema.nullable(),
});
export type AccountRow = z.infer<typeof accountRowSchema>;

export const itemRowSchema = z.object({
  row: z.number().int(),
  type: z.enum(OpeningItemTypes).nullable(),
  partnerName: z.string(),
  partnerVat: z.string().nullable(),
  /** Matched contact partner (invoices) or purchasing vendor (bills). */
  partnerId: z.uuid().nullable(),
  documentNumber: z.string(),
  /**
   * Receivables or payables account the item sits on. Required when the
   * trial balance carries that balance on more than one control account.
   */
  accountCode: z.string().nullable(),
  issueDate: z.string().nullable(),
  dueDate: z.string().nullable(),
  currency: z.string(),
  openAmount: z.number(),
  originalAmount: z.number().nullable(),
  exchangeRate: z.number().nullable(),
  functionalAmount: z.number().nullable(),
  issue: openingIssueSchema.nullable(),
});
export type ItemRow = z.infer<typeof itemRowSchema>;

export const tieOutSchema = z.object({
  ledger: z.number(),
  items: z.number(),
  difference: z.number(),
});
export type TieOut = z.infer<typeof tieOutSchema>;

export const previewSchema = z.object({
  companyId: z.uuid(),
  companyName: z.string(),
  currency: z.string(),
  goLiveDate: z.string(),
  importKey: z.string(),
  accounts: z.array(accountRowSchema),
  items: z.array(itemRowSchema),
  totals: z.object({
    debit: z.number(),
    credit: z.number(),
    difference: z.number(),
  }),
  receivable: tieOutSchema,
  payable: tieOutSchema,
  issues: z.array(openingIssueSchema),
  /** Posted import of this company that is not reversed. */
  existingImportId: z.uuid().nullable(),
  /** The same input was applied already: apply returns that import. */
  alreadyApplied: z.boolean(),
  ready: z.boolean(),
});
export type OpeningPreview = z.infer<typeof previewSchema>;

export const receiptSchema = z.object({
  importId: z.uuid(),
  entryId: z.uuid(),
  entryNumber: z.string(),
  invoiceCount: z.number().int(),
  billCount: z.number().int(),
  alreadyApplied: z.boolean(),
});
export type OpeningReceipt = z.infer<typeof receiptSchema>;

export const ImportStatuses = ["posted", "reversed"] as const;

export const importRecordSchema = z.object({
  importId: z.uuid(),
  entryId: z.uuid(),
  entryNumber: z.string(),
  goLiveDate: z.string(),
  status: z.enum(ImportStatuses),
  reversalEntryNumber: z.string().nullable(),
  invoiceCount: z.number().int(),
  billCount: z.number().int(),
  debitTotal: z.number(),
  currency: z.string(),
  differenceReason: z.string().nullable(),
});
export type OpeningImportRecord = z.infer<typeof importRecordSchema>;

export const reverseResultSchema = z.object({
  importId: z.uuid(),
  reversalEntryId: z.uuid(),
  reversalEntryNumber: z.string(),
  voidedInvoices: z.number().int(),
  removedBills: z.number().int(),
});
export type OpeningReverseResult = z.infer<typeof reverseResultSchema>;

/** Stored on every imported document as `metadata.openingItem`. */
export interface OpeningItemMetadata {
  importId: string;
  importKey: string;
  openingEntryId: string;
  originalAmount: number | null;
  issueDate: string;
  exchangeRate: number;
}

export const TRIAL_BALANCE_TEMPLATE = [
  "accountCode;debit;credit",
  "1000;2500.00;0",
  "1200;120.00;0",
  "1600;0;80.00",
  "2900;0;2540.00",
].join("\n");

export const OPEN_ITEMS_TEMPLATE = [
  "type;partnerName;partnerVat;documentNumber;issueDate;dueDate;currency;openAmount;originalAmount;exchangeRate",
  "INVOICE;Example Customer Ltd;;INV-2026-0412;2026-11-20;2026-12-20;EUR;120.00;120.00;",
  "BILL;Example Supplier GmbH;DE123456789;R-7781;2026-11-25;2026-12-25;EUR;80.00;80.00;",
].join("\n");
