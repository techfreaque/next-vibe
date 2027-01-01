import { EndpointErrorTypes } from "next-vibe/core/definition/enums";

export const cancellationAnswerErrors = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "error.title",
    description: "error.invalid",
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "error.title",
    description: "error.network",
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "error.title",
    description: "error.signIn",
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "error.title",
    description: "error.signIn",
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "page.notCanceled",
    description: "error.notFound",
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "error.title",
    description: "error.server",
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "error.title",
    description: "error.server",
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "error.title",
    description: "error.server",
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "error.title",
    description: "error.server",
  },
} as const;
