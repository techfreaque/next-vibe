/**
 * Payment Batch List Endpoint Definition
 * GET — list company-scoped AP payment batches with status/currency filters and pagination
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import paymentBatchGet from "../[batchId]/get/definition";
import { PaymentBatchStatusOptions, PaymentRunStageDB } from "../enum";
import { scopedTranslation } from "../i18n";

const PaymentBatchListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PaymentBatchListWidget })),
);

const PaymentBatchListControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PaymentBatchListControls })),
);

const fields = customWidgetObject({
  render: PaymentBatchListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "list.fields.companyId.label" as const,
      description: "list.fields.companyId.description" as const,
      schema: z.uuid().optional(),
      includeInCacheKey: true,
      listEndpoint: async () =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
    }),
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "list.search.label" as const,
      placeholder: "list.search.placeholder" as const,
      description: "list.search.description" as const,
      includeInCacheKey: true,
      schema: z.string().trim().max(160).optional(),
    }),
    billIds: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TAGS,
      label: "list.fields.billIds.label" as const,
      description: "list.fields.billIds.description" as const,
      hidden: true,
      includeInCacheKey: true,
      schema: z.array(z.uuid()).max(200).optional(),
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "list.fields.status.label" as const,
      description: "list.fields.status.description" as const,
      placeholder: "list.fields.status.placeholder" as const,
      options: PaymentBatchStatusOptions,
      includeInCacheKey: true,
      schema: z.enum(PaymentRunStageDB).optional(),
    }),
    currency: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.CURRENCY_SELECT,
      label: "list.fields.currency.label" as const,
      description: "list.fields.currency.description" as const,
      placeholder: "list.fields.currency.placeholder" as const,
      includeInCacheKey: true,
      schema: z
        .string()
        .trim()
        .toUpperCase()
        .regex(/^[A-Z]{3}$/)
        .optional(),
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "list.fields.page.label" as const,
      description: "list.fields.page.description" as const,
      includeInCacheKey: true,
      schema: z.coerce.number().int().min(1).default(1),
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "list.fields.pageSize.label" as const,
      description: "list.fields.pageSize.description" as const,
      includeInCacheKey: true,
      schema: z.coerce.number().int().min(1).max(100).default(20),
    }),

    totalCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.response.totalCount" as const,
      schema: z.number().int().nonnegative(),
    }),
    currentPage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.fields.page.label" as const,
      schema: z.number().int().min(1),
    }),
    pageSizeApplied: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.fields.pageSize.label" as const,
      schema: z.number().int().min(1),
    }),
    pageCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.fields.page.label" as const,
      schema: z.number().int().min(1),
    }),
    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.fields.companyId.label" as const,
      schema: z.uuid().nullable(),
    }),
    selectedCompanyName: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.fields.companyId.label" as const,
      schema: z.string().nullable(),
    }),
    canPrepare: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
    }),
    batches: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID_2_COLUMNS,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.uuid(),
          }),
          companyId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.uuid(),
          }),
          companyName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.fields.companyId.label" as const,
            schema: z.string().nullable(),
          }),
          batchNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.batchNumber" as const,
            schema: z.string(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "list.response.status" as const,
            options: PaymentBatchStatusOptions,
            schema: z.enum(PaymentRunStageDB),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.currency" as const,
            hidden: true,
            schema: z.string(),
          }),
          debtorName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.debtorName" as const,
            schema: z.string(),
          }),
          debtorIban: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.debtorIban" as const,
            schema: z.string(),
          }),
          suppliers: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.suppliers" as const,
            schema: z.string(),
          }),
          requestedExecutionDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.requestedExecutionDate" as const,
            schema: z.string(),
          }),
          isPayDayOver: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "payDay.short" as const,
            schema: z.boolean(),
          }),
          /** Bills that hold an open run back. */
          toClear: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.number().int().nonnegative(),
          }),
          paidAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.coerce.date().nullable(),
          }),
          itemCount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.itemCount" as const,
            schema: z.number().int().nonnegative(),
          }),
          controlSum: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.controlSum" as const,
            schema: z.string(),
          }),
          preparedByUserId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.uuid(),
          }),
          approvedByUserId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          approvedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.coerce.date().nullable(),
          }),
          exportedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.coerce.date().nullable(),
          }),
          revision: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.revision" as const,
            schema: z.number().int().min(1),
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.response.createdAt" as const,
            schema: z.coerce.date(),
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "bill", "payment-batch", "list"],
  aliases: ["payment-batch-list"],
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "list" as const,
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
  ui: {
    kind: "collection",
    recordOf: "payment-batch",
    job: "pay-bills",
    scope: "company",
    view: {
      controls: PaymentBatchListControls,
      rows: "batches" as const,
      identity: "id",
      title: "suppliers",
      presentation: {
        reference: "batchNumber",
        priority: ["requestedExecutionDate", "status", "controlSum"],
      },
      columns: [
        "suppliers",
        "requestedExecutionDate",
        "itemCount",
        "controlSum",
        "debtorIban",
        "status",
      ],
      money: [{ field: "controlSum", currency: "currency" }],
      filters: ["search", "status", "currency"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "totalCount",
        appliedPage: "currentPage",
        appliedPageSize: "pageSizeApplied",
      },
      company: { request: "companyId", response: "selectedCompanyId" },
      group: { field: "status", filter: "status" },
      calendar: { field: "requestedExecutionDate", basis: "date" },
      savable: ["status"],
      presets: [
        {
          id: "drafts",
          title: "enums.batchStatus.DRAFT",
          request: { status: "DRAFT" as const },
        },
        {
          id: "to-approve",
          title: "enums.batchStatus.PENDING_APPROVAL",
          request: { status: "PENDING_APPROVAL" as const },
        },
        {
          id: "approved",
          title: "enums.batchStatus.APPROVED",
          request: { status: "APPROVED" as const },
        },
        {
          id: "exported",
          title: "enums.batchStatus.EXPORTED",
          request: { status: "EXPORTED" as const },
        },
        {
          id: "paid",
          title: "enums.batchStatus.PAID",
          request: { status: "PAID" as const },
        },
        {
          id: "cancelled",
          title: "enums.batchStatus.CANCELLED",
          request: { status: "CANCELLED" as const },
        },
      ],
      empty: {
        title: "list.widget.emptyTitle",
        hint: "list.widget.emptyMessage",
      },
      open: resourceViewRef(fields, "batches", paymentBatchGet.GET, {
        urlPathParams: { batchId: "id" },
      }),
    },
  },

  fields,

  options: {
    formOptions: { autoSubmit: true, debounceMs: 250, persistForm: false },
  },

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
    title: "list.success.title" as const,
    description: "list.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        page: 1,
        pageSize: 20,
      },
    },
    responses: {
      default: {
        totalCount: 1,
        currentPage: 1,
        pageSizeApplied: 20,
        pageCount: 1,
        selectedCompanyId: "00000000-0000-4000-8000-000000000001",
        selectedCompanyName: "Acme GmbH",
        canPrepare: true,
        batches: [
          {
            id: "11111111-1111-4111-8111-111111111111",
            companyId: "00000000-0000-4000-8000-000000000001",
            companyName: "Acme GmbH",
            batchNumber: "PAY-2026-0001",
            status: "PENDING_APPROVAL" as const,
            currency: "EUR",
            debtorName: "Acme GmbH",
            suppliers: "Danube Parts s.r.o.",
            debtorIban: "DE89370400440532013000",
            requestedExecutionDate: "2026-12-10",
            isPayDayOver: false,
            toClear: 0,
            paidAt: null,
            itemCount: 2,
            controlSum: "350.50",
            preparedByUserId: "22222222-2222-4222-8222-222222222222",
            approvedByUserId: null,
            approvedAt: null,
            exportedAt: null,
            revision: 1,
            createdAt: new Date("2026-12-07T10:00:00.000Z"),
          },
        ],
      },
    },
  },
});

export type PaymentBatchListRequestOutput = typeof GET.types.RequestOutput;
export type PaymentBatchListResponseOutput = typeof GET.types.ResponseOutput;

const endpoints = { GET } as const;
export default endpoints;
