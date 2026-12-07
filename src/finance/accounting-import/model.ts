import { z } from "zod";

import { MAX_LINES, MAX_RECORDS } from "./limits";

export const format = "pohoda-xml-2.0";
export const currencySchema = z.string().regex(/^[A-Z]{3}$/u);
const sourceId = z.string().min(1).max(64);
const money = z.number().nonnegative().max(99_999_999.9999);
const amountFields = { net: money, tax: money, gross: money };
const amountsSchema = z.object(amountFields);
const partySchema = z.object({
  name: z.string().min(1).max(255),
  addressBookId: sourceId.nullable(),
  registration: sourceId.nullable(),
  vatId: sourceId.nullable(),
  taxId: sourceId.nullable(),
  country: z
    .string()
    .regex(/^[A-Z]{2}$/u)
    .nullable(),
  city: z.string().max(100).nullable(),
  street: z.string().max(150).nullable(),
  postalCode: z.string().max(24).nullable(),
});
const band = z.enum(["none", "low", "high", "third"]);
const lineSchema = z.object({
  sourceId: sourceId.nullable(),
  description: z.string().min(1).max(500),
  quantity: z.number().positive().max(99_999_999.9999),
  unit: z.string().max(20).nullable(),
  unitPrice: money,
  band,
  taxRate: z.number().min(0).max(1).nullable(),
  ...amountFields,
});
export const documentSchema = z.object({
  sourceId: sourceId.nullable(),
  externalId: z.object({ id: sourceId, system: sourceId }).nullable(),
  bookNumber: sourceId,
  supplierNumber: sourceId,
  variableSymbol: sourceId.nullable(),
  type: z.literal("receivedInvoice"),
  date: z.iso.date(),
  dueDate: z.iso.date().nullable(),
  taxDate: z.iso.date().nullable(),
  accountingDate: z.iso.date().nullable(),
  buyer: partySchema.nullable(),
  supplier: partySchema,
  description: z.string().max(500).nullable(),
  note: z.string().max(2000).nullable(),
  internalNote: z.string().max(2000).nullable(),
  currency: currencySchema,
  totals: amountsSchema,
  taxBreakdown: z.array(z.object({ band, ...amountFields })).max(4),
  lines: z.array(lineSchema).min(1).max(MAX_LINES),
});
export const provenanceSchema = z.object({
  format: z.literal(format),
  sha256: z.hash("sha256"),
  encoding: z.enum(["utf-8", "windows-1250"]),
  sourceUnit: sourceId,
  packId: sourceId,
  envelope: z.enum(["dataPack", "responsePack"]),
  programVersion: sourceId.nullable(),
});
export const recordProvenanceSchema = z.object({
  ...provenanceSchema.shape,
  itemId: sourceId,
});
export const rowIssueSchema = z.enum([
  "fields",
  "kind",
  "date",
  "amount",
  "mapping",
  "duplicate",
  "vendor",
  "currency",
  "conflict",
]);
export const reviewRowSchema = z.object({
  row: z.number().int().positive(),
  sourceItemId: sourceId,
  document: documentSchema.nullable(),
  issue: rowIssueSchema.nullable(),
  vendorName: z.string().nullable(),
  token: z.string().nullable(),
  billId: z.uuid().nullable(),
});
export const billReceiptSchema = z.object({
  billId: z.uuid(),
  bookNumber: sourceId,
  supplierNumber: sourceId,
  currency: currencySchema,
  totals: amountsSchema,
  alreadyApplied: z.boolean(),
});
export const reviewSchema = z.object({
  companyId: z.uuid(),
  companyName: z.string(),
  currency: currencySchema,
  provenance: provenanceSchema,
  rows: z.array(reviewRowSchema).min(1).max(MAX_RECORDS),
  sourceCount: z.number().int(),
  reconciledCount: z.number().int(),
  readyCount: z.number().int(),
  appliedCount: z.number().int(),
  reconciledTotals: z.object({
    net: z.number(),
    tax: z.number(),
    gross: z.number(),
  }),
});

export type ImportDocument = z.infer<typeof documentSchema>;
export type ImportParty = z.infer<typeof partySchema>;
export type ImportAmounts = z.infer<typeof amountsSchema>;
export type ImportProvenance = z.infer<typeof provenanceSchema>;
export type RecordProvenance = z.infer<typeof recordProvenanceSchema>;
export type RowIssue = z.infer<typeof rowIssueSchema>;
export type ReviewRow = z.infer<typeof reviewRowSchema>;
export type ImportReview = z.infer<typeof reviewSchema>;
export type BillReceipt = z.infer<typeof billReceiptSchema>;
