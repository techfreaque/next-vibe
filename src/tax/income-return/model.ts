import { z } from "zod";

import { ReturnKind, returnKinds, Taxpayer, taxpayers } from "./enum";

// Amounts entered by the operator are EUR cents expressed as decimal strings.
// A reference identifies a document item, e.g. a bank statement and row number.
const amount = z.string().regex(/^\d{1,11}(?:\.\d{1,2})?$/u);
const positiveAmount = amount.refine((value) => /[1-9]/u.test(value));
const reference = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[^\p{Cc}<>]+$/u);
const monetary = z.strictObject({ amount: positiveAmount, reference });
const reviewedAmount = z.strictObject({ amount, reference });

const adjustmentSchema = monetary.extend({
  // DPPOv25 § 17 reconciliation. Only the supported official lines can be entered.
  line: z.enum(["110", "130", "180", "210", "230", "290"]),
  reason: reference,
});
const lossSchema = monetary.extend({
  year: z.number().int().min(1900).max(9998),
  // The documented amount must be the unabsorbed balance on the same taxpayer.
  eligibility: z.enum(["ordinaryFullYear", "micro", "shortYear"]),
});
const corporate = z.strictObject({
  // This is a date-specific domestic corporate tax status, not the ERP's B2B/B2C label.
  residentCorporation: reference.optional(),
  legalFormCode: z
    .string()
    .regex(/^\d{3}$/u)
    .optional(),
  period: z
    .strictObject({ from: z.iso.date(), through: z.iso.date() })
    .optional(),
  // Review confirming the closed accounts and the mapping of pre-tax accounts.
  ledgerReview: reference.optional(),
  taxableRevenue: reviewedAmount.optional(),
  // Review covers all base changes, including zero changes, and the absence of
  // unsupported branches such as foreign relief, tax incentives and special bases.
  reconciliation: reference.optional(),
  adjustments: z.array(adjustmentSchema).max(100).default([]),
  minimumTax: z
    .strictObject({
      treatment: z.enum(["standard", "half", "exempt"]),
      reference,
    })
    .optional(),
});
const business = z.strictObject({
  // A review of this taxpayer's § 6(1)-(2) record scope. This is separate from
  // company membership and does not attest to any non-business personal data.
  taxpayerIdentityReview: reference,
  selfAndActiveIncomeReview: reference,
  // Includes no § 17 basis adjustment and no threshold-only receipts taxed by withholding.
  basisAndWithholdingReview: reference,
  expenses: z.discriminatedUnion("method", [
    z.strictObject({ method: z.literal("actual") }),
    z.strictObject({
      method: z.literal("flat"),
      vatStatus: z.enum(["none", "partYear"]),
      eligibilityReference: reference,
      paidInsuranceReview: reference,
      // For payments outside the register. A register contribution, where
      // present, takes precedence and is never added to these payments.
      paidInsurance: z.array(monetary).max(100).default([]),
    }),
  ]),
});

export const evidenceSchema = z.strictObject({
  corporate: corporate.optional(),
  business: business.optional(),
  priorLosses: z
    .strictObject({
      reference,
      entries: z.array(lossSchema).max(5),
      currentTaxpayerStatus: z
        .enum(["ordinaryFullYear", "micro", "shortYear"])
        .optional(),
    })
    .optional(),
  taxAdvances: z
    .strictObject({
      reference,
      payments: z.array(monetary).max(100),
    })
    .optional(),
  previousReturn: z
    .strictObject({
      taxYear: z.number().int().min(1900).max(9998),
      reference,
    })
    .optional(),
});

export type Evidence = z.output<typeof evidenceSchema>;

export const worksheetInputSchema = z.strictObject({
  companyId: z.uuid(),
  year: z.coerce
    .number<number | string>()
    .int()
    .min(1900)
    .max(9998)
    .default(2025),
  taxpayer: z.enum(taxpayers),
  returnKind: z.enum(returnKinds).default(ReturnKind.ORIGINAL),
  evidence: evidenceSchema.optional(),
});
export type WorksheetInput = z.output<typeof worksheetInputSchema>;

