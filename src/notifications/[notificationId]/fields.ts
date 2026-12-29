import { dateSchema } from "next-vibe/core/definition/common.schema";
import {
  EndpointErrorTypes,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../i18n";

export const notificationFields = {
  id: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "list.get.response.notifications.id" as const,
    schema: z.string(),
  }),
  type: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "list.get.response.notifications.type" as const,
    schema: z.string(),
  }),
  title: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "list.get.response.notifications.title" as const,
    schema: z.string(),
  }),
  body: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "list.get.response.notifications.body" as const,
    schema: z.string().nullable(),
  }),
  link: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "list.get.response.notifications.link" as const,
    schema: z.string().nullable(),
  }),
  read: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "list.get.response.notifications.read" as const,
    schema: z.boolean(),
  }),
  createdAt: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "list.get.response.notifications.createdAt" as const,
    schema: dateSchema,
  }),
};

export const notificationRoles = [
  UserRole.CUSTOMER,
  UserRole.ADMIN,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

export const notificationExample = {
  id: "123e4567-e89b-12d3-a456-426614174000",
  type: "enums.type.taskComplete",
  title: "Weekly report finished",
  body: "Your background task is done. Open the result.",
  link: "/threads/private/123e4567-e89b-12d3-a456-426614174001",
  read: false,
  createdAt: "2026-11-08T12:00:00.000Z",
};

export const notificationErrorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title" as const,
    description: "errors.validation.description" as const,
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound.title" as const,
    description: "errors.notFound.description" as const,
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.serverError.title" as const,
    description: "errors.serverError.description" as const,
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
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict.title" as const,
    description: "errors.conflict.description" as const,
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown.title" as const,
    description: "errors.unknown.description" as const,
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsavedChanges.title" as const,
    description: "errors.unsavedChanges.description" as const,
  },
};
