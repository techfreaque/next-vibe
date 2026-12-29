import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { z } from "zod";

import { LineType } from "../../../enum";
import { INTERNAL_VOUCHER_STATUSES, INTERNAL_VOUCHER_TYPES } from "../enum";

export const allowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

export const errorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title" as const,
    description: "errors.validation.description" as const,
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network.title" as const,
    description: "errors.network.description" as const,
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized.title" as const,
    description: "errors.unauthorized.description" as const,
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden.title" as const,
    description: "errors.forbidden.description" as const,
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound.title" as const,
    description: "errors.notFound.description" as const,
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server.title" as const,
    description: "errors.server.description" as const,
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown.title" as const,
    description: "errors.unknown.description" as const,
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsavedChanges.title" as const,
    description: "errors.unsavedChanges.description" as const,
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict.title" as const,
    description: "errors.conflict.description" as const,
  },
} as const;

export const voucherTypeOptions = [
  { value: "GENERAL", label: "voucherType.GENERAL" as const },
  { value: "ACCRUAL", label: "voucherType.ACCRUAL" as const },
  { value: "DEFERRAL", label: "voucherType.DEFERRAL" as const },
  { value: "PROVISION", label: "voucherType.PROVISION" as const },
  { value: "ESTIMATED_ITEM", label: "voucherType.ESTIMATED_ITEM" as const },
  { value: "ADJUSTMENT", label: "voucherType.ADJUSTMENT" as const },
] as const;

export const voucherStatusOptions = [
  { value: "POSTED", label: "voucherStatus.POSTED" as const },
  { value: "REVERSED", label: "voucherStatus.REVERSED" as const },
] as const;

export const lineSideSchema = z.enum([
  "DEBIT",
  "CREDIT",
  LineType.DEBIT,
  LineType.CREDIT,
]);

export const voucherLineResponseSchema = z.object({
  accountId: z.uuid(),
  accountCode: z.string(),
  accountName: z.string(),
  type: z.enum(["DEBIT", "CREDIT"]),
  amount: z.number(),
  currency: z.string(),
  description: z.string().nullable(),
});

export const voucherSummarySchema = z.object({
  id: z.uuid(),
  companyId: z.uuid(),
  voucherNumber: z.string(),
  templateId: z.uuid().nullable(),
  voucherType: z.enum(INTERNAL_VOUCHER_TYPES),
  accountingDate: z.string(),
  currency: z.string(),
  description: z.string(),
  evidenceReference: z.string(),
  journalEntryId: z.uuid(),
  journalEntryNumber: z.string(),
  periodId: z.uuid(),
  status: z.enum(INTERNAL_VOUCHER_STATUSES),
  totalDebit: z.number(),
  totalCredit: z.number(),
  lines: z.array(voucherLineResponseSchema),
  createdAt: z.string(),
});

export type InternalVoucherRecord = z.infer<typeof voucherSummarySchema>;
