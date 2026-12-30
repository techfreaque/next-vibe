/**
 * AP Bill Create Endpoint Definition
 * POST — record a new supplier bill (Accounts Payable)
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { MAX_ORIGINAL_BASE64_LENGTH } from "@/finance/document-archive/limits";

import { BillStatus, BillStatusDB, BillStatusOptions } from "../../enum";
import { scopedTranslation } from "./i18n";

const BillCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.BillCreateWidget })),
);

const { POST: createBill } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "bill", "create"],
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "file" as const,
  tags: ["tags.payment" as const, "tags.bill" as const, "tags.ap" as const],
  allowedRoles: [UserRole.ADMIN, UserRole.CUSTOMER] as const,
  ui: { kind: "action", job: "pay-bills", scope: "company" },

  options: {
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshBillDocuments } =
          await import("@/finance/document-cache");
        await refreshBillDocuments(data.logger);
      },
    },
  },

  fields: customWidgetObject({
    render: BillCreateWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      // REQUEST FIELDS
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "companyId.label" as const,
        description: "companyId.description" as const,
        columns: 12,
        schema: z.string().uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),

      original: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "post.widget.original",
        schema: z
          .object({
            filename: z.string().min(1).max(145),
            file: z.string().min(1).max(MAX_ORIGINAL_BASE64_LENGTH),
          })
          .optional(),
      }),

      vendorId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "vendorId.label",
        description: "vendorId.description",
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/purchasing/vendor/list/definition")).default.GET,
        labelField: "name",
      }),

      purchaseOrderId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "purchaseOrderId.label",
        description: "purchaseOrderId.description",
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/purchasing/order/list/definition")).default.GET,
        labelField: "poNumber",
      }),

      supplierName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "supplierName.label" as const,
        description: "supplierName.description" as const,
        placeholder: "supplierName.placeholder" as const,
        columns: 8,
        schema: z.string().trim().min(1).max(255).optional(),
      }),

      supplierVatNumber: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "supplierVatNumber.label" as const,
        description: "supplierVatNumber.description" as const,
        placeholder: "supplierVatNumber.placeholder" as const,
        columns: 4,
        schema: z.string().optional(),
      }),

      billNumber: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "billNumber.label" as const,
        description: "billNumber.description" as const,
        placeholder: "billNumber.placeholder" as const,
        columns: 6,
        schema: z.string().optional(),
      }),

      billDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATETIME,
        label: "billDate.label" as const,
        description: "billDate.description" as const,
        placeholder: "billDate.placeholder" as const,
        columns: 6,
        schema: dateSchema.optional(),
      }),

      dueDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATETIME,
        label: "dueDate.label" as const,
        description: "dueDate.description" as const,
        placeholder: "dueDate.placeholder" as const,
        columns: 6,
        schema: dateSchema.nullable().optional(),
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
        schema: z.enum(CurrenciesArr).default("EUR"),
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
              quantity: z.number().min(0.0001).max(99_999_999.9999).default(1),
              unitPrice: z.number().nonnegative().max(99_999_999.9999),
              taxRate: z.number().min(0).max(1).default(0),
              productId: z.uuid().optional(),
              expenseAccountId: z.uuid().optional(),
              purchaseOrderLineId: z.uuid().optional(),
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
        schema: z.string().optional().meta({ adminAdvanced: true }),
      }),

      // RESPONSE FIELDS
      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.id" as const,
        schema: z.uuid(),
      }),

      companyIdResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.companyId" as const,
        schema: z.uuid(),
      }),

      supplierNameResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.supplierName" as const,
        schema: z.string(),
      }),

      billNumberResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.billNumber" as const,
        schema: z.string().nullable(),
      }),

      status: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        enumOptions: BillStatusOptions,
        schema: z.enum(BillStatusDB),
      }),

      subtotal: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.subtotal" as const,
        schema: z.number(),
      }),

      taxAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.taxAmount" as const,
        schema: z.number(),
      }),

      currencyResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.currency",
        schema: z.enum(CurrenciesArr).optional(),
      }),

      total: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.total" as const,
        schema: z.number(),
      }),

      createdAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.createdAt" as const,
        schema: z.coerce.date(),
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

  successTypes: {
    title: "post.success.title" as const,
    description: "post.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        supplierName: "Acme GmbH",
        supplierVatNumber: "DE123456789",
        billNumber: "INV-2024-001",
        billDate: "2024-01-15T00:00:00Z",
        dueDate: "2024-02-15T00:00:00Z",
        currency: "EUR",
        notes: "Monthly services",
        lineItems: [
          {
            description: "Maintenance",
            quantity: 2,
            unitPrice: 50,
            taxRate: 0.19,
          },
        ],
      },
    },
    responses: {
      default: {
        id: "456e7890-e89b-12d3-a456-426614174000",
        companyIdResponse: "00000000-0000-4000-8000-000000000001",
        supplierNameResponse: "Acme GmbH",
        billNumberResponse: "INV-2024-001",
        status: BillStatus.DRAFT,
        subtotal: 100,
        taxAmount: 19,
        total: 119,
        currencyResponse: "EUR",
        createdAt: new Date("2024-01-15T00:00:00.000Z"),
      },
    },
  },
});

const POST: typeof createBill = {
  ...createBill,
  formSchema: createBill.formSchema.refine(
    (data) => Boolean(data.vendorId || data.supplierName),
    { path: ["supplierName"], message: "post.widget.supplierMissing" },
  ),
};

export type BillCreateRequestInput = typeof POST.types.RequestInput;
export type BillCreateRequestOutput = typeof POST.types.RequestOutput;
export type BillCreateResponseInput = typeof POST.types.ResponseInput;
export type BillCreateResponseOutput = typeof POST.types.ResponseOutput;

const endpoints = { POST };
export default endpoints;
