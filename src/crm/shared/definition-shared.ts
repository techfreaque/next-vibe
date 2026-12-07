/**
 * Definition pieces shared by every CRM endpoint: the platform roles that may
 * open the CRM app (company roles are checked in the repositories), the nine
 * error types, date schemas and example ids.
 */

import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { z } from "zod";

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

export const crmAllowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

export const crmErrorTypes = {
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

const CALENDAR_DAY = /^\d{4}-\d{2}-\d{2}$/u;

/**
 * A calendar day in a request: the shared accounting day schema (UTC
 * midnight Date), so DATE form widgets accept it. Repositories store it with
 * `crmDay()`.
 */
export const crmDateSchema = accountingDateSchema;

/** YYYY-MM-DD of a calendar day parsed by `crmDateSchema`. */
export function crmDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** A calendar day in a response. */
export const crmDayResponseSchema = z.string().regex(CALENDAR_DAY);

export const CRM_EXAMPLE_IDS = {
  company: "123e4567-e89b-12d3-a456-426614174100",
  stage: "223e4567-e89b-12d3-a456-426614174100",
  stage2: "223e4567-e89b-12d3-a456-426614174101",
  opportunity: "323e4567-e89b-12d3-a456-426614174100",
  activity: "423e4567-e89b-12d3-a456-426614174100",
  user: "523e4567-e89b-12d3-a456-426614174100",
  partner: "623e4567-e89b-12d3-a456-426614174100",
  estimate: "723e4567-e89b-12d3-a456-426614174100",
} as const;
