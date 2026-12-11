/**
 * Definition pieces shared by the cash reserve endpoints. Client-safe.
 */

import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { z } from "zod";

import { accountingAllowedRoles } from "@/chart-of-accounts/shared/allowed-roles";

export const cashReserveRoles = accountingAllowedRoles;

export const cashReserveErrorTypes = {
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

export const policySchema = z.object({
  reserveMonths: z.number(),
  minimumAmount: z.string(),
  horizonDays: z.number().int(),
  outflowBufferPercent: z.number(),
  receivablesPercent: z.number(),
  averageMonths: z.number().int(),
  saved: z.boolean(),
});

export const cashAccountSchema = z.object({
  accountId: z.uuid(),
  code: z.string(),
  name: z.string(),
  balance: z.string(),
});

export const costMonthSchema = z.object({
  month: z.string(),
  amount: z.string(),
});

export const reserveDaySchema = z.object({
  date: z.string(),
  outflow: z.string(),
  inflow: z.string(),
  balance: z.string(),
  belowReserve: z.boolean(),
});

export const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
export const EXAMPLE_ACCOUNT_ID = "00000000-0000-4000-8000-0000000000e1";
