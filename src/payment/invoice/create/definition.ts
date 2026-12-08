/**
 * Create AR Invoice Endpoint
 * Creates a new accounts receivable invoice in DRAFT status
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";
import { VatTreatment, VatTreatmentDB } from "@/tax/compliance/enum";

import { scopedTranslation } from "./i18n";

const InvoiceCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InvoiceCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "invoice", "create"],
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "file-plus" as const,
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
        await refreshInvoiceDocuments(data.logger);
      },
    },
  },

  fields: customWidgetObject({
    render: InvoiceCreateWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      // REQUEST FIELDS
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "companyId.label" as const,
        description: "companyId.description" as const,
        columns: 12,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),

      partnerId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "partnerId.label" as const,
        description: "partnerId.description" as const,
        columns: 12,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/contacts/partner/list/definition")).default.GET,
        labelField: "name",
      }),

      paymentTermsId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "paymentTermsId.label" as const,
        description: "paymentTermsId.description" as const,
        columns: 12,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/payment/payment-terms/list/definition")).default.GET,
        labelField: "name",
      }),

      customerId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "customerId.label" as const,
        description: "customerId.description" as const,
        columns: 12,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/users/list/definition")).default.GET,
        labelField: "privateName",
      }),

      dueDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATETIME,
        label: "dueDate.label" as const,
        description: "dueDate.description" as const,
        placeholder: "dueDate.placeholder" as const,
        columns: 6,
        schema: dateSchema.optional(),
      }),

      supplyDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "supplyDate.label" as const,
        description: "supplyDate.description" as const,
        columns: 6,
        schema: accountingDateSchema.optional(),
      }),

      vatTreatment: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "vatTreatment.label" as const,
        description: "vatTreatment.description" as const,
        columns: 6,
        options: [
          {
            value: VatTreatment.DOMESTIC,
            label: "vatTreatment.options.DOMESTIC" as const,
          },
          {
            value: VatTreatment.REVERSE_CHARGE_DOMESTIC,
            label: "vatTreatment.options.REVERSE_CHARGE_DOMESTIC" as const,
          },
          {
            value: VatTreatment.EU_SERVICES_REVERSE_CHARGE,
            label: "vatTreatment.options.EU_SERVICES_REVERSE_CHARGE" as const,
          },
          {
            value: VatTreatment.EU_GOODS_EXEMPT,
            label: "vatTreatment.options.EU_GOODS_EXEMPT" as const,
          },
          {
            value: VatTreatment.EU_TRIANGULAR,
            label: "vatTreatment.options.EU_TRIANGULAR",
          },
          {
            value: VatTreatment.EXPORT_EXEMPT,
            label: "vatTreatment.options.EXPORT_EXEMPT" as const,
          },
          {
            value: VatTreatment.EXEMPT,
            label: "vatTreatment.options.EXEMPT" as const,
          },
        ],
        schema: z.enum(VatTreatmentDB).optional(),
      }),

      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        options: CurrenciesArr.map((value) => ({
          value,
          label: "currency.code",
          labelParams: { code: value },
        })),
        label: "currency.label" as const,
        description: "currency.description" as const,
        placeholder: "currency.placeholder" as const,
        columns: 6,
        schema: z.enum(CurrenciesArr).optional(),
      }),

      lineItems: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.widget.items",
        description: "post.widget.itemsDescription",
        schema: z
          .array(
            z.object({
              description: z.string().trim().min(1).max(500),
              quantity: z.number().min(0.0001).max(99_999_999),
              unitPrice: z.number().nonnegative().max(99_999_999),
              taxRate: z.number().min(0).max(1),
              revenueAccountId: z.uuid().optional(),
              dimensionId: z.uuid().optional(),
            }),
          )
          .max(100)
          .optional(),
      }),

      notes: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "notes.label" as const,
        description: "notes.description" as const,
        placeholder: "notes.placeholder" as const,
        columns: 12,
        schema: z.string().max(2000).optional().meta({ adminAdvanced: true }),
      }),

      // RESPONSE FIELDS
      success: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.success" as const,
        schema: z.boolean(),
      }),

      message: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.message" as const,
        schema: z.string().nullable(),
      }),

      invoice: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "post.response.invoice.title" as const,
        description: "post.response.invoice.subtitle" as const,
        layoutType: LayoutType.GRID,
        columns: 12,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.invoice.id" as const,
            schema: z.uuid(),
          }),
          companyId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.invoice.companyId" as const,
            schema: z.uuid().nullable(),
          }),
          customerId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.invoice.customerId" as const,
            schema: z.uuid().nullable(),
          }),
          partnerId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "partnerId.label" as const,
            schema: z.uuid().nullable().optional(),
          }),
          invoiceSequenceNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.invoice.invoiceSequenceNumber" as const,
            schema: z.number().nullable(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.invoice.currency" as const,
            schema: z.string(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.invoice.status" as const,
            schema: z.string(),
          }),
          dueDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.invoice.dueDate" as const,
            schema: dateSchema.nullable(),
          }),
          notes: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.invoice.notes" as const,
            schema: z.string().nullable(),
          }),
          amount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.invoice.amount" as const,
            schema: z.string(),
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.invoice.createdAt" as const,
            schema: dateSchema,
          }),
          updatedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.invoice.updatedAt" as const,
            schema: dateSchema,
          }),
        },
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
    requests: {
      default: {
        companyId: "00000000-0000-0000-0000-000000000001",
        customerId: "00000000-0000-0000-0000-000000000002",
        currency: "EUR",
        dueDate: "2024-02-01",
        notes: "Payment terms: 30 days",
      },
    },
    responses: {
      default: {
        success: true,
        message: null,
        invoice: {
          id: "789e0123-e89b-12d3-a456-426614174000",
          companyId: "00000000-0000-0000-0000-000000000001",
          customerId: "00000000-0000-0000-0000-000000000002",
          invoiceSequenceNumber: 1,
          currency: "EUR",
          status: "DRAFT",
          dueDate: "2024-02-01T00:00:00.000Z",
          notes: "Payment terms: 30 days",
          amount: "0",
          createdAt: "2024-01-01T00:00:00.000Z",
          updatedAt: "2024-01-01T00:00:00.000Z",
        },
      },
    },
  },

  successTypes: {
    title: "post.success.title" as const,
    description: "post.success.description" as const,
  },
});

export type InvoiceCreateRequestInput = typeof POST.types.RequestInput;
export type InvoiceCreateRequestOutput = typeof POST.types.RequestOutput;
export type InvoiceCreateResponseInput = typeof POST.types.ResponseInput;
export type InvoiceCreateResponseOutput = typeof POST.types.ResponseOutput;

const endpoints = { POST };
export default endpoints;
