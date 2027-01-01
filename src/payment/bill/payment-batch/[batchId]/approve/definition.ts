/**
 * Payment Batch Approve Endpoint Definition
 * POST — maker-checker approval, rejection, or cancellation of a prepared payment batch
 */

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
  PaymentBatchApprovalActionDB,
  PaymentBatchApprovalActionOptions,
  PaymentRunStageDB,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import { refreshPaymentRun } from "../shared/refresh";

const PaymentBatchApproveWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PaymentBatchApproveWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "bill", "payment-batch", "[batchId]", "approve"],
  aliases: ["payment-batch-approve"],
  title: "approve.title" as const,
  titleShort: "approve.titleShort" as const,
  description: "approve.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "check-circle" as const,
  tags: [
    "tags.payment" as const,
    "tags.bill" as const,
    "tags.ap" as const,
    "tags.paymentBatch" as const,
  ],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  ui: { kind: "action", job: "pay-bills", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: { onSuccess: ({ logger }) => refreshPaymentRun(logger) },
  },

  fields: customWidgetObject({
    render: PaymentBatchApproveWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      batchId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "approve.fields.batchId.label" as const,
        description: "approve.fields.batchId.description" as const,
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("../../list/definition")).default.GET,
        labelField: "batchNumber",
      }),
      action: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "approve.fields.action.label" as const,
        description: "approve.fields.action.description" as const,
        options: PaymentBatchApprovalActionOptions,
        schema: z.enum(PaymentBatchApprovalActionDB),
      }),
      expectedRevision: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "approve.fields.expectedRevision.label" as const,
        description: "approve.fields.expectedRevision.description" as const,
        schema: z.coerce.number().int().min(1),
      }),
      note: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "approve.fields.note.label" as const,
        description: "approve.fields.note.description" as const,
        placeholder: "approve.fields.note.placeholder" as const,
        schema: z.string().trim().max(500).optional(),
      }),
      paidOn: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "approve.fields.paidOn.label" as const,
        description: "approve.fields.paidOn.description" as const,
        schema: z.iso.date().optional(),
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "approve.response.id" as const,
        schema: z.uuid(),
      }),
      batchNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "approve.response.batchNumber" as const,
        schema: z.string(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "approve.response.status" as const,
        schema: z.enum(PaymentRunStageDB),
      }),
      revision: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "approve.response.revision" as const,
        schema: z.number().int().min(1),
      }),
      approvedByUserId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "approve.response.approvedByUserId" as const,
        schema: z.uuid().nullable(),
      }),
      approvedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "approve.response.approvedAt" as const,
        schema: z.coerce.date().nullable(),
      }),
      approvalNote: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "approve.response.approvalNote" as const,
        schema: z.string().nullable(),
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
    title: "approve.success.title" as const,
    description: "approve.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        action: "approve",
        expectedRevision: 1,
        note: "Verified supplier IBANs and approved bill totals",
      },
    },
    urlPathParams: {
      default: { batchId: "11111111-1111-4111-8111-111111111111" },
    },
    responses: {
      default: {
        id: "11111111-1111-4111-8111-111111111111",
        batchNumber: "PAY-2026-0001",
        status: "APPROVED",
        revision: 2,
        approvedByUserId: "99999999-9999-4999-8999-999999999999",
        approvedAt: new Date("2026-12-07T11:00:00.000Z"),
        approvalNote: "Verified supplier IBANs and approved bill totals",
      },
    },
  },
});

export type PaymentBatchApproveRequestOutput = typeof POST.types.RequestOutput;
export type PaymentBatchApproveUrlPathParams =
  typeof POST.types.UrlVariablesOutput;
export type PaymentBatchApproveResponseOutput =
  typeof POST.types.ResponseOutput;

const endpoints = { POST } as const;
export default endpoints;
