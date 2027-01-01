/**
 * Definition pieces shared by the status endpoints. Client-safe.
 */

import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { z } from "zod";

import {
  ComponentStateDB,
  IncidentImpactDB,
  IncidentStateDB,
  StatusComponentDB,
} from "./enum";

export const STATUS_ALIAS = "status" as const;
export const AI_STATUS_ALIAS = "ai-status" as const;
export const STATUS_PROBE_ALIAS = "status-probe" as const;
export const STATUS_INCIDENT_CREATE_ALIAS = "status-incident-create" as const;
export const STATUS_INCIDENT_UPDATE_ALIAS = "status-incident-update" as const;

/** Everyone may read the status page, signed in or not. */
export const statusReadRoles = [
  UserRole.PUBLIC,
  UserRole.CUSTOMER,
  UserRole.ADMIN,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;
/** Only platform admins post incidents and run the probe by hand. */
export const statusAdminRoles = [UserRole.ADMIN] as const;

/** A model reads text from outsiders: a person agrees before it announces an incident. */
export const statusAdminChangeRoles = [
  ...statusAdminRoles,
  UserRole.AI_ASKS_FIRST,
] as const;

export const statusErrorTypes = {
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

export const componentStateSchema = z.enum(ComponentStateDB);
export const componentKeySchema = z.enum(StatusComponentDB);

export const statusDaySchema = z.object({
  date: z.string(),
  state: componentStateSchema,
  uptime: z.number().nullable(),
});

export const statusComponentSchema = z.object({
  component: componentKeySchema,
  state: componentStateSchema,
  uptime: z.number().nullable(),
  latencyMs: z.number().nullable(),
  days: z.array(statusDaySchema),
});

export const incidentUpdateSchema = z.object({
  state: z.enum(IncidentStateDB),
  message: z.string(),
  createdAt: z.string(),
});

export const incidentSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  impact: z.enum(IncidentImpactDB),
  state: z.enum(IncidentStateDB),
  components: z.array(componentKeySchema),
  startedAt: z.string(),
  resolvedAt: z.string().nullable(),
  updates: z.array(incidentUpdateSchema),
});

export const EXAMPLE_INCIDENT_ID = "5e6f7a8b-9c0d-4e1f-8a2b-3c4d5e6f7a8b";
