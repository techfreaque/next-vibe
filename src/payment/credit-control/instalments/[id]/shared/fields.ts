import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { z } from "zod";

import {
  INSTALMENT_ITEM_STATUSES,
  INSTALMENT_PLAN_STATUSES,
} from "../../../enum";

export const instalmentStatusOptions = [
  { value: "ACTIVE", label: "instalmentPlanStatus.ACTIVE" as const },
  {
    value: "COMPLETED",
    label: "instalmentPlanStatus.COMPLETED" as const,
  },
  {
    value: "DEFAULTED",
    label: "instalmentPlanStatus.DEFAULTED" as const,
  },
  {
    value: "CANCELLED",
    label: "instalmentPlanStatus.CANCELLED" as const,
  },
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

export const instalmentItemSchema = z.object({
  index: z.number().int().positive(),
  dueDate: z.string(),
  amount: z.string(),
  status: z.enum(INSTALMENT_ITEM_STATUSES),
  paidAmount: z.string(),
  paidAt: z.string().optional(),
});

export const instalmentPlanViewSchema = z.object({
  id: z.uuid(),
  invoiceId: z.uuid(),
  invoiceNumber: z.string(),
  planNumber: z.string(),
  status: z.enum(INSTALMENT_PLAN_STATUSES),
  currency: z.string(),
  totalAgreedAmount: z.string(),
  totalPaidAmount: z.string(),
  totalRemainingAmount: z.string(),
  paidCount: z.number().int().nonnegative(),
  overdueCount: z.number().int().nonnegative(),
  instalments: z.array(instalmentItemSchema),
  note: z.string().nullable(),
  revision: z.number().int().positive(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const INSTALMENT_LIST_LIMIT = 200;
