import {
  EndpointErrorTypes,
  FieldDataType,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { isValidAgentName } from "./constants";
import { scopedTranslation } from "./i18n";

/** Everyone with an account, for the runs they started. */
export const agentRoles = [
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
  UserRole.ADMIN,
  UserRole.MCP_VISIBLE,
] as const;

const nameFieldConfig = {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.TEXT,
  label: "agent.name.label",
  description: "agent.name.description",
} as const;

/** An agent's name, or the id of its chat. */
const nameSchema = z.string().trim().refine(isValidAgentName);

export const requiredAgentField = requestField(scopedTranslation, {
  ...nameFieldConfig,
  schema: nameSchema,
});

export const optionalAgentField = requestField(scopedTranslation, {
  ...nameFieldConfig,
  schema: nameSchema.optional(),
});

export const agentErrorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "agent.errors.validation.title",
    description: "agent.errors.validation.description",
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "agent.errors.unauthorized.title",
    description: "agent.errors.unauthorized.description",
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "agent.errors.internal.title",
    description: "agent.errors.internal.description",
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "agent.errors.forbidden.title",
    description: "agent.errors.forbidden.description",
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "agent.errors.notFound.title",
    description: "agent.errors.notFound.description",
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "agent.errors.network.title",
    description: "agent.errors.network.description",
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "agent.errors.unknown.title",
    description: "agent.errors.unknown.description",
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "agent.errors.unsaved.title",
    description: "agent.errors.unsaved.description",
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "agent.errors.conflict.title",
    description: "agent.errors.conflict.description",
  },
} as const;
