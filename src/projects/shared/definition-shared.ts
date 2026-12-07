/**
 * Definition pieces shared by every Projects endpoint: the nine error types,
 * the platform roles that may open the Projects app (company roles are
 * checked in the repositories), the calendar-day schema and example ids.
 */

import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

export const projectsAllowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

export const projectsErrorTypes = {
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
export const projectsDateSchema = accountingDateSchema;

/** The stored form of a parsed calendar day: "YYYY-MM-DD". */
export function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export const PROJECTS_EXAMPLE_IDS = {
  company: "123e4567-e89b-12d3-a456-426614174000",
  project: "223e4567-e89b-12d3-a456-426614174000",
  task: "323e4567-e89b-12d3-a456-426614174000",
  entry: "423e4567-e89b-12d3-a456-426614174000",
  employee: "523e4567-e89b-12d3-a456-426614174000",
  partner: "623e4567-e89b-12d3-a456-426614174000",
  invoice: "723e4567-e89b-12d3-a456-426614174000",
  line: "823e4567-e89b-12d3-a456-426614174000",
  dimension: "923e4567-e89b-12d3-a456-426614174000",
} as const;
