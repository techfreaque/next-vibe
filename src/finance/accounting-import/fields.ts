import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";

import { scopedTranslation } from "./i18n";

export const exampleCompany = "00000000-0000-4000-8000-000000000001";
export const exampleBill = "00000000-0000-4000-8000-000000000002";

export const common = {
  scopedTranslation,
  category: "finance",
  tags: ["title"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
    UserRole.SKILL_OFF,
  ],
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.format",
      description: "errors.format",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.forbidden",
      description: "errors.forbidden",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden",
      description: "errors.forbidden",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.review",
      description: "errors.review",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict",
      description: "errors.conflict",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.server",
      description: "errors.server",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server",
      description: "errors.server",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.server",
      description: "errors.server",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.review",
      description: "errors.review",
    },
  },
} as const;
