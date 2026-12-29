import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { z } from "zod";

import { CREDIT_LIMIT_ALERT_STATUSES } from "../../../enum";

export const creditLimitStatusOptions = CREDIT_LIMIT_ALERT_STATUSES.map(
  (value) => ({
    value,
    label: `alertStatus.${value}` as const,
  }),
);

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

export const allowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

export const creditLimitSummarySchema = z.object({
  totalCustomers: z.number().int().nonnegative(),
  breachedCount: z.number().int().nonnegative(),
  warningCount: z.number().int().nonnegative(),
  onHoldCount: z.number().int().nonnegative(),
});

export const creditLimitItemSchema = z.object({
  id: z.uuid(),
  customerEmail: z.string(),
  customerName: z.string().nullable(),
  currency: z.string(),
  creditLimit: z.string(),
  warningThresholdPercent: z.number().int().min(1).max(100),
  creditHold: z.boolean(),
  holdReason: z.string().nullable(),
  openExposure: z.string(),
  overdueExposure: z.string(),
  availableCredit: z.string(),
  excessAmount: z.string(),
  utilizationPercent: z.number().nonnegative(),
  isWarning: z.boolean(),
  isBreached: z.boolean(),
  alertStatus: z.enum(CREDIT_LIMIT_ALERT_STATUSES),
  openInvoiceCount: z.number().int().nonnegative(),
  overdueInvoiceCount: z.number().int().nonnegative(),
  otherCurrencyOpenCount: z.number().int().nonnegative(),
  updatedByUserId: z.uuid().nullable(),
  updatedAt: z.string(),
});
