/**
 * WebSocket upgrade ticket: a short-lived, single-use credential a browser
 * puts in the upgrade URL when its WebSocket requests carry no cookies.
 */

import { z } from "zod";

import { createEndpoint } from "../../core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "../../core/definition/enums";
import { UserRole } from "../../identity/roles/enum";
import {
  objectField,
  requestField,
  responseField,
} from "../../unified-ui/_shared/utils-i18n";
import { scopedTranslation } from "./i18n";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  // Minting another single-use ticket changes nothing.
  resendSafe: true,
  path: ["vibe", "realtime", "ws-ticket"],
  aliases: ["ws-ticket"],
  title: "wsTicket.post.title" as const,
  titleShort: "wsTicket.post.titleShort" as const,
  description: "wsTicket.post.description" as const,
  icon: "radio",
  category: "devTools",
  subCategory: "remoteInstances",
  tags: ["tags.realtime" as const],
  allowedRoles: [
    UserRole.PUBLIC,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
    UserRole.ADMIN,
  ] as const,

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.GRID,
    columns: 12,
    usage: { request: "data", response: true } as const,
    children: {
      reason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        columns: 12,
        schema: z.enum(["cookieless-upgrade"]),
      }),
      ticket: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.string().min(1),
      }),
      expiresInSeconds: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.number().int().positive(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "wsTicket.post.errors.validation.title" as const,
      description: "wsTicket.post.errors.validation.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "wsTicket.post.errors.unauthorized.title" as const,
      description: "wsTicket.post.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "wsTicket.post.errors.internal.title" as const,
      description: "wsTicket.post.errors.internal.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "wsTicket.post.errors.forbidden.title" as const,
      description: "wsTicket.post.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "wsTicket.post.errors.notFound.title" as const,
      description: "wsTicket.post.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "wsTicket.post.errors.network.title" as const,
      description: "wsTicket.post.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "wsTicket.post.errors.unknown.title" as const,
      description: "wsTicket.post.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "wsTicket.post.errors.unsaved.title" as const,
      description: "wsTicket.post.errors.unsaved.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "wsTicket.post.errors.conflict.title" as const,
      description: "wsTicket.post.errors.conflict.description" as const,
    },
  },

  successTypes: {
    title: "wsTicket.post.success.title" as const,
    description: "wsTicket.post.success.description" as const,
  },

  examples: {
    requests: { default: { reason: "cookieless-upgrade" } },
    responses: {
      default: { ticket: "eyJhbGciOiJIUzI1NiJ9.example", expiresInSeconds: 60 },
    },
  },
});

export const endpoints = { POST };

export type WsTicketRequestOutput = typeof POST.types.RequestOutput;
export type WsTicketResponseOutput = typeof POST.types.ResponseOutput;

export default endpoints;
