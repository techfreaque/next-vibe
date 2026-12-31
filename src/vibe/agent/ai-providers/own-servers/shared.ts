import { EndpointErrorTypes } from "next-vibe/core/definition/enums";

const invalid = {
  title: "errors.invalid",
  description: "errors.invalid",
} as const;
const failed = {
  title: "errors.failed",
  description: "errors.failed",
} as const;
const adminsOnly = {
  title: "errors.adminsOnly",
  description: "errors.adminsOnly",
} as const;

export const ownServerErrorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: invalid,
  [EndpointErrorTypes.NETWORK_ERROR]: failed,
  [EndpointErrorTypes.UNAUTHORIZED]: adminsOnly,
  [EndpointErrorTypes.FORBIDDEN]: adminsOnly,
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.noServer",
    description: "errors.noServer",
  },
  [EndpointErrorTypes.SERVER_ERROR]: failed,
  [EndpointErrorTypes.UNKNOWN_ERROR]: failed,
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsaved",
    description: "errors.unsaved",
  },
  [EndpointErrorTypes.CONFLICT]: invalid,
} as const;
