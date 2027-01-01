/**
 * Definition pieces shared by the travel endpoints. Client-safe.
 */

import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";

export const travelAllowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

/** Fields nobody can leave empty carry a mark. */
export const REQUIRED_MARK = { style: "asterisk", required: true } as const;

export const travelErrorTypes = {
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

export const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
export const EXAMPLE_EMPLOYEE_ID = "00000000-0000-4000-8000-000000000002";
export const EXAMPLE_ORDER_ID = "00000000-0000-4000-8000-000000000003";
export const EXAMPLE_VEHICLE_ID = "00000000-0000-4000-8000-000000000004";
export const EXAMPLE_DRIVE_ID = "00000000-0000-4000-8000-000000000006";

export const TRAVEL_ORDERS_ALIAS = "travel-orders" as const;
export const VEHICLE_LOGBOOK_ALIAS = "vehicle-logbook" as const;
