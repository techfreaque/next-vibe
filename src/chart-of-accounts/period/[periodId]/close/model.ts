import { z } from "zod";

export const closeEvidencePageSize = 12;

export const accrualEvidenceSchema = z.string().trim().min(1).max(200);

const evidenceRow = z.strictObject({
  id: z.uuid(),
  reference: z.string().nullable(),
  date: z.iso.date(),
});

const findings = z.strictObject({
  count: z.number().int().nonnegative(),
  rows: z.array(evidenceRow),
});

export const closeChecksSchema = z.strictObject({
  bank: findings,
  bills: findings,
  drafts: findings,
  vat: findings.extend({ reviewed: z.number().int().nonnegative() }).nullable(),
});
export type CloseChecks = z.infer<typeof closeChecksSchema>;

export const closeReviewSchema = z.strictObject({
  revision: z.iso.datetime(),
  canLock: z.boolean(),
  checks: closeChecksSchema,
});

export const closeReceiptSchema = z.strictObject({
  closedAt: z.iso.datetime(),
  closedByUserId: z.uuid(),
  actorName: z.string().nullable(),
  accrualEvidence: accrualEvidenceSchema,
  checks: closeChecksSchema,
});

export function hasCloseBlockers(checks: CloseChecks): boolean {
  return (
    checks.bank.count > 0 ||
    checks.bills.count > 0 ||
    checks.drafts.count > 0 ||
    (checks.vat?.count ?? 0) > 0
  );
}
