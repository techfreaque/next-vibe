import { z } from "zod";

/** What an auditor asks about first. `fix` ones are worth settling before. */
export const auditFixKinds = [
  "invoiceGaps",
  "invoiceRepeats",
  "entryGaps",
  "unbalanced",
  "billsWithoutOriginal",
  "drafts",
  "openPeriods",
] as const;
export const auditNoteKinds = [
  "lateEntries",
  "corrections",
  "reopened",
  "tillSales",
] as const;

export const auditCheckSchema = z.object({
  kind: z.enum([...auditFixKinds, ...auditNoteKinds]),
  /** 0 = checked and fine. */
  count: z.number().int(),
  /** The first numbers concerned. */
  values: z.array(z.string()),
  fix: z.boolean(),
});
export type AuditCheck = z.infer<typeof auditCheckSchema>;

export const auditTableSchema = z.object({
  name: z.string(),
  rows: z.number().int(),
});
export const auditParts = ["data", "documentation"] as const;
/** More ledger lines than this do not fit into one answer. */
export const MAX_AUDIT_LINES = 150_000;
