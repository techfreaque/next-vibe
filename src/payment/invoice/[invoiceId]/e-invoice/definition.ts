/**
 * Invoice E-Invoice Endpoint
 * GET: structured XML and missing details for an issued sales document.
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

import { UBL_FIELD_IDS } from "@/finance/e-invoice/ubl";

import { SandboxStatus } from "./enum";
import { scopedTranslation } from "./i18n";

const InvoiceEInvoiceWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InvoiceEInvoiceWidget })),
);

const exampleInvoicePath = {
  invoiceId: "456e7890-e89b-12d3-a456-426614174000",
};

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "invoice", "[invoiceId]", "e-invoice"],
  aliases: ["invoice-e-invoice"],
  title: "title" as const,
  titleShort: "titleShort" as const,
  description: "description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "file-code" as const,
  tags: [
    "tags.payment" as const,
    "tags.invoice" as const,
    "tags.eInvoice" as const,
  ],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,

  fields: customWidgetObject({
    render: InvoiceEInvoiceWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      invoiceId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "invoiceId.label" as const,
        description: "invoiceId.description" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/payment/invoice/list/definition")).default.GET,
        labelField: "invoiceNumber",
      }),

      buyerReference: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "buyerReference.label",
        description: "buyerReference.description",
        includeInCacheKey: true,
        schema: z.string().trim().max(100).optional(),
      }),
      sandbox: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "sandbox.run",
        description: "sandbox.description",
        includeInCacheKey: true,
        schema: z.boolean().optional(),
      }),
      /** How this customer is best served, worked out from who they are. */
      suggested: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.fileName",
        hidden: true,
        schema: z.enum(["xrechnung", "zugferd", "peppol"]),
      }),
      jurisdiction: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.fileName",
        hidden: true,
        schema: z.enum(["peppol", "sk-efaktura"]),
      }),
      xrechnung: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "widget.xrechnung",
        hidden: true,
        schema: z
          .object({
            fileName: z.string(),
            xml: z.string(),
            missingFields: z.array(
              z.object({ field: z.enum(UBL_FIELD_IDS), label: z.string() }),
            ),
          })
          .optional(),
      }),
      invoiceNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.invoiceNumber" as const,
        schema: z.string(),
      }),
      isCreditNote: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.isCreditNote" as const,
        schema: z.boolean(),
      }),
      fileName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.fileName" as const,
        schema: z.string(),
      }),
      ready: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.ready" as const,
        schema: z.boolean(),
      }),
      missingFields: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.missingFields" as const,
        schema: z.array(
          z.object({ field: z.enum(UBL_FIELD_IDS), label: z.string() }),
        ),
      }),
      xml: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.xml" as const,
        hidden: true,
        schema: z.string(),
      }),
      records: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.missingFields" as const,
        hidden: true,
        schema: z
          .object({
            companyId: z.uuid().nullable(),
            partnerId: z.uuid().nullable(),
            /** The parties were fixed when the invoice was issued. */
            frozen: z.boolean(),
          })
          .optional(),
      }),
      training: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "sandbox.run",
        hidden: true,
        schema: z
          .discriminatedUnion("status", [
            z.object({
              status: z.enum([
                SandboxStatus.VALIDATION_FAILED,
                SandboxStatus.RECIPIENT_UNAVAILABLE,
                SandboxStatus.REJECTED,
              ]),
            }),
            z.object({
              status: z.literal(SandboxStatus.RECEIVED),
              receiptId: z.string().regex(/^sandbox-[0-9a-f]{64}$/u),
              recipient: z.string(),
              sha256: z.hash("sha256"),
            }),
          ])
          .optional(),
      }),
      canRunSandbox: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "sandbox.run",
        hidden: true,
        schema: z.boolean(),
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

  examples: {
    requests: {
      default: {},
      withBuyerReference: { buyerReference: "PURCHASE-42" },
      training: { sandbox: true },
    },
    urlPathParams: {
      default: exampleInvoicePath,
      withBuyerReference: exampleInvoicePath,
      training: exampleInvoicePath,
    },
    responses: {
      default: {
        invoiceNumber: "2026000042",
        suggested: "peppol",
        jurisdiction: "peppol",
        isCreditNote: false,
        fileName: "invoice-2026000042.xml",
        ready: false,
        canRunSandbox: true,
        missingFields: [{ field: "BT-48", label: "Customer VAT ID" }],
        xml: '<?xml version="1.0" encoding="UTF-8"?>\n<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"></Invoice>\n',
      },
      training: {
        invoiceNumber: "2026000042",
        suggested: "peppol",
        jurisdiction: "peppol",
        isCreditNote: false,
        fileName: "invoice-2026000042.xml",
        ready: false,
        canRunSandbox: true,
        missingFields: [
          { field: "BT-49", label: "Customer electronic address" },
        ],
        xml: '<?xml version="1.0" encoding="UTF-8"?>\n<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"></Invoice>\n',
        training: { status: SandboxStatus.VALIDATION_FAILED },
      },
    },
  },

  successTypes: {
    title: "success.title" as const,
    description: "success.description" as const,
  },
});

export type InvoiceEInvoiceRequestOutput = typeof GET.types.RequestOutput;
export type InvoiceEInvoiceUrlPathParams = typeof GET.types.UrlVariablesOutput;
export type InvoiceEInvoiceResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
