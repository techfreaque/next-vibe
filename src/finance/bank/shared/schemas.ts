import { dateSchema } from "next-vibe/core/definition/common.schema";
import { z } from "zod";

/** Why a candidate was proposed, shown next to it so the owner can confirm at a glance. */
export const matchReasonSchema = z.enum([
  "amount",
  "date",
  "counterparty",
  "reference",
]);

const suggestionNotes = {
  /** Early-payment discount that closes the rest of the bill. */
  discount: z.number().optional(),
  /** The match needs this account, and the company switched it off. */
  blockedAccount: z
    .object({
      use: z.enum(["discount", "fee", "gain", "loss"]),
      code: z.string(),
    })
    .optional(),
};

export const autoMatchItemSchema = z.object({
  lineId: z.uuid(),
  transactionId: z.string(),
  bookedDate: z.iso.date(),
  amount: z.string(),
  currency: z.string(),
  targetType: z.enum(["journal_line", "invoice", "bill"]),
  targetId: z.uuid(),
  targetLabel: z.string(),
  targetDescription: z.string().optional(),
  matchKind: z.enum(["exact", "fee", "fx"]),
  basis: z.enum(["reference", "iban", "amount_date", "fx_tolerance"]),
  fee: z.number(),
  fx: z.number(),
  ...suggestionNotes,
  applied: z.boolean(),
});

export const selectedBankSuggestionSchema = autoMatchItemSchema.pick({
  lineId: true,
  targetType: true,
  targetId: true,
  amount: true,
  currency: true,
  bookedDate: true,
});

/** What may fit an open line when nothing proves it. */
export const bankLineHintSchema = z.object({
  targetType: z.enum(["journal_line", "invoice", "bill"]),
  target: z.string(),
  reasons: z.array(matchReasonSchema),
});

export const bankLineSchema = z.object({
  id: z.uuid(),
  accountId: z.uuid().optional(),
  transactionId: z.string(),
  sourceReference: z.string().nullable().optional(),
  bookedDate: z.iso.date(),
  accountName: z.string().optional(),
  isMatched: z.boolean().optional(),
  suggestion: autoMatchItemSchema.extend({ canAccept: z.boolean() }).optional(),
  hint: bankLineHintSchema.optional(),
  amount: z.string(),
  currency: z.string(),
  statementId: z.uuid().nullable().optional(),
  valueDate: z.iso.date().nullable().optional(),
  nativeAmount: z.string().nullable().optional(),
  nativeCurrency: z.string().nullable().optional(),
  feeAmount: z.string().nullable().optional(),
  feeCurrency: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  counterparty: z.string().nullable().optional(),
  supplierBillId: z.uuid().nullable().optional(),
  adjustmentJournalEntryId: z.uuid().nullable().optional(),
  matchKind: z.enum(["exact", "fee", "fx", "split"]).nullable().optional(),
  /** How many bookings a split line was divided into. */
  splitCount: z.number().int().optional(),
  matchedAt: z.string().nullable().optional(),
});

export const bankCandidateSchema = z.object({
  id: z.uuid(),
  entryNumber: z.string(),
  description: z.string(),
  journalDate: dateSchema,
  kind: z.enum(["exact", "fee", "fx"]).optional(),
  fee: z.number().optional(),
  fx: z.number().optional(),
  reasons: z.array(matchReasonSchema).optional(),
  dayDistance: z.number().int().optional(),
});

export const bankDocumentCandidateSchema = z.object({
  id: z.uuid(),
  documentType: z.enum(["invoice", "bill"]),
  documentNumber: z.string(),
  counterpartyName: z.string(),
  openAmount: z.string(),
  currency: z.string(),
  dueDate: z.string().nullable().optional(),
  matchBasis: z
    .enum(["reference", "iban", "amount_date", "fx_tolerance"])
    .optional(),
  reasons: z.array(matchReasonSchema).optional(),
  ...suggestionNotes,
});

export const bankSplitRecordSchema = z.object({
  id: z.uuid(),
  targetType: z.enum(["journal_line", "invoice", "bill", "account"]),
  targetId: z.uuid(),
  amount: z.string(),
  description: z.string().nullable().optional(),
  /** Name of the ledger account a direct booking went to. */
  accountName: z.string().nullable().optional(),
  documentNumber: z.string().nullable().optional(),
  createdJournalEntryId: z.uuid().nullable().optional(),
});

/** The ledger entry a matched line is linked to. */
export const bankLinkedEntrySchema = z.object({
  id: z.uuid(),
  entryNumber: z.string(),
  description: z.string().nullable(),
  journalDate: dateSchema,
});

export const bankAccountStatusSchema = z.object({
  accountId: z.uuid(),
  accountCode: z.string(),
  accountName: z.string(),
  currency: z.string(),
  totalLines: z.number().int(),
  matchedLines: z.number().int(),
  unmatchedLines: z.number().int(),
  matchedAmount: z.string(),
  unmatchedAmount: z.string(),
  statementNetAmount: z.string(),
  lastBookedDate: z.string().nullable(),
});

export const statementBalancesSchema = z.object({
  startDate: z.iso.date(),
  endDate: z.iso.date(),
  openingBalance: z.string(),
  closingBalance: z.string(),
  currency: z.string(),
});

export const statementPeriodSchema = statementBalancesSchema.extend({
  id: z.uuid(),
});

export const statementComparisonSchema = statementPeriodSchema.extend({
  movement: z.string(),
  ledgerOpening: z.string(),
  ledgerClosing: z.string(),
  openingDifference: z.string(),
  closingDifference: z.string(),
});
