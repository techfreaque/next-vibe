/**
 * Payment batch enums & option lists with scoped i18n labels.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { type PaymentBatchTranslationKey, scopedTranslation } from "./i18n";

/**
 * Payment batch lifecycle states (stored as text with Drizzle enum constraint, never pgEnum).
 */
export const PaymentBatchStatusDB = [
  "DRAFT",
  "PENDING_APPROVAL",
  "APPROVED",
  "EXPORTED",
  "CANCELLED",
] as const;

export type PaymentBatchStatusValue = (typeof PaymentBatchStatusDB)[number];

/** What a person sees: an exported run is paid once the books settle its bills. */
export const PaymentRunStageDB = [...PaymentBatchStatusDB, "PAID"] as const;
export type PaymentRunStage = (typeof PaymentRunStageDB)[number];

/** Before the bank file exists a run is checked against today's bills. */
export const OPEN_PAYMENT_RUN_STATUSES = [
  "DRAFT",
  "PENDING_APPROVAL",
  "APPROVED",
] as const satisfies readonly PaymentBatchStatusValue[];

export function isOpenPaymentRun(status: PaymentRunStage): boolean {
  return OPEN_PAYMENT_RUN_STATUSES.some((open) => open === status);
}

/** What to do about a bill this run pays, before paying it another way. */
export function payingRunTextKey(
  status: PaymentRunStage,
): "inRun.open" | "inRun.atBank" {
  return isOpenPaymentRun(status) ? "inRun.open" : "inRun.atBank";
}

/** The steps of a run: each moves it on, back, or brings it up to date. */
export const PaymentBatchApprovalActionDB = [
  "submit",
  "approve",
  "reject",
  "update",
  "paid",
  "cancel",
] as const;

export type PaymentBatchApprovalActionValue =
  (typeof PaymentBatchApprovalActionDB)[number];

/**
 * Supported payment instruction export formats.
 */
export const PaymentBatchExportFormatDB = [
  "sepa_pain001",
  "csv",
  "json",
] as const;

export type PaymentBatchExportFormatValue =
  (typeof PaymentBatchExportFormatDB)[number];

export function defaultPaymentBatchExportFormat(
  currency: string,
): PaymentBatchExportFormatValue {
  return currency.trim().toUpperCase() === "EUR" ? "sepa_pain001" : "csv";
}

export const {
  enum: PaymentBatchStatusLabel,
  options: PaymentBatchStatusLabelOptions,
  Value: PaymentBatchStatusLabelValue,
} = createEnumOptions(scopedTranslation, {
  DRAFT: "enums.batchStatus.DRAFT",
  PENDING_APPROVAL: "enums.batchStatus.PENDING_APPROVAL",
  APPROVED: "enums.batchStatus.APPROVED",
  EXPORTED: "enums.batchStatus.EXPORTED",
  PAID: "enums.batchStatus.PAID",
  CANCELLED: "enums.batchStatus.CANCELLED",
} as const);

export const PaymentBatchStatusOptions: Array<{
  value: PaymentRunStage;
  label: PaymentBatchTranslationKey;
}> = [
  { value: "DRAFT", label: "enums.batchStatus.DRAFT" },
  { value: "PENDING_APPROVAL", label: "enums.batchStatus.PENDING_APPROVAL" },
  { value: "APPROVED", label: "enums.batchStatus.APPROVED" },
  { value: "EXPORTED", label: "enums.batchStatus.EXPORTED" },
  { value: "PAID", label: "enums.batchStatus.PAID" },
  { value: "CANCELLED", label: "enums.batchStatus.CANCELLED" },
];

export const PaymentBatchApprovalActionOptions: Array<{
  value: PaymentBatchApprovalActionValue;
  label: PaymentBatchTranslationKey;
}> = [
  { value: "submit", label: "enums.approvalAction.submit" },
  { value: "approve", label: "enums.approvalAction.approve" },
  { value: "reject", label: "enums.approvalAction.reject" },
  { value: "update", label: "enums.approvalAction.update" },
  { value: "paid", label: "enums.approvalAction.paid" },
  { value: "cancel", label: "enums.approvalAction.cancel" },
];

export const PaymentBatchExportFormatOptions: Array<{
  value: PaymentBatchExportFormatValue;
  label: PaymentBatchTranslationKey;
}> = [
  { value: "sepa_pain001", label: "enums.exportFormat.sepa_pain001" },
  { value: "csv", label: "enums.exportFormat.csv" },
  { value: "json", label: "enums.exportFormat.json" },
];

const PAYMENT_BATCH_STATUS_LABEL_KEYS: Record<
  PaymentRunStage,
  PaymentBatchTranslationKey
> = {
  DRAFT: "enums.batchStatus.DRAFT",
  PENDING_APPROVAL: "enums.batchStatus.PENDING_APPROVAL",
  APPROVED: "enums.batchStatus.APPROVED",
  EXPORTED: "enums.batchStatus.EXPORTED",
  PAID: "enums.batchStatus.PAID",
  CANCELLED: "enums.batchStatus.CANCELLED",
};

export function paymentBatchStatusLabelKey(
  status: PaymentRunStage,
): PaymentBatchTranslationKey {
  return PAYMENT_BATCH_STATUS_LABEL_KEYS[status];
}

const PAYMENT_BATCH_STATUS_VARIANTS: Record<
  PaymentRunStage,
  "default" | "success" | "warning" | "danger" | "info" | "muted"
> = {
  DRAFT: "muted",
  PENDING_APPROVAL: "warning",
  APPROVED: "info",
  EXPORTED: "info",
  PAID: "success",
  CANCELLED: "muted",
};

export function paymentBatchStatusVariant(
  status: PaymentRunStage,
): "default" | "success" | "warning" | "danger" | "info" | "muted" {
  return PAYMENT_BATCH_STATUS_VARIANTS[status];
}