export function evidenceMatchesScope(input: WorksheetInput): boolean {
  const { evidence, taxpayer, returnKind, year } = input;
  if (!evidence) {
    return true;
  }
  if (
    (taxpayer === Taxpayer.CORPORATION && evidence.business) ||
    (taxpayer === Taxpayer.SELF && evidence.corporate) ||
    (evidence.previousReturn &&
      (returnKind === ReturnKind.ORIGINAL ||
        evidence.previousReturn.taxYear !== year))
  ) {
    return false;
  }
  const expenses = evidence.business?.expenses;
  const losses = evidence.priorLosses?.entries ?? [];
  const items = [
    ...(evidence.corporate?.adjustments ?? []),
    ...(evidence.corporate?.taxableRevenue
      ? [evidence.corporate.taxableRevenue]
      : []),
    ...losses,
    ...(evidence.taxAdvances?.payments ?? []),
    ...(expenses?.method === "flat" ? expenses.paidInsurance : []),
  ];
  const references = items.map((item) => normalizeReference(item.reference));
  return (
    new Set(references).size === references.length &&
    new Set(losses.map((loss) => loss.year)).size === losses.length &&
    losses.every((loss) => loss.year < year)
  );
}

export function normalizeReference(value: string): string {
  return value.trim().normalize("NFKC").replace(/\s+/gu, " ").toLowerCase();
}

export const lineKeys = [
  "postedRevenue",
  "postedExpenses",
  "postedResult",
  "profitBeforeTax",
  "adjustment",
  "taxBase",
  "currentLoss",
  "priorLoss",
  "afterLoss",
  "taxableRevenue",
  "corporateRate",
  "computedTax",
  "minimumTax",
  "taxAdvances",
  "settlementBeforeOtherCredits",
  "cashIncome",
  "cashExpenses",
  "unclassifiedIncome",
  "flatExpense",
  "paidInsurance",
  "businessBase",
  "businessLoss",
  "businessRate",
  "businessBracketCeiling",
] as const;
export type LineKey = (typeof lineKeys)[number];

export const blockerKeys = [
  "unsupportedCountry",
  "unsupportedYear",
  "nonCalendar",
  "corporateScope",
  "corporatePeriod",
  "openBooks",
  "ledgerReview",
  "ledgerPeriods",
  "ledgerBalance",
  "ledgerTaxAccounts",
  "mixedCurrency",
  "noLedger",
  "reconciliation",
  "revenueReview",
  "lossReview",
  "lossEligibility",
  "minimumTaxReview",
  "advancesReview",
  "corporateFiling",
  "cashReview",
  "noCashMethod",
  "cashMethodMismatch",
  "cashInsuranceOverlap",
  "cashVatConflict",
  "personalEmployment",
  "personalRentalRoyalties",
  "personalCapital",
  "personalOther",
  "personalForeignSpecial",
  "personalAllowances",
  "personalFiling",
  "previousReturn",
  "correctiveFiling",
  "supplementaryFiling",
] as const;
export type Blocker = (typeof blockerKeys)[number];

export const sourceKeys = [
  "ledger",
  "register",
  "document",
  "calculation",
  "law",
] as const;

export const lineSchema = z.object({
  key: z.enum(lineKeys),
  line: z.string().nullable(),
  amount: z.string(),
  unit: z.string(),
  source: z.enum(sourceKeys),
  references: z.array(z.string()),
});
export type WorksheetLine = z.output<typeof lineSchema>;

export const worksheetSchema = z.object({
  companyId: z.uuid(),
  companyName: z.string(),
  country: z.string().nullable(),
  year: z.number().int(),
  from: z.iso.date(),
  through: z.iso.date(),
  taxpayer: z.enum(taxpayers),
  returnKind: z.enum(returnKinds),
  form: z.enum(["DPPOv25", "DPFOBv25"]).nullable(),
  formUrl: z.url().nullable(),
  instructionsUrl: z.url().nullable(),
  lines: z.array(lineSchema),
  blockers: z.array(z.enum(blockerKeys)),
  filingXml: z.null(),
});
export type Worksheet = z.output<typeof worksheetSchema>;

export const evidenceTextSchema = z.string().max(48_000).optional();

export function parseEvidence(
  text: string | undefined,
): z.ZodSafeParseResult<Evidence> {
  if (!text?.trim()) {
    return evidenceSchema.safeParse({});
  }
  try {
    return evidenceSchema.safeParse(JSON.parse(text));
  } catch {
    return evidenceSchema.safeParse(null);
  }
}
