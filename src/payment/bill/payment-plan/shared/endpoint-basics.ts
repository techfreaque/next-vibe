/**
 * Definition pieces shared by the payment plan endpoints. Client-safe.
 */

import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { z } from "zod";

import { paymentProblemSchema } from "../../payment-batch/problems";
import { PlanDateSourceDB, PlanStatusDB } from "../enum";

export const paymentPlanRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

export const paymentPlanErrorTypes = {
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

export const planDateSchema = z.iso
  .date()
  .refine((date) => date >= "1900-01-01" && date < "9900-01-01");

export const planRowSchema = z.object({
  billId: z.uuid(),
  billNumber: z.string().nullable(),
  supplierName: z.string(),
  /** The supplier's contact, where a missing bank account is added. */
  vendorId: z.uuid().nullable(),
  approved: z.boolean(),
  currency: z.string(),
  dueDate: z.string().nullable(),
  openAmount: z.string(),
  plannedAmount: z.string(),
  plannedDate: z.string(),
  dateSource: z.enum(PlanDateSourceDB),
  discountAmount: z.string().nullable(),
  discountUntil: z.string().nullable(),
  status: z.enum(PlanStatusDB),
  overdue: z.boolean(),
  holdReason: z.string().nullable(),
  note: z.string().nullable(),
  manualAmount: z.boolean(),
  batchId: z.uuid().nullable(),
  batchNumber: z.string().nullable(),
  /** Where the money goes: the run's account, else the supplier's. */
  iban: z.string().nullable(),
  bic: z.string().nullable(),
  /** What keeps the bill from being paid, in the order to solve it. */
  problems: z.array(paymentProblemSchema),
});
export type PlanRowOut = z.infer<typeof planRowSchema>;

export const planDaySchema = z.object({
  date: z.string(),
  currency: z.string(),
  amount: z.string(),
  bills: z.number().int().nonnegative(),
});

export const planTotalSchema = z.object({
  currency: z.string(),
  /** Every open bill, whatever its day or state. */
  open: z.string(),
  /** Can be paid until the last day the plan shows. */
  due: z.string(),
  /** Would be due, but something has to be solved first. */
  blocked: z.string(),
  /** Planned after the last day the plan shows. */
  later: z.string(),
  overdue: z.string(),
  held: z.string(),
  inBatch: z.string(),
  awaitingBank: z.string(),
  discounts: z.string(),
});

export const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
export const EXAMPLE_BILL_ID = "00000000-0000-4000-8000-0000000000b1";
export const EXAMPLE_BATCH_ID = "00000000-0000-4000-8000-0000000000b2";
