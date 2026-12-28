/**
 * Card form: pays an open Whop checkout with the token of the payment fields.
 * Only the form on /checkout/[checkoutId] calls this.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "providers", "whop", "card-form"],
  title: "endpointTitle",
  titleShort: "endpointTitle",
  description: "description",
  category: "payments",
  subCategory: "Transactions",
  icon: "credit-card",
  tags: ["endpointTitle"],
  allowedRoles: [
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.CLI_OFF,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
    UserRole.SKILL_OFF,
  ],
  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "endpointTitle",
    description: "description",
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      checkoutId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "title",
        schema: z.string().regex(/^ch_[A-Za-z0-9_]+$/u),
      }),
      confirmationToken: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "endpointTitle",
        schema: z.string().regex(/^ctok_[A-Za-z0-9_]+$/u),
      }),
      paymentId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "paid",
        schema: z.string(),
      }),
      paid: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "paid",
        schema: z.boolean(),
      }),
      clientSecret: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "endpointTitle",
        schema: z.string().nullable(),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "endpointTitle",
      description: "notStarted",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "endpointTitle",
      description: "closed",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "endpointTitle",
      description: "signIn",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "endpointTitle",
      description: "signIn",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "endpointTitle",
      description: "notStarted",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "endpointTitle",
      description: "notStarted",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "endpointTitle",
      description: "notStarted",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "endpointTitle",
      description: "notStarted",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "endpointTitle",
      description: "closed",
    },
  },
  successTypes: { title: "endpointTitle", description: "paid" },
  examples: {
    requests: {
      default: { checkoutId: "ch_example", confirmationToken: "ctok_example" },
    },
    responses: {
      default: { paymentId: "pay_example", paid: true, clientSecret: null },
    },
  },
});

export type CardFormPayRequest = typeof POST.types.RequestOutput;
export type CardFormPayResponse = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
