import { z } from "zod";

/** Each keeps the whole file out of the books. */
export const importIssueKinds = [
  "issueClient",
  "issueChart",
  "issueImported",
  "issueUnreadable",
  "issueEuro",
  "issueAccounts",
  "issueKeys",
  "issuePeriod",
] as const;

export const importIssueSchema = z.object({
  kind: z.enum(importIssueKinds),
  /** Lines, accounts or days concerned; the first ones only. */
  values: z.array(z.string()),
  count: z.number().int(),
});
export type ImportIssue = z.infer<typeof importIssueSchema>;

export const importedBookingSchema = z.object({
  line: z.number().int(),
  day: z.iso.date(),
  text: z.string(),
  documentNumber: z.string(),
  debit: z.string(),
  credit: z.string(),
  amount: z.number(),
  tax: z.number(),
});
export type ImportedBooking = z.infer<typeof importedBookingSchema>;

/** Rows shown before the bookings are entered; the file may hold more. */
export const SHOWN_ROWS = 100;
/** One file is entered in one go. */
export const MAX_IMPORT_ROWS = 5000;
export const MAX_IMPORT_BYTES = 4 * 1024 * 1024;
