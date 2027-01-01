import { z } from "zod";

/** Until these are settled there is no file. */
export const blockers = [
  "missingNumbers",
  "missingAccounts",
  "missingEuro",
  "missingEntries",
  "missingTooMany",
] as const;

/** Worth knowing before the file leaves. */
export const hints = [
  "draftEntries",
  "openBills",
  "draftInvoices",
  "billsWithoutFile",
  "withoutPartner",
  "separateTax",
  "rounding",
  "postedSince",
] as const;

export const findingSchema = z.object({
  kind: z.enum([...blockers, ...hints]),
  blocking: z.boolean(),
  /** Records concerned; cents for `rounding`. */
  count: z.number().int(),
});
export type DatevFinding = z.infer<typeof findingSchema>;

export const settingsSchema = z.object({
  consultantNumber: z.number().int().nullable(),
  clientNumber: z.number().int().nullable(),
  accountLength: z.number().int(),
});

export const accountSchema = z.object({
  id: z.uuid(),
  code: z.string(),
  name: z.string(),
  datevAccount: z.string().nullable(),
});

export const handoverSchema = z.object({
  id: z.uuid(),
  dateFrom: z.iso.date(),
  dateTo: z.iso.date(),
  filename: z.string(),
  bookingCount: z.number().int(),
  documentCount: z.number().int(),
  createdAt: z.iso.datetime(),
});
