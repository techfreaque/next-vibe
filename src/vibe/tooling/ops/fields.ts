import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";

const operationError = { title: "error", description: "error" } as const;

export const opsErrorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: operationError,
  [EndpointErrorTypes.NETWORK_ERROR]: operationError,
  [EndpointErrorTypes.UNAUTHORIZED]: operationError,
  [EndpointErrorTypes.FORBIDDEN]: operationError,
  [EndpointErrorTypes.NOT_FOUND]: operationError,
  [EndpointErrorTypes.SERVER_ERROR]: operationError,
  [EndpointErrorTypes.UNKNOWN_ERROR]: operationError,
  [EndpointErrorTypes.UNSAVED_CHANGES]: operationError,
  [EndpointErrorTypes.CONFLICT]: operationError,
} as const;

export const opsRoles = [UserRole.ADMIN, UserRole.MCP_VISIBLE] as const;
