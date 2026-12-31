/** POST: tells everyone who can approve a waiting payment run, in the app. */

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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../i18n";

const PaymentBatchRemindWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PaymentBatchRemindWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "bill", "payment-batch", "[batchId]", "remind"],
  aliases: ["payment-batch-remind"],
  title: "remind.title" as const,
  titleShort: "remind.titleShort" as const,
  description: "remind.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "bell" as const,
  tags: ["tags.payment" as const, "tags.paymentBatch" as const],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  ui: { kind: "action", job: "pay-bills", scope: "company" },

  fields: customWidgetObject({
    render: PaymentBatchRemindWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      batchId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "approve.fields.batchId.label" as const,
        description: "approve.fields.batchId.description" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("../../list/definition")).default.GET,
        labelField: "batchNumber",
      }),
      reminded: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "remind.names" as const,
        schema: z.array(z.string()),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title" as const,
      description: "errors.validation.description" as const,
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
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title" as const,
      description: "errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title" as const,
      description: "errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title" as const,
      description: "errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title" as const,
      description: "errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title" as const,
      description: "errors.conflict.description" as const,
    },
  },

  successTypes: {
    title: "remind.success" as const,
    description: "remind.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { batchId: "11111111-1111-4111-8111-111111111111" },
    },
    responses: { default: { reminded: ["owner@example.com"] } },
  },
});

export type PaymentBatchRemindResponse = typeof POST.types.ResponseOutput;

const endpoints = { POST } as const;
export default endpoints;
