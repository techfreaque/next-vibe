/**
 * External Payroll Journal Import client-safe enums, option lists and shared
 * constants.
 *
 * Never import Drizzle table definitions (db.ts), drizzle-orm or server-only
 * modules here so definitions, widgets and the pure parser stay client-safe.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { type PayrollImportTranslationKey, scopedTranslation } from "./i18n";

export const PAYROLL_BATCH_STATUSES = [
  "DRAFT",
  "RECONCILED",
  "POSTED",
  "REVERSED",
] as const;

export type PayrollBatchStatus = (typeof PAYROLL_BATCH_STATUSES)[number];

export const PAYROLL_IMPORT_FORMATS = [
  "CSV_STANDARD",
  "JSON_V1",
  "MANUAL_SUMMARY",
] as const;

export type PayrollImportFormat = (typeof PAYROLL_IMPORT_FORMATS)[number];

export const PAYROLL_POST_ACTIONS = ["POST", "REVERSE"] as const;

export type PayrollPostAction = (typeof PAYROLL_POST_ACTIONS)[number];

export const PAYROLL_GL_LINE_SIDES = ["DEBIT", "CREDIT"] as const;

export type PayrollGlLineSide = (typeof PAYROLL_GL_LINE_SIDES)[number];

export const PAYROLL_LEG_KEYS = [
  "GROSS_WAGE_EXPENSE",
  "EMPLOYER_SOCIAL_EXPENSE",
  "EMPLOYER_HEALTH_EXPENSE",
  "NET_WAGES_PAYABLE",
  "INCOME_TAX_PAYABLE",
  "SOCIAL_FUND_PAYABLE",
  "HEALTH_FUND_PAYABLE",
  "OTHER_DEDUCTIONS_PAYABLE",
] as const;

export type PayrollLegKey = (typeof PAYROLL_LEG_KEYS)[number];

/** Whether a country profile entry exists for payroll mapping suggestions. */
export const PAYROLL_PROFILE_STATUSES = [
  "DRAFT_NEEDS_REVIEW",
  "NOT_CONFIGURED",
] as const;

export type PayrollProfileStatus = (typeof PAYROLL_PROFILE_STATUSES)[number];

export const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
export const PAYROLL_PERIOD_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;
export const CURRENCY_CODE_REGEX = /^[A-Z]{3}$/;

/** Mandatory verification disclaimer (accountant sign-off pending). */
export const PAYROLL_DISCLAIMER_TEXT =
  "Draft for accountant review: have your payroll accountant check these payroll figures and the account mapping before you post.";

export const {
  enum: PayrollBatchStatusEnum,
  options: PayrollBatchStatusLabelOptions,
  Value: PayrollBatchStatusLabelValue,
} = createEnumOptions(scopedTranslation, {
  DRAFT: "enums.batchStatus.DRAFT",
  RECONCILED: "enums.batchStatus.RECONCILED",
  POSTED: "enums.batchStatus.POSTED",
  REVERSED: "enums.batchStatus.REVERSED",
} as const);

export const {
  enum: PayrollImportFormatEnum,
  options: PayrollImportFormatLabelOptions,
  Value: PayrollImportFormatLabelValue,
} = createEnumOptions(scopedTranslation, {
  CSV_STANDARD: "enums.importFormat.CSV_STANDARD",
  JSON_V1: "enums.importFormat.JSON_V1",
  MANUAL_SUMMARY: "enums.importFormat.MANUAL_SUMMARY",
} as const);

export const {
  enum: PayrollPostActionEnum,
  options: PayrollPostActionLabelOptions,
  Value: PayrollPostActionLabelValue,
} = createEnumOptions(scopedTranslation, {
  POST: "enums.postAction.POST",
  REVERSE: "enums.postAction.REVERSE",
} as const);

export const PayrollBatchStatusOptions: Array<{
  value: PayrollBatchStatus;
  label: PayrollImportTranslationKey;
}> = [
  { value: "DRAFT", label: "enums.batchStatus.DRAFT" },
  { value: "RECONCILED", label: "enums.batchStatus.RECONCILED" },
  { value: "POSTED", label: "enums.batchStatus.POSTED" },
  { value: "REVERSED", label: "enums.batchStatus.REVERSED" },
];

export const PayrollImportFormatOptions: Array<{
  value: PayrollImportFormat;
  label: PayrollImportTranslationKey;
}> = [
  { value: "CSV_STANDARD", label: "enums.importFormat.CSV_STANDARD" },
  { value: "JSON_V1", label: "enums.importFormat.JSON_V1" },
  { value: "MANUAL_SUMMARY", label: "enums.importFormat.MANUAL_SUMMARY" },
];

export const PayrollPostActionOptions: Array<{
  value: PayrollPostAction;
  label: PayrollImportTranslationKey;
}> = [
  { value: "POST", label: "enums.postAction.POST" },
  { value: "REVERSE", label: "enums.postAction.REVERSE" },
];

export function payrollBatchStatusLabelKey(
  status: PayrollBatchStatus,
): PayrollImportTranslationKey {
  switch (status) {
    case "DRAFT":
      return "enums.batchStatus.DRAFT";
    case "RECONCILED":
      return "enums.batchStatus.RECONCILED";
    case "POSTED":
      return "enums.batchStatus.POSTED";
    case "REVERSED":
      return "enums.batchStatus.REVERSED";
  }
}

export function payrollBatchStatusVariant(
  status: PayrollBatchStatus,
): "default" | "success" | "warning" | "danger" | "info" | "muted" {
  switch (status) {
    case "DRAFT":
      return "warning";
    case "RECONCILED":
      return "info";
    case "POSTED":
      return "success";
    case "REVERSED":
      return "danger";
  }
}

export function payrollLegLabelKey(
  leg: PayrollLegKey,
): PayrollImportTranslationKey {
  switch (leg) {
    case "GROSS_WAGE_EXPENSE":
      return "enums.legKey.GROSS_WAGE_EXPENSE";
    case "EMPLOYER_SOCIAL_EXPENSE":
      return "enums.legKey.EMPLOYER_SOCIAL_EXPENSE";
    case "EMPLOYER_HEALTH_EXPENSE":
      return "enums.legKey.EMPLOYER_HEALTH_EXPENSE";
    case "NET_WAGES_PAYABLE":
      return "enums.legKey.NET_WAGES_PAYABLE";
    case "INCOME_TAX_PAYABLE":
      return "enums.legKey.INCOME_TAX_PAYABLE";
    case "SOCIAL_FUND_PAYABLE":
      return "enums.legKey.SOCIAL_FUND_PAYABLE";
    case "HEALTH_FUND_PAYABLE":
      return "enums.legKey.HEALTH_FUND_PAYABLE";
    case "OTHER_DEDUCTIONS_PAYABLE":
      return "enums.legKey.OTHER_DEDUCTIONS_PAYABLE";
  }
}
