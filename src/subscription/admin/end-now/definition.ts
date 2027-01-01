import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const EndSubscriptionWidget = lazyWidget(() => import("./widget"));

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["subscription", "admin", "end-now"],
  aliases: ["subscription-end-now"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST],
  requiresConfirmation: true,

  title: "title",
  titleShort: "action",
  description: "description",
  category: "subscriptions",
  subCategory: "Management",
  icon: "x-circle",
  tags: ["title"],

  fields: customWidgetObject({
    render: EndSubscriptionWidget,
    noFormElement: true,
    usage: { request: "data", response: true },
    children: {
      subscriptionId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "subscriptionId",
        schema: z.uuid(),
      }),
      paymentId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "paymentId",
        schema: z.uuid(),
      }),
      endedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.DATETIME,
        label: "endedAt",
        schema: z.coerce.date(),
      }),
      endedSubscriptionId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "subscriptionId",
        schema: z.uuid(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized",
      description: "errors.forbidden",
    },
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation",
      description: "errors.validation",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden",
      description: "errors.forbidden",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound",
      description: "errors.notFound",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict",
      description: "errors.conflict",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server",
      description: "errors.server",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.provider",
      description: "errors.provider",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsaved",
      description: "errors.unsaved",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.server",
      description: "errors.server",
    },
  },

  successTypes: { title: "ended", description: "ended" },
  examples: {
    requests: {
      default: {
        subscriptionId: "550e8400-e29b-41d4-a716-446655440000",
        paymentId: "550e8400-e29b-41d4-a716-446655440001",
      },
    },
    responses: {
      default: {
        endedSubscriptionId: "550e8400-e29b-41d4-a716-446655440000",
        endedAt: new Date("2026-12-01T10:00:00Z"),
      },
    },
  },
});

export type EndSubscriptionRequest = typeof POST.types.RequestOutput;
export type EndSubscriptionResponse = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
