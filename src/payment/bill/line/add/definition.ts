/**
 * AP Bill Line Add Endpoint Definition
 * POST — add a line item to a draft bill, auto-calculating tax and totals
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
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const BillLineAddWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.BillLineAddWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "bill", "line", "add"],
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "plus" as const,
  tags: ["tags.payment" as const, "tags.bill" as const, "tags.ap" as const],
  allowedRoles: [UserRole.ADMIN, UserRole.CUSTOMER] as const,
  ui: { kind: "action", job: "pay-bills", scope: "company" },

  options: {
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshBillDocuments } =
          await import("@/finance/document-cache");
        await refreshBillDocuments(data.logger, data.requestData.billId);
      },
    },
  },

  fields: customWidgetObject({
    render: BillLineAddWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      // REQUEST FIELDS
      billId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async () =>
          (await import("@/payment/bill/list/definition")).default.GET,
        labelField: "billNumber",
        label: "billId.label" as const,
        description: "billId.description" as const,
        placeholder: "billId.placeholder" as const,
        columns: 12,
        schema: z.string().uuid(),
      }),

      description: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "description.label" as const,
        description: "description.description" as const,
        placeholder: "description.placeholder" as const,
        columns: 12,
        schema: z.string().min(1).max(500),
      }),

      productId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async () =>
          (await import("@/products/catalog/list/definition")).default.GET,
        labelField: "name",
        label: "productId.label" as const,
        description: "productId.description" as const,
        placeholder: "productId.placeholder" as const,
        columns: 12,
        schema: z.string().uuid().optional(),
      }),

      quantity: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "quantity.label" as const,
        description: "quantity.description" as const,
        placeholder: "quantity.placeholder" as const,
        columns: 4,
        schema: z.coerce.number().positive().default(1),
      }),

      unitPrice: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "unitPrice.label" as const,
        description: "unitPrice.description" as const,
        placeholder: "unitPrice.placeholder" as const,
        columns: 4,
        schema: z.coerce.number().nonnegative(),
      }),

      taxRate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "percent",
        label: "taxRate.label" as const,
        description: "taxRate.description" as const,
        placeholder: "taxRate.placeholder" as const,
        columns: 4,
        schema: z.coerce.number().min(0).max(1).default(0),
      }),

      expenseAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async () =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
        label: "expenseAccountId.label" as const,
        description: "expenseAccountId.description" as const,
        placeholder: "expenseAccountId.placeholder" as const,
        columns: 12,
        schema: z.string().uuid().optional(),
      }),

      dimensionId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async () =>
          (await import("@/chart-of-accounts/dimensions/manage/definition"))
            .default.GET,
        labelField: "name",
        label: "dimensionId.label" as const,
        description: "dimensionId.description" as const,
        placeholder: "dimensionId.placeholder" as const,
        emptyLabel: "dimensionId.placeholder" as const,
        columns: 12,
        schema: z.uuid().optional(),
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

      line: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "post.response.line.title" as const,
        description: "post.response.line.subtitle" as const,
        layoutType: LayoutType.GRID,
        columns: 12,
        usage: { response: true },
        children: {
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.currency",
            schema: z.string().optional(),
          }),
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.id" as const,
            schema: z.uuid(),
          }),
          billId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.billId" as const,
            schema: z.uuid(),
          }),
          description: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.lineDescription" as const,
            schema: z.string(),
          }),
          productId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.productId" as const,
            schema: z.uuid().nullable(),
          }),
          quantity: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.quantity" as const,
            schema: z.number(),
          }),
          unitPrice: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.unitPrice" as const,
            schema: z.number(),
          }),
          taxRate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.taxRate" as const,
            schema: z.number(),
          }),
          taxAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.taxAmount" as const,
            schema: z.number(),
          }),
          lineTotal: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.lineTotal" as const,
            schema: z.number(),
          }),
          expenseAccountId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.expenseAccountId" as const,
            schema: z.uuid().nullable(),
          }),
          dimensionId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "dimensionId.label" as const,
            schema: z.uuid().nullable(),
          }),
          sortOrder: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.sortOrder" as const,
            schema: z.number().nullable(),
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.createdAt" as const,
            schema: dateSchema,
          }),
          updatedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.updatedAt" as const,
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

  successTypes: {
    title: "post.success.title" as const,
    description: "post.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        billId: "456e7890-e89b-12d3-a456-426614174000",
        description: "Office supplies Q1",
        quantity: 1,
        unitPrice: 1000,
        taxRate: 0.19,
      },
    },
    responses: {
      default: {
        success: true,
        message: null,
        line: {
          id: "789e0123-e89b-12d3-a456-426614174000",
          billId: "456e7890-e89b-12d3-a456-426614174000",
          description: "Office supplies Q1",
          productId: null,
          quantity: 1,
          unitPrice: 1000,
          taxRate: 0.19,
          taxAmount: 190,
          lineTotal: 1190,
          expenseAccountId: null,
          dimensionId: null,
          sortOrder: 0,
          createdAt: "2024-01-15T00:00:00Z",
          updatedAt: "2024-01-15T00:00:00Z",
        },
      },
    },
  },
});

export type BillLineAddRequestInput = typeof POST.types.RequestInput;
export type BillLineAddRequestOutput = typeof POST.types.RequestOutput;
export type BillLineAddResponseOutput = typeof POST.types.ResponseOutput;

const endpoints = { POST };
export default endpoints;
