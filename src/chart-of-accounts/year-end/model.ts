import { z } from "zod";

import type { PeriodStatus } from "../enum";
import type { ClosingPair } from "./plan";

export const money = z.string().regex(/^-?(?:0|[1-9][0-9]{0,29})\.[0-9]{4}$/u);
export const taxAmount = z
  .string()
  .trim()
  .regex(/^(?:0|[1-9][0-9]{0,9})(?:\.[0-9]{1,4})?$/u);

export const evidenceLabels = [
  "eligibility",
  "reconciliation",
  "fx",
  "depreciation",
  "provisions",
  "stocktake",
  "tax",
] as const;

export const evidenceReference = z.string().trim().min(1).max(200);
export const evidenceSchema = z.strictObject({
  eligibility: evidenceReference,
  reconciliation: evidenceReference,
  fx: evidenceReference,
  depreciation: evidenceReference,
  provisions: evidenceReference,
  stocktake: evidenceReference,
  tax: evidenceReference,
  assessedTax: taxAmount,
});

export const blockerCodes = [
  "profile",
  "currency",
  "periods",
  "priorPeriods",
  "openingPeriod",
  "future",
  "amended",
  "drafts",
  "openingActivity",
  "existingClose",
  "empty",
  "valuations",
  "integrity",
  "unbalanced",
  "mapping",
  "priorNominal",
  "priorResult",
  "foreignOpening",
  "precision",
  "taxPosting",
] as const;
export type BlockerCode = (typeof blockerCodes)[number];

const checklistGroups = {
  calendar: ["future"],
  periods: ["periods", "priorPeriods", "amended"],
  opening: ["openingPeriod", "openingActivity"],
  ledger: [
    "drafts",
    "empty",
    "valuations",
    "integrity",
    "unbalanced",
    "existingClose",
    "priorNominal",
    "priorResult",
    "foreignOpening",
    "precision",
  ],
  setup: ["profile", "currency", "mapping", "taxPosting"],
  posting: [],
} satisfies Record<string, readonly BlockerCode[]>;

export const closeStepSchema = z.object({
  step: z.enum([
    "calendar",
    "periods",
    "opening",
    "ledger",
    "setup",
    "posting",
  ]),
  status: z.enum(["done", "todo", "blocked", "later"]),
  reasons: z.array(z.enum(blockerCodes)),
  next: z.boolean(),
});

export function makeCloseChecklist(
  blockers: ReadonlySet<BlockerCode>,
  posted: boolean,
): z.infer<typeof closeStepSchema>[] {
  const keys = closeStepSchema.shape.step.options;
  const steps = keys.map((step): z.infer<typeof closeStepSchema> => {
    const reasons = checklistGroups[step].filter((code) => blockers.has(code));
    const status = posted
      ? "done"
      : step === "posting"
        ? blockers.size
          ? "later"
          : "todo"
        : reasons.length === 0
          ? "done"
          : step === "calendar"
            ? "later"
            : "blocked";
    return { step, status, reasons, next: false };
  });
  const next = steps.find(
    ({ status }) => status === "blocked" || status === "todo",
  );
  if (next) {
    next.next = true;
  }
  return steps;
}

/**
 * Year-end profiles whose account mapping waits for an accountant's review.
 * The widget shows a notice for these, so nobody takes the output for
 * certified statutory work.
 */
export const directProfileIds = {
  DE: "DE_HGB_SKR03_2025_2026_PENDING_REVIEW",
  AT: "AT_UGB_OEKR_2025_2026_PENDING_REVIEW",
  XX: "XX_GENERIC_2025_2026_PENDING_REVIEW",
} as const;

export function isPendingReviewProfile(id: string | null): boolean {
  return Object.values(directProfileIds).some((profileId) => profileId === id);
}

// Only immutable annual opening entries can make this line marker operative.
export const openingBridgeLine = "year-end.opening-bridge";

export const stageCodes = ["nominal", "balance", "result", "opening"] as const;
export type StageCode = (typeof stageCodes)[number];

export const balanceRowSchema = z.strictObject({
  code: z.string(),
  name: z.string(),
  opening: money,
  debit: money,
  credit: money,
  closing: money,
});

export const planRowSchema = z.strictObject({
  stage: z.enum(stageCodes),
  debitCode: z.string(),
  creditCode: z.string(),
  amount: money,
});

export const postingSchema = z.strictObject({
  stage: z.enum(stageCodes),
  entryId: z.uuid(),
  entryNumber: z.string(),
});

export const summarySchema = z.strictObject({
  from: z.iso.date(),
  through: z.iso.date(),
  nextFrom: z.iso.date(),
  currency: z.string(),
  profile: z.string().nullable(),
  debit: money.nullable(),
  credit: money.nullable(),
  difference: money.nullable(),
  beforeTax: money.nullable(),
  currentTax: money.nullable(),
  result: money.nullable(),
  retainedProfit: z.string().nullable(),
  retainedLoss: z.string().nullable(),
});

export const snapshotSchema = z.strictObject({
  summary: summarySchema,
  accounts: z.array(balanceRowSchema),
  plan: z.array(planRowSchema),
});

export type YearEndSnapshot = z.infer<typeof snapshotSchema>;
export type YearEndEvidence = z.infer<typeof evidenceSchema>;
export type YearEndPosting = z.infer<typeof postingSchema>;

const SCALE = BigInt(10_000);

export function amountUnits(amount: string): bigint {
  const [whole = "0", fraction = ""] = amount.replace(/^-/, "").split(".");
  const units = BigInt(whole) * SCALE + BigInt(fraction.padEnd(4, "0"));
  return amount.startsWith("-") ? -units : units;
}

export function decimalAmount(units: bigint): string {
  const absolute = units < 0 ? -units : units;
  return `${units < 0 ? "-" : ""}${absolute / SCALE}.${(absolute % SCALE).toString().padStart(4, "0")}`;
}

export interface FiscalYear {
  from: Date;
  through: Date;
  next: Date;
}

export function fiscalYear(year: number, month: number): FiscalYear {
  const from = new Date(Date.UTC(year, month - 1, 1));
  const next = new Date(Date.UTC(year + 1, month - 1, 1));
  const through = new Date(next.getTime() - 86_400_000);
  return { from, through, next };
}

export function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export const receiptSchema = z.strictObject({
  id: z.uuid(),
  postedAt: z.iso.datetime(),
  postings: z.array(postingSchema),
  evidence: evidenceSchema,
});

export type YearEndReceipt = z.infer<typeof receiptSchema>;

export interface ClosingPeriod {
  id: string;
  start: Date;
  end: Date;
  status: (typeof PeriodStatus)[keyof typeof PeriodStatus];
  updatedAt: Date;
}

export interface PreparedClosing {
  closing: ClosingPeriod | undefined;
  opening: ClosingPeriod | undefined;
  snapshot: YearEndSnapshot;
  blockers: Set<BlockerCode>;
  token: string | null;
  pairs: ClosingPair[];
  periods: ClosingPeriod[];
  dates: FiscalYear;
  technicalCodes: string[];
  openingBridgeAccountId: string | undefined;
  /** Required profile accounts the company's chart does not provide. */
  missingAccounts: string[];
  /** Merge a compound journal's legs per account and side before posting. */
  mergeLegs: boolean;
}
