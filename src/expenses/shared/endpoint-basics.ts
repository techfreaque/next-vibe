/**
 * Definition pieces shared by every expenses endpoint: the nine error types,
 * the platform roles that may open the Expenses app (company roles are
 * checked in the repositories), the calendar-day schema and example ids.
 */

import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

export const expensesAllowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

export const expensesErrorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title",
    description: "errors.validation.description",
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network.title",
    description: "errors.network.description",
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized.title",
    description: "errors.unauthorized.description",
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden.title",
    description: "errors.forbidden.description",
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound.title",
    description: "errors.notFound.description",
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server.title",
    description: "errors.server.description",
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown.title",
    description: "errors.unknown.description",
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsavedChanges.title",
    description: "errors.unsavedChanges.description",
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict.title",
    description: "errors.conflict.description",
  },
} as const;

/** A calendar day as entered (picker Date or "YYYY-MM-DD"), parsed to UTC midnight. */
export const expenseDateSchema = accountingDateSchema;

/** The stored form of a parsed calendar day: "YYYY-MM-DD". */
export function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export const EXPENSES_EXAMPLE_IDS = {
  company: "123e4567-e89b-12d3-a456-426614174000",
  employee: "223e4567-e89b-12d3-a456-426614174000",
  report: "323e4567-e89b-12d3-a456-426614174000",
  line: "423e4567-e89b-12d3-a456-426614174000",
  account: "523e4567-e89b-12d3-a456-426614174000",
  bank: "623e4567-e89b-12d3-a456-426614174000",
  entry: "723e4567-e89b-12d3-a456-426614174000",
  dimension: "823e4567-e89b-12d3-a456-426614174000",
} as const;

/**
 * Receipts: submit is refused when a line's gross amount is above this
 * threshold and the report carries no file. 0 = every report needs at least
 * one receipt (a photo of each ticket, or one PDF with all of them). Files
 * belong to the report, not to a line, so the check is "one file per report".
 */
export const RECEIPT_REQUIRED_ABOVE = 0;
