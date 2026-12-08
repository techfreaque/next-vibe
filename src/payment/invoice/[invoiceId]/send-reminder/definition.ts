/** Prepare and retain a downloadable reminder for a past-due invoice. */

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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  REMINDER_DELIVERY_STATUSES,
  REMINDER_HOLD_REASONS,
  REMINDER_STAGES,
  REMINDER_STOP_REASONS,
} from "../../reminders/enum";
import { scopedTranslation } from "./i18n";

const InvoiceSendReminderWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InvoiceSendReminderWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "invoice", "[invoiceId]", "send-reminder"],
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "bell" as const,
  tags: ["tags.payment" as const, "tags.invoice" as const, "tags.ar" as const],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,

  options: {
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshInvoiceDocuments } =
          await import("@/finance/document-cache");
        await refreshInvoiceDocuments(data.logger, data.pathParams.invoiceId);
      },
    },
  },
  fields: customWidgetObject({
    render: InvoiceSendReminderWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      // URL PATH PARAMS
      invoiceId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "invoiceId.label" as const,
        description: "invoiceId.description" as const,
        schema: z.uuid(),

        listEndpoint: async () =>
          (await import("../../list/definition")).default.GET,
        labelField: "invoiceNumber",
      }),

      // REQUEST BODY
      message: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "message.label" as const,
        description: "message.description" as const,
        placeholder: "message.placeholder" as const,
        columns: 12,
        schema: z.string().max(2000).optional(),
      }),

      // RESPONSE FIELDS
      success: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.success" as const,
        schema: z.boolean(),
      }),

      draft: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.title",
        schema: z
          .object({
            id: z.uuid(),
            invoiceNumber: z.string(),
            issuerName: z.string().nullable(),
            dueDate: z.string(),
            currency: z.string(),
            amount: z.string(),
            note: z.string().nullable(),
          })
          .optional(),
      }),
      responseMessage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.message" as const,
        schema: z.string().nullable(),
      }),
      automationState: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "widget.automationTitle" as const,
        schema: z
          .object({
            policyEnabled: z.boolean(),
            customerExcluded: z.boolean(),
            holdReason: z.enum(REMINDER_HOLD_REASONS).nullable(),
            holdNote: z.string().nullable(),
            lastDeliveryStage: z.enum(REMINDER_STAGES).nullable(),
            lastDeliveryStatus: z.enum(REMINDER_DELIVERY_STATUSES).nullable(),
            lastDeliveryStopReason: z.enum(REMINDER_STOP_REASONS).nullable(),
            lastDeliverySentAt: z.string().nullable(),
          })
          .optional(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "post.errors.validation.title" as const,
      description: "post.errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "post.errors.network.title" as const,
      description: "post.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "post.errors.unauthorized.title" as const,
      description: "post.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "post.errors.forbidden.title" as const,
      description: "post.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "post.errors.notFound.title" as const,
      description: "post.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "post.errors.server.title" as const,
      description: "post.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "post.errors.unknown.title" as const,
      description: "post.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "post.errors.unsavedChanges.title" as const,
      description: "post.errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "post.errors.conflict.title" as const,
      description: "post.errors.conflict.description" as const,
    },
  },

  examples: {
    urlPathParams: {
      default: {
        invoiceId: "456e7890-e89b-12d3-a456-426614174000",
      },
    },
    requests: {
      default: {
        message: "This is a friendly reminder that your invoice is overdue.",
      },
    },
    responses: {
      default: {
        success: true,
        responseMessage: null,
        draft: {
          id: "00000000-0000-4000-8000-000000000707",
          invoiceNumber: "INV-1042",
          issuerName: "Studio Linden",
          dueDate: "2026-10-15",
          currency: "EUR",
          amount: "325.50",
          note: null,
        },
      },
    },
  },

  successTypes: {
    title: "post.success.title" as const,
    description: "post.success.description" as const,
  },
});

export type InvoiceSendReminderUrlPathParams =
  typeof POST.types.UrlVariablesOutput;
export type InvoiceSendReminderRequestInput = typeof POST.types.RequestInput;
export type InvoiceSendReminderRequestOutput = typeof POST.types.RequestOutput;
export type InvoiceSendReminderResponseInput = typeof POST.types.ResponseInput;
export type InvoiceSendReminderResponseOutput =
  typeof POST.types.ResponseOutput;

const endpoints = { POST };
export default endpoints;
