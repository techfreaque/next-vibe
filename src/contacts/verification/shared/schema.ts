/**
 * Contact verification DTO schemas, shared by the definitions, widgets,
 * repositories and register adapters.
 *
 * Client-safe: no db or server-only imports.
 */

import { z } from "zod";

import {
  VerificationCheckKindDB,
  VerificationNotConfiguredReasonDB,
  VerificationProviderDB,
  VerificationStatusDB,
} from "../enum";

/** Most rows one list returns (latest result per contact and check). */
export const VERIFICATION_LIST_MAX = 2000;

/** Warning codes; each one has a sentence under `warnings.<code>`. */
export const VERIFICATION_WARNINGS = [
  "unpublishedIban",
  "unreliablePayer",
  "terminated",
  "debtorListed",
  "activeInsolvency",
  "noRecentStatement",
  "nameMismatch",
] as const;

export type VerificationWarning = (typeof VERIFICATION_WARNINGS)[number];

export const verificationProceedingSchema = z.object({
  reference: z.string(),
  state: z.string().nullable(),
  startedOn: z.string().nullable(),
  endedOn: z.string().nullable(),
  url: z.string().nullable(),
});

export type VerificationProceeding = z.output<
  typeof verificationProceedingSchema
>;

const skRuzFigurePeriodSchema = z.object({
  periodStart: z.string(),
  periodEnd: z.string(),
  totalAssets: z.number().int().nullable(),
  equity: z.number().int().nullable(),
  netTurnover: z.number().int().nullable(),
  profitAfterTax: z.number().int().nullable(),
});

const skRuzStatementFiguresSchema = z.object({
  reportId: z.number().int().positive(),
  currency: z.literal("EUR"),
  current: skRuzFigurePeriodSchema,
  prior: skRuzFigurePeriodSchema.nullable(),
});

export type SkRuzStatementFigures = z.output<
  typeof skRuzStatementFiguresSchema
>;

export const verificationDetailsSchema = z.object({
  registryName: z.string().nullable().optional(),
  registryAddress: z.string().nullable().optional(),
  registeredSince: z.string().nullable().optional(),
  terminatedOn: z.string().nullable().optional(),
  legalForm: z.string().nullable().optional(),
  nameMatches: z.boolean().nullable().optional(),
  unreliablePayer: z.boolean().nullable().optional(),
  publishedIbans: z.array(z.string()).optional(),
  partnerIban: z.string().nullable().optional(),
  debtAmount: z.number().finite().nullable().optional(),
  debtCurrency: z.string().nullable().optional(),
  lastStatementPeriodEnd: z.string().nullable().optional(),
  lastStatementFiledOn: z.string().nullable().optional(),
  skRuzStatementFigures: skRuzStatementFiguresSchema.optional(),
  statementCount: z.number().int().nonnegative().nullable().optional(),
  proceedings: z.array(verificationProceedingSchema).optional(),
  activeProceedings: z.number().int().nonnegative().nullable().optional(),
  consultationNumber: z.string().nullable().optional(),
  errorCode: z.string().nullable().optional(),
  attribution: z.string().nullable().optional(),
  notConfiguredReason: z
    .enum(VerificationNotConfiguredReasonDB)
    .nullable()
    .optional(),
  warnings: z.array(z.enum(VERIFICATION_WARNINGS)).optional(),
});

export type VerificationDetails = z.output<typeof verificationDetailsSchema>;

export const verificationResultSchema = z.object({
  /** Null for a check that could not run and was therefore not saved. */
  id: z.uuid().nullable(),
  partnerId: z.uuid(),
  partnerName: z.string(),
  country: z.string().nullable(),
  checkKind: z.enum(VerificationCheckKindDB),
  provider: z.enum(VerificationProviderDB),
  status: z.enum(VerificationStatusDB),
  subject: z.string().nullable(),
  checkedAt: z.string(),
  sourceDate: z.string().nullable(),
  stale: z.boolean(),
  details: verificationDetailsSchema,
});

export type VerificationResultDto = z.output<typeof verificationResultSchema>;
