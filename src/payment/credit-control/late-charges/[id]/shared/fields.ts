import {
  EndpointErrorTypes,
  FieldDataType,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { LATE_CHARGE_DRAFT_STATUSES, LATE_CHARGE_REGIMES } from "../../../enum";
import { scopedTranslation } from "../../../i18n";

export const LATE_CHARGE_LIST_LIMIT = 200;

export const lateChargeStatusOptions = [
  { value: "DRAFT", label: "lateChargeStatus.DRAFT" as const },
  { value: "APPROVED", label: "lateChargeStatus.APPROVED" as const },
  { value: "WAIVED", label: "lateChargeStatus.WAIVED" as const },
];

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

export const lateChargeDraftItemSchema = z.object({
  id: z.uuid(),
  invoiceId: z.uuid(),
  invoiceNumber: z.string(),
  asOfDate: z.string(),
  daysOverdue: z.number().int().positive(),
  principalAmount: z.string(),
  currency: z.string(),
  regime: z.enum(LATE_CHARGE_REGIMES),
  annualInterestRatePercent: z.string(),
  dayCountBasis: z.number().int(),
  interestAmount: z.string(),
  flatRecoveryAmount: z.string(),
  contractualPenaltyAmount: z.string(),
  totalChargeAmount: z.string(),
  status: z.enum(LATE_CHARGE_DRAFT_STATUSES),
  note: z.string().nullable(),
  createdByUserId: z.uuid().nullable(),
  createdAt: z.string(),
});

export const overdueInvoiceItemSchema = z.object({
  invoiceId: z.uuid(),
  invoiceNumber: z.string(),
  dueDate: z.string(),
  daysOverdue: z.number().int().positive(),
  openAmount: z.string(),
  currency: z.string(),
});

export const lateChargeFilters = {
  companyId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "fields.companyId" as const,
    includeInCacheKey: true,
    schema: z.uuid(),
    listEndpoint: async () =>
      (await import("@/companies/list/definition")).default.GET,
    labelField: "name",
  }),
  invoiceId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "fields.invoiceId" as const,
    includeInCacheKey: true,
    schema: z.uuid().optional(),
    listEndpoint: async () =>
      (await import("@/payment/invoice/list/definition")).default.GET,
    labelField: "invoiceNumber",
  }),
  asOfDate: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.DATE,
    label: "fields.asOfDate" as const,
    includeInCacheKey: true,
    schema: z.iso.date().optional(),
  }),
};
