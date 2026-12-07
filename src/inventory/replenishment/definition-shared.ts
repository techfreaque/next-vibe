/**
 * Definition pieces shared by the reorder rule and replenishment endpoints:
 * platform roles (company roles are checked in the repositories), the nine
 * error types and example ids.
 */

import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";

export const replenishmentAllowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

export const replenishmentErrorTypes = {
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

export const REPLENISHMENT_EXAMPLE_IDS = {
  company: "123e4567-e89b-12d3-a456-426614174300",
  warehouse: "223e4567-e89b-12d3-a456-426614174300",
  product: "323e4567-e89b-12d3-a456-426614174300",
  vendor: "423e4567-e89b-12d3-a456-426614174300",
  stockLevel: "523e4567-e89b-12d3-a456-426614174300",
  order: "623e4567-e89b-12d3-a456-426614174300",
} as const;

export const CALENDAR_DAY = /^\d{4}-\d{2}-\d{2}$/u;
