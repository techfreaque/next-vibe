import { EndpointErrorTypes } from "next-vibe/core/definition/enums";

export const noticeErrorTypes = {
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.forbidden",
    description: "errors.forbidden",
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden",
    description: "errors.forbidden",
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.missing",
    description: "errors.missing",
  },
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.noMail",
    description: "errors.noMail",
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict",
    description: "errors.conflict",
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.failed",
    description: "errors.failed",
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.failed",
    description: "errors.failed",
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.failed",
    description: "errors.failed",
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.failed",
    description: "errors.failed",
  },
} as const;
