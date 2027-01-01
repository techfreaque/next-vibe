/**
 * Payment Batch Export Endpoint Definition
 * POST — export an approved AP payment batch as ISO 20022 SEPA pain.001.001.03 XML (EUR) or CSV/JSON summary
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
  PaymentBatchExportFormatDB,
  PaymentBatchExportFormatOptions,
  PaymentBatchStatusDB,
} from "../../enum";
import { scopedTranslation } from "../../i18n";

const PaymentBatchExportWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PaymentBatchExportWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "bill", "payment-batch", "[batchId]", "export"],
  aliases: ["payment-batch-export"],
  title: "export.title" as const,
  titleShort: "export.titleShort" as const,
  description: "export.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "file-code" as const,
  tags: [
    "tags.payment" as const,
    "tags.bill" as const,
    "tags.ap" as const,
    "tags.paymentBatch" as const,
    "tags.sepa" as const,
  ],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  ui: { kind: "action", job: "pay-bills", scope: "company" },

  fields: customWidgetObject({
    render: PaymentBatchExportWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      batchId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "export.fields.batchId.label" as const,
        description: "export.fields.batchId.description" as const,
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("../../list/definition")).default.GET,
        labelField: "batchNumber",
      }),
      format: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "export.fields.format.label" as const,
        description: "export.fields.format.description" as const,
        options: PaymentBatchExportFormatOptions,
        schema: z.enum(PaymentBatchExportFormatDB).optional(),
      }),

      batchIdResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "export.response.batchId" as const,
        schema: z.uuid(),
      }),
      batchNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "export.response.batchNumber" as const,
        schema: z.string(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "export.response.status" as const,
        schema: z.enum(PaymentBatchStatusDB),
      }),
      formatResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "export.response.format" as const,
        schema: z.enum(PaymentBatchExportFormatDB),
      }),
      fileName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "export.response.fileName" as const,
        schema: z.string(),
      }),
      mimeType: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "export.response.mimeType" as const,
        schema: z.string(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "export.response.currency" as const,
        schema: z.string(),
      }),
      itemCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "export.response.itemCount" as const,
        schema: z.number().int().positive(),
      }),
      controlSum: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "export.response.controlSum" as const,
        schema: z.string(),
      }),
      sha256: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "export.response.sha256" as const,
        schema: z.string().regex(/^[0-9a-f]{64}$/),
      }),
      content: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "export.response.content" as const,
        hidden: true,
        schema: z.string(),
      }),
      disclaimer: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "export.response.disclaimer" as const,
        schema: z.string(),
      }),
      alreadyMade: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fileAgain.title" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      exportedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "export.response.exportedAt" as const,
        schema: z.coerce.date(),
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
    title: "export.success.title" as const,
    description: "export.success.description" as const,
  },

  examples: {
    requests: {
      default: { format: "sepa_pain001" },
    },
    urlPathParams: {
      default: { batchId: "11111111-1111-4111-8111-111111111111" },
    },
    responses: {
      default: {
        batchIdResponse: "11111111-1111-4111-8111-111111111111",
        batchNumber: "PAY-2026-0001",
        status: "EXPORTED",
        formatResponse: "sepa_pain001",
        fileName: "pay-2026-0001-pain.001.001.03.xml",
        mimeType: "application/xml;charset=utf-8",
        currency: "EUR",
        itemCount: 1,
        controlSum: "123.45",
        sha256:
          "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
        content:
          '<?xml version="1.0" encoding="UTF-8"?>\n<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.001.001.03"></Document>\n',
        disclaimer:
          "Upload the file in your online banking. Check IBANs and amounts there before you confirm.",
        alreadyMade: false,
        exportedAt: new Date("2026-12-07T11:30:00.000Z"),
      },
    },
  },
});

export type PaymentBatchExportRequestOutput = typeof POST.types.RequestOutput;
export type PaymentBatchExportUrlPathParams =
  typeof POST.types.UrlVariablesOutput;
export type PaymentBatchExportResponseOutput = typeof POST.types.ResponseOutput;

const endpoints = { POST } as const;
export default endpoints;
